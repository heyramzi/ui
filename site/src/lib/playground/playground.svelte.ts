import type { ApiPart } from "#lib/ComponentApi.svelte";
import { prompt, snippet, type CodeInput } from "#lib/playground/codegen.js";
import {
  controlsOf,
  type Control,
  type ControlValue,
  type InCode,
} from "#lib/playground/controls.js";
import { overrides } from "#lib/playground/overrides.js";
import type { Play } from "#lib/playground/play.js";
import { sampleOf } from "#lib/playground/sample.js";
import {
  accept,
  activeControls,
  decode,
  encode,
  propsOf,
  startOf,
  valueOf,
  type Values,
} from "#lib/playground/values.js";

export type PlaygroundInput = {
  slug: string;
  title: string;
  /** The slug's entry in `component-api.json`. */
  parts: ApiPart[];
  /** What `loadPlay(slug)` returned. */
  play: Play;
};

/** One component's live state: its controls, their values, and the code they make. */
export class Playground {
  readonly slug: string;
  readonly title: string;
  readonly play: Play;
  /** Props with no control, to list as set in code. */
  readonly inCode: InCode[];
  readonly replays: boolean;
  readonly #all: Control[];
  #values = $state.raw<Values>({});

  constructor({ slug, title, parts, play }: PlaygroundInput) {
    this.slug = slug;
    this.title = title;
    this.play = play;
    this.replays = overrides[slug]?.replays ?? false;
    const { controls, inCode } = controlsOf(slug, parts);
    this.#all = controls;
    this.inCode = inCode;
  }

  /** The controls that do something now, in order. */
  controls = $derived.by(() => activeControls(this.slug, this.#all, this.#values));
  /** Names of the controls moved off their start. */
  changed = $derived.by(() => Object.keys(this.#values));
  sample = $derived.by(() => sampleOf(this.slug, this.#all, this.#values));
  /** What the playable instance spreads. */
  props = $derived.by(() => ({
    ...this.sample?.props,
    ...propsOf(this.slug, this.#all, this.#values),
  }));
  /** The values as URL params, `p.size=sm&p.loading=1`. Empty at the start. */
  query = $derived.by(() => encode(this.#all, this.#values).toString());

  #input = $derived.by((): CodeInput => ({
    slug: this.slug,
    title: this.title,
    source: this.play.source,
    controls: this.#all,
    values: this.#values,
    sample: this.sample,
  }));
  /** The Svelte code for what's on screen. */
  code = $derived.by(() => snippet(this.#input));
  /** The same as a brief for a coding agent. */
  prompt = $derived.by(() => prompt(this.#input));

  /** Undefined while the part decides by itself. */
  valueOf = (control: Control): ControlValue | undefined => valueOf(control, this.#values);

  /** A value the control can't take is ignored, and a number is held to its bounds. */
  set = (name: string, value: ControlValue) => {
    const control = this.#all.find((one) => one.name === name);
    if (!control) return;
    const taken = accept(control, value);
    if (taken === undefined) return;
    if (taken === startOf(control)) this.reset(name);
    else this.#values = { ...this.#values, [name]: taken };
  };

  /** One control back to its start, or all of them. */
  reset = (name?: string) => {
    this.#values = name
      ? Object.fromEntries(Object.entries(this.#values).filter(([key]) => key !== name))
      : {};
  };

  /** Draws a chart's rows again. The seed is a value, so the link redraws the same ones. */
  newData = () => this.set("data.seed", 2 + Math.floor(Math.random() * 9998));

  /** Takes the values from a link. What no control can read is dropped. */
  read = (params: Pick<URLSearchParams, "get">) => {
    this.#values = decode(this.#all, params);
  };

  /** `url` with these values in it, its other params kept. */
  link = (url: URL): URL => {
    const next = new URL(url);
    next.search = encode(this.#all, this.#values, url.searchParams).toString();
    return next;
  };
}
