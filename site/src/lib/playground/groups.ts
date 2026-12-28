import type { Control, Option } from "#lib/playground/controls.js";

export type Group = { title: string; controls: Control[] };

/** What the part shows. A chart's own is its rows. */
const CONTENT =
  /^(data\..*|value|delta|share|progress|min|max|step|rows|position|text|title|language|startSeconds|centerValue|gaugeValue)$/;
/** What it does, or the state it's in. */
const BEHAVIOUR =
  /^(active|animate|loading|disabled|readonly|checked|indeterminate|pressed|paused|pauseOnHover|reverse|delay|duration|speed|stagger|repeat|loop|eager|hover|busy|elapsed|announce|preset|per|status|skipTransition|overflowOnly|uSpeed|uTime|agent)$/;

/** Under this many, headings say less than the rows do. */
const FEW = 6;

/** The controls under up to 3 headings. The seed isn't one: "New data" draws it. */
export function groupsOf(controls: Control[]): Group[] {
  const shown = controls.filter((control) => control.name !== "data.seed");
  if (shown.length < FEW) return shown.length ? [{ title: "", controls: shown }] : [];
  const data = shown.some((control) => control.section === "data");
  const isContent = (one: Control) => one.kind === "text" || CONTENT.test(one.name);
  const groups = [
    { title: data ? "Data" : "Content", controls: shown.filter(isContent) },
    {
      title: "Look",
      controls: shown.filter((one) => !isContent(one) && !BEHAVIOUR.test(one.name)),
    },
    {
      title: "Behaviour",
      controls: shown.filter((one) => !isContent(one) && BEHAVIOUR.test(one.name)),
    },
  ].filter((group) => group.controls.length);
  return groups.length > 1 ? groups : [{ title: "", controls: shown }];
}

const SIZES: Record<string, string> = { xs: "XS", sm: "S", md: "M", lg: "L" };

/** `up-good` reads as "Up good" and `sm` as "S". An HTML tag and a figure stay as typed. */
export function sayOption(control: Control, { label }: Option): string {
  if (control.name === "as" || !/^[a-z][a-z-]*$/.test(label)) return label;
  return SIZES[label] ?? label[0].toUpperCase() + label.slice(1).replaceAll("-", " ");
}

/** Whether the options fit side by side in a row's field, 168px wide. */
export const fitsInline = (labels: string[]) =>
  labels.length <= 4 && labels.reduce((width, label) => width + 17 + label.length * 6.8, 6) <= 168;
