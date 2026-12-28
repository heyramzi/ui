/** Fades a label with its control, wherever the control sits in the field: beside the words, or in a
 * choice card. A card itself keeps its edge, and the title inside it fades. The hint stays readable,
 * since it says why. `data-disabled` on the field still works, and an app's opacity wins. */
export const FIELD_FADE =
  "[:where([data-slot=field]:has(:disabled):not(:has(:enabled))_&:not(:has(>[data-slot=field])))]:opacity-50";
