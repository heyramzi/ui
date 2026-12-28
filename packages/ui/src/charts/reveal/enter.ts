import { untrack } from "svelte";
import { prefersReducedMotion } from "svelte/motion";

type Stop = () => void;
/** Starts the drawing and returns what stops it, or nothing when it can't run. */
export type Start = () => Stop | undefined;

/** The effects need motion, WebGL2 and a chart someone is looking at. */
function worthIt(host: Element): boolean {
  if (prefersReducedMotion.current || typeof WebGL2RenderingContext === "undefined") return false;
  const { width, top, bottom, left, right } = host.getBoundingClientRect();
  return width > 0 && bottom > 0 && right > 0 && top < innerHeight && left < innerWidth;
}

/**
 * Lays an effect over an entrance that is already running. Whatever goes wrong, the chart
 * still enters the plain way.
 */
export function playOver(host: Element, load: () => Promise<Start>): Stop {
  if (!untrack(() => worthIt(host))) return () => {};
  let gone = false;
  let frame = 0;
  let stop: Stop | undefined;
  load().then(
    (start) => {
      if (gone) return;
      // WHY two frames: LayerChart measures its box first, and draws the marks a frame later.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => (stop = start()));
      });
    },
    () => {},
  );
  return () => {
    gone = true;
    cancelAnimationFrame(frame);
    stop?.();
  };
}
