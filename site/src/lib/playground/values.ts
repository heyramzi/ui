import type { Control, ControlValue } from "#lib/playground/controls.js";
import { overrides } from "#lib/playground/overrides.js";

/** What differs from the playground's start, by control name. */
export type Values = Record<string, ControlValue>;

const PREFIX = "p.";
const LONGEST = 200;

export const startOf = (control: Control) => control.start ?? control.default;
export const valueOf = (control: Control, values: Values): ControlValue | undefined =>
  Object.hasOwn(values, control.name) ? values[control.name] : startOf(control);

/** The controls that do something with these values: a gauge's label needs the gauge variant. */
export function activeControls(slug: string, controls: Control[], values: Values): Control[] {
  const when = overrides[slug]?.when;
  if (!when) return controls;
  const now = Object.fromEntries(controls.map((c) => [c.name, valueOf(c, values)]));
  return controls.filter((control) => when[control.name]?.(now) ?? true);
}

/** A value from outside made safe for its control, or undefined when it can't be. */
export function accept(control: Control, raw: unknown): ControlValue | undefined {
  switch (control.kind) {
    case "switch":
      return typeof raw === "boolean" ? raw : undefined;
    case "number": {
      if (typeof raw !== "number" || !Number.isFinite(raw)) return undefined;
      const held = Math.min(control.max, Math.max(control.min, raw));
      const stepped = control.min + Math.round((held - control.min) / control.step) * control.step;
      return Math.min(control.max, Number(stepped.toFixed(4)));
    }
    case "text":
      return typeof raw === "string" ? raw.slice(0, LONGEST) : undefined;
    case "color":
      if (typeof raw === "string" && /^#[0-9a-f]{6}$/i.test(raw)) return raw.toLowerCase();
      return control.options.find((option) => option.value === raw)?.value;
    case "choice":
      return control.options.find((option) => option.value === raw)?.value;
  }
}

function write(control: Control, value: ControlValue): string {
  if (typeof value === "boolean") return value ? "1" : "0";
  if (control.kind !== "color") return String(value);
  return control.options.find((option) => option.value === value)?.label ?? String(value).slice(1);
}

function read(control: Control, text: string): ControlValue | undefined {
  switch (control.kind) {
    case "switch":
      return text === "1" ? true : text === "0" ? false : undefined;
    case "number":
      return text.trim() ? accept(control, Number(text)) : undefined;
    case "text":
      return accept(control, text);
    case "color":
      return (
        control.options.find((option) => option.label === text)?.value ??
        accept(control, `#${text}`)
      );
    case "choice":
      return control.options.find((option) => String(option.value) === text)?.value;
  }
}

/** `url` params with the values written in, and every other param left alone. */
export function encode(controls: Control[], values: Values, into = new URLSearchParams()) {
  const params = new URLSearchParams([...into].filter(([key]) => !key.startsWith(PREFIX)));
  for (const control of controls) {
    if (!Object.hasOwn(values, control.name)) continue;
    const value = values[control.name];
    if (value !== startOf(control)) params.set(PREFIX + control.name, write(control, value));
  }
  return params;
}

/** The values in a link. A param no control takes, or one it can't read, is dropped. */
export function decode(controls: Control[], params: Pick<URLSearchParams, "get">): Values {
  const values: Values = {};
  for (const control of controls) {
    const text = params.get(PREFIX + control.name);
    const value = text === null ? undefined : read(control, text);
    if (value !== undefined && value !== startOf(control)) values[control.name] = value;
  }
  return values;
}

/** The props to pass and to write in code: only what isn't the component's own default. */
export function propsOf(slug: string, controls: Control[], values: Values): Values {
  const props: Values = {};
  for (const control of activeControls(slug, controls, values)) {
    const value = valueOf(control, values);
    if (control.section === "data" || value === undefined || value === control.default) continue;
    props[control.name] = value;
  }
  return props;
}
