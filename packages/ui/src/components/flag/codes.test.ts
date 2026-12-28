import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";
import { FLAG_CODES, LANGUAGE_FLAGS, flagCode, languageCode } from "#src/components/flag/codes.js";

const dir = join(dirname(fileURLToPath(import.meta.url)), "flags");

describe("flag codes", () => {
  it("lists exactly the SVG files shipped", () => {
    const files = readdirSync(dir)
      .filter((name) => name.endsWith(".svg"))
      .map((name) => name.slice(0, -4));
    expect(FLAG_CODES.toSorted()).toEqual(files.toSorted());
    expect(FLAG_CODES).toHaveLength(250);
  });

  it("knows Kosovo, which ISO 3166-1 leaves user-assigned", () => {
    expect(flagCode("xk")).toBe("XK");
  });

  it("takes any case and refuses what it has no file for", () => {
    expect(flagCode("jp")).toBe("JP");
    expect(flagCode(" Pl ")).toBe("PL");
    expect(flagCode("")).toBeNull();
    expect(flagCode(undefined)).toBeNull();
    expect(flagCode("ZZ")).toBeNull();
    expect(flagCode("../FR")).toBeNull();
  });

  it("picks the country for a language, and keeps a region it names", () => {
    expect(languageCode("en")).toBe("US");
    expect(languageCode("fr")).toBe("FR");
    expect(languageCode("pt-BR")).toBe("BR");
    expect(languageCode("en_gb")).toBe("GB");
    expect(LANGUAGE_FLAGS.en).toBe("/flags/US.svg");
  });

  it("never reads a language as the country that shares its code", () => {
    expect(languageCode("ar")).toBeNull();
    expect(languageCode("sv")).toBeNull();
    expect(languageCode("")).toBeNull();
    expect(languageCode(undefined)).toBeNull();
  });
});
