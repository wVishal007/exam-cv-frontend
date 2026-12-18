import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(process.cwd(), "src/index.css"), "utf8");
const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
const scoreGauge = readFileSync(
  resolve(process.cwd(), "src/components/ui/ScoreGauge.tsx"),
  "utf8"
);
const resultPanel = readFileSync(
  resolve(process.cwd(), "src/components/rewrite/ResultPanel.tsx"),
  "utf8"
);
const dialog = readFileSync(
  resolve(process.cwd(), "src/components/ui/Dialog.tsx"),
  "utf8"
);
const sheet = readFileSync(
  resolve(process.cwd(), "src/components/ui/Sheet.tsx"),
  "utf8"
);
const legacySources = [
  "src/components/layout/Navbar.tsx",
  "src/components/layout/PublicHeader.tsx",
  "src/components/ui/Tabs.tsx",
  "src/components/ui/Dialog.tsx",
  "src/pages/Contact.tsx",
].map((path) => readFileSync(resolve(process.cwd(), path), "utf8"));

function themeBlock(): string {
  const match = css.match(/@theme\s*\{([\s\S]*?)\n\}/);
  if (!match?.[1]) throw new Error("Missing @theme block");
  return match[1];
}

const theme = themeBlock();

function token(name: string): string {
  const match = theme.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6});`));
  if (!match?.[1]) throw new Error(`Missing hex token --color-${name}`);
  return match[1];
}

function channels(value: string): [number, number, number] {
  const hex = value.slice(1);
  return [0, 2, 4].map((index) => parseInt(hex.slice(index, index + 2), 16)) as [
    number,
    number,
    number,
  ];
}

function luminance(value: string): number {
  const linear = channels(value).map((channel) => {
    const scaled = channel / 255;
    return scaled <= 0.03928
      ? scaled / 12.92
      : Math.pow((scaled + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(foreground: string, background: string): number {
  const [light, dark] = [luminance(foreground), luminance(background)].sort(
    (a, b) => b - a
  );
  return (light + 0.05) / (dark + 0.05);
}

function expectAA(foreground: string, background: string) {
  expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
}

function expectControl(foreground: string, background: string) {
  expect(contrast(foreground, background)).toBeGreaterThanOrEqual(3);
}

describe("marked script visual system", () => {
  it("self-hosts both faces and removes the external stylesheet", () => {
    expect(html).not.toContain("fonts.googleapis.com");
    expect(html).toContain('/fonts/archivo-variable.woff2');
    expect(html).toContain('/fonts/bitter-variable.woff2');
    expect(css).toContain('font-family: "Archivo Variable"');
    expect(css).toContain('font-family: "Bitter Variable"');
    expect(css).toContain("size-adjust:");
    expect(existsSync(resolve(process.cwd(), "public/fonts/archivo-variable.woff2"))).toBe(true);
    expect(existsSync(resolve(process.cwd(), "public/fonts/bitter-variable.woff2"))).toBe(true);
  });

  it("meets AA for body, action, and status text in both themes", () => {
    // Light: cool paper with ink-blue chrome.
    expectAA(token("ink"), token("paper"));
    expectAA(token("ink"), token("surface"));
    expectAA(token("ink-muted"), token("paper"));
    expectAA(token("ink-muted"), token("surface"));
    expectAA(token("accent"), token("paper"));
    expectAA(token("paper"), token("ink"));
    expectAA(token("danger"), token("paper"));
    expectAA(token("danger"), token("danger-soft"));
    expectAA(token("good"), token("good-soft"));
    expectAA(token("warn"), token("warn-soft"));
    expectControl(token("line-strong"), token("surface"));
    expectControl(token("line-strong"), token("paper"));

    // Dark: night desk with a light chrome shell.
    expectAA(token("ink-dark"), token("paper-dark"));
    expectAA(token("ink-dark"), token("surface-dark"));
    expectAA(token("ink-muted-dark"), token("paper-dark"));
    expectAA(token("ink-muted-dark"), token("surface-dark"));
    expectAA(token("accent-dark"), token("paper-dark"));
    expectAA(token("paper-dark"), token("accent-dark"));
    expectAA(token("danger-dark"), token("paper-dark"));
    expectAA(token("danger-dark"), token("danger-soft-dark"));
    expectAA(token("good-dark"), token("good-soft-dark"));
    expectAA(token("warn-dark"), token("warn-soft-dark"));
    expectControl(token("line-strong-dark"), token("surface-raised-dark"));
  });

  it("marks scores with ruled numbers instead of a circular gauge", () => {
    expect(scoreGauge).toContain("score-track");
    expect(scoreGauge).toContain("tabular-nums");
    expect(scoreGauge).not.toContain("<svg");
    expect(scoreGauge).not.toContain("stroke-line");
  });

  it("keeps PDF preview and overlays in theme surfaces", () => {
    expect(resultPanel).toContain("dark:bg-surface-sunken-dark");
    expect(resultPanel).not.toContain("bg-white");
    for (const source of [dialog, sheet]) {
      expect(source).not.toContain("dark:bg-black/60");
      expect(source).toContain("dark:bg-ink/75");
      expect(source).not.toContain("rounded-full");
    }
  });

  it("does not erase state feedback under reduced motion", () => {
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(css).not.toContain("0.01ms");
  });

  it("leaves the proof-sheet depth, mono, and blur language behind", () => {
    expect(css).not.toContain("--font-mono");
    expect(css).not.toContain(".soft,");
    expect(css).not.toContain("border-radius: 999px");
    for (const source of legacySources) {
      expect(source).not.toContain("font-mono");
      for (const legacy of ["soft-inset", "soft-raised", "soft-hover", "soft-active", "soft-sm", "\"soft "]) {
        expect(source).not.toContain(legacy);
      }
      expect(source).not.toContain("backdrop-blur");
      expect(source).not.toContain("rounded-lg");
      expect(source).not.toContain("rounded-xl");
    }
  });
});
