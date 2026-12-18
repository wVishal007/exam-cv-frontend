import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(process.cwd(), "src/index.css"), "utf8");

function block(regex: RegExp): string {
  const match = css.match(regex);
  if (!match?.[1]) throw new Error(`Could not find CSS block for ${regex}`);
  return match[1];
}

function token(source: string, name: string): string {
  const match = source.match(new RegExp(`--${name}:\\s*([^;]+);`));
  if (!match?.[1]) throw new Error(`Missing token --${name}`);
  return match[1].trim();
}

function channels(value: string): [number, number, number] {
  const hex = value.replace("#", "");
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

describe("chrome token system", () => {
  const root = block(/:root\s*\{([\s\S]*?)\}/);
  const dark = block(/\.dark\s*\{([\s\S]*?)\}/);

  it("maps chrome utilities through runtime aliases", () => {
    expect(css).toContain("@theme inline");
    expect(css).toContain("--color-chrome-bg: var(--chrome-canvas);");
    expect(css).toContain("--color-chrome-fg: var(--chrome-text);");
    expect(css).toContain("--color-chrome-muted: var(--chrome-text-muted);");
    expect(css).toContain("--color-chrome-on-accent: var(--chrome-on-accent);");
    expect(css).toContain("--color-chrome-danger: var(--chrome-danger);");
    expect(css).not.toContain("--color-chrome-bg-dark");
  });

  it("inverts the chrome canvas and text between themes", () => {
    expect(token(root, "chrome-canvas")).toBe(token(dark, "chrome-text"));
    expect(token(root, "chrome-text")).toBe(token(dark, "chrome-canvas"));
  });

  it("meets WCAG AA contrast on the chrome surface in both themes", () => {
    for (const source of [root, dark]) {
      const canvas = token(source, "chrome-canvas");
      const text = token(source, "chrome-text");
      const muted = token(source, "chrome-text-muted");
      const border = token(source, "chrome-border");
      const accent = token(source, "chrome-accent");
      const onAccent = token(source, "chrome-on-accent");
      const danger = token(source, "chrome-danger");

      expect(contrast(text, canvas)).toBeGreaterThanOrEqual(7);
      expect(contrast(muted, canvas)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(border, canvas)).toBeGreaterThanOrEqual(3);
      expect(contrast(accent, canvas)).toBeGreaterThanOrEqual(3);
      expect(contrast(onAccent, accent)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(danger, canvas)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
