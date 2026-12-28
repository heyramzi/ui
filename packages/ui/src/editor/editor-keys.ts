import { isMacPlatform } from "#src/canvas/ui/shortcut-tip.js";

const GLYPHS: Record<string, { mac: string; other: string }> = {
  mod: { mac: "⌘", other: "Ctrl" },
  alt: { mac: "⌥", other: "Alt" },
  shift: { mac: "⇧", other: "Shift" },
};

/** "mod+shift+S" as a Mac prints it, "⌘⇧S", or "Ctrl+Shift+S" elsewhere. */
export function keyLabel(keys: string, mac = isMacPlatform()): string {
  return keys
    .split("+")
    .map((key) => GLYPHS[key]?.[mac ? "mac" : "other"] ?? key)
    .join(mac ? "" : "+");
}
