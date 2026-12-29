import type { WorkloadPerson, WorkloadTask } from "@heyramzi/ui/work";
import { addDays, dayNumber } from "@heyramzi/ui/work";

/** The Monday of a day's week. Day 4 of 1970 was the first Monday. */
export function mondayOf(day: string): string {
  return addDays(day, -((((dayNumber(day) - 4) % 7) + 7) % 7));
}

export const workdays = (monday: string): string[] =>
  [0, 1, 2, 3, 4].map((offset) => addDays(monday, offset));

export const team: WorkloadPerson[] = [
  { id: "priya", name: "Priya Shah", capacityMinutes: 35 * 60 },
  { id: "tom", name: "Tom Becker", capacityMinutes: 35 * 60 },
  { id: "ines", name: "Inès Laurent", capacityMinutes: 28 * 60 },
  { id: "marcus", name: "Marcus Oyelaran", capacityMinutes: 35 * 60 },
  { id: "hana", name: "Hana Kobayashi", capacityMinutes: 21 * 60 },
];

type Row = [
  title: string,
  context: string,
  personId: string | null,
  hours: number | null,
  /** Offsets from Monday. The hours are shared out evenly over them. */
  days?: number[],
];

const planned: Row[] = [
  ["Homepage wireframes", "Harbour Coffee site", "priya", 12, [0, 1]],
  ["Brand kickoff call", "Fieldnotes rebrand", "priya", 1.5, [0]],
  ["Moodboard for the packaging", "Fieldnotes rebrand", "priya", 5, [2]],
  ["Checkout screens, second round", "Lumen Bikes shop", "priya", 6.5, [3]],
  ["Review the icon set", "Lumen Bikes shop", "priya", 1, [3]],
  ["Send the wireframes for sign-off", "Harbour Coffee site", "priya", 1, [4]],
  ["Product page template", "Lumen Bikes shop", "tom", 16, [0, 1]],
  ["Fix the cart on iPhone", "Lumen Bikes shop", "tom", 3, [1]],
  ["Stripe webhooks", "Lumen Bikes shop", "tom", 7, [2]],
  ["Move the blog to the new CMS", "Orchard Legal", "tom", 9, [3]],
  ["Weekly deploy", "Harbour Coffee site", "tom", 1, [3]],
  ["Speed pass on the homepage", "Orchard Legal", "tom", 5, [4]],
  ["Newsletter, January issue", "Harbour Coffee retainer", "ines", 4, [0]],
  ["Interview the head roaster", "Harbour Coffee retainer", "ines", 1.5, [1]],
  ["Case study draft", "Orchard Legal", "ines", 5, [2, 3]],
  ["Product descriptions", "Lumen Bikes shop", "ines", null, [3]],
  ["Launch plan", "Lumen Bikes shop", "marcus", 3, [0]],
  ["Client check-in", "Orchard Legal", "marcus", 1, [1]],
  ["Client check-in with the founders", "Fieldnotes rebrand", "marcus", 1, [1]],
  ["Scope the second phase", "Orchard Legal", "marcus", 2, [1]],
  ["Ad account handover", "Lumen Bikes shop", "marcus", 1, [1]],
  ["Budget review", "Harbour Coffee retainer", "marcus", 1, [1]],
  ["Quarterly report", "Harbour Coffee retainer", "marcus", 6, [3, 4]],
  ["Photo shoot on site", "Harbour Coffee site", null, 6, [4]],
];

const waiting: [row: Row, overdue: boolean][] = [
  [["Reply to the accessibility audit", "Orchard Legal", "tom", 3], true],
  [["Invoice for the December retainer", "Harbour Coffee retainer", "marcus", 0.5], true],
  [["Fix the cookie banner in Safari", "Fieldnotes rebrand", null, 1], true],
  [["Email signature templates", "Fieldnotes rebrand", "priya", 2], false],
  [["Set up the review requests", "Lumen Bikes shop", "hana", 1.5], false],
  [
    [
      "Translate the checkout into German and check every error message",
      "Lumen Bikes shop",
      "ines",
      4,
    ],
    false,
  ],
  [["Redirect map for the old site", "Orchard Legal", "tom", 2.5], false],
  [["Shortlist two photographers", "Harbour Coffee site", null, null], false],
  [["Business card proofs", "Fieldnotes rebrand", "priya", 1], false],
  [["Tracking plan", "Lumen Bikes shop", "hana", 3], false],
];

const taskOf = (
  [title, context, personId, hours, offsets = []]: Row,
  id: string,
  monday: string,
): WorkloadTask => ({
  id,
  title,
  context,
  personId,
  estimateMinutes: hours === null ? null : hours * 60,
  days: offsets.map((offset) => ({
    date: addDays(monday, offset),
    minutes: ((hours ?? 0) * 60) / offsets.length,
  })),
});

/** A week somebody has planned: one person over, one with nothing. */
export const plannedWeek = (monday: string): WorkloadTask[] => [
  ...planned.map((row, i) => taskOf(row, `p${i}`, monday)),
  ...waiting.map(([row, overdue], i) => ({ ...taskOf(row, `w${i}`, monday), overdue })),
];

const CLIENTS = [
  "Harbour Coffee site",
  "Fieldnotes rebrand",
  "Lumen Bikes shop",
  "Orchard Legal",
  "Northside Dental",
  "Tidewater Yoga",
  "Pike and Sons",
  "Saffron Kitchen",
  "Atlas Movers",
  "Juniper Books",
  "Bluebird Nursery",
  "Copperline Cycles",
  "Meridian Tax",
];
const JOBS = [
  "Write the project brief",
  "Collect the logins",
  "Homepage copy",
  "Set up the analytics",
  "Review the contract",
  "Kickoff call notes",
  "Colour and type choices",
  "Contact form test",
  "Send the first invoice",
  "Handover checklist and a recorded walkthrough",
];
const HOLDERS = ["priya", "tom", null, "marcus", "ines", "tom", "marcus", "priya", null, "hana"];

/** Day one: 130 tasks to plan, 5 with a date, not one estimate. */
export function freshStart(monday: string): WorkloadTask[] {
  const dated: Row[] = [
    ["Kickoff call", "Northside Dental", "marcus", null, [1]],
    ["Menu photos", "Saffron Kitchen", "priya", null, [1]],
    ["DNS switch", "Meridian Tax", "tom", null, [2]],
    ["Send the proposal", "Atlas Movers", "marcus", null, [3]],
    ["Print deadline", "Juniper Books", null, null, [4]],
  ];
  const pile = CLIENTS.flatMap((client, c) =>
    JOBS.map((job, j): WorkloadTask => ({
      id: `f${c}-${j}`,
      title: job,
      context: client,
      personId: HOLDERS[(c * 3 + j) % HOLDERS.length],
      estimateMinutes: null,
      days: [],
      overdue: (c * JOBS.length + j) % 7 === 3,
    })),
  );
  return [...dated.map((row, i) => taskOf(row, `d${i}`, monday)), ...pile];
}
