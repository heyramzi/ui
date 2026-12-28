import { tryCatch } from "#src/lib/result.js";
import { isSeen, type SeenMap } from "#src/onboarding/pick.js";
import type { Step, Tour } from "#src/onboarding/types.js";

/** A tour in progress. `at` and `skipped` count steps as the tour was written, from 0. */
export type Run = {
  tour: string;
  version: number;
  at: number;
  replay: boolean;
  /** Steps whose target never showed on their page. */
  skipped: number[];
  /** Route id to the URL it had, so Back finds the same record again. */
  visited: Record<string, string>;
};

/** A step with its place in the tour and the route it lives on. */
export type Stop = { step: Step; index: number; route: string };

export function newRun(tour: Tour, replay: boolean): Run {
  return {
    tour: tour.id,
    version: tour.version ?? 1,
    at: 0,
    replay,
    skipped: [],
    visited: {},
  };
}

export function stopsOf(tour: Tour): Stop[] {
  if (tour.kind === "intro") return [];
  return tour.steps.map((step, index) => ({ step, index, route: step.route ?? tour.route }));
}

/** The stops around `position` that share its page with no other page between: `[from, to)`. */
export function legAround(stops: readonly Stop[], position: number): [from: number, to: number] {
  const { route } = stops[position];
  let from = position;
  let to = position + 1;
  while (from > 0 && stops[from - 1].route === route) from -= 1;
  while (to < stops.length && stops[to].route === route) to += 1;
  return [from, to];
}

/** The stop closest to step `at`. On a tie the later one wins. */
export function nearest(stops: readonly Stop[], at: number): Stop | undefined {
  let best: Stop | undefined;
  for (const stop of stops) {
    if (!best || Math.abs(stop.index - at) <= Math.abs(best.index - at)) best = stop;
  }
  return best;
}

/** The step a run shows on `route`, or undefined when the tour never goes there. */
export function stopOnRoute(stops: readonly Stop[], at: number, route: string): Stop | undefined {
  return nearest(
    stops.filter((stop) => stop.route === route),
    at,
  );
}

/**
 * Where to start on `entry`'s page, and which steps to leave out. A missing step after a click
 * is kept, because that click may open it.
 */
export function settle(
  stops: readonly Stop[],
  entry: Stop,
  skipped: readonly number[],
  exists: (selector: string) => boolean,
): { start: Stop; skipped: number[] } | null {
  const leg = stops.slice(...legAround(stops, entry.index));
  const found = leg.filter((stop) => exists(stop.step.target));
  const start = nearest(found, entry.index);
  if (!start) return null;
  const firstClick = found.find((stop) => stop.step.advanceOn === "click")?.index ?? Infinity;
  const lost = leg.filter((stop) => !found.includes(stop) && stop.index < firstClick);
  const elsewhere = skipped.filter((index) => !leg.some((stop) => stop.index === index));
  return { start, skipped: [...elsewhere, ...lost.map((stop) => stop.index)] };
}

/** The path of a route id with no params, or null when it has some. */
export function plainPath(route: string): string | null {
  if (route.includes("[")) return null;
  return route.replace(/\/\([^/]+\)/g, "") || "/";
}

export function hrefFor({ step, route }: Stop, visited: Run["visited"]): string | null {
  return visited[route] ?? step.href ?? plainPath(route);
}

/** The tour a kept run belongs to, or undefined when this page ends the run. */
export function tourToResume(
  tours: readonly Tour[],
  run: Run,
  route: string,
  seen: SeenMap,
): Tour | undefined {
  const tour = tours.find(({ id }) => id === run.tour);
  if (!tour || (tour.version ?? 1) !== run.version) return undefined;
  if (!run.replay && isSeen(tour, seen)) return undefined;
  return stopOnRoute(stopsOf(tour), run.at, route) && tour;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function isRun(value: unknown): value is Run {
  return (
    isObject(value) &&
    typeof value.tour === "string" &&
    Number.isInteger(value.version) &&
    Number.isInteger(value.at) &&
    typeof value.replay === "boolean" &&
    Array.isArray(value.skipped) &&
    value.skipped.every(Number.isInteger) &&
    isObject(value.visited) &&
    Object.values(value.visited).every((href) => typeof href === "string")
  );
}

export type RunKeeper = { read(): Run | null; save(run: Run): void; clear(): void };

/** Keeps the run for this tab. With no storage it lives in memory, so only a reload loses it. */
export function runKeeper(
  storage: () => Storage = () => sessionStorage,
  key = "heyramzi:onboarding:run",
): RunKeeper {
  let memory: Run | null | undefined;
  return {
    read() {
      if (memory === undefined) {
        const read = tryCatch(() => JSON.parse(storage().getItem(key) ?? "null") as unknown);
        memory = read.ok && isRun(read.value) ? read.value : null;
      }
      return memory;
    },
    save(run) {
      memory = run;
      tryCatch(() => storage().setItem(key, JSON.stringify(run)));
    },
    clear() {
      memory = null;
      tryCatch(() => storage().removeItem(key));
    },
  };
}
