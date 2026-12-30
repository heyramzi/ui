import type { A11yNote } from "#lib/a11y-notes.js";

export const componentNotes: Record<string, A11yNote> = {
  // Components: Actions
  button: {
    keys: [{ keys: ["Space", "Enter"], does: "Presses the button." }],
    notes: [
      "With href it renders a link, so only Enter follows it.",
      "A disabled link leaves the Tab order and reports itself as disabled.",
      "An icon-only button has no text, so give it an aria-label.",
    ],
  },
  "copy-button": {
    keys: [{ keys: ["Space", "Enter"], does: "Copies the value." }],
    notes: [
      'The button\'s name comes from label, and it\'s "Copy" by default. Say what gets copied, like "Copy invite link".',
      "When the copy lands, a polite live region reads out copiedLabel. When it fails, the region reads out failedLabel.",
      'In a long list of these, announce="name" swaps the button\'s name to copiedLabel and skips the live region.',
      "Inside a clickable row or card, the press copies and doesn't open the row.",
    ],
  },
  "success-check": {
    keys: [],
    notes: [
      'A screen reader skips it, so put the result in words beside it, like "Saved".',
      "When the words replace a form, move focus to them or put them in a live region.",
      "With reduced motion on, the finished check is there at once.",
    ],
  },
  "hold-to-confirm": {
    keys: [
      {
        keys: ["Space", "Enter"],
        does: "Hold to fill the button. It confirms when the fill reaches the end, 800 ms by default.",
      },
    ],
    notes: [
      "Letting go early, or focus leaving the button, cancels and empties the fill.",
      'Nothing announces the fill, so write the label as the instruction, like "Hold to delete".',
      "A screen reader's activate can't hold. Its first press arms the button and reads out \"Press again to confirm\". A second press within 5 seconds confirms.",
      "With reduced motion on, the fill still tracks the hold. Letting go empties it at once.",
    ],
  },
  toggle: {
    keys: [{ keys: ["Space", "Enter"], does: "Turns the toggle on or off." }],
    notes: [
      "It's a button that reports pressed or not pressed.",
      'An icon-only toggle needs an aria-label that names the thing it turns on, like "Bold".',
    ],
  },
  "toggle-group": {
    keys: [
      { keys: ["Tab"], does: "Moves focus into the group, then out of it. The group is one stop." },
      { keys: ["ArrowRight"], does: "Moves focus to the next item." },
      { keys: ["ArrowLeft"], does: "Moves focus to the previous item." },
      { keys: ["Home"], does: "Moves focus to the first item." },
      { keys: ["End"], does: "Moves focus to the last item." },
      { keys: ["Space", "Enter"], does: "Turns the focused item on or off." },
    ],
    notes: [
      'With type="single" each item is a radio that reports checked. With type="multiple" each one reports pressed.',
      "Focus loops from the last item back to the first unless loop is false.",
      "Arrow keys only move focus. Nothing changes until you press Space or Enter.",
    ],
  },
  "theme-toggle": {
    keys: [{ keys: ["Space", "Enter"], does: "Switches the theme." }],
    notes: [
      'The name says what a press does, like "Switch to dark mode". With mode set, it reads "Theme: dark". label replaces both.',
      'The slide variant is a switch named "Dark mode" that reports on in dark and off in light. label replaces the name.',
      "With reduced motion on, the theme changes at once with no circular wipe, and the slide variant's thumb jumps.",
    ],
  },

  // Components: Feedback
  alert: {
    notes: [
      'Alert has role="alert", so a screen reader reads it out as soon as it appears.',
      "For a message that's on the page from the start, pass role=\"status\" or role={undefined} so it isn't read out of turn.",
    ],
  },
  progress: {
    notes: [
      "It's a progressbar that reports its value and max.",
      'Give it an aria-label that says what\'s loading, like "Upload". It has no name of its own.',
      "With reduced motion on, the fill jumps to each new value.",
    ],
  },
  spinner: {
    notes: [
      "It's a status named \"Loading\". Pass aria-label to say what's loading.",
      "With reduced motion on, it fades in and out in place.",
    ],
  },
  sonner: {
    keys: [
      { keys: ["Alt+T"], does: "Moves focus to the toasts and spreads the stack open." },
      { keys: ["Esc"], does: "With focus in the toasts, folds the stack back." },
    ],
    notes: [
      'Toasts sit in a polite live region named "Notifications", so each new one is read out.',
      "The type icons are hidden from screen readers. Say success or failure in the message itself.",
    ],
  },
  "filter-chip": {
    keys: [
      {
        keys: ["Space", "Enter"],
        does: "Clears the filter and moves focus to the control beside it.",
      },
    ],
    notes: [
      'Its name is clearLabel, "Clear" and the label by default. Keep the label in your own.',
      "With pressed set it's a toggle: it reports pressed or not pressed, and focus stays on it.",
    ],
  },

  // Components: Data display
  avatar: {
    notes: [
      "With name, the avatar is hidden from screen readers. Put the name in text beside it, or name the control it sits in.",
      "Give the image an alt. When it fails to load, the fallback text is what a screen reader reads.",
    ],
  },
  flag: {
    notes: [
      "The flag is hidden from screen readers by default, because the country name sits beside it.",
      'Shown alone, pass label="Japan" and it becomes an image with that name.',
    ],
  },
  "tag-chip": {
    keys: [{ keys: ["Space", "Enter"], does: "On the remove button, removes the tag." }],
    notes: ['The remove button is named by removeLabel. Name the tag in it, like "Remove design".'],
  },
  "list-row": {
    keys: [
      { keys: ["Space", "Enter"], does: "Presses the row. A row with href takes Enter alone." },
    ],
    notes: [
      "It's a link with href, a button with onclick, and plain text with neither.",
      "active reports the row as current, pressed reports it pressed or not, and expanded reports it open or closed.",
      "The end slot is read as part of the row's name, so keep a button out of it. Put one beside the row.",
      "With density roomy or on a touch screen the row is 44px tall.",
    ],
  },
  "code-block": {
    keys: [
      { keys: ["Tab"], does: "Moves focus to the code, then to the copy button." },
      {
        keys: ["ArrowLeft", "ArrowRight"],
        does: "With the code focused, scrolls a long line sideways.",
      },
    ],
    notes: [
      "The code area takes focus so a keyboard can scroll it. Its focus ring is drawn inside the frame, so a clipping wrapper can't hide it.",
      'The copy button is the kit\'s copy button, named "Copy" and announcing "Copied".',
    ],
  },
  table: {
    keys: [
      {
        keys: ["Tab"],
        does: "Moves focus to a table that is wider than its box, then to the controls in its cells.",
      },
      { keys: ["ArrowLeft", "ArrowRight"], does: "With the table focused, scrolls it sideways." },
    ],
    notes: [
      "A table that fits takes no focus. One that scrolls is read out with its caption or its aria-label.",
    ],
  },
  "contact-sheet": {
    keys: [
      { keys: ["Space", "Enter"], does: "Opens the slide full size." },
      {
        keys: ["ArrowRight", "ArrowLeft"],
        does: "In the viewer, goes to the next or previous slide.",
      },
      { keys: ["Home", "End"], does: "In the viewer, goes to the first or last slide." },
      {
        keys: ["Esc"],
        does: "Closes the viewer. Focus lands on the tile of the slide you saw last.",
      },
    ],
    notes: [
      "The viewer is a dialog: Tab stays inside it, and the page behind doesn't scroll.",
      'Each move is read out, like "Slide 3 of 7".',
      "On a touch screen every download button stays in view, and a finger swipes the slides.",
      "A slide that can't load says so and offers to try again.",
    ],
  },
  "table-view": {
    keys: [
      {
        keys: ["Tab"],
        does: "Moves focus to the next sort button, row link, row button, checkbox or control in a cell.",
      },
      { keys: ["Enter"], does: "On a row link, opens the row." },
      {
        keys: ["Space", "Enter"],
        does: "On a row button, opens the row. On a sort button, sorts. On a group header, folds or unfolds the group.",
      },
      { keys: ["Space"], does: "On a row's checkbox, selects the row." },
      {
        keys: ["Shift+F10", "ContextMenu"],
        does: "On a row with a menu, or anything focused inside it, opens the row menu.",
      },
    ],
    notes: [
      "With rowHref, each row has one link named by its first column, or by rowLabel.",
      "With onRowClick and no rowHref, each row has one button with the same name, laid over the row.",
      'Row checkboxes are named "Select" plus the row\'s name. The header checkbox selects every row.',
      "A sortable column head holds a button, and the head reports ascending or descending.",
      "The table is named by label and reports busy while loading.",
      "A row button that shows a subRow says whether it is open.",
      "A row menu also opens on right-click or a long press. A row with no link or button of its own takes focus itself, so the keys reach it.",
      "Pagination names its 2 buttons with previousLabel and nextLabel.",
    ],
  },

  // Components: Layout
  accordion: {
    keys: [
      { keys: ["Space", "Enter"], does: "Opens or closes the focused section." },
      { keys: ["Tab"], does: "Moves focus to the next trigger, or into an open section." },
      { keys: ["ArrowDown"], does: "Moves focus to the next trigger." },
      { keys: ["ArrowUp"], does: "Moves focus to the previous trigger." },
      { keys: ["Home"], does: "Moves focus to the first trigger." },
      { keys: ["End"], does: "Moves focus to the last trigger." },
    ],
    notes: [
      "A trigger is a button that reports open or closed and points at its section.",
      "Focus loops from the last trigger back to the first unless loop is false.",
    ],
  },
  collapsible: {
    keys: [{ keys: ["Space", "Enter"], does: "Opens or closes the content." }],
    notes: ["The trigger is a button that reports open or closed and points at the content."],
  },
  "scroll-area": {
    notes: [
      "The content scrolls natively, so the wheel, touch and a focused element inside all scroll it.",
      "Tab reaches the box that scrolls. The arrow keys scroll it from there.",
      "Give it an aria-label. A screen reader says it when the box takes the focus.",
    ],
  },
};
