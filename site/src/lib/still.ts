// A grid of 40 live demos moves only where someone points. These two stop and start one demo.

const endless = (animation: Animation) =>
  animation.effect?.getComputedTiming().endTime === Infinity;

/** Ends every one-shot animation and holds each loop on a drawn frame, part-way through. */
export function settle(root: Element) {
  for (const animation of root.getAnimations({ subtree: true })) {
    if (!endless(animation)) {
      animation.finish();
      continue;
    }
    if (animation.playState === "paused") continue;
    const { delay = 0, duration = 0 } = animation.effect?.getComputedTiming() ?? {};
    animation.pause();
    animation.currentTime = delay + Number(duration) * 0.4;
  }
}

/** Lets the loops run on from where they were held. */
export function resume(root: Element) {
  for (const animation of root.getAnimations({ subtree: true })) {
    if (animation.playState === "paused") animation.play();
  }
}

/**
 * Keeps a demo still from here on: what it starts later is settled as it starts. A demo that
 * begins its next step the moment one ends would spin, so it's let go after 60.
 */
export function holdStill(root: Element) {
  let left = 60;
  const stop = (event: Event) => {
    if (left-- > 0) settle(event.target as Element);
  };
  settle(root);
  root.addEventListener("animationstart", stop);
  root.addEventListener("transitionrun", stop);
  return () => {
    root.removeEventListener("animationstart", stop);
    root.removeEventListener("transitionrun", stop);
  };
}
