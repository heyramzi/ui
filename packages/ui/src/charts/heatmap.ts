/** One day of a calendar. A day with no row, or a null value, draws empty. Rows on one day add up. */
export type HeatmapDay = { date: string | Date; value: number | null };

/** One cell of an x by y grid. A pair with no row, or a null value, draws empty. */
export type HeatmapCell = { x: string; y: string; value: number | null };

/** The shades above zero. */
export const HEAT_LEVELS = 4;

/** A placed cell. `level` is null when empty, 0 at zero, then 1 to HEAT_LEVELS. */
export type HeatCell = {
  i: number;
  col: number;
  row: number;
  name: string;
  value: number | null;
  level: number | null;
};

/** Cells run down each column, so one row down is the next point and one column over is `rows` on. */
export type Heatmap = {
  cells: HeatCell[];
  cols: number;
  rows: number;
  rowLabels: string[];
  colLabels: { col: number; text: string }[];
};

const DAY = 864e5;

/** The day's own date at UTC midnight, so no time zone or clock change moves it a column. */
function utcDay(date: string | Date): number {
  const [y, m, d] =
    typeof date === "string"
      ? date.slice(0, 10).split("-").map(Number)
      : [date.getFullYear(), date.getMonth() + 1, date.getDate()];
  return Date.UTC(y, m - 1, d) / DAY;
}

function levelOf(value: number | null, max: number): number | null {
  if (value === null) return null;
  if (value <= 0) return 0;
  return Math.min(HEAT_LEVELS, Math.ceil((value / max) * HEAT_LEVELS));
}

/** Adds up the rows that share a key. A key with only nulls stays null. */
function sums<T extends { value: number | null }>(data: T[], key: (d: T) => string | number) {
  const out = new Map<string | number, number | null>();
  for (const d of data) {
    const k = key(d);
    const before = out.get(k) ?? null;
    out.set(k, d.value === null ? before : (before ?? 0) + d.value);
  }
  return out;
}

const maxOf = (values: Iterable<number | null>) =>
  Math.max(0, ...[...values].filter((v): v is number => v !== null));

/** Weeks across, weekdays down, from the first day to the last. `weekStart` 0 is Sunday. */
export function calendarHeatmap(data: HeatmapDay[], weekStart = 1, locale = "en"): Heatmap {
  if (data.length === 0) return { cells: [], cols: 0, rows: 7, rowLabels: [], colLabels: [] };
  const text = (day: number, options: Intl.DateTimeFormatOptions) =>
    new Date(day * DAY).toLocaleDateString(locale, { ...options, timeZone: "UTC" });

  const byDay = sums(data, (d) => utcDay(d.date));
  const max = maxOf(byDay.values());
  const days = [...byDay.keys()].map(Number);
  const first = Math.min(...days);
  const last = Math.max(...days);
  const offset = (new Date(first * DAY).getUTCDay() - weekStart + 7) % 7;

  const cells: HeatCell[] = [];
  const months: { col: number; text: string }[] = [];
  for (let day = first; day <= last; day++) {
    const i = day - first;
    const col = Math.floor((i + offset) / 7);
    const value = byDay.get(day) ?? null;
    cells.push({
      i,
      col,
      row: (i + offset) % 7,
      name: text(day, { weekday: "short", month: "short", day: "numeric", year: "numeric" }),
      value,
      level: levelOf(value, max),
    });
    if (i === 0 || new Date(day * DAY).getUTCDate() === 1)
      months.push({ col, text: text(day, { month: "short" }) });
  }
  // A month name is about 2 weeks wide, so a first month cut short gives up its name.
  if (months.length > 1 && months[1].col - months[0].col < 3) months.shift();

  // Day 4 was a Monday. Every other row keeps its name, which is all the height has room for.
  const rowLabels = Array.from({ length: 7 }, (_, row) => {
    const weekday = (row + weekStart) % 7;
    return weekday % 2 === 1 ? text(3 + weekday, { weekday: "short" }) : "";
  });
  return { cells, cols: cells[cells.length - 1].col + 1, rows: 7, rowLabels, colLabels: months };
}

/** Every x across and every y down, in the order the data names them. */
export function gridHeatmap(data: HeatmapCell[]): Heatmap {
  const xs = [...new Set(data.map((d) => d.x))];
  const ys = [...new Set(data.map((d) => d.y))];
  const at = (x: string, y: string) => xs.indexOf(x) * ys.length + ys.indexOf(y);
  const values = sums(data, (d) => at(d.x, d.y));
  const max = maxOf(values.values());
  const cells = xs.flatMap((x, col) =>
    ys.map((y, row) => {
      const i = col * ys.length + row;
      const value = values.get(i) ?? null;
      return { i, col, row, name: `${y}, ${x}`, value, level: levelOf(value, max) };
    }),
  );
  return {
    cells,
    cols: xs.length,
    rows: ys.length,
    rowLabels: ys,
    colLabels: xs.map((text, col) => ({ col, text })),
  };
}
