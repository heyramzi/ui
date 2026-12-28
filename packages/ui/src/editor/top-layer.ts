/**
 * Draws a floating menu over the whole window while it stays inside the editor, where a press in it
 * still counts as a press in the editor. Without it, a card or a dialog that clips cuts the menu off.
 */
export function topLayer(content: HTMLElement) {
  const wrapper =
    content.closest<HTMLElement>("[data-bits-floating-content-wrapper]") ?? content.parentElement;
  if (!wrapper?.showPopover) return;
  wrapper.popover = "manual";
  wrapper.classList.add("editor-top-layer");
  wrapper.showPopover();
}
