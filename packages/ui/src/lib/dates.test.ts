import { describe, expect, it } from "vite-plus/test";
import { whenOf } from "#src/work/inbox/inbox-logic.js";
import { todayIso } from "#src/work/dates.js";
import { localDay as timeDay } from "#src/work/time/duration.js";

// The modules that kept their own date names, pinned so the shared helpers can't change a string.
// 10:00 UTC is the same calendar day from Hawaii to Auckland, so whenOf's date holds in any zone.
const NOW = Date.parse("2026-10-23T10:00:00Z");
const ago = (seconds: number) => new Date(NOW - seconds * 1000).toISOString();

describe("relative time", () => {
  it("whenOf says it short, then turns to a date at four weeks", () => {
    expect(whenOf(ago(3 * 3_600), NOW)).toBe("3 hr ago");
    expect(whenOf(ago(86_400), NOW)).toBe("yesterday");
    expect(whenOf(ago(40 * 86_400), NOW)).toBe("13 Sept");
    expect(whenOf(ago(40 * 86_400), NOW, "en-US")).toBe("Sep 13");
    expect(whenOf("Tuesday", NOW)).toBe("Tuesday");
    expect(whenOf("2026-13-45T00:00:00Z", NOW)).toBe("");
  });
});

describe("local day", () => {
  it("reads a date's day in the viewer's zone", () => {
    expect(timeDay(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });

  it("today matches across the modules", () => {
    expect(todayIso()).toBe(timeDay());
  });
});
