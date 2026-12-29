import { readFileSync } from "node:fs";
import type { Finding, Layer, Motion } from "../../src/lib/workbench/types.ts";

type Rule = {
  id: string;
  severity: Finding["severity"];
  /** Layers the rule holds in. Tokens are where raw values belong, so no rule reads them. */
  layers: Layer[];
  /** `css` reads sheets and style blocks, `markup` the rest of a component. */
  where: "css" | "markup" | "both";
  test: RegExp;
  /** A line that looks like a break and isn't one. */
  unless?: RegExp;
  fix: string;
};

const ALL: Layer[] = ["atom", "molecule", "organism"];

/** DESIGN.md's rules a line of source can break. */
const RULES: Rule[] = [
  {
    id: "animates-everything",
    severity: "high",
    layers: ALL,
    where: "both",
    test: /\btransition(?:-|(?:-property)?:\s*)all\b/,
    fix: "Name the properties that move.",
  },
  {
    id: "ease-in",
    severity: "high",
    layers: ALL,
    where: "both",
    // The second half is a curve that starts flat, such as (0.7, 0, 0.84, 0).
    test: /(?<![\w-])ease-in(?![\w-])|cubic-bezier\(0?\.[4-9]\d*,\s*0,\s*0?\.[6-9]\d*,\s*0\)/,
    fix: "Use --ease-smooth-out. An ease-in starts slow and reads as lag.",
  },
  {
    id: "raw-colour",
    severity: "medium",
    layers: ALL,
    where: "both",
    test: /(?:\[|:\s*|\()(?:#[0-9a-f]{3,8}\b|(?:rgb|hsl|oklch)a?\((?!from\b))/i,
    // A mask reads only the alpha, so its white is no colour.
    unless: /mask|outline(?:-color)?:|\(from[\s_]/,
    fix: "Use a colour token.",
  },
  {
    id: "raw-duration",
    severity: "medium",
    layers: ALL,
    where: "both",
    test: /\bduration-(?:(?!0\b)\d+|\[\d+m?s\])(?![\w-])|(?:transition|animation)(?:-duration)?:[^;]*(?<![\w(,-])(?!0m?s)\d*\.?\d+m?s\b/,
    // A loop runs at the pace of what it shows. The scale is for a change of state.
    unless: /\binfinite\b/,
    fix: "Use a --duration-* token.",
  },
  {
    id: "raw-easing",
    severity: "medium",
    layers: ALL,
    where: "both",
    test: /cubic-bezier\(/,
    // A custom property is a token being defined, and a script's own curve can't read one.
    unless: /\binfinite\b|^\s*--|^\s*easing = /,
    fix: "Use an --ease-* token.",
  },
  {
    id: "raw-shadow",
    severity: "medium",
    layers: ALL,
    where: "both",
    test: /\bshadow-\[(?!var)|\bshadow-(?:sm|md|lg|xl|2xl)\b|box-shadow:\s*(?!var|none|inherit)[^;]*\d+px/,
    // A ring or an inset line marks an edge, and a glow is light. Only depth uses the steps.
    unless: /box-shadow:\s*(?:inset|0 0 )|shadow-\[0_0_0_/,
    fix: "Use an --elev-* step.",
  },
  {
    id: "raw-radius",
    severity: "low",
    layers: ALL,
    where: "both",
    test: /\brounded(?:-[trbl]{1,2})?-\[\d|border-radius:\s*(?!0|50%|999|inherit|[1-3]px)\d/,
    unless: /rounded-\[[1-3]px\]/,
    fix: "Use a --radius-* role.",
  },
  {
    id: "raw-type-size",
    severity: "low",
    layers: ALL,
    where: "both",
    test: /\btext-\[\d[\d.]*(?:px|rem)\]/,
    // iOS zooms the page into a field under 16px, so a field steps up to it on touch.
    unless: /text-\[16px\]/,
    fix: "Use a step of the type scale.",
  },
  {
    id: "skips-atom",
    severity: "low",
    layers: ["molecule", "organism"],
    where: "markup",
    test: /<(?:button|input|select|textarea)(?=[\s>]|$)/,
    // Read on the whole tag: a full-width row, a cover over a card, a hidden input, a bare field inside
    // a box that draws its edge, and a row on a shared recipe aren't small controls redrawn by hand.
    unless:
      /type="(?:hidden|file)"|sr-only|\bw-full\b|\bw-\[calc\(100%|\binset-0\b|(?<!:)bg-transparent\b|TriggerClass\(/,
    fix: "Build on the kit's Button, Input or Textarea.",
  },
  {
    id: "organism-pill",
    severity: "medium",
    layers: ["organism"],
    where: "markup",
    test: /\brounded-full\b/,
    // A dot, a circle and a bar's fill are round shapes, and none of them is a pill.
    unless: /\bsize-[\d.]+\b|\b[hw]-(?:0\.5|1|1\.5|2|full)\b|<Skeleton/,
    fix: "Use CountChip, StatusBadge or Avatar. An organism lays out, it doesn't draw.",
  },
];

/** Looks like another product, or defines its own theme, so the kit's tokens don't apply. */
const OWN_TOKENS = /ai\/chat-window\/|components\/flag\/|components\/open-in\/|slides\/theme\.css/;

type Line = { text: string; css: boolean; line: number };

/** Source lines with comments blanked, each marked as CSS or markup. */
function linesOf(file: string): Line[] {
  const blank = (s: string) => s.replace(/[^\n]/g, " ");
  const source = readFileSync(file, "utf8")
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/(^|\s)\/\/.*$/gm, blank)
    // `drop:x` takes shadcn's `x` out, so the part doesn't draw it.
    .replace(/\bdrop:[^\s"'`]+/g, blank);
  let css = file.endsWith(".css");
  const lines: Line[] = [];
  let open: Line | null = null;
  for (const [i, text] of source.split("\n").entries()) {
    if (/<style\b/.test(text)) css = true;
    // A declaration that runs over several lines is read whole, at the line it starts on.
    if (css && open) open.text += ` ${text.trim()}`;
    else lines.push({ text, css, line: i + 1 });
    if (css && !open && /^\s*[\w-]+:\s*[^;{]*$/.test(text)) open = lines[lines.length - 1];
    if (open && /[;{}]/.test(text)) open = null;
    if (/<\/style>/.test(text)) css = false;
  }
  return lines;
}

/** `var(--duration-quick, 150ms)` reads the token, so its fallback is no raw value. */
const noFallback = (text: string) =>
  text.replace(/var\((--[\w-]+),\s*(?:[^()]|\([^()]*\))*\)/g, "var($1)");

const cut = (text: string) => text.trim().replace(/\s+/g, " ").slice(0, 160);

export function findingsOf(file: string, path: string, layer: Layer): Finding[] {
  if (OWN_TOKENS.test(path)) return [];
  // shadcn's own markup draws its raw buttons on purpose, whatever layer the part sits in.
  const rules = RULES.filter(
    (rule) =>
      rule.layers.includes(layer) && !(rule.id === "skips-atom" && path.includes("src/shadcn/")),
  );
  const lines = linesOf(file);
  /** The whole opening tag when one starts here and runs over several lines, else the line. */
  const tagAt = (i: number) => {
    if (lines[i].css || !/<[a-z]+\s*$/.test(lines[i].text)) return lines[i].text;
    const end = lines.findIndex((l, j) => j > i && /^\s*\/?>|(?<!=)>\s*$|><\//.test(l.text));
    return lines
      .slice(i, end + 1)
      .map((l) => l.text)
      .join(" ");
  };
  return lines.flatMap(({ text, css, line }, i) =>
    rules
      .filter((rule) => rule.where === "both" || (rule.where === "css") === css)
      .filter((rule) => rule.test.test(noFallback(text)) && !rule.unless?.test(tagAt(i)))
      .map((rule) => ({
        rule: rule.id,
        severity: rule.severity,
        file: path,
        line,
        found: cut(text),
        fix: rule.fix,
      })),
  );
}

export function motionOf(file: string, path: string): Motion[] {
  const seen = new Set<string>();
  const add = (kind: Motion["kind"], name: string, line: number): Motion[] => {
    const key = `${kind} ${name}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ kind, name, file: path, line }];
  };
  return linesOf(file).flatMap(({ text, css, line }) => {
    if (css) {
      const keyframes = text.match(/@keyframes\s+([\w-]+)/);
      if (keyframes) return add("keyframes", keyframes[1], line);
      const transition = text.match(/(?<![\w-])transition(?:-property)?:\s*([^;{]*)/);
      return transition && !/none/.test(transition[1])
        ? add("transition", cut(transition[1]) || "several properties", line)
        : [];
    }
    return [
      ...[...text.matchAll(/(?<![\w-])t-[a-z][\w-]*/g)].flatMap((m) => add("class", m[0], line)),
      ...[...text.matchAll(/(?<![\w-])(?:motion-safe:)?animate-[\w-]+/g)].flatMap((m) =>
        add("class", m[0], line),
      ),
      ...[...text.matchAll(/(?<![\w-])transition-[\w[\],-]+/g)].flatMap((m) =>
        add("class", m[0], line),
      ),
      ...[...text.matchAll(/\b(transition|in|out|animate):(\w+)/g)].flatMap((m) =>
        add("svelte", `${m[1]}:${m[2]}`, line),
      ),
    ];
  });
}

/** Utilities that place a thing. Two parts laid out the same way aren't a copied look. */
const PLACES =
  /^(?:flex|grid|block|inline|relative|absolute|sticky|fixed|min-w-0|w-full|h-full|items-|justify-|self-|shrink|grow|flex-|gap-|m[trblxy]?-|-m|inset|top-|left-|right-|bottom-|z-|order-|col-|row-|sr-only|truncate|overflow|pointer-events)/;

/** How much of two looks is the same, 0 to 1. */
const overlap = (a: Set<string>, b: Set<string>) => {
  const same = [...a].filter((c) => b.has(c)).length;
  return same / (a.size + b.size - same);
};

/** Nearly the same look written out in two components: a part nobody extracted. */
export function repeatedLooks(
  files: Map<string, string[]>,
  rel: (file: string) => string,
): Map<string, Finding[]> {
  type Hit = { slug: string; file: string; line: number; text: string; paint: Set<string> };
  const hits: Hit[] = [];
  for (const [slug, own] of files) {
    for (const file of own.filter((f) => f.endsWith(".svelte"))) {
      if (OWN_TOKENS.test(rel(file))) continue;
      for (const { text, line, css } of linesOf(file)) {
        if (css) continue;
        for (const [, value] of text.matchAll(/"([^"]{30,})"/g)) {
          const classes = value.split(/\s+/).filter((c) => /^[a-z[&*]/.test(c) && !PLACES.test(c));
          const paint = new Set(classes);
          // Sentences are quoted too. A look is mostly utilities, which carry a dash or a colon.
          if ([...paint].filter((c) => /[-:[]/.test(c)).length < 5) continue;
          if (paint.size >= 6) hits.push({ slug, file: rel(file), line, text: value, paint });
        }
      }
    }
  }
  const out = new Map<string, Finding[]>();
  for (const hit of hits) {
    const twins = hits.filter((h) => h.slug !== hit.slug && overlap(h.paint, hit.paint) >= 0.7);
    if (!twins.length) continue;
    const where = twins.map((h) => `${h.slug} (${h.file.split("/").pop()}:${h.line})`);
    const finding: Finding = {
      rule: "repeated-look",
      severity: "medium",
      file: hit.file,
      line: hit.line,
      found: cut(hit.text),
      fix: `Nearly the same look is in ${[...new Set(where)].join(", ")}. Share one part.`,
    };
    out.set(hit.slug, [...(out.get(hit.slug) ?? []), finding]);
  }
  return out;
}
