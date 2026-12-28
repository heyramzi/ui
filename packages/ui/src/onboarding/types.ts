import type { HTMLAttributes } from "svelte/elements";

export type Side = "top" | "bottom" | "left" | "right";
export type Placement = Side | `${Side}-${"start" | "end"}`;

/** One stop on a page. `target` is a CSS selector, usually `[data-tour="name"]`. */
export type Step = {
  target: string;
  title: string;
  body: string;
  placement?: Placement;
  image?: string;
  /** The route id this step lives on. Left out, it's the tour's own. */
  route?: string;
  /** The URL that opens `route`. Only a route with params needs one. */
  href?: string;
  /** The lit element takes clicks and typing, and nothing around it does. */
  interact?: true;
  /** `click` waits for a click on the target, which implies `interact`, and hides Next. */
  advanceOn?: "click";
};

/** Where a tour wants to go: the step, with its route and URL filled in. */
export type Destination = Step & { route: string; href: string };

/**
 * `route` is a SvelteKit route id such as `/(app)/projects/[id]`, so params never matter.
 * `version` starts at 1. Raise it and everyone who saw the old one sees the tour again.
 */
export type Tour =
  | { id: string; version?: number; route: string; kind: "steps"; steps: Step[] }
  | {
      id: string;
      version?: number;
      route: string;
      kind: "intro";
      title: string;
      body: string;
      image?: string;
    };

export type Outcome = "completed" | "dismissed";

/** Where seen-state lives. `load` runs once per session. */
export interface SeenStore {
  /** Tour id to the version seen. */
  load(): Promise<Record<string, number>>;
  markSeen(tourId: string, version: number, outcome: Outcome): Promise<void>;
  /** One tour, or all of them when no id is given. */
  reset(tourId?: string): Promise<void>;
}

/** What a custom card draws. `next` and `back` are null when their button should hide. */
export type TourCardProps = {
  /** An intro has no target. */
  step: Omit<Step, "target"> & { target?: string };
  intro: boolean;
  /** From 0, counted over the whole tour. */
  index: number;
  total: number;
  /** Closes the tour on the last step. */
  next: (() => void) | null;
  back: (() => void) | null;
  close: () => void;
  /** Spread on the title and the body, so a screen reader announces the card. */
  titleAttrs: HTMLAttributes<HTMLElement>;
  bodyAttrs: HTMLAttributes<HTMLElement>;
};

export type Strings = {
  next: string;
  back: string;
  done: string;
  skip: string;
  progress: (n: number, total: number) => string;
};

export const MAX_STEPS = 6;
