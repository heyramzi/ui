import { resolveColor } from "#src/effects/shader-gradient/color.js";
import { roomAround } from "#src/charts/reveal/room.js";

/** Chrome drops the oldest of about 16 contexts, so charts past this many enter the plain way. */
const MAX_LIVE = 8;
const MAX_DPR = 2;
let live = 0;

export interface Stage {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  /** Canvas size in CSS px, and the pixels each one holds. */
  width: number;
  height: number;
  dpr: number;
  /** Light text on the chart means a dark surface. */
  dark: boolean;
  uniform(name: string): WebGLUniformLocation | null;
  /** From an SVG element's own units to CSS px on the canvas. */
  toCanvas(el: SVGGraphicsElement): DOMMatrix | null;
  /** Any CSS colour, `var()` and `color-mix()` included, as 0 to 1. */
  rgb(color: string): [number, number, number];
}

/** Draws one frame. False when it was the last. */
export type Draw = (now: number) => boolean;

/** The nearest box that scrolls or cuts what reaches past it. */
function clipOf(host: HTMLElement): DOMRect {
  let el = host.parentElement;
  while (el && getComputedStyle(el).overflow === "visible") el = el.parentElement;
  return (el ?? document.documentElement).getBoundingClientRect();
}

function link(gl: WebGL2RenderingContext, sources: [string, string]): WebGLProgram {
  const program = gl.createProgram();
  [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].forEach((type, i) => {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, sources[i]);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  });
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  throw new Error(gl.getProgramInfoLog(program) || "the shaders didn't link");
}

/**
 * Runs one effect on a canvas over `host`. The canvas and its context go when `setup`'s drawing
 * ends, when anything fails, or when the caller stops it.
 */
export function playStage(
  host: HTMLElement,
  shaders: { vertex: string; fragment: string; bleed: number },
  setup: (stage: Stage) => Draw | null,
): (() => void) | undefined {
  if (live >= MAX_LIVE) return;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { antialias: false, depth: false });
  if (!gl) return;
  live++;

  const [hostWidth, hostHeight] = [host.offsetWidth, host.offsetHeight];
  const box = host.getBoundingClientRect();
  // A CSS-scaled ancestor changes client rects, never layout px.
  const zoom = box.width / hostWidth || 1;
  const room = roomAround(box, clipOf(host), shaders.bleed);
  const width = hostWidth + room.left + room.right;
  const height = hostHeight + room.top + room.bottom;
  const dpr = Math.min(devicePixelRatio || 1, MAX_DPR);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.ariaHidden = "true";
  canvas.dataset.slot = "chart-reveal";
  canvas.style.cssText = `position:absolute;pointer-events:none;max-width:none;left:${-room.left}px;top:${-room.top}px;width:${width}px;height:${height}px`;
  host.append(canvas);

  let frame = 0;
  let open = true;
  const release = () => {
    if (!open) return;
    open = false;
    live--;
    cancelAnimationFrame(frame);
    resize.disconnect();
    canvas.removeEventListener("webglcontextlost", release);
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
  // The marks move with the box and the drawing can't, so the plain entrance finishes alone.
  const resize = new ResizeObserver(() => {
    if (Math.hypot(host.offsetWidth - hostWidth, host.offsetHeight - hostHeight) > 1) release();
  });
  resize.observe(host);
  canvas.addEventListener("webglcontextlost", release);

  const rgb = (color: string) => {
    const probe = document.createElement("span");
    probe.style.color = color;
    host.append(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    return resolveColor(computed, host);
  };

  try {
    const program = link(gl, [shaders.vertex, shaders.fragment]);
    gl.useProgram(program);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const [r, g, b] = rgb("var(--foreground, currentColor)");
    const draw = setup({
      canvas,
      gl,
      width,
      height,
      dpr,
      dark: 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5,
      uniform: (name) => gl.getUniformLocation(program, name),
      toCanvas(el) {
        const own = el.getScreenCTM();
        if (!own) return null;
        const at = canvas.getBoundingClientRect();
        return new DOMMatrix()
          .scale(1 / zoom)
          .translate(-at.left, -at.top)
          .multiply(own);
      },
      rgb,
    });
    if (!draw) {
      release();
      return;
    }
    const tick = (now: number) => {
      if (draw(now)) frame = requestAnimationFrame(tick);
      else release();
    };
    frame = requestAnimationFrame(tick);
    return release;
  } catch (error) {
    if (!gl.isContextLost()) console.error("chart reveal:", error);
    release();
  }
}
