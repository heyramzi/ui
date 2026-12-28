import { describe, expect, it } from "vite-plus/test";
import { defineTours } from "#src/onboarding/define-tours.js";
import type { Step, Tour } from "#src/onboarding/types.js";

const step = (n: number): Step => ({
  target: `[data-tour="s${n}"]`,
  title: `Title ${n}`,
  body: `Body ${n}`,
});
const steps = (count: number) => Array.from({ length: count }, (_, i) => step(i + 1));
const board = (over: Partial<Extract<Tour, { kind: "steps" }>> = {}): Tour => ({
  id: "board",
  route: "/(app)/projects",
  kind: "steps",
  steps: steps(3),
  ...over,
});

describe("defineTours", () => {
  it("returns the tours it was given", () => {
    const list = [
      board(),
      { id: "home", route: "/(app)", kind: "intro", title: "Hi", body: "Welcome." } as const,
    ];
    expect(defineTours(list)).toBe(list);
  });

  it("rejects a repeated id", () => {
    expect(() => defineTours([board(), board({ route: "/(app)/other" })])).toThrow(
      /"board".*used twice/,
    );
  });

  it("takes 1 to 6 steps", () => {
    expect(() => defineTours([board({ steps: steps(1) })])).not.toThrow();
    expect(() => defineTours([board({ steps: steps(6) })])).not.toThrow();
    expect(() => defineTours([board({ steps: [] })])).toThrow(/0 steps/);
    expect(() => defineTours([board({ steps: steps(7) })])).toThrow(/7 steps/);
  });

  it("rejects a route that isn't a route id", () => {
    expect(() => defineTours([board({ route: "projects" })])).toThrow(/not a route id/);
  });

  it("rejects a bad version", () => {
    expect(() => defineTours([board({ version: 0 })])).toThrow(/version/);
    expect(() => defineTours([board({ version: 1.5 })])).toThrow(/version/);
    expect(() => defineTours([board({ version: 2 })])).not.toThrow();
  });

  it("rejects a step with no target or no words", () => {
    expect(() => defineTours([board({ steps: [{ ...step(1), target: " " }] })])).toThrow(
      /step 1 has no target/,
    );
    expect(() => defineTours([board({ steps: [{ ...step(1), body: "" }] })])).toThrow(
      /title and a body/,
    );
  });

  it("rejects an intro with no title", () => {
    expect(() =>
      defineTours([{ id: "home", route: "/(app)", kind: "intro", title: "", body: "x" }]),
    ).toThrow(/intro/);
  });

  it("counts the steps of every page against the limit", () => {
    const away = steps(4).map((s) => ({ ...s, route: "/(app)/other" }));
    expect(() => defineTours([board({ steps: [...steps(2), ...away] })])).not.toThrow();
    expect(() => defineTours([board({ steps: [...steps(3), ...away] })])).toThrow(/7 steps/);
  });

  it("rejects a step on a page the tour can't open", () => {
    const record = { ...step(2), route: "/(app)/projects/[id]" };
    const pair = (first: Step, second: Step) => () =>
      defineTours([board({ steps: [first, second] })]);
    expect(pair(step(1), { ...step(2), route: "other" })).toThrow(/step 2.*not a route id/);
    expect(pair({ ...step(1), route: "/(app)/other" }, step(2))).toThrow(/step 1/);
    expect(pair(step(1), record)).toThrow(/needs an href/);
    expect(pair(step(1), { ...record, href: "/projects/demo" })).not.toThrow();
    expect(pair({ ...step(1), advanceOn: "click" }, record)).not.toThrow();
  });
});
