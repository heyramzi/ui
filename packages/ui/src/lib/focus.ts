import { tick } from "svelte";

/**
 * Focuses the first target that takes focus, a selector under root or an element, once Svelte
 * has rendered. A moved keyed item or opened pane is a new node.
 */
export async function focusAfterRender(
  root: ParentNode | null | undefined,
  ...targets: (string | HTMLElement | null | undefined)[]
): Promise<HTMLElement | undefined> {
  await tick();
  for (const target of targets) {
    const el = typeof target === "string" ? root?.querySelector<HTMLElement>(target) : target;
    if (!el?.isConnected) continue;
    el.focus();
    if (document.activeElement === el) return el;
  }
  return undefined;
}

/**
 * Moves focus off a control that is about to leave its list: to the next of `controls`, else the
 * one before, else `fallback`. Does nothing when focus is elsewhere.
 */
export function focusNeighbour(controls: HTMLElement[], fallback?: HTMLElement | null): void {
  const at = controls.findIndex((el) => el === document.activeElement);
  if (at < 0) return;
  (controls[at + 1] ?? controls[at - 1] ?? fallback)?.focus();
}
