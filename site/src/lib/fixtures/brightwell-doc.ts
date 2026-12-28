/** Documents Brightwell Studio could have written, as Tiptap JSON, for the editor pages. */
type Node = Record<string, unknown>;
type Inline = string | Node;

const text = (value: string, ...marks: Node[]): Node => ({
  type: "text",
  text: value,
  ...(marks.length > 0 && { marks }),
});
const inline = (parts: Inline[]): Node[] =>
  parts.map((part) => (typeof part === "string" ? text(part) : part));

const bold = (value: string) => text(value, { type: "bold" });
const code = (value: string) => text(value, { type: "code" });
const link = (value: string, href: string) => text(value, { type: "link", attrs: { href } });

const p = (...parts: Inline[]): Node => ({ type: "paragraph", content: inline(parts) });
const h = (level: number, value: string): Node => ({
  type: "heading",
  attrs: { level },
  content: [text(value)],
});
const li = (...content: Node[]): Node => ({ type: "listItem", content });
const ul = (...content: Node[]): Node => ({ type: "bulletList", content });
const ol = (...content: Node[]): Node => ({ type: "orderedList", attrs: { start: 1 }, content });
const todo = (checked: boolean, ...content: Node[]): Node => ({
  type: "taskItem",
  attrs: { checked },
  content,
});
const todos = (...content: Node[]): Node => ({ type: "taskList", content });
const row = (type: "tableHeader" | "tableCell", ...cells: string[]): Node => ({
  type: "tableRow",
  content: cells.map((cell) => ({ type, content: [p(cell)] })),
});
const doc = (...content: Node[]): Node => ({ type: "doc", content });

/** Every block the full preset holds, in a plan somebody would really keep. */
export const launchPlan = doc(
  h(1, "Website launch plan"),
  p(
    "The new Hartley Dental site goes live on ",
    bold("Tuesday 19 January"),
    ". This page holds what is left to do, who does it, and how we go back if something breaks. The ",
    link("launch day steps", "#launch-day"),
    " are at the end.",
  ),
  h(2, "Where we stand"),
  ul(
    li(p("The client approved all 14 pages on Thursday.")),
    li(
      p("Two things still wait on them:"),
      ul(li(p("the photos of the new clinic")), li(p("the opening hours for the bank holidays"))),
    ),
    li(p("The booking form sends to ", code("bookings@hartley.example"), " and passed its test.")),
  ),
  h(2, "Before launch"),
  todos(
    todo(true, p("Move the domain to the new host")),
    todo(
      false,
      p("Check every page on a phone"),
      todos(todo(true, p("Home and treatments")), todo(false, p("Booking form"))),
    ),
    todo(false, p("Send Priya the training video")),
  ),
  p("This photo of the waiting area opens the home page:"),
  {
    type: "image",
    attrs: { src: "/demos/workspace.webp", alt: "A bright corridor with glass walls and a sofa" },
  },
  h(2, "Who does what"),
  {
    type: "table",
    content: [
      row("tableHeader", "Task", "Owner", "Due"),
      row("tableCell", "Redirect the old pages", "Maya", "Friday 15 January"),
      row("tableCell", "Final read of the copy", "Tom", "Monday 18 January"),
      row("tableCell", "Switch the domain", "Maya", "Tuesday 19 January"),
    ],
  },
  {
    type: "blockquote",
    content: [p("Patients call when the site is down, so launch before 8:00.")],
  },
  p("Priya asked for this on the first call. We hold the launch by a day if we miss that hour."),
  { type: "horizontalRule" },
  h(2, "Launch day"),
  ol(
    li(p("Take a backup of the old site.")),
    li(p("Point the domain at the new host.")),
    li(p("Book a test appointment, then cancel it.")),
  ),
  h(3, "If something breaks"),
  p("Maya puts the old site back with one command. It takes about two minutes."),
  {
    type: "codeBlock",
    attrs: { language: "bash" },
    content: [text("cd hartley-site\n./restore.sh --from backup-19-jan")],
  },
);

export const callNotes = doc(
  h(2, "Call with Priya"),
  p("She likes the new home page and wants the phone number ", bold("higher up"), "."),
  todos(
    todo(true, p("Move the phone number into the header")),
    todo(false, p("Send her the new version by Friday")),
  ),
);

export const handover = doc(
  h(2, "How to edit your site"),
  p("Sign in, open a page and click the words you want to change."),
  todos(
    todo(true, p("We gave you an account")),
    todo(false, p("Change your password the first time you sign in")),
  ),
  { type: "blockquote", content: [p("Every change is saved as a draft until you publish it.")] },
);

export const scopeNote = doc(
  p("Call Priya about the ", bold("revised scope"), " before Friday."),
  ul(li(p("Two more pages, for the new clinic")), li(p("No change to the launch date"))),
  todos(todo(true, p("Send the updated quote")), todo(false, p("Book the handover session"))),
);

export const projectName = doc(p("Hartley Dental website"));
