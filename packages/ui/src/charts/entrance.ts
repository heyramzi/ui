import { onMount } from "svelte";
import { expoInOut } from "svelte/easing";
import { prefersReducedMotion, Tween } from "svelte/motion";
import { REVEAL_MS, tokenMs } from "#src/charts/motion.js";

/** Goes from 0 to 1 once the chart is on the page, on Reveal's timing. At once with reduced motion. */
export function entrance(element: () => Element | undefined): Tween<number> {
  const progress = new Tween(0, { easing: expoInOut });
  onMount(() => {
    const el = element();
    const still = prefersReducedMotion.current || !el;
    void progress.set(1, { duration: still ? 0 : tokenMs(el, "--chart-motion-reveal", REVEAL_MS) });
  });
  return progress;
}
