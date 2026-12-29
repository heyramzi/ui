// The text a tool bar tooltip shows beside its label, so every button names its key the same way.

/** One key, "V", or several pressed together, `["mod", "shift", "Z"]`. */
export type Shortcut = string | readonly string[];

const GLYPHS: Record<string, { mac: string; other: string }> = {
  mod: { mac: "⌘", other: "Ctrl" },
  shift: { mac: "⇧", other: "Shift" },
  alt: { mac: "⌥", other: "Alt" },
  enter: { mac: "↵", other: "Enter" },
};

/** The names `aria-keyshortcuts` takes. It joins keys with a plus, so that key is spelled out. */
const ARIA: Record<string, { mac: string; other: string }> = {
  mod: { mac: "Meta", other: "Control" },
  shift: { mac: "Shift", other: "Shift" },
  alt: { mac: "Alt", other: "Alt" },
  enter: { mac: "Enter", other: "Enter" },
  "+": { mac: "Plus", other: "Plus" },
};

const keysOf = (shortcut: Shortcut) => (typeof shortcut === "string" ? [shortcut] : shortcut);

export function isMacPlatform(): boolean {
  return typeof navigator !== "undefined" && navigator.platform.includes("Mac");
}

/** "⌘Z" on a Mac, "Ctrl+Z" elsewhere. */
export function shortcutText(shortcut: Shortcut, mac = isMacPlatform()): string {
  return keysOf(shortcut)
    .map((key) => GLYPHS[key]?.[mac ? "mac" : "other"] ?? key)
    .join(mac ? "" : "+");
}

/** The same keys as `aria-keyshortcuts` wants them: "Meta+Z". Undefined with no key. */
export function shortcutAria(
  shortcut: Shortcut | undefined,
  mac = isMacPlatform(),
): string | undefined {
  if (!shortcut) return undefined;
  const names = keysOf(shortcut).map((key) => ARIA[key]?.[mac ? "mac" : "other"] ?? key);
  return names.join("+") || undefined;
}

/** "Undo  ⌘Z" on a Mac, "Undo  Ctrl+Z" elsewhere. `keys` are the same words the shortcut list uses. */
export function shortcutTip(label: string, keys: readonly string[], mac = isMacPlatform()): string {
  return keys.length === 0 ? label : `${label}  ${shortcutText(keys, mac)}`;
}
