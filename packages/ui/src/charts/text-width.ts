/*
 * `wrapName` follows Bklit UI's treemap labels (https://bklit.com),
 * MIT License, Copyright (c) 2026 uixmat.
 */

/** How wide `text` is at a size in px and a font weight. */
export type MeasureText = (text: string, size: number, weight?: number) => number;

/** An average glyph's share of its size, for a server or a test with no canvas. */
const GLYPH = 0.56;

/** Measures in the font `host` is set in, so a label's room is known before it's drawn. */
export function textMeasure(host?: Element | null): MeasureText {
  const pen =
    host && typeof OffscreenCanvas !== "undefined"
      ? new OffscreenCanvas(1, 1).getContext("2d")
      : null;
  if (!pen || !host) return (text, size) => text.length * size * GLYPH;
  const family = getComputedStyle(host).fontFamily;
  return (text, size, weight = 400) => {
    pen.font = `${weight} ${size}px ${family}`;
    return pen.measureText(text).width;
  };
}

/** Splits a name in two at the space that balances it best, or null when it's one word. */
export function wrapName(name: string): [string, string] | null {
  const words = name.split(" ");
  let best: [string, string] | null = null;
  let longest = name.length;
  for (let i = 1; i < words.length; i++) {
    const halves: [string, string] = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const length = Math.max(halves[0].length, halves[1].length);
    if (length < longest) [best, longest] = [halves, length];
  }
  return best;
}
