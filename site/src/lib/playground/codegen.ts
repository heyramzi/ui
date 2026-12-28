import type { Control, ControlValue } from "#lib/playground/controls.js";
import type { Sample } from "#lib/playground/sample.js";
import { propsOf, type Values } from "#lib/playground/values.js";
import { SITE } from "#lib/twin.js";

export type CodeInput = {
  slug: string;
  title: string;
  /** The text of the slug's file in `plays/`, the same markup the frame draws. */
  source: string;
  controls: Control[];
  values: Values;
  sample: Sample | null;
};

const WIDTH = 90;

// ========================= VALUES AS CODE

const isPlainKey = (key: string) => /^[A-Za-z_$][\w$]*$/.test(key);

/** A value as TypeScript. A list of rows takes one line a row. `</` would close the script. */
function code(value: unknown, indent = ""): string {
  if (Array.isArray(value)) {
    const rows = value.map((row) => `${indent}  ${code(row, `${indent}  `)},\n`);
    return `[\n${rows.join("")}${indent}]`;
  }
  if (typeof value === "object" && value !== null) {
    const fields = Object.entries(value).map(
      ([key, one]) => `${isPlainKey(key) ? key : JSON.stringify(key)}: ${code(one, indent)}`,
    );
    return fields.length ? `{ ${fields.join(", ")} }` : "{}";
  }
  return JSON.stringify(value).replaceAll("</", "<\\/");
}

function attribute(name: string, value: unknown, indent: string): string {
  if (value === true) return name;
  if (typeof value === "string" && !/["{}&<\\\n\r]/.test(value)) return `${name}="${value}"`;
  return `${name}={${code(value, indent)}}`;
}

// ========================= MARKUP

/** The attributes as written, split on the spaces outside quotes and braces. */
function split(text: string): string[] {
  const found: string[] = [];
  let depth = 0;
  let quote = "";
  let current = "";
  for (const char of text) {
    if (quote) {
      if (char === quote) quote = "";
    } else if (char === '"' || char === "'") quote = char;
    else if (char === "{") depth++;
    else if (char === "}") depth--;
    if (/\s/.test(char) && !depth && !quote) {
      if (current) found.push(current);
      current = "";
    } else current += char;
  }
  return current ? [...found, current] : found;
}

/** The tag that spreads `props`, with them written out: on one line if they fit. */
function writeTag(markup: string, props: Record<string, unknown>): string {
  const tag = /^([ ]*)(.*?)<([A-Z][\w.]*)((?:(?!<[A-Z])[\s\S])*?)\{\.\.\.props\}\s*(\/?>)(.*)$/m;
  return markup.replace(tag, (_all, indent, before, name, written, close, after) => {
    const held = split(written);
    const at = `${indent}  `;
    const all = [
      ...held,
      ...Object.entries(props).map(([key, value]) => attribute(key, value, at)),
    ];
    const end = close === "/>" ? " />" : ">";
    const line = `${indent}${before}<${[name, ...all].join(" ")}${end}${after}`;
    if (line.length <= WIDTH && !line.includes("\n")) return line;
    const broken = `${indent}${before}<${name}\n${all.map((one) => at + one).join("\n")}\n${indent}${close}`;
    const closing = `</${name}>`;
    if (!after.endsWith(closing)) return broken + after;
    return `${broken}\n${at}${after.slice(0, -closing.length)}\n${indent}${closing}`;
  });
}

/** Lines that only type the playground's own props. */
const TYPING = [/^ *import type .*\n/gm, /^ *type \w+ = .*\n/gm];

/** The Svelte code for these values: the playable instance with only the props that were set. */
export function snippet({ slug, source, controls, values, sample }: CodeInput): string {
  const props: Record<string, unknown> = { ...sample?.props, ...propsOf(slug, controls, values) };
  let text = source.replaceAll("\t", "  ");
  for (const line of TYPING) text = text.replace(line, "");
  text = text.replace(/^ *let \{[^}]*\}:[\s\S]*?=\s*\$props\(\);\n/m, () =>
    sample ? `  const data = ${code(sample.data, "  ")};\n` : "",
  );
  text = text.replace("({ ...props })", () => `(${code(props)})`);
  return `${writeTag(text, props)
    .replace(/\n\n(?=<\/script>)/, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()}\n`;
}

// ========================= PROMPT

const say = (value: ControlValue) => (typeof value === "string" ? `"${value}"` : String(value));

/** The same instance as a brief for a coding agent. */
export function prompt(input: CodeInput): string {
  const { slug, title, controls, values } = input;
  const text = snippet(input);
  const imports = [...text.matchAll(/^ *(import [^;]*from "@heyramzi\/ui[^"]*";)/gm)];
  const props = Object.entries(propsOf(slug, controls, values));
  const about = new Map(controls.map((control) => [control.name, control.description]));
  const lines = props.map(([name, value]) => {
    const note = about.get(name);
    return `- \`${name}\`: ${say(value)}${note ? `. ${note}` : ""}`;
  });
  return `Add the ${title} component from \`@heyramzi/ui\` to this Svelte 5 project.

Import:

\`\`\`ts
${imports.map((found) => found[1]).join("\n")}
\`\`\`

${lines.length ? `Props I set:\n\n${lines.join("\n")}` : "Every prop stays at its default."}

Code:

\`\`\`svelte
${text.trim()}
\`\`\`

Rules:

- Use the component from the package. Don't copy its source or rebuild it.
- Leave out any prop that isn't listed above, so it keeps its default.
- Svelte 5 only: runes, callback props and snippets.
- Colours come from the kit's tokens, such as \`var(--chart-1)\`, so dark mode works.
- If the project doesn't have \`@heyramzi/ui\` yet, set it up first: ${SITE}/docs/installation.md
- Swap the sample text and data for the project's own.

Every prop: ${SITE}/components/${slug}.md
`;
}
