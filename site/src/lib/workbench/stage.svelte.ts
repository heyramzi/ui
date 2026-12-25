import { mode } from "@heyramzi/ui/components/theme";

export const WIDTHS = [
  { value: "390", label: "390" },
  { value: "768", label: "768" },
  { value: "full", label: "Full" },
] as const;
export const SPEEDS = [
  { value: "1", label: "1x" },
  { value: "0.25", label: "25%" },
  { value: "0.1", label: "10%" },
] as const;

export type Theme = "light" | "dark";

/** How the stage is set. It holds from one component to the next. */
export class StageSettings {
  width = $state<(typeof WIDTHS)[number]["value"]>("full");
  speed = $state<(typeof SPEEDS)[number]["value"]>("1");
  examples = $state(false);
  /** The stage takes the whole window, for a component with a desktop layout. */
  wide = $state(false);
  replays = $state(0);
  /** The frame's viewport as drawn, px. */
  viewport = $state(0);
  #picked = $state<Theme>();

  /** Follows the site until someone picks. */
  get theme(): Theme {
    return this.#picked ?? (mode.current === "dark" ? "dark" : "light");
  }
  set theme(next: Theme) {
    this.#picked = next;
  }

  replay = () => {
    this.replays++;
  };

  /** What a verdict records, such as "390 px, dark, 10% speed". */
  get seen(): string {
    const speed = SPEEDS.find((s) => s.value === this.speed)?.label;
    return `${this.viewport} px, ${this.theme}, ${speed} speed`;
  }
}
