import { luminance as srgbLuminance, parseColor } from "#src/agents/vendor/color.js";

/** The kit's two text colours. `value` is what the token holds in `palette.css`; a test compares them. */
export const LIGHT_TEXT = { css: "var(--gray-50)", value: "oklch(0.98 0 0)" };
export const DARK_TEXT = { css: "var(--gray-900)", value: "oklch(0.15 0 0)" };

const OKLCH = /^oklch\(\s*(\d*\.?\d+)(%?)\s+(\d*\.?\d+)(%?)\s+(-?\d*\.?\d+)(?:deg)?\s*\)$/i;
// An alpha, after a slash or as a fourth comma value: what shows through it is unknown here.
const ALPHA = /\/|(?:,[^,]*){3}/;

/** WCAG relative luminance, 0 to 1. Null for a colour only the browser can work out, such as a var(). */
function luminanceOf(color: string): number | null {
  const value = color.trim();
  if (ALPHA.test(value)) return null;
  const oklch = OKLCH.exec(value);
  if (!oklch) return parseColor(value) ? srgbLuminance(value) : null;

  const lightness = Number(oklch[1]) / (oklch[2] ? 100 : 1);
  const chroma = Number(oklch[3]) * (oklch[4] ? 0.004 : 1);
  const hue = (Number(oklch[5]) * Math.PI) / 180;
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clip = (channel: number) => Math.min(1, Math.max(0, channel));
  return (
    0.2126 * clip(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s) +
    0.7152 * clip(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s) +
    0.0722 * clip(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
  );
}

/** The WCAG contrast of two colours, 1 to 21, or null when either can't be parsed. */
export function contrastOf(a: string, b: string): number | null {
  const [x, y] = [luminanceOf(a), luminanceOf(b)];
  if (x === null || y === null) return null;
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/**
 * The kit's light or dark text, whichever reads better on `background`. The better one clears
 * 4.5:1 on all but a narrow band of mid tones, where it stays above 4.3:1.
 */
export function readableTextOn(background: string | undefined): string | undefined {
  if (background === undefined) return undefined;
  const light = contrastOf(background, LIGHT_TEXT.value);
  const dark = contrastOf(background, DARK_TEXT.value);
  if (light === null || dark === null) return undefined;
  return light >= dark ? LIGHT_TEXT.css : DARK_TEXT.css;
}
