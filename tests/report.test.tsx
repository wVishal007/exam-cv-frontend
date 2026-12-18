import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";

import { AnalysisReport } from "@/components/AnalysisReport";
import type { ResumeAnalysis } from "@/types";
import { renderApp } from "./testUtils";

const result: ResumeAnalysis = {
  resume_id: 4821,
  ats_score: 78,
  analysis_match_score: 64,
  feedback: "Impact is written in outcome terms.\nSection order survives parsing.",
  suggestions: "Add role language where you used it.\nMove contact details higher.",
  job_vs_resume_analysis: "Three role terms are missing.",
};

describe("marked report", () => {
  it("labels illustrative demo content clearly", () => {
    renderApp(<AnalysisReport result={undefined} />);

    expect(screen.getByText(/Illustrative report/)).toBeInTheDocument();
    expect(screen.getByText(/synthetic, not your results/)).toBeInTheDocument();
    expect(screen.getAllByText("K").length).toBeGreaterThan(0);
    expect(screen.getAllByText("F").length).toBeGreaterThan(0);
  });

  it("uses letters and words for status, never color alone", () => {
    renderApp(<AnalysisReport result={result} />);

    expect(screen.getByText("What works")).toBeInTheDocument();
    expect(screen.getByText("What to improve")).toBeInTheDocument();
    expect(screen.getByText("Job description match")).toBeInTheDocument();
    expect(screen.getAllByText("K").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("F").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("M").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Review the marked notes below/)).toBeInTheDocument();
  });

  it("keeps the score accessible as text", () => {
    renderApp(<AnalysisReport result={result} />);

    expect(
      screen.getByRole("img", { name: /ATS score: 78 out of 100, Good/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Job match: 64 out of 100, Good/i })
    ).toBeInTheDocument();
  });
});
