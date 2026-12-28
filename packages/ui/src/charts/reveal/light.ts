/*
 * A light that rides the edge of a chart's sweep and leaves a short trail.
 * The aurora effect of Bklit UI (https://bklit.com), MIT License, Copyright (c) 2026 uixmat.
 */
import { playStage, type Stage } from "#src/charts/reveal/stage.js";

/** The trail fades this long after the sweep lands. */
const LINGER_MS = 600;
/** Joining past this point would flash on a line that is already drawn. */
const LATE = 0.5;
const GLOW_PX = 13;
/** How far the light runs on past the end of the chart as it fades. */
const PASS_PX = 200;

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 outColor;
uniform sampler2D uMask;   // r = the line, g = the glow round it, b = the fill under it
uniform sampler2D uColors; // the colour of the series each pixel belongs to
uniform vec2 uSize;
uniform float uDpr, uFront, uTime, uSettle, uDark;

const float BAND = 28.0;
const float TRAIL = 160.0;
const float WOBBLE = 30.0;

float hash21(vec2 v) {
  uvec2 u = uvec2(ivec2(floor(v)) + 32768);
  uint h = u.x * 0x27d4eb2du + u.y * 0x165667b1u;
  h = (h ^ (h >> 15)) * 0x85ebca6bu;
  h = (h ^ (h >> 13)) * 0xc2b2ae35u;
  h ^= h >> 16;
  return float(h & 0x00ffffffu) / 16777215.0;
}

float vnoise(vec2 v) {
  vec2 i = floor(v);
  vec2 f = fract(v);
  vec2 s = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), s.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), s.x), s.y);
}

float fbm(vec2 v) {
  float sum = 0.0;
  float amp = 0.55;
  mat2 rot = mat2(0.82, -0.57, 0.57, 0.82);
  for (int i = 0; i < 3; i++) {
    sum += amp * vnoise(v);
    v = rot * v * 2.1 + 13.7;
    amp *= 0.5;
  }
  return sum / 0.9625;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
  vec3 m = texture(uMask, p / uSize).rgb;
  vec3 tint = texture(uColors, p / uSize).rgb;

  float bend = fbm(vec2(p.y * 0.011, uTime * 0.55)) - 0.5;
  float drift = fbm(p * 0.007 + vec2(-uTime * 0.22, uTime * 0.09));
  float d = uFront - p.x + bend * WOBBLE;
  float left = 1.0 - uSettle;
  float front = exp(-(d * d) / (BAND * BAND)) * left;
  float trail = smoothstep(-BAND * 0.6, BAND * 0.6, d) * exp(-max(d, 0.0) / TRAIL) * left;

  vec3 pale = mix(tint, vec3(1.0), 0.45);
  vec3 hue = mix(tint, pale, 0.5 + 0.5 * sin(6.2832 * (p.x * 0.0026 + drift * 0.85 + uTime * 0.11)));
  // White-hot reads on a dark card and vanishes on a light one, so there the line keeps its colour.
  vec3 hot = uDark > 0.5 ? mix(tint, vec3(1.0), 0.55) : tint;

  float glow = m.g * m.g * (front * mix(2.2, 1.1, uDark) + trail * 0.7)
    + m.b * (front * 0.55 + trail * 0.4 * (0.3 + 0.7 * drift));
  float core = m.r * (front * mix(2.0, 1.2, uDark) + trail * 0.5);
  vec3 light = hue * glow + hot * core;

  if (uDark > 0.5) {
    light = min(light, vec3(1.0));
    outColor = vec4(light, max(light.r, max(light.g, light.b)));
  } else {
    // Added light would wash out on a light card, so it covers like paint.
    float weight = glow + core;
    float a = 1.0 - exp(-weight);
    outColor = vec4(light / max(weight, 0.0001) * a, a);
  }
}`;

/** `box` holds a fill, and is missing on a line. */
type Shape = { path: Path2D; color: string; box?: DOMRect };

/** The lines and fills the chart drew. A fill is a gradient, so it takes its own line's colour. */
function shapesIn(group: SVGGElement): Shape[] {
  const shapes: Shape[] = [];
  const paths = [...group.querySelectorAll("path")].filter((el) => !el.closest("defs"));
  let color = "";
  // WHY backwards: a series draws its fill first and its line on top.
  for (const el of paths.reverse()) {
    const { stroke, fill } = getComputedStyle(el);
    const path = new Path2D(el.getAttribute("d") ?? "");
    if (stroke !== "none") shapes.unshift({ path, color: (color = stroke) });
    else if (fill !== "none") shapes.unshift({ path, color, box: el.getBBox() });
  }
  return shapes;
}

function layer({ width, height, dpr }: Stage, at: DOMMatrix, base: string) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(new DOMMatrix().scale(dpr).multiply(at));
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const stroke = (path: Path2D, color: string, px: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = px;
    ctx.stroke(path);
  };
  return { canvas, ctx, stroke };
}

/** What glows. Each channel adds up on its own. */
function paintMask(stage: Stage, at: DOMMatrix, shapes: Shape[]) {
  const mask = layer(stage, at, "#000");
  if (!mask) return null;
  const { ctx, stroke } = mask;
  const ramp = (line: [number, number, number, number], colors: string[]) => {
    const gradient = ctx.createLinearGradient(...line);
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    ctx.fillStyle = gradient;
  };
  // Thins toward the baseline and both ends, the way the chart's own fill does.
  for (const { path, box } of shapes) {
    if (!box) continue;
    const { x, y, width, height } = box;
    ctx.save();
    ctx.clip(path);
    ramp([0, y, 0, y + height], ["#00f", "#000028"]);
    ctx.fillRect(x, y, width, height);
    ctx.globalCompositeOperation = "multiply";
    ramp([x, 0, x + width, 0], ["#000", "#fff", "#fff", "#fff", "#fff", "#fff", "#fff", "#000"]);
    ctx.fillRect(x, y, width, height);
    ctx.restore();
  }

  ctx.globalCompositeOperation = "lighter";
  for (const { path, box } of shapes) {
    if (box) continue;
    // Ten strokes, each wider: a soft falloff without canvas blur, which Safari lacks.
    for (let i = 1; i <= 10; i++) stroke(path, "rgb(0 255 0 / 0.1)", 2 + (GLOW_PX * 2 * i) / 10);
    stroke(path, "rgb(255 0 0)", 2.5);
  }
  return mask.canvas;
}

/** Whose colour each pixel takes: the line it sits on, else the fill it is in. */
function paintColors(stage: Stage, at: DOMMatrix, shapes: Shape[]) {
  const lines = shapes.filter((shape) => !shape.box);
  const colors = layer(stage, at, lines[0].color);
  if (!colors) return null;
  for (const { path, color, box } of shapes) {
    if (!box) continue;
    colors.ctx.fillStyle = color;
    colors.ctx.fill(path);
  }
  for (const px of [GLOW_PX * 2 + 6, 6])
    for (const { path, color } of lines) colors.stroke(path, color, px);
  return colors.canvas;
}

function upload(gl: WebGL2RenderingContext, unit: number, image: HTMLCanvasElement) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, name, gl.LINEAR);
  for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, name, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
}

/** Follows the sweep over `group`, the series as drawn. */
export function playLight(
  group: SVGGElement,
  sweep: {
    /** How far the sweep has come, 0 to 1. */
    progress: () => number;
    /** The sweep's edge at that point, in the plot's own px. */
    edge: () => number;
  },
): (() => void) | undefined {
  const host = group.ownerSVGElement?.parentElement;
  const shapes = shapesIn(group);
  if (!host || sweep.progress() > LATE || shapes.every((shape) => shape.box)) return;
  return playStage(host, { vertex: VERTEX, fragment: FRAGMENT, bleed: 16 }, (stage) => {
    const at = stage.toCanvas(group);
    const mask = at && paintMask(stage, at, shapes);
    const colors = at && paintColors(stage, at, shapes);
    if (!mask || !colors) return null;

    const { gl, uniform } = stage;
    upload(gl, 0, mask);
    upload(gl, 1, colors);
    gl.uniform1i(uniform("uMask"), 0);
    gl.uniform1i(uniform("uColors"), 1);
    gl.uniform2f(uniform("uSize"), stage.width, stage.height);
    gl.uniform1f(uniform("uDpr"), stage.dpr);
    gl.uniform1f(uniform("uDark"), stage.dark ? 1 : 0);
    if (stage.dark) stage.canvas.style.mixBlendMode = "plus-lighter";
    const [front, time, settle] = ["uFront", "uTime", "uSettle"].map(uniform);

    let landed = 0;
    return (now) => {
      // WHY not 1: the sweep creeps over its last pixels, and the light would pool on the last point.
      if (sweep.progress() >= 0.97) landed ||= now;
      const after = landed ? Math.min(1, (now - landed) / LINGER_MS) : 0;
      gl.uniform1f(front, sweep.edge() * at.a + at.e + after * PASS_PX);
      gl.uniform1f(time, now / 1000);
      gl.uniform1f(settle, 1 - (1 - after) ** 3);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return after < 1;
    };
  });
}
