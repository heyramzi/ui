import { posix } from "node:path";
import { parse } from "svelte/compiler";

/* A file as plain data, without what can't change what it does. Two files that do the same thing
 * come out equal. */

type Data = null | string | number | boolean | Data[] | { [key: string]: Data };
type Node = { type?: string; [key: string]: unknown };

/** Where a node sits, how it was typed, and what a comment said. */
const NOISE = new Set([
  "start",
  "end",
  "loc",
  "name_loc",
  "range",
  "raw",
  "comments",
  "leadingComments",
  "trailingComments",
  "metadata",
  "importKind",
  "exportKind",
]);
/** The other icon libraries' names on upstream's placeholder. */
const OTHER_ICONS = new Set(["lucide", "tabler", "hugeicons", "remixicon"]);
const PLACEHOLDER = "icon-placeholder";
const ALIASES: [string, string][] = [
  ["$UTILS$.js", "#src/lib/utils.js"],
  ["$UI$/", "#src/shadcn/"],
  ["$HOOKS$/", "#src/shadcn/hooks/"],
  ["$LIB$/", "#src/shadcn/hooks/"],
];

const isNode = (value: unknown): value is Node => typeof value === "object" && value !== null;
const listOf = (value: unknown) => (Array.isArray(value) ? value.filter(isNode) : []);
const oneSpace = (text: string) => text.replace(/\s+/g, " ").trim();
/** Tailwind reads classes in any order. `cn-accordion` and the like name no style: upstream's build
 * swaps them for real classes, and older releases left some in. */
const classes = (text: string) =>
  oneSpace(text)
    .split(" ")
    .filter((word) => !word.startsWith("cn-"))
    .toSorted()
    .join(" ");
const iconName = (name: string) => `icon ${name.replace(/Icon$/, "")}`;
const nameOf = (node: unknown) =>
  isNode(node) ? String(node.name ?? node.value ?? "default") : "default";

/** An import path from the package root, so `./x.svelte` and its alias read the same. */
function sourceOf(file: string, spec: string): string {
  if (spec.startsWith(".")) return `#src/shadcn/${posix.join(posix.dirname(file), spec)}`;
  const alias = ALIASES.find(([from]) => spec.startsWith(from));
  const path = alias ? alias[1] + spec.slice(alias[0].length) : spec;
  // The sync points a part we still edit at our wrapper of the part it draws.
  return path.replace("#src/ui/", "#src/shadcn/");
}

export function canonical(file: string, source: string): Data {
  // The compiler reads a module only inside a component, where a comment can't close the script.
  const code = file.endsWith(".svelte")
    ? source
    : `<script module lang="ts">\n${source.replaceAll("</script", "<\\/script")}\n</script>`;
  const tree = parse(code, { modern: true }) as unknown as Node;

  const links: string[] = [];
  const icons = new Map<string, string>();

  /** Lifts imports and export lists out of a script: their order means nothing. */
  function readLinks(script: unknown) {
    const program = isNode(script) && isNode(script.content) ? script.content : null;
    if (!program) return;
    program.body = listOf(program.body).filter((node) => {
      const from = isNode(node.source) ? sourceOf(file, String(node.source.value)) : "";
      if (node.type === "ImportDeclaration") {
        if (from.includes(PLACEHOLDER)) return false;
        const specifiers = listOf(node.specifiers);
        if (!specifiers.length) links.push(`import ${from}`);
        for (const one of specifiers) {
          const local = nameOf(one.local);
          if (from.startsWith("phosphor-svelte")) {
            const deep = from.split("/lib/")[1];
            icons.set(local, iconName(deep ?? nameOf(one.imported)));
          } else links.push(`import ${from} ${one.type} ${nameOf(one.imported)} as ${local}`);
        }
        return false;
      }
      if (node.type === "ExportNamedDeclaration" && !node.declaration) {
        for (const one of listOf(node.specifiers))
          links.push(`export ${from} ${nameOf(one.local)} as ${nameOf(one.exported)}`);
        return false;
      }
      return true;
    });
  }
  readLinks(tree.module);
  readLinks(tree.instance);

  function clean(value: unknown): Data {
    if (Array.isArray(value)) return value.map((one) => clean(one));
    if (typeof value === "bigint") return String(value);
    if (!isNode(value)) return (value ?? null) as Data;

    const node = { ...value };
    if (node.type === "Fragment")
      return listOf(node.nodes)
        .filter(
          (one) => one.type !== "Comment" && !(one.type === "Text" && !oneSpace(`${one.data}`)),
        )
        .map((one) => (one.type === "Text" ? oneSpace(String(one.data)) : clean(one)));
    if (node.type === "Text") return classes(String(node.data));
    if (node.type === "Literal" && typeof node.value === "string") return classes(node.value);
    if (node.type === "TemplateElement" && isNode(node.value))
      return classes(String(node.value.cooked));
    // `"default": x` and `default: x` name one key.
    if (node.type === "Property" && !node.computed) node.key = nameOf(node.key);
    if (node.type === "Component") {
      const attributes = listOf(node.attributes);
      if (node.name === "IconPlaceholder") {
        const own = attributes.find((one) => one.name === "phosphor");
        node.name = iconName(
          listOf(own?.value)
            .map((one) => one.data)
            .join(""),
        );
        node.attributes = attributes.filter(
          (one) => one !== own && !OTHER_ICONS.has(String(one.name)),
        );
      } else node.name = icons.get(String(node.name)) ?? node.name;
    }
    return Object.fromEntries(
      Object.entries(node)
        .filter(([key, one]) => !NOISE.has(key) && one !== undefined)
        .map(([key, one]) => [key, clean(one)]),
    );
  }

  return [
    links.toSorted(),
    clean(isNode(tree.module) ? tree.module.content : null),
    clean(isNode(tree.instance) ? tree.instance.content : null),
    clean(tree.fragment),
  ];
}

/** Where two files first part ways, or nothing when they're the same. */
export function firstDifference(theirs: Data, ours: Data, at = ""): string | undefined {
  if (typeof theirs !== "object" || typeof ours !== "object" || !theirs || !ours)
    return theirs === ours ? undefined : `${at}: ${brief(theirs)} -> ${brief(ours)}`;
  const a = theirs as Record<string, Data>;
  const b = ours as Record<string, Data>;
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const found = firstDifference(a[key] ?? null, b[key] ?? null, `${at}/${key}`);
    if (found) return found;
  }
  return undefined;
}

const brief = (value: Data) => JSON.stringify(value).slice(0, 90);
