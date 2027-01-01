import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import {
  BRAND_COLOR_VARS,
  applyBrand,
  brandCss,
  brandStyle,
  brandVars,
  defineBrand,
} from "#src/brand/index.js";
import { contrastOf, DARK_TEXT, LIGHT_TEXT } from "#src/brand/contrast.js";

const TOKENS = join(import.meta.dirname, "..", "tokens");
const palette = readFileSync(join(TOKENS, "palette.css"), "utf8");

describe("brandVars", () => {
  it("sets only the roles a brand names", () => {
    const brand = defineBrand({ colors: { brand: "oklch(0.5 0.2 272)", signal: "#f0503d" } });
    expect(brandVars(brand)).toEqual({
      "--brand": "oklch(0.5 0.2 272)",
      "--brand-signal": "#f0503d",
    });
  });

  it("maps fonts and extra properties", () => {
    const brand = defineBrand({
      colors: { brand: "red" },
      fonts: { sans: '"Satoshi", system-ui', mono: "ui-monospace" },
      vars: { "--logo-height": "24px" },
    });
    expect(brandVars(brand)).toEqual({
      "--brand": "red",
      "--font-sans": '"Satoshi", system-ui',
      "--font-mono": "ui-monospace",
      "--logo-height": "24px",
    });
  });

  it("refuses a value that would break out of its declaration", () => {
    expect(() => brandVars({ colors: { brand: "red; } body { display: none" } })).toThrow(
      /--brand/,
    );
  });
});

describe("the key button's text", () => {
  const textOn = (primary: string) => {
    const vars = brandVars({ colors: { brand: "red", primary, primaryOnDark: primary } });
    expect(vars["--brand-primary-foreground-on-dark"]).toBe(vars["--brand-primary-foreground"]);
    return vars["--brand-primary-foreground"];
  };

  it.each([
    ["#fcb400", DARK_TEXT],
    ["#ff0", DARK_TEXT],
    ["oklch(0.9 0.18 100)", DARK_TEXT],
    ["oklch(90% 45% 100deg)", DARK_TEXT],
    ["rgb(255, 220, 0)", DARK_TEXT],
    ["#143f33", LIGHT_TEXT],
    ["oklch(0.51 0.23 277)", LIGHT_TEXT],
    ["hsl(230 60% 40%)", LIGHT_TEXT],
  ])("reads at 4.5:1 or better on %s", (primary, text) => {
    expect(textOn(primary)).toBe(text.css);
    expect(contrastOf(primary, text.value)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    "var(--brand)",
    "yellow",
    "color-mix(in oklab, red, white)",
    "oklch(0.9 0.18 100 / 0.2)",
    "rgba(255, 220, 0, 0.2)",
  ])("keeps the kit's default on %s, which it can't work out", (primary) => {
    expect(textOn(primary)).toBeUndefined();
  });

  it("never replaces the text a brand names", () => {
    const vars = brandVars({
      colors: {
        brand: "red",
        primary: "#fcb400",
        primaryForeground: "white",
        primaryOnDark: "#143f33",
        primaryForegroundOnDark: "black",
      },
    });
    expect(vars["--brand-primary-foreground"]).toBe("white");
    expect(vars["--brand-primary-foreground-on-dark"]).toBe("black");
  });

  it("picks from the values the tokens hold", () => {
    expect(palette).toContain(`--gray-50: ${LIGHT_TEXT.value};`);
    expect(palette).toContain(`--gray-900: ${DARK_TEXT.value};`);
  });

  it("measures black on white at 21:1, in hex and in oklch", () => {
    expect(contrastOf("#000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastOf("oklch(0 0 0)", "oklch(1 0 0)")).toBeCloseTo(21, 2);
    expect(contrastOf("oklch(0.628 0.2577 29.23)", "#ff0000")).toBeCloseTo(1, 2);
  });
});

describe("the three ways to apply one", () => {
  const brand = defineBrand({ colors: { brand: "blue", ink: "black" } });

  it("writes a style attribute and a rule", () => {
    expect(brandStyle(brand)).toBe("--brand:blue;--brand-ink:black");
    expect(brandCss(brand, ".client")).toBe(
      ".client {\n  --brand: blue;\n  --brand-ink: black;\n}\n",
    );
  });

  it("applies to an element and puts back what it found", () => {
    const root = document.createElement("div");
    root.style.setProperty("--brand", "green");
    const reset = applyBrand(brand, root);
    expect(root.style.getPropertyValue("--brand")).toBe("blue");
    expect(root.style.getPropertyValue("--brand-ink")).toBe("black");
    reset();
    expect(root.style.getPropertyValue("--brand")).toBe("green");
    expect(root.style.getPropertyValue("--brand-ink")).toBe("");
  });
});

describe("the tokens", () => {
  it("define a neutral default for every role a brand can set", () => {
    for (const name of Object.values(BRAND_COLOR_VARS)) {
      expect(palette, name).toMatch(new RegExp(`^\\s+${name}: `, "m"));
    }
  });

  it("carry no client palette", () => {
    for (const file of readdirSync(TOKENS).filter((f) => f.endsWith(".css"))) {
      const css = readFileSync(join(TOKENS, file), "utf8");
      expect(css, file).not.toMatch(
        /brand-(indigo|sand|terra|night|veil|dusk|cream|linen|mist)|--(indigo|sand|terra)-\d/,
      );
    }
  });
});
