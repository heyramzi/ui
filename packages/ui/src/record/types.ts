import type { Snippet } from "svelte";
import type { PhosphorIcon } from "#src/lib/icon-types.js";
import type { Tone } from "#src/lib/tone.js";

/** One row of an `InfoList`. The value is already formatted for display. */
export type InfoRow = {
  /** Names the row for a host to find it. Falls back to the label. */
  id?: string;
  label: string;
  icon?: PhosphorIcon;
  value?: string | null;
  /** A coloured chip in place of plain text. */
  tone?: Tone;
  /** Chips for a multi value. Wins over `value`. */
  chips?: { label: string; tone?: Tone }[];
  /** What the editor starts from, when it differs from what is drawn. */
  editValue?: string | string[] | null;
  href?: string;
  muted?: boolean;
  /** `select` becomes a searchable list past seven options. */
  input?: "text" | "longtext" | "select" | "multi" | "date" | "number" | "url" | "email" | "tags";
  options?: { value: string; label: string; tone?: Tone }[];
  /** For `tags`: the labels to pick from, and whether a new one may be made. */
  tags?: { options: readonly string[]; allowCreate: boolean; max?: number };
  placeholder?: string;
  required?: boolean;
  /** Without it the row is read-only. A multi row passes the picked keys. */
  onSave?: (value: string | string[]) => void | Promise<void>;
  divider?: boolean;
  /** `layout="row"` only. Replaces the label text inside the `<dt>` (key chips, say). `label` still names the row. */
  term?: Snippet;
  /** `layout="row"` only. Replaces the drawn value with arbitrary content. A row with one is never hidden for lacking a value. */
  content?: Snippet;
  /** `layout="row"` only. Draws after the value, inside the `<dd>`. */
  action?: Snippet;
};

export type RecordLabels = {
  edit: (field: string) => string;
  add: (field: string) => string;
  save: string;
  cancel: string;
  search: string;
  noMatch: string;
  saveFailed: string;
  required: string;
};

export const DEFAULT_RECORD_LABELS: RecordLabels = {
  edit: (field) => `Edit ${field}`,
  add: (field) => `Add ${field.toLowerCase()}`,
  save: "Save",
  cancel: "Cancel",
  search: "Search",
  noMatch: "No match",
  saveFailed: "Couldn't save",
  required: "Required",
};

/** Merge a partial label set over the defaults. */
export function resolveLabels(labels?: Partial<RecordLabels>): RecordLabels {
  return labels ? { ...DEFAULT_RECORD_LABELS, ...labels } : DEFAULT_RECORD_LABELS;
}
