import { mode } from "@heyramzi/ui/components/theme";

/** `auto` is the width the part reads best at. `full` is all the room the stage has. */
export const WIDTHS = [
  { value: "auto", label: "Auto" },
  { value: "390", label: "390" },
  { value: "768", label: "768" },
  { value: "full", label: "Full" },
] as const;
export const SPEEDS = [
  { value: "1", label: "1x" },
  { value: "0.25", label: "0.25x" },
  { value: "0.1", label: "0.1x" },
] as const;

export type Theme = "light" | "dark";
export type Panel = "design" | "review";

const STOPS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.25, 1.5, 2, 3, 4];
const LEAST = STOPS[0];
const MOST = STOPS[STOPS.length - 1];

/** How the stage is set. It holds from one component to the next. */
export class StageSettings {
  width = $state<(typeof WIDTHS)[number]["value"]>("auto");
  speed = $state<(typeof SPEEDS)[number]["value"]>("1");
  examples = $state(false);
  /** The stage takes the whole window, for a component with a desktop layout. */
  wide = $state(false);
  /** The side panel's tab, for a part that has controls. */
  panel = $state<Panel>("design");
  replays = $state(0);
  /** The frame's viewport as drawn, px. */
  viewport = $state(0);
  /** `fit` shows the whole frame, and never blows it up past its real size. */
  zoom = $state<number | "fit">("fit");
  /** The zoom as drawn, whichever way it was set. */
  scale = $state(1);
  #picked = $state<Theme>();

  /** Follows the site until someone picks. */
  get theme(): Theme {
    return this.#picked ?? (mode.current === "dark" ? "dark" : "light");
  }
  set theme(next: Theme) {
    this.#picked = next;
  }

  readonly closest = $derived(this.scale <= LEAST);
  readonly furthest = $derived(this.scale >= MOST);

  /** The next stop in or out. */
  step = (by: 1 | -1) => {
    // Half a percent of slack, so a fit that drew 99.8% steps past 100%.
    const next =
      by === 1
        ? STOPS.find((stop) => stop > this.scale + 0.005)
        : STOPS.findLast((stop) => stop < this.scale - 0.005);
    this.zoom = next ?? (by === 1 ? MOST : LEAST);
  };

  /** A wheel or a pinch. A mouse wheel sends 100 a notch, so one event is held to 20. */
  pinch = (deltaY: number) => {
    const factor = Math.exp(-Math.max(-20, Math.min(20, deltaY)) / 100);
    this.zoom = Math.max(LEAST, Math.min(MOST, this.scale * factor));
  };

  replay = () => {
    this.replays++;
  };

  /** What a verdict records, such as "390 px, dark, 0.1x speed". */
  get seen(): string {
    const speed = SPEEDS.find((s) => s.value === this.speed)?.label;
    return `${this.viewport} px, ${this.theme}, ${speed} speed`;
  }
}
