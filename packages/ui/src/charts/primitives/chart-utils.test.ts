import { describe, expect, it } from "vite-plus/test";
import { valueTick } from "#src/charts/primitives/chart-utils.js";

describe("valueTick", () => {
  const tick = valueTick((v) => v.toLocaleString("en-US"));

  it("keeps a label of 6 characters or fewer as the formatter wrote it", () => {
    expect(tick(1234)).toBe("1,234");
    expect(tick(12345)).toBe("12,345");
  });

  it("shortens a longer label to compact notation", () => {
    expect(tick(1_000_000)).toBe("1M");
    expect(tick(1_234_567)).toBe("1.2M");
    expect(tick(-123_456)).toBe("-123.5K");
  });

  it("writes a value the same way on both sides of zero", () => {
    expect(tick(-12345)).toBe("-12,345");
  });

  it("keeps the currency sign on a shortened label", () => {
    const money = valueTick((v) => `${v < 0 ? "-" : ""}$${Math.abs(v).toLocaleString("en-US")}`);
    expect(money(-2000)).toBe("-$2,000");
    expect(money(20_000)).toBe("$20K");
    expect(money(-20_000)).toBe("-$20K");
    const euros = valueTick((v) => `${v.toLocaleString("en-US")} €`);
    expect(euros(20_000)).toBe("20K €");
  });

  it("writes every label of an axis one way", () => {
    const money = valueTick((v) => `$${v.toLocaleString("en-US")}`, [0, 10_000]);
    expect([0, 2500, 5000, 10_000].map(money)).toEqual(["$0", "$2.5K", "$5K", "$10K"]);
  });
});
