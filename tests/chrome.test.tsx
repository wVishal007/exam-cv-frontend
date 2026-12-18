import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { buttonVariants } from "@/components/ui/buttonVariants";
import { renderApp } from "./testUtils";

vi.mock("@/api/auth", () => ({
  fetchProfile: vi.fn(),
  loginUser: vi.fn(),
  registerUser: vi.fn(),
  logoutUser: vi.fn(),
}));

function renderShell(theme: "light" | "dark") {
  localStorage.setItem("theme", theme);
  return renderApp(
    <>
      <Navbar />
      <Footer />
    </>,
    { route: "/app/analyze" }
  );
}

function expectChromeTokens(container: HTMLElement) {
  expect(
    container.querySelector('[class*="text-ink"], [class*="bg-line"], [class*="text-danger"]')
  ).toBeNull();
}

describe("chrome shell", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("uses readable inverse tokens in the light theme", () => {
    renderShell("light");

    const header = screen.getByRole("banner");
    const footer = screen.getByRole("contentinfo");

    expect(header).toHaveClass("bg-chrome-bg/95");
    expect(within(header).getByText("exam-cv")).toHaveClass("text-chrome-fg");
    expect(footer).toHaveClass("bg-chrome-bg");
    expect(
      within(footer).getByText("Resume analysis and LaTeX rewrites.")
    ).toHaveClass("text-chrome-muted");
    expectChromeTokens(header);
    expectChromeTokens(footer);
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveClass(
      "border-chrome-border"
    );
  });

  it("uses readable inverse tokens in the dark theme", () => {
    renderShell("dark");

    expect(document.documentElement).toHaveClass("dark");
    expect(screen.getByRole("banner")).toHaveClass("bg-chrome-bg/95");
    expect(screen.getByRole("contentinfo")).toHaveClass("bg-chrome-bg");
    expectChromeTokens(screen.getByRole("banner"));
    expectChromeTokens(screen.getByRole("contentinfo"));
  });

  it("renders header CTAs and the mobile trigger on the chrome surface", () => {
    renderApp(<PublicHeader />, { route: "/" });

    const signIn = screen.getByRole("link", { name: "Sign in" });
    expect(signIn).toHaveClass("border-chrome-border");
    expect(signIn).toHaveClass("bg-transparent");
    expect(signIn).not.toHaveClass("bg-chrome-bg");
    expect(screen.getByRole("link", { name: "Templates" })).toHaveClass(
      "text-chrome-muted"
    );
  });

  it("keeps chrome button variants off body colors", () => {
    const ghost = buttonVariants({ variant: "chrome" });
    const primary = buttonVariants({ variant: "chrome-primary" });

    expect(ghost).toContain("text-chrome-fg");
    expect(ghost).not.toContain("text-ink");
    expect(primary).toContain("text-chrome-on-accent");
    expect(primary).not.toContain("text-chrome-bg");
  });
});
