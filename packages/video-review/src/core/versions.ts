/** The finals a local studio kept, one numbered version each: `GET /p/<id>/versions` and `{ restore: n }` back. */

export type Version = {
  n: number;
  /** ISO time the final landed. */
  at: string;
  summary: string;
  changes: string[];
  file: string;
  /** The media route that plays it, range requests included. */
  url: string;
};

export const versionsRoute = (id: string): string => `/p/${encodeURIComponent(id)}/versions`;

function isVersion(value: unknown): value is Version {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Partial<Record<keyof Version, unknown>>;
  return (
    typeof row.n === "number" &&
    typeof row.at === "string" &&
    typeof row.url === "string" &&
    typeof row.summary === "string"
  );
}

/** Newest first. A host without the route (a client tool, Shorts OS) answers none. */
export async function loadVersions(id: string): Promise<Version[]> {
  try {
    const response = await fetch(versionsRoute(id), { headers: { accept: "application/json" } });
    if (!response.ok) return [];
    const body = (await response.json()) as { versions?: unknown };
    return Array.isArray(body.versions)
      ? body.versions.filter(isVersion).map((v) => ({ ...v, changes: v.changes ?? [] }))
      : [];
  } catch {
    return [];
  }
}

export type RestoreResult = { ok: true } | { ok: false; busy: boolean; error: string };

/** Copies vN back as the final. 409 means a final is rendering and would overwrite it. */
export async function restoreVersion(id: string, n: number): Promise<RestoreResult> {
  try {
    const response = await fetch(versionsRoute(id), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ restore: n }),
    });
    if (response.ok) return { ok: true };
    if (response.status === 409)
      return { ok: false, busy: true, error: "A final is rendering. Restore once it's done." };
    if (response.status === 404)
      return { ok: false, busy: false, error: `v${n} isn't on disk anymore.` };
    return { ok: false, busy: false, error: `Couldn't restore v${n}. Try again.` };
  } catch {
    return { ok: false, busy: false, error: "Couldn't reach the studio." };
  }
}

const WHEN = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

/** "7 Dec, 12:37" in the reader's locale. */
export const versionDate = (at: string): string => {
  const date = new Date(at);
  return Number.isNaN(date.getTime()) ? "" : WHEN.format(date);
};
