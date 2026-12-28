import type { Action } from "svelte/action";
import { durationMs } from "#src/lib/motion.js";

export type MagneticOptions = {
  /** How far the element travels, as a fraction of the pointer offset. */
  intensity?: number;
  /** Radius the pointer has to be inside, in px. */
  range?: number;
  /** What arms the pull: the element itself, or its parent. */
  from?: "self" | "parent";
  /** Return time, in ms. `--duration-slow` when you leave it out. */
  duration?: number;
};

/**
 * Pulls an element toward the pointer while it is inside `range`.
 * Port of motion-primitives' `Magnetic` with an ease-out glide instead of a spring.
 */
export const magnetic: Action<HTMLElement, MagneticOptions | undefined> = (node, options) => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let glide: Animation | undefined;

  // WHY an animation and not an inline `transition`: that one replaces the element's own list, so
  // a Button lost its hover and press fades for good after the first pull.
  const moveTo = (x: number, y: number, duration: number) => {
    const to = x || y ? `${x}px ${y}px` : "";
    if (to === node.style.translate) return;
    const style = getComputedStyle(node);
    const from = style.translate;
    const easing = style.getPropertyValue("--ease-smooth-out").trim() || "ease-out";
    glide?.cancel();
    node.style.translate = to;
    glide = node.animate({ translate: [from, to || "none"] }, { duration, easing });
  };

  const release = () => moveTo(0, 0, options?.duration ?? durationMs("slow"));

  const pull = (event: PointerEvent) => {
    // WHY not touch: a finger has no hover, so the button would slide out from under a tap.
    if (reduced.matches || event.pointerType === "touch") return;
    const { intensity = 0.6, range = 100 } = options ?? {};
    const rect = node.getBoundingClientRect();
    // Measured from where the element rests, or each move would chase the one before it.
    const [x, y] = getComputedStyle(node).translate.split(" ").map(Number.parseFloat);
    const dx = event.clientX - (rect.left + rect.width / 2 - (x || 0));
    const dy = event.clientY - (rect.top + rect.height / 2 - (y || 0));
    const distance = Math.hypot(dx, dy);
    if (distance > range) return release();
    const falloff = intensity * (1 - distance / range);
    moveTo(dx * falloff, dy * falloff, durationMs("fast"));
  };

  let target: HTMLElement;
  const unbind = () => {
    target.removeEventListener("pointermove", pull);
    target.removeEventListener("pointerleave", release);
  };
  const bind = () => {
    target = (options?.from === "parent" && node.parentElement) || node;
    target.addEventListener("pointermove", pull);
    target.addEventListener("pointerleave", release);
  };
  bind();

  return {
    update(next) {
      unbind();
      options = next;
      bind();
    },
    destroy() {
      unbind();
      glide?.cancel();
    },
  };
};
