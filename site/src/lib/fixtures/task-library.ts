import type { LibraryGroup, LibraryTask } from "@heyramzi/ui/work";

/** An invented agency's library, for the task library demo. */
export const groups: LibraryGroup[] = [
  { id: "client-delivery", label: "Client delivery" },
  { id: "content", label: "Content" },
  { id: "operations", label: "Operations" },
  { id: "engineering", label: "Engineering" },
];

export const tasks: LibraryTask[] = [
  {
    id: "clickup-audit",
    title: "Audit a client's ClickUp",
    owner: "ClickUp consultant",
    lead: "What slows a client down in their ClickUp, each problem proved with a screenshot and given a fix.",
    group: "client-delivery",
    steps: [
      "Before you start",
      "Walkthrough",
      "Steps",
      "Write a finding",
      "Set the priority",
      "What to check",
      "You're done when",
      "Common mistakes",
    ],
    hasSop: true,
  },
  {
    id: "client-onboarding",
    title: "Client onboarding",
    owner: "Ingrid Odell",
    lead: "Starts when the client says yes.",
    group: "client-delivery",
    steps: ["Steps", "Done when", "Common mistakes"],
    hasSop: true,
  },
  {
    id: "workspace-setup",
    title: "Client workspace setup",
    owner: "Tove Linden",
    lead: "Starts when the welcome call is over.",
    group: "client-delivery",
    steps: ["Steps", "Done when", "Common mistakes"],
    hasSop: true,
  },
  {
    id: "automation-build",
    title: "Make.com automation build",
    owner: "Tove Linden builds, Ingrid Odell reviews before it goes live",
    lead: "Starts when the client has approved the workspace.",
    group: "client-delivery",
    steps: ["Steps", "Done when", "Common mistakes"],
    hasSop: true,
  },
  {
    id: "project-closure",
    title: "Project closure",
    owner: "Ingrid Odell and Tove Linden",
    lead: "Starts when the client accepts the last deliverable.",
    group: "client-delivery",
    steps: ["Steps", "Done when"],
    hasSop: true,
  },
  {
    id: "thumbnail",
    title: "Build a thumbnail",
    owner: "Thumbnail designer",
    lead: "3 candidates for one video, built from a decided brief, judged at 320 px rather than at full size.",
    group: "content",
    steps: [
      "Before you start",
      "The wall: 5 frames that worked",
      "What they have in common",
      "Steps",
      "Done when",
      "Where it goes wrong",
      "Where your eye overrules the sheet",
    ],
    hasSop: true,
    skill: "youtube-thumbnail",
  },
  {
    id: "video-edit",
    title: "Cut and deliver a long-form video",
    owner: "Video editor",
    lead: "A cut ready to deliver, with each overlay at the scale the editor chose for it.",
    group: "content",
    steps: [
      "Before you start",
      "Walkthrough",
      "Getting the material out",
      "The layout pack",
      "The asset library",
      "Steps",
      "Done when",
      "Where it goes wrong",
    ],
    hasSop: true,
    skill: "video-edit",
  },
  {
    id: "motion-design",
    title: "Build the motion design",
    owner: "Motion designer",
    lead: "Graphics that carry the idea rather than repeat the sentence, in one unbroken story.",
    group: "content",
    steps: [
      "Before you start",
      "What every clip has to answer",
      "Never set the sentence in type",
      "The through-line is what makes it a story",
      "Flat and alpha",
      "The pace comes from the script",
      "Naming and delivery",
      "Done when",
      "Where it goes wrong",
    ],
    hasSop: true,
    skill: "motion-design",
  },
  {
    id: "b-roll",
    title: "Find and cut the b-roll",
    owner: "Video editor",
    lead: "Footage somebody else shot, cut to 3 seconds, muted and cleared.",
    group: "content",
    steps: [
      "What a borrowed shot buys",
      "The destination decides what may ship",
      "Where to look, in order",
      "The craft rules",
      "Naming and delivery",
      "Done when",
      "Where it goes wrong",
    ],
    hasSop: true,
    skill: "broll",
  },
  {
    id: "weekly-planning",
    title: "Weekly planning",
    owner: "Ingrid Odell",
    lead: "Starts every Monday morning.",
    group: "operations",
    steps: [],
    hasSop: false,
  },
  {
    id: "call-processing",
    title: "Call processing",
    owner: "Whoever ran the call",
    lead: "Starts when a client call ends.",
    group: "operations",
    steps: ["Steps", "Done when"],
    hasSop: true,
    skill: "transcript-to-tasks",
  },
  {
    id: "product-build",
    title: "Product build",
    owner: "The builder and the tech lead",
    lead: "Starts when the product has a planned, numbered board.",
    group: "engineering",
    steps: ["Steps", "Done when", "Common mistakes"],
    hasSop: true,
  },
];

const headingId = (index: number) => `sop-section-${index + 1}`;

export const headingsOf = (task: LibraryTask) =>
  task.steps.map((label, index) => ({ id: headingId(index), label }));

/** The thumbnail SOP, one block per section. */
const thumbnail = [
  `<ul>
    <li><strong>The title is locked.</strong> A thumbnail finishes the sentence the title starts, so it can't come first.</li>
    <li><strong>You have the brief.</strong> It names the viewer, the promise and the object on screen.</li>
    <li>Open the <a href="https://example.com/template">thumbnail template</a> and save a copy under the video's name.</li>
  </ul>`,
  `<p>Look at all 5 before you draw anything. At least 10,000 people saw each one, and all 5 beat the channel's average.</p>
  <figure><img src="/demos/workspace.webp" alt="A bright corridor with glass walls and a sofa" /><figcaption>The room keeps to a single colour, and its empty left third holds the words.</figcaption></figure>
  <p>Then watch a designer build one from start to finish.</p>
  <video controls preload="none" poster="/demos/office.webp"></video>`,
  `<table><thead><tr><th>What</th><th>The rule</th><th>How to check it</th></tr></thead><tbody>
    <tr><td>Words</td><td>3 at most</td><td>Read it aloud in one breath</td></tr>
    <tr><td>Subject</td><td>One, over a third of the frame</td><td>Squint: it's the only shape left</td></tr>
    <tr><td>Contrast</td><td>4.5:1 for the words</td><td>Run the contrast plugin</td></tr>
  </tbody></table>`,
  `<ol>
    <li>Write the promise in one sentence, and cut it to 3 words.</li>
    <li>Sketch 6 layouts at stamp size. Spend 10 minutes, no colour.</li>
    <li>Keep the 3 that differ the most, then build each one:
      <ol><li>place the subject,</li><li>place the words,</li><li>add the background last.</li></ol>
    </li>
    <li>Export each one at 1280 by 720 as <code>video-name_a.png</code>, <code>_b</code> and <code>_c</code>.</li>
    <li>Put all 3 on the video's task and ask for a pick.</li>
  </ol>`,
  `<ul><li>The 3 candidates sit on the video's task.</li><li>You can read each one at 320 px wide on a phone.</li><li>No candidate repeats a word of the title.</li></ul>`,
  `<p><strong>3 versions of one idea.</strong> A new background colour isn't a new candidate. Change the subject or the promise.</p>
  <p><strong>Judging it at full size.</strong> Nobody sees it that big. Zoom out until it's 320 px wide, then decide.</p>`,
  `<blockquote><p>The sheet says one subject. When 2 faces looking at each other tell the story faster, use 2 faces and say why on the task.</p></blockquote>`,
];

/** What every other SOP in the demo is made of, in turn. */
const blocks = [
  `<ol><li>Open the task and read the goal once, out loud.</li><li>Copy the template into the project's folder.</li><li>Fill in the 4 fields at the top.</li><li>Ask the owner for a review before you send anything.</li></ol>`,
  `<ul><li>The file is in the project's folder, under the agreed name.</li><li>The owner has read it and said yes on the task.</li></ul>`,
  `<p><strong>Starting before the client agrees to the brief.</strong> You'll do the work twice. Wait for the yes, then start.</p><p><strong>Keeping a question to yourself.</strong> Ask it on the task, where the next person finds the answer.</p>`,
];

export function sopHtml(task: LibraryTask): string {
  const body = task.id === "thumbnail" ? thumbnail : blocks;
  return task.steps
    .map((step, i) => `<h2 id="${headingId(i)}">${step}</h2>${body[i % body.length]}`)
    .join("\n");
}
