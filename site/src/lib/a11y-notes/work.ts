import type { A11yNote } from "#lib/a11y-notes.js";

export const workNotes: Record<string, A11yNote> = {
  // Blocks: Work
  "status-dot": {
    notes: [
      "The dot is hidden from screen readers and takes no label. Print the status word beside it, as the demo does.",
      "With reduced motion on, the pop, fill and tick don't animate.",
    ],
  },
  "status-badge": {
    notes: [
      "The badge is plain text, so a screen reader reads its label.",
      "A status icon before the label is hidden from screen readers, since the label says the same.",
      'With busy set, the spinner is hidden and the label reads with ", working" after it. busyLabel changes the word.',
    ],
  },
  "status-icon": {
    notes: [
      "The icon is hidden from screen readers, so print the status word beside it.",
      'Alone, with no word beside it, pass label, like label="Passed", and it reads as an image with that name.',
      "A status without an icon falls back to the dot, named the same way.",
    ],
  },
  "work-parts": {
    notes: [
      'GroupHead\'s plus button is named by the add label and the group, like "Add: In progress".',
      "PropertyRow is a group named by its label, so the value is read with its label even where a narrow row hides it.",
      "WorkCard and WorkWell take no focus. Put a button or a link in a card that opens something.",
    ],
  },
  "task-list": {
    keys: [
      { keys: ["Tab"], does: "Moves through each group's fold and add buttons, then its rows." },
      { keys: ["Space", "Enter"], does: "On a fold button, folds or opens the group." },
      {
        keys: ["Alt+ArrowDown"],
        does: "Moves the focused row to the next group down that takes it. Focus stays on the row.",
      },
      {
        keys: ["Alt+ArrowUp"],
        does: "Moves the focused row to the next group up that takes it. Focus stays on the row.",
      },
      {
        keys: ["Alt+Shift+ArrowDown", "Alt+Shift+ArrowUp"],
        does: "Moves the focused row one place down or up in its group, when the list has boardOrder.",
      },
    ],
    notes: [
      "A group is a section with a list of rows inside. The fold button reports open or closed.",
      "In manual order a moved row lands at the end of its new group. A folded group opens when a row moves into it.",
      'Every move, by key, mouse or touch, ends with a live region saying where the row is now, like "Moved to Done, 2 of 4". movedLabel changes the words. A move you refuse says nothing, so say why yourself.',
      "A row is named by its own text, or by getLabel. The move hint is its description, and moveHint changes it.",
      "A folded group's rows leave the Tab order and aren't read out.",
      "With draggable off, rows take no focus and the move keys are off.",
      "With reduced motion on, rows, folds and the drop line don't animate.",
    ],
  },
  "task-library": {
    keys: [
      {
        keys: ["Tab"],
        does: "Moves from the search box through the tasks, then into the open document.",
      },
      { keys: ["Enter"], does: "On a task, opens its page." },
    ],
    notes: [
      "The list is a navigation landmark, and each group is a list named by its label. The open task's link carries aria-current.",
      "Each task is a link, so it opens in a new tab and the browser's back returns to the last one.",
      "A search reads out how many tasks it found.",
      "On a phone the list and the document take turns, and the pane that's away leaves the Tab order.",
      "With reduced motion on, the document still fades in and nothing slides.",
    ],
  },
  "kanban-board": {
    keys: [
      { keys: ["Tab"], does: "Moves through each column's buttons and cards in order." },
      {
        keys: ["Alt+ArrowRight"],
        does: "Moves the focused card to the next column that takes it. Focus stays on the card.",
      },
      {
        keys: ["Alt+ArrowLeft"],
        does: "Moves the focused card to the previous column that takes it. Focus stays on the card.",
      },
      {
        keys: ["Alt+ArrowDown", "Alt+ArrowUp"],
        does: "Moves the focused card one place down or up in its column, when the board has boardOrder.",
      },
      { keys: ["Space", "Enter"], does: "On a card, selects it when the board has onSelect." },
    ],
    notes: [
      'Every move, by key, mouse or touch, ends with a live region saying where the card is now, like "Moved to Done, 2 of 4". movedLabel changes the words. A move you refuse says nothing, so say why yourself.',
      "Hidden columns and columns that refuse the card are skipped. In manual order the card lands at the end, or at the top of a capped column.",
      "A column is a region named after it, and its cards form a list.",
      "A card is named by its own text, or by getLabel. The move hint is its description, and moveHint changes it.",
      'Cards past the limit sit in a fold that can\'t be reached while shut. "Show N more" opens it.',
      "With reduced motion on, cards, folds and columns don't animate.",
    ],
  },
  "task-gantt": {
    keys: [
      { keys: ["Tab"], does: "Moves through the fold buttons and the bars." },
      { keys: ["ArrowLeft", "ArrowRight"], does: "Moves the focused bar a day earlier or later." },
      { keys: ["Shift+ArrowRight"], does: "Moves the bar's end a day later, so the task grows." },
      {
        keys: ["Shift+ArrowLeft"],
        does: "Moves the bar's end a day earlier, never before its start.",
      },
      { keys: ["Space", "Enter"], does: "Selects the focused bar, milestone flag or summary bar." },
    ],
    notes: [
      "A bar is a button named by the task's title and dates, plus a hint about the arrow keys when the chart is editable.",
      "Without onDatesChange the arrow keys do nothing and the chart is read only. With no onSelect either, a bar is an image and takes no focus.",
      "No key moves a bar's start alone. Move the bar, then fix its end with Shift.",
      "Milestone flags and a parent's summary bar can be selected but not moved.",
      'After an arrow key or a drag, a live region reads the new dates, like "Now Nov 5 to Nov 9, 5 days". movedLabel changes the words. Focus stays on the bar.',
      "With reduced motion on, bars, tips and folds don't animate.",
    ],
  },
  "workload-view": {
    keys: [
      { keys: ["Tab"], does: "Moves through the hours, the tasks and their plan buttons." },
      {
        keys: ["Space", "Enter"],
        does: "On a plan button, opens the card that picks a person and a day.",
      },
      { keys: ["ArrowLeft", "ArrowRight"], does: "In the card, moves between the days." },
      { keys: ["Esc"], does: "Closes the card and returns focus to its plan button." },
    ],
    notes: [
      "Every drag has a plan button that does the same: tasks in the tray and in a day, on touch too.",
      "A task planned from the tray sends the focus to the next one waiting. A task moved in the week keeps it.",
      'A live region reads each move, like "Homepage copy planned for Priya Shah, Tuesday, October 20". The planned and unplanned labels change the words.',
      "A move that fails to save goes back, and an alert offers to try again.",
      "A person is a region named with their total, and each of their days is a group named with its date and load.",
      "Over capacity is always written out. The red only repeats it.",
      "With reduced motion on, tasks, folds and the tray don't animate.",
    ],
  },
  "side-panel": {
    keys: [
      { keys: ["Tab"], does: "Moves focus to the next control inside the panel." },
      { keys: ["Shift+Tab"], does: "Moves focus to the previous control inside the panel." },
      { keys: ["Esc"], does: "Closes the panel and returns focus to what opened it." },
    ],
    notes: [
      "It's a dialog named by its title and described by its description.",
      "On open, focus goes to the panel itself, or to the first field when a text field comes first.",
      "Tab can't leave the panel while it's open.",
      'The close button is named "Close", or by closeLabel. Open-in links open a new tab and are named by their label.',
    ],
  },
  thread: {
    keys: [
      { keys: ["Tab"], does: "Moves through each comment's buttons, then the composer." },
      { keys: ["Cmd+Enter", "Ctrl+Enter"], does: "Sends the comment, reply or edit from its box." },
      { keys: ["Esc"], does: "In a reply or edit box, cancels it." },
    ],
    notes: [
      "The thread is a section named by its title. Comments are a list, with replies nested under them.",
      "Resolve, edit and delete show on hover, or as soon as focus enters the comment.",
      "Opening a reply or an edit puts focus in its box.",
      "Save, Cancel and Esc return focus to Edit. Closing or sending a reply returns it to Reply.",
      "After a delete or a resolve, focus goes to the next comment, or the one before when it was the last.",
      "A comment that arrives while the thread is open is read out, and a send that fails is an alert.",
      'Resolve and "Show resolved" are toggles that report pressed.',
      "An agent's name is followed by a hidden word saying it's an agent.",
    ],
  },
  "threaded-inbox": {
    keys: [
      { keys: ["j"], does: "Opens the next thread and focuses its row." },
      { keys: ["k"], does: "Opens the previous thread and focuses its row." },
      { keys: ["u"], does: "Marks the open thread read, or unread." },
      { keys: ["Alt+U"], does: "Marks every thread read." },
      { keys: ["h"], does: "Opens the snooze choices, or brings a snoozed thread back." },
      {
        keys: ["1", "2", "3"],
        does: "With snooze open, snoozes for 3 hours, until 9:00 tomorrow or until 9:00 next Monday.",
      },
      { keys: ["Esc"], does: "Closes the snooze choices." },
      { keys: ["Shift+S"], does: "Unfollows the open thread." },
      {
        keys: ["Backspace"],
        does: "Clears the open thread and opens the next one. A thread waiting on a decision stays.",
      },
      { keys: ["Shift+Backspace"], does: "Clears every thread that's read and waits on nothing." },
      {
        keys: ["a", "d", "s", "e"],
        does: "On a pending proposal: approve, decline, steer or edit the draft.",
      },
    ],
    notes: [
      "The keys work only while focus is inside the inbox, and never while you type in a field.",
      "A key does nothing unless the host passes its handler, like onReadAll for Alt+U or onClear for Backspace.",
      "The buttons announce their keys through aria-keyshortcuts.",
      "Threads are a list, and the open row reports itself as current.",
      "When the open thread leaves, focus goes to the one that takes its place. An entry for another thread is read out.",
      "The key hints under the inbox are hidden on a phone.",
    ],
  },
};
