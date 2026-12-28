/** Every word the selection toolbar, the block menu and the slash menu show, so an app can translate them. */
export type EditorLabels = {
  // Blocks
  text: string;
  heading1: string;
  heading2: string;
  heading3: string;
  heading4: string;
  bulletList: string;
  orderedList: string;
  taskList: string;
  quote: string;
  codeBlock: string;
  table: string;
  divider: string;
  image: string;
  youtube: string;
  // Selection toolbar
  formatting: string;
  turnInto: string;
  bold: string;
  italic: string;
  underline: string;
  strike: string;
  code: string;
  link: string;
  linkPlaceholder: string;
  linkInvalid: string;
  applyLink: string;
  removeLink: string;
  // Block menu
  blockMenu: string;
  dragHint: string;
  addBelow: string;
  duplicate: string;
  moveUp: string;
  moveDown: string;
  linkCopied: string;
  copyFailed: string;
  delete: string;
  // Slash menu
  commands: string;
  noResults: string;
  groupBasic: string;
  groupLists: string;
  groupMedia: string;
  groupAdvanced: string;
};

export const EDITOR_LABELS: EditorLabels = {
  text: "Text",
  heading1: "Heading 1",
  heading2: "Heading 2",
  heading3: "Heading 3",
  heading4: "Heading 4",
  bulletList: "Bulleted list",
  orderedList: "Numbered list",
  taskList: "Checklist",
  quote: "Quote",
  codeBlock: "Code block",
  table: "Table",
  divider: "Divider",
  image: "Image",
  youtube: "YouTube video",
  formatting: "Format the selection",
  turnInto: "Turn into",
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strike: "Strikethrough",
  code: "Code",
  link: "Link",
  linkPlaceholder: "Paste a link",
  linkInvalid: "That is not a link.",
  applyLink: "Apply",
  removeLink: "Remove link",
  blockMenu: "Block options",
  dragHint: "Drag to move, click for options",
  addBelow: "Add a block below",
  duplicate: "Duplicate",
  moveUp: "Move up",
  moveDown: "Move down",
  linkCopied: "Link copied",
  copyFailed: "The link was not copied",
  delete: "Delete",
  commands: "Commands",
  noResults: "No results",
  groupBasic: "Basic",
  groupLists: "Lists",
  groupMedia: "Media",
  groupAdvanced: "Advanced",
};
