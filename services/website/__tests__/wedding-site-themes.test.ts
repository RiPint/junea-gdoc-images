import { describe, test, expect } from "bun:test";
import type { WeddingSiteTheme } from "@junea/database";
import {
  getThemeConfig,
  getDefaultStructure,
  THEMES,
} from "../src/lib/wedding-site-themes";

const THEME_KEYS = ["dolce_vita", "romantique", "elegant", "boheme"] as const;

const REQUIRED_COLORS = [
  "primary",
  "secondary",
  "background",
  "text",
  "textMuted",
  "buttonBg",
  "buttonText",
  "cardBg",
] as const;

const REQUIRED_FONTS = ["heading", "body", "tagline"] as const;

describe("getThemeConfig", () => {
  test.each(THEME_KEYS)("returns correct config for %s", (key: WeddingSiteTheme) => {
    const config = getThemeConfig(key);
    expect(config).toBeDefined();
    expect(config.id).toBe(key);
    expect(config.name).toBeString();
  });

  test.each(THEME_KEYS)(
    "%s has all required color properties",
    (key: WeddingSiteTheme) => {
      const config = getThemeConfig(key);
      for (const color of REQUIRED_COLORS) {
        expect(config.colors[color]).toBeString();
      }
    },
  );

  test.each(THEME_KEYS)(
    "%s has all required font properties",
    (key: WeddingSiteTheme) => {
      const config = getThemeConfig(key);
      for (const font of REQUIRED_FONTS) {
        expect(config.fonts[font]).toBeString();
      }
    },
  );

  test("theme id matches the lookup key", () => {
    for (const key of THEME_KEYS) {
      expect(THEMES[key].id).toBe(key);
    }
  });

  test("falls back to elegant for unknown theme", () => {
    const config = getThemeConfig("nonexistent" as any);
    expect(config).toEqual(THEMES.elegant);
  });
});

describe("getDefaultStructure", () => {
  const REQUIRED_SECTIONS = [
    "navbar",
    "header",
    "programme",
    "locations",
    "themeSection",
    "gift",
    "accommodation",
    "faq",
    "footer",
  ] as const;

  test("returns structure with all required sections", () => {
    const structure = getDefaultStructure();
    for (const section of REQUIRED_SECTIONS) {
      expect(structure[section]).toBeDefined();
    }
  });

  test("navbar, header, footer are enabled by default", () => {
    const structure = getDefaultStructure();
    expect(structure.navbar.enabled).toBe(true);
    expect(structure.header.enabled).toBe(true);
    expect(structure.footer.enabled).toBe(true);
  });

  test("programme, locations, themeSection, gift, accommodation, faq are disabled by default", () => {
    const structure = getDefaultStructure();
    expect(structure.programme.enabled).toBe(false);
    expect(structure.locations.enabled).toBe(false);
    expect(structure.themeSection.enabled).toBe(false);
    expect(structure.gift.enabled).toBe(false);
    expect(structure.accommodation.enabled).toBe(false);
    expect(structure.faq.enabled).toBe(false);
  });

  test("programme has 3 default events", () => {
    const structure = getDefaultStructure();
    expect(structure.programme.events).toHaveLength(3);
  });

  test("header has empty title and subtitle", () => {
    const structure = getDefaultStructure();
    expect(structure.header.title).toBe("");
    expect(structure.header.subtitle).toBe("");
  });

  test("returns a fresh object each call", () => {
    const a = getDefaultStructure();
    const b = getDefaultStructure();
    expect(a).toEqual(b);
    expect(a).not.toBe(b);
  });
});
