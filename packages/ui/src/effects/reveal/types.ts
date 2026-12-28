/** How a piece arrives: it fades, it also rises a little, or it also comes into focus. */
export type RevealPreset = "fade" | "slide" | "blur-slide";

/** What TextEffect moves one at a time. */
export type RevealPer = "char" | "word";

export type InViewActionOptions = {
  /** Fraction of the node that must show first. Default 0.1. */
  amount?: number;
  /** Called once, when the node scrolls into view. */
  onEnter?: () => void;
};
