import { tokenMs } from "#src/lib/motion.js";

interface Shown {
  value: number;
  text: string;
  digits: HTMLElement;
  /** One per character. */
  slots: HTMLElement[];
  /** The copy a screen reader reads. */
  said: HTMLElement;
  timer: number;
}

const shown = new WeakMap<HTMLElement, Shown>();

function span(className: string, text = ""): HTMLElement {
  const el = document.createElement("span");
  el.className = className;
  el.textContent = text;
  return el;
}

function slotFor(char: string): HTMLElement {
  const slot = span("t-number-slot");
  slot.append(span("t-number-new", char));
  return slot;
}

/** The first draw replaces the server's plain text and never moves. */
function draw(el: HTMLElement, value: number, text: string): void {
  const digits = span("");
  digits.setAttribute("aria-hidden", "true");
  const slots = [...text].map(slotFor);
  digits.append(...slots);
  const said = span("sr-only", text);
  el.classList.add("t-number");
  // A ticker that must stay silent sets aria-live="off" itself.
  if (!el.hasAttribute("aria-live")) el.setAttribute("aria-live", "polite");
  el.replaceChildren(digits, said);
  shown.set(el, { value, text, digits, slots, said, timer: 0 });
}

/** Fades the old text out over `slot`, from wherever its own entrance had got to. */
function leave(slot: HTMLElement, text: string, from?: CSSStyleDeclaration): void {
  const old = span("t-number-old", text);
  if (from) {
    old.style.opacity = from.opacity;
    old.style.translate = from.translate;
  }
  slot.append(old);
  void old.offsetWidth;
  old.style.opacity = "";
  old.style.translate = "";
  old.classList.add("is-leaving");
  // Not transitionend: a hidden number runs no transition, so the event would never come.
  void Promise.allSettled(old.getAnimations().map((a) => a.finished)).then(() => old.remove());
}

function enter(slots: HTMLElement[]): void {
  const fresh = slots.map((slot) => slot.firstElementChild);
  for (const el of fresh) el?.classList.add("is-entering");
  void slots[0]?.offsetWidth;
  for (const el of fresh) el?.classList.remove("is-entering");
}

/**
 * Shows `value` in `el`, cross-fading the digits that changed:
 * `<span {@attach (el) => changeNumber(el, total)}>{total.toLocaleString()}</span>`.
 */
export function changeNumber(
  el: HTMLElement,
  value: number,
  format: (value: number) => string = (n) => n.toLocaleString(),
): void {
  const text = format(value);
  const now = shown.get(el);
  if (!now) return draw(el, value, text);
  if (now.text === text) return;

  el.style.setProperty("--number-dir", value > now.value ? "1" : "-1");
  const before = [...now.text];
  const after = [...text];

  if (before.length === after.length) {
    const changed = now.slots.filter((_, i) => before[i] !== after[i]);
    now.slots.forEach((slot, i) => {
      if (before[i] === after[i]) return;
      const current = slot.querySelector<HTMLElement>(".t-number-new");
      leave(slot, before[i], current ? getComputedStyle(current) : undefined);
      if (current) current.textContent = after[i];
    });
    enter(changed);
  } else {
    // A digit more or less moves every place, so the whole number fades across instead.
    now.slots = after.map(slotFor);
    now.digits.replaceChildren(...now.slots);
    leave(now.digits, now.text);
    enter(now.slots);
  }

  now.value = value;
  now.text = text;
  // Said once the number rests, so a run of quick changes is heard as its last value.
  window.clearTimeout(now.timer);
  now.timer = window.setTimeout(() => (now.said.textContent = text), tokenMs(el, "--number-in", 0));
}
