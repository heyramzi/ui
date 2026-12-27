import type { Tone } from "#src/lib/tone.js";

/** The fill colour for each tone, read by the bar and by the sweep. No tone is the primary colour. */
const FILL: Record<Tone, string> = {
  neutral: "[--fill:var(--color-muted-foreground)]",
  accent: "[--fill:var(--tone-accent,var(--color-primary))]",
  info: "[--fill:var(--color-info)]",
  success: "[--fill:var(--color-success)]",
  warning: "[--fill:var(--color-warning)]",
  destructive: "[--fill:var(--color-destructive)]",
};

export function progressToneClass(tone?: Tone): string {
  return tone ? FILL[tone] : "[--fill:var(--color-primary)]";
}
