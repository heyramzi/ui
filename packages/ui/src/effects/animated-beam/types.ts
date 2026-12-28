export type AnchorPosition = "center" | "left" | "right";

export interface AnimatedBeamProps {
  class?: string;
  /** The box that holds both nodes. The line is drawn in its pixels. */
  containerRef: HTMLElement | null;
  fromRef: HTMLElement | null;
  toRef: HTMLElement | null;
  /** The side of each node the line meets. */
  fromAnchor?: AnchorPosition;
  toAnchor?: AnchorPosition;
  pathColor?: string;
  pathWidth?: number;
  pathOpacity?: number;
  /** The colour at the head of the light, then the one its tail fades through. */
  gradientStartColor?: string;
  gradientStopColor?: string;
  /** Seconds before the first pulse. */
  delay?: number;
  /** Seconds from one pulse to the next. The light travels for 60% of it, then rests. */
  duration?: number;
}
