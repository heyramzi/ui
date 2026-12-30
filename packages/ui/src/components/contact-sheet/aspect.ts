/** A preset such as "4:5" as a CSS ratio. Anything unreadable falls back to "9 / 16". */
export function slideAspect(preset: string): string {
  const [w, h] = preset.split(":");
  return Number(w) > 0 && Number(h) > 0 ? `${w} / ${h}` : "9 / 16";
}
