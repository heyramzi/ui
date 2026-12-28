import type { AnchorPosition } from "#src/effects/animated-beam/types.js";

/** How much of the line the light covers, tail included. */
const TAIL = 0.3;

export interface BeamPath {
  width: number;
  height: number;
  d: string;
  /** Head and tail of the light as it waits at the start of the line. */
  head: [number, number];
  tail: [number, number];
  /** How far the light moves so its tail clears the far end. */
  travel: [number, number];
}

const anchorX = (rect: DOMRect, anchor: AnchorPosition) =>
  anchor === "left" ? rect.left : anchor === "right" ? rect.right : rect.left + rect.width / 2;

export function beamPath(
  container: HTMLElement,
  from: HTMLElement,
  to: HTMLElement,
  fromAnchor: AnchorPosition,
  toAnchor: AnchorPosition,
): BeamPath {
  const box = container.getBoundingClientRect();

  // A scaled ancestor shrinks every rect, but the SVG draws in the container's own pixels.
  // Divide the scale out, or the beams stop short of their nodes.
  const scaleX = container.offsetWidth ? box.width / container.offsetWidth : 1;
  const scaleY = container.offsetHeight ? box.height / container.offsetHeight : 1;
  const local = (node: HTMLElement) => {
    const rect = node.getBoundingClientRect();
    return new DOMRect(
      (rect.left - box.left) / scaleX,
      (rect.top - box.top) / scaleY,
      rect.width / scaleX,
      rect.height / scaleY,
    );
  };
  const a = local(from);
  const b = local(to);

  const startX = anchorX(a, fromAnchor);
  const startY = a.top + a.height / 2;
  const endX = anchorX(b, toAnchor);
  const endY = b.top + b.height / 2;
  const dx = endX - startX;
  const dy = endY - startY;

  // Handles along the axis of travel make each beam leave and arrive level with its anchor, so a
  // fan converges at the anchor and nowhere else. A quadratic through a raised midpoint crossed
  // its neighbours before arriving.
  const handle = Math.max(Math.abs(dx) * 0.5, 24) * (dx >= 0 ? 1 : -1);

  return {
    width: box.width / scaleX,
    height: box.height / scaleY,
    d: `M ${startX},${startY} C ${startX + handle},${startY} ${endX - handle},${endY} ${endX},${endY}`,
    head: [startX, startY],
    tail: [startX - dx * TAIL, startY - dy * TAIL],
    travel: [dx * (1 + TAIL), dy * (1 + TAIL)],
  };
}
