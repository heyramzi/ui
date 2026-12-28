import { type Component, getContext, setContext } from "svelte";

export const THEMES = { light: "", dark: ".dark" } as const;

export type ChartConfig = {
  [k in string]: {
    label?: string;
    icon?: Component;
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  );
};

export type TooltipSeriesItem = {
  key: string;
  label: string;
  value: unknown;
  color: string | undefined;
  visible: boolean;
  config: unknown;
};

export function getPayloadConfigFromPayload(
  config: ChartConfig,
  item: TooltipSeriesItem,
  key: string,
) {
  if (typeof item !== "object" || item === null) return undefined;

  let configLabelKey: string = key;

  if (item.key === key) {
    configLabelKey = item.key;
  } else if (item.label === key) {
    configLabelKey = item.label;
  }

  return configLabelKey in config ? config[configLabelKey] : config[key as keyof typeof config];
}

const compact = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1,
});

/**
 * An axis tick formatter. "1,000,000" overflows the 48px gutter and the gap between ticks, so when a
 * label passes 6 characters it falls back to "1M"; the tooltip keeps the full value. Pass the axis'
 * `domain` and its longest label decides for all of them, so $5K never sits under $10,000. A minus
 * sign isn't counted, and a short label keeps its currency sign.
 */
export function valueTick(
  format: (v: number) => string,
  domain: readonly number[] = [],
): (v: number) => string {
  const unsigned = (v: number) => format(v).replace(/^[-−]/, "");
  const long = (v: number) => unsigned(v).length > 6 && Number.isFinite(v);
  const all = domain.some(long);
  return (v) => {
    if (!Number.isFinite(v) || !(all || long(v))) return format(v);
    const full = unsigned(v);
    const before = /^\p{Sc}/u.exec(full)?.[0] ?? "";
    const after = /\s?\p{Sc}$/u.exec(full)?.[0] ?? "";
    return `${v < 0 ? "-" : ""}${before}${compact.format(Math.abs(v))}${after}`;
  };
}

type ChartContextValue = {
  config: ChartConfig;
};

const chartContextKey = Symbol("chart-context");

export function setChartContext(value: ChartContextValue) {
  return setContext(chartContextKey, value);
}

export function useChart() {
  return getContext<ChartContextValue>(chartContextKey);
}
