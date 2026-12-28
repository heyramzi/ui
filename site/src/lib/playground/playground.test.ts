import { parse } from "svelte/compiler";
import { describe, expect, it } from "vite-plus/test";
import api from "#lib/component-api.json";
import type { ApiPart } from "#lib/ComponentApi.svelte";
import { cardBySlug } from "#lib/nav.js";
import { prompt, snippet } from "#lib/playground/codegen.js";
import { boundsOf, controlsOf, type Control } from "#lib/playground/controls.js";
import { overrides } from "#lib/playground/overrides.js";
import { playable } from "#lib/playground/play.js";
import { sampleOf } from "#lib/playground/sample.js";
import { decode, encode, propsOf, startOf, type Values } from "#lib/playground/values.js";

const pages: Record<string, ApiPart[]> = api;
const sources = import.meta.glob<string>("./plays/*.svelte", {
  query: "?raw",
  import: "default",
  eager: true,
});
const controls = (slug: string) => controlsOf(slug, pages[slug] ?? []).controls;
const named = (slug: string, name: string) => controls(slug).find((one) => one.name === name);
const inCode = (slug: string) =>
  Object.fromEntries(controlsOf(slug, pages[slug] ?? []).inCode.map((p) => [p.name, p.why]));

const input = (slug: string, values: Values = {}) => ({
  slug,
  title: cardBySlug(slug)?.title ?? slug,
  source: sources[`./plays/${slug}.svelte`],
  controls: controls(slug),
  values,
  sample: sampleOf(slug, controls(slug), values),
});
const codeOf = (slug: string, values?: Values) => snippet(input(slug, values));

/** Every control moved off its start, with text that needs quoting. */
function everything(all: Control[]): Values {
  const values: Values = {};
  for (const control of all) {
    const start = startOf(control);
    if (control.kind === "switch") values[control.name] = !start;
    else if (control.kind === "text") values[control.name] = 'a "b" {c} </script> & é';
    else if (control.kind === "number") {
      values[control.name] = start === control.max ? control.min : control.max;
    } else values[control.name] = control.options.find((o) => o.value !== start)?.value ?? "";
  }
  return values;
}

describe("controls", () => {
  it("picks a control from each prop's type", () => {
    expect(named("button", "variant")).toMatchObject({ kind: "choice", default: "default" });
    expect(named("button", "loading")).toMatchObject({ kind: "switch", default: false });
    expect(named("line-chart", "height")).toMatchObject({ kind: "number", default: 240 });
    expect(named("line-chart", "edgeFade")).toMatchObject({ kind: "switch", default: true });
    expect(named("line-chart", "color")).toMatchObject({ kind: "color" });
    expect(named("line-chart", "label")).toMatchObject({ kind: "text" });
    expect(named("shader-gradient", "color1")).toMatchObject({ kind: "color" });
  });

  it("gives a fill and a backdrop a plain name for unset", () => {
    for (const slug of ["area-chart", "bar-chart", "ring-chart", "donut-chart"])
      expect(named(slug, "fill")).toMatchObject({
        kind: "choice",
        default: undefined,
        auto: slug === "area-chart" ? "Gradient" : "Solid",
      });
    for (const slug of ["area-chart", "line-chart", "bar-chart"])
      expect(named(slug, "backdrop")).toMatchObject({ kind: "choice", auto: "None" });
  });

  it("reads a union behind an alias or another part's props", () => {
    const values = (slug: string, name: string) => {
      const control = named(slug, name);
      return control?.kind === "choice" ? control.options.map((o) => o.value) : null;
    };
    expect(values("input", "size")).toEqual(["default", "sm"]);
    expect(values("ai-button", "size")).toEqual(["sm", "default", "lg"]);
  });

  it("leaves the rest to code, with the reason", () => {
    expect(inCode("line-chart")).toMatchObject({
      data: "data",
      series: "data",
      formatValue: "callback",
      class: "class",
    });
    expect(inCode("button")).toMatchObject({
      ref: "binding",
      children: "snippet",
      href: "attribute",
    });
  });

  it("keeps every default and start inside its bounds", () => {
    const out: string[] = [];
    for (const slug of playable) {
      for (const control of controls(slug)) {
        const start = startOf(control);
        if (control.kind === "number" && typeof start === "number")
          if (start < control.min || start > control.max) out.push(`${slug}.${control.name}`);
        if (control.kind === "choice" && start !== undefined)
          if (!control.options.some((o) => o.value === start)) out.push(`${slug}.${control.name}`);
      }
    }
    expect(out).toEqual([]);
    expect(boundsOf("strokeWidth", 11)).toEqual([0, 50, 1]);
    expect(boundsOf("pathOpacity", 0.2)).toEqual([0, 1, 0.05]);
  });

  it("names only real controls and pages in the overrides", () => {
    const wrong: string[] = [];
    for (const [slug, override] of Object.entries(overrides)) {
      if (!playable.includes(slug)) wrong.push(slug);
      const { controls: made, inCode: rest } = controlsOf(slug, pages[slug] ?? []);
      const have = new Set(made.map((control) => control.name));
      const hidden = new Set(rest.map((prop) => prop.name));
      const { start, range, options, order = [], when, labels, says, hide = [] } = override;
      for (const name of [start, range, options, when, labels, says].flatMap((o) =>
        Object.keys(o ?? {}),
      ))
        if (!have.has(name)) wrong.push(`${slug}.${name}`);
      for (const name of order) if (!have.has(name)) wrong.push(`${slug}.${name}`);
      for (const name of hide) if (!hidden.has(name)) wrong.push(`${slug}.${name}`);
    }
    expect(wrong).toEqual([]);
  });
});

describe("values in a link", () => {
  it.each(playable)("%s comes back as it was written", (slug) => {
    const all = controls(slug);
    const values = everything(all);
    const query = encode(all, values).toString();
    expect(decode(all, new URLSearchParams(query))).toEqual(values);
  });

  it("stores only what moved, and keeps the page's own params", () => {
    const all = controls("button");
    const own = new URLSearchParams("c=button&p.size=lg");
    expect(encode(all, {}, own).toString()).toBe("c=button");
    expect(encode(all, { variant: "default", size: "sm" }, own).toString()).toBe(
      "c=button&p.size=sm",
    );
  });

  it.each([
    ["button", "p.variant=nope&p.size=&p.loading=yes&p.gone=1&p.__proto__=1&p.constructor=x"],
    ["line-chart", "p.height=abc&p.data.points=NaN&p.color=url(x)&p.data.series="],
    ["gauge-chart", "p.value=Infinity&p.locale=not_a_locale&p.color=%23zzzzzz"],
    ["text-effect", "p.as=script&p.per=line"],
  ])("%s drops what it can't read", (slug, query) => {
    expect(decode(controls(slug), new URLSearchParams(query))).toEqual({});
  });

  it("holds a number to its bounds and a text to its length", () => {
    const read = (slug: string, query: string) =>
      decode(controls(slug), new URLSearchParams(query));
    expect(read("line-chart", "p.data.points=1e9&p.height=-5")).toEqual({
      "data.points": 40,
      height: 120,
    });
    expect(String(read("line-chart", `p.label=${"x".repeat(5000)}`).label)).toHaveLength(200);
  });
});

describe("sample data", () => {
  it("is the same for the same seed and moves with another", () => {
    const rows = (values: Values) => sampleOf("line-chart", controls("line-chart"), values);
    expect(rows({ "data.seed": 7 })).toEqual(rows({ "data.seed": 7 }));
    expect(rows({ "data.seed": 7 })?.data).not.toEqual(rows({ "data.seed": 8 })?.data);
    expect(rows({ "data.points": 20, "data.series": 3 })).toMatchObject({
      data: { length: 20 },
      props: { series: { length: 3 } },
    });
  });
});

describe("a chart's own shape of sample", () => {
  const seeds = Array.from({ length: 40 }, (_, i) => i + 1);
  const data = (slug: string, values: Values) => sampleOf(slug, controls(slug), values)?.data ?? [];

  it("falls at every stage of a funnel and ends on the sale", () => {
    for (const seed of seeds) {
      const rows = data("funnel-chart", { "data.seed": seed, "data.points": 7 });
      const values = rows.map((row) => Number(row.value));
      expect(values.every((v, i) => v > 0 && (i === 0 || v < values[i - 1]))).toBe(true);
      expect(rows.at(-1)?.label).toBe("Signed");
      expect(new Set(rows.map((row) => row.label)).size).toBe(7);
    }
  });

  it("goes up and down between a waterfall's 2 totals", () => {
    for (const seed of seeds) {
      const rows = data("waterfall-chart", { "data.seed": seed });
      const changes = rows.slice(1, -1).map((row) => Number(row.value));
      expect([rows[0].total, rows.at(-1)?.total]).toEqual([true, true]);
      expect(changes.some((v) => v > 0) && changes.some((v) => v < 0)).toBe(true);
    }
  });

  it("gives a heatmap a day off, a zero and no negative", () => {
    for (const seed of seeds) {
      const rows = data("heatmap-chart", { "data.seed": seed });
      expect(rows).toHaveLength(182 - 7);
      const values = rows.map((row) => Number(row.value));
      expect(Math.min(...values)).toBe(0);
    }
  });

  it("deals every client into a treemap's groups, or into none", () => {
    const grouped = data("treemap-chart", { "data.points": 24, "data.series": 5 });
    const clients = grouped.flatMap((group) => group.children as { label: string }[]);
    expect(grouped).toHaveLength(5);
    expect(new Set(clients.map((client) => client.label)).size).toBe(24);
    expect(data("treemap-chart", { "data.series": 1 })[0]).not.toHaveProperty("children");
  });

  it("loses nobody between a sankey's columns", () => {
    for (const seed of seeds) {
      const links = data("sankey-chart", { "data.seed": seed, "data.points": 5 });
      const sum = (side: "source" | "target", name: string) =>
        links.reduce((all, link) => all + (link[side] === name ? Number(link.value) : 0), 0);
      for (const name of ["Call", "Proposal"])
        expect(sum("source", name)).toBe(sum("target", name));
      expect(links.every((link) => Number(link.value) > 0)).toBe(true);
    }
  });

  it("draws lines over the bars only when asked", () => {
    const sample = (values: Values) => sampleOf("bar-chart", controls("bar-chart"), values);
    expect(sample({})?.props).not.toHaveProperty("lines");
    expect(sample({ "data.lines": 2 })?.props.lines).toHaveLength(2);
    expect(sample({ "data.lines": 2 })?.data[0]).toHaveProperty("projects");
  });

  it("scores every radar axis out of 10 and names each shape", () => {
    for (const seed of seeds) {
      const values = { "data.seed": seed, "data.points": 10, "data.series": 4 };
      const sample = sampleOf("radar-chart", controls("radar-chart"), values);
      const { area: _area, ...scores } = sample?.data[0] ?? {};
      expect(Object.values(scores)).toHaveLength(4);
      expect(new Set(sample?.data.map((row) => row.area)).size).toBe(10);
      const all = sample?.data.flatMap((row) => Object.values(row).filter(Number)) ?? [];
      expect(all.every((v) => Number(v) > 0 && Number(v) <= 10)).toBe(true);
    }
  });

  it("puts every scatter group in the legend and the data", () => {
    for (const seed of seeds) {
      const values = { "data.seed": seed, "data.series": 3 };
      const sample = sampleOf("scatter-chart", controls("scatter-chart"), values);
      expect(sample?.props.series).toMatchObject([
        { key: "Retainer" },
        { key: "Website" },
        { key: "Ads" },
      ]);
      expect(new Set(sample?.data.map((row) => row.service)).size).toBe(3);
      expect(sample?.data.every((row) => Number(row.hours) > 0 && Number(row.revenue) > 0)).toBe(
        true,
      );
    }
  });
});

describe("code", () => {
  it.each(playable)("%s parses, at its start and with every control moved", (slug) => {
    for (const values of [{}, everything(controls(slug))]) {
      const text = codeOf(slug, values);
      parse(text, { modern: true });
      expect(text).toContain("@heyramzi/ui");
      expect(text).not.toMatch(/\.\.\.props|\$props|#lib|playground/);
      const props = propsOf(slug, controls(slug), values);
      for (const name of Object.keys(props)) expect(text).toContain(name);
    }
  });

  it("writes only the props that were set", () => {
    expect(codeOf("button", { variant: "outline", loading: true })).toBe(`<script lang="ts">
  import { Button } from "@heyramzi/ui/shadcn/button";
</script>

<Button variant="outline" loading>Save</Button>
`);
  });

  it("writes false, numbers and awkward text in braces", () => {
    const text = codeOf("border-beam", { bloom: false, duration: 4 });
    expect(text).toContain("bloom={false}");
    expect(text).toContain("duration={4}");
    expect(codeOf("text-effect", { text: 'Say "hi" {now}' })).toContain(
      'text={"Say \\"hi\\" {now}"}',
    );
  });

  it("indents a list inside a row", () => {
    expect(codeOf("treemap-chart", { "data.points": 2, "data.series": 2 })).toMatch(
      /\n {4}\{ label: "Retainers", children: \[\n {6}\{ label: "Northwind", .*\n {4}\] \},\n/,
    );
  });

  it("gives an agent the package, the import, the props and the rules", () => {
    const text = prompt(input("button", { size: "sm" }));
    expect(text).toContain("`@heyramzi/ui`");
    expect(text).toContain('import { Button } from "@heyramzi/ui/shadcn/button";');
    expect(text).toContain('- `size`: "sm"');
    expect(text).toContain("Rules:");
  });
});

it("covers the kit", () => {
  const count = playable.reduce((sum, slug) => sum + controls(slug).length, 0);
  console.log(
    `playground: ${playable.length} of ${Object.keys(pages).length} slugs, ${count} controls`,
  );
  expect(playable.filter((slug) => !cardBySlug(slug))).toEqual([]);
});
