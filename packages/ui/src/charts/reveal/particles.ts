/*
 * Particles that gather into a chart's marks and land as the marks' own entrance gets there.
 * Ported from Bklit UI (https://bklit.com), MIT License, Copyright (c) 2026 uixmat.
 */
import { playStage, type Stage } from "#src/charts/reveal/stage.js";
import { openProgress, seededRandom, turnProgress, type Sweep } from "#src/charts/reveal/sweep.js";

export interface ParticleMark {
  /** Paints the finished mark in white, in the units of the drawing's `frame`. */
  paint: (ctx: CanvasRenderingContext2D) => void;
  color: string;
  /** For a mark the chart itself draws faint. */
  opacity?: number;
  sweep: Sweep;
  /** The mark's own entrance, in ms from when the chart's began. */
  delay: number;
  duration: number;
  /** The share of `duration` used when the entrance reaches a progress. */
  timeAt: (progress: number) => number;
}

export interface ParticleDrawing {
  host: HTMLElement;
  /** Holds the marks, and keeps still while they enter. */
  frame: SVGGraphicsElement;
  marks: ParticleMark[];
  /** The middle of the drawing, in the frame's units. */
  center: [number, number];
  /** How long the chart's entrance has been running, in ms. */
  elapsed: number;
}

/** Past this, the marks are half drawn and particles would pop in over them. */
const LATE_MS = 450;
const MAX_PARTICLES = 10_000;
/** Particles per square px. */
const DENSITY = 0.6;
const BLEED = 48;
const LIFE_S = 0.6;
const FLOATS = 11;

const VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aSpot;  // x, y in px, landing time in s
layout(location = 1) in vec4 aRand;
layout(location = 2) in vec4 aColor; // rgb, opacity once landed
uniform vec2 uSize, uCenter;
uniform float uDpr, uTime, uShown, uTurns, uDark;
out vec4 vColor;

const float SPREAD = 110.0;

vec2 rotate(vec2 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
}

vec2 place(float away) {
  vec2 wobble = 7.0 * away
    * vec2(sin(uTime * 3.1 + aRand.y * 40.0), cos(uTime * 2.6 + aRand.z * 40.0));
  if (uTurns > 0.5) {
    // Behind the landing spot, then round to it, the way the mark itself sweeps.
    vec2 rel = aSpot.xy - uCenter;
    float radius = max(length(rel), 0.001);
    float grown = max(0.0, radius + SPREAD * away * mix(-0.35, 1.0, aRand.z));
    return uCenter + rotate(rel, -0.9 * away * mix(0.3, 1.0, aRand.y)) * grown / radius + wobble;
  }
  float angle = aRand.y * 6.2832 + 1.4 * away;
  return aSpot.xy + vec2(cos(angle), sin(angle)) * SPREAD * away * mix(0.2, 1.0, aRand.z) + wobble;
}

void main() {
  float flight = mix(0.45, 1.1, aRand.x);
  float life = ${LIFE_S.toFixed(2)} * mix(0.2, 1.0, aRand.y);
  float t = uTime - aSpot.z;
  if (t < -flight || t > life) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  float k = clamp((t + flight) / flight, 0.0, 1.0);
  float e = 1.0 - pow(1.0 - k, 3.0);
  vec2 pos = place(1.0 - e);
  float landed = step(0.0, t);
  float cooling = 1.0 - clamp(t / life, 0.0, 1.0);
  float heat = mix(e * e, cooling, landed);
  float shimmer = 1.0 - 0.45 * (0.5 + 0.5 * sin(uTime * 18.0 + aRand.w * 60.0));
  // Thins out toward the canvas edge, where it would be cut off.
  vec2 inset = min(pos, uSize - pos);
  float edge = mix(smoothstep(0.0, 30.0, min(inset.x, inset.y)), 1.0, landed);
  float a = smoothstep(0.0, 0.3, k) * uShown * mix(1.0, cooling, landed) * shimmer
    * mix(1.0, aColor.a, e) * edge;
  // White-hot reads on a dark card and vanishes on a light one, so there it burns deeper.
  vec3 hot = mix(aColor.rgb * 0.6, vec3(1.0, 0.97, 0.88), uDark);
  vColor = vec4(mix(aColor.rgb, hot, heat * 0.6), a);
  gl_PointSize = mix(1.2, 3.6, aRand.w * aRand.z) * (0.7 + 0.6 * heat) * uDpr;
  gl_Position = vec4((pos / uSize * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec4 vColor;
out vec4 outColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = exp(-d * d * 3.5) * smoothstep(1.0, 0.8, d) * vColor.a;
  outColor = vec4(vColor.rgb * a, a);
}`;

/** The canvas pixels a mark covers, read back from a throwaway raster. */
function coverage(ctx: CanvasRenderingContext2D, at: DOMMatrix, mark: ParticleMark): number[] {
  const { width, height } = ctx.canvas;
  ctx.resetTransform();
  ctx.clearRect(0, 0, width, height);
  ctx.setTransform(at);
  ctx.fillStyle = ctx.strokeStyle = "#fff";
  mark.paint(ctx);
  const { data } = ctx.getImageData(0, 0, width, height);
  const covered: number[] = [];
  for (let i = 0; i < width * height; i++) if (data[i * 4 + 3] > 110) covered.push(i);
  return covered;
}

/** How far a mark has entered when it reaches a canvas pixel. */
function progressOver(
  { sweep }: ParticleMark,
  covered: number[],
  width: number,
  at: DOMMatrix,
  center: DOMPoint,
): (x: number, y: number) => number {
  if (sweep.kind === "turn") {
    const back = at.inverse();
    const origin = back.transformPoint(center);
    return (x, y) => {
      const p = back.transformPoint({ x, y });
      return turnProgress(p.x - origin.x, p.y - origin.y, sweep.from, sweep.span);
    };
  }
  // The shape's far edge in each row or column, as a distance from the middle.
  const reach = new Map<number, number>();
  const across = sweep.axis === "x";
  const middle = across ? center.x : center.y;
  for (const index of covered) {
    const [x, y] = [index % width, Math.floor(index / width)];
    const line = across ? y : x;
    const far = Math.abs((across ? x : y) + 0.5 - middle);
    if (far > (reach.get(line) ?? 0)) reach.set(line, far);
  }
  return (x, y) => {
    const line = Math.floor(across ? y : x);
    return openProgress(across ? x : y, middle, reach.get(line) ?? 0);
  };
}

/** Every particle as `FLOATS` numbers, and when the last one is gone, in s. */
function build(stage: Stage, { frame, marks, center }: ParticleDrawing) {
  const at = stage.toCanvas(frame);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(stage.width);
  canvas.height = Math.ceil(stage.height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!at || !ctx) return null;

  const covers = marks.map((mark) => coverage(ctx, at, mark));
  const area = covers.reduce((sum, covered) => sum + covered.length, 0);
  const density = Math.min(DENSITY, MAX_PARTICLES / Math.max(1, area));
  const middle = at.transformPoint({ x: center[0], y: center[1] });
  const random = seededRandom(73_313);
  const data: number[] = [];
  let end = 0;
  marks.forEach((mark, m) => {
    const covered = covers[m];
    const progressAt = progressOver(mark, covered, canvas.width, at, middle);
    const color = stage.rgb(mark.color);
    const count = Math.round(covered.length * density);
    for (let i = 0; i < count; i++) {
      // Random within even strides, so the mark fills without clumps or a grid.
      const index = covered[Math.floor(((i + random()) / count) * covered.length)];
      const x = (index % canvas.width) + random();
      const y = Math.floor(index / canvas.width) + random();
      const land = (mark.delay + mark.timeAt(progressAt(x, y)) * mark.duration) / 1000;
      end = Math.max(end, land + LIFE_S);
      data.push(x, y, land, random(), random(), random(), random(), ...color, mark.opacity ?? 1);
    }
  });
  return { data: new Float32Array(data), count: data.length / FLOATS, end, middle };
}

export function playParticles(drawing: ParticleDrawing): (() => void) | undefined {
  if (!drawing.marks.length || drawing.elapsed > LATE_MS) return;
  const began = performance.now() - drawing.elapsed;
  const shaders = { vertex: VERTEX, fragment: FRAGMENT, bleed: BLEED };
  return playStage(drawing.host, shaders, (stage) => {
    const cloud = build(stage, drawing);
    if (!cloud?.count) return null;

    const { gl, uniform } = stage;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, cloud.data, gl.STATIC_DRAW);
    let offset = 0;
    [3, 4, 4].forEach((size, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, FLOATS * 4, offset);
      offset += size * 4;
    });
    gl.enable(gl.BLEND);
    // Particles add light on a dark card. On a light one that washes out, so they cover like paint.
    gl.blendFunc(gl.ONE, stage.dark ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform2f(uniform("uSize"), stage.width, stage.height);
    gl.uniform2f(uniform("uCenter"), cloud.middle.x, cloud.middle.y);
    gl.uniform1f(uniform("uDpr"), stage.dpr);
    gl.uniform1f(uniform("uDark"), stage.dark ? 1 : 0);
    gl.uniform1f(uniform("uTurns"), drawing.marks[0].sweep.kind === "turn" ? 1 : 0);
    const time = uniform("uTime");
    const shown = uniform("uShown");

    let first = 0;
    return (now) => {
      first ||= now;
      const at = (now - began) / 1000;
      gl.uniform1f(time, at);
      // Fades in from the first frame drawn, so particles already on their way don't pop.
      gl.uniform1f(shown, Math.min(1, (now - first) / 200));
      gl.drawArrays(gl.POINTS, 0, cloud.count);
      return at < cloud.end;
    };
  });
}
