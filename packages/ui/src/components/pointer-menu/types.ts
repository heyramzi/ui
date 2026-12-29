/** A spot in the window, such as a pointer event's `clientX` and `clientY`. */
export interface PointerMenuPoint {
  x: number;
  y: number;
}

/** What the menu sits beside, in window pixels. An element's `getBoundingClientRect()` fits. */
export interface PointerMenuBox extends PointerMenuPoint {
  width: number;
  height: number;
}
