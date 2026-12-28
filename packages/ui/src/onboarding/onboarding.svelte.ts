type Controls = { replay: (tourId?: string) => Promise<boolean>; stop: () => void };

class Onboarding {
  /** True when the current page has a tour, so a menu item can hide itself. */
  hasTour = $state(false);
  /** True while a tour is on screen. */
  running = $state(false);
  #controls: Controls | null = null;

  /** The provider registers itself here. Returns the undo for cleanup. */
  bind(controls: Controls): () => void {
    this.#controls = controls;
    return () => {
      if (this.#controls === controls) this.#controls = null;
    };
  }

  /** Restarts this page's tour, or the one named. Writes no seen-state. False when nothing started. */
  replay(tourId?: string): Promise<boolean> {
    return this.#controls ? this.#controls.replay(tourId) : Promise.resolve(false);
  }

  /** Ends the run in progress and forgets its step. Writes no seen-state. */
  stop(): void {
    this.#controls?.stop();
  }
}

export const onboarding = new Onboarding();
