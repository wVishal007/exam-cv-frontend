import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Analyze } from "@/pages/Analyze";
import { renderApp } from "./testUtils";

const { analyzeMutateAsync, deepMatchMutateAsync } = vi.hoisted(() => ({
  analyzeMutateAsync: vi.fn(),
  deepMatchMutateAsync: vi.fn(),
}));

const deepMatchResult = {
  analysis_id: 5,
  resume_id: 42,
  has_job_description: true,
  analysis_match_score: 68,
  job_analysis_feedback: "Strong backend signal; missing SQL evidence.",
  matching_keywords: ["Python", "FastAPI"],
  missing_keywords: ["SQL"],
  weakly_demonstrated_keywords: ["Docker"],
  do_not_add_without_evidence: ["Kubernetes"],
  key_strengths: ["Clear project scope"],
  high_priority_issues: ["Add quantified outcomes"],
  medium_priority_issues: [],
  low_priority_issues: [],
  recommended_positioning: "Lead with API delivery and reliability work.",
};

const analysis = {
  resume_id: 42,
  analysis_id: 5,
  has_job_description: true,
  ats_score: 80,
  feedback: "Clear structure.",
  suggestions: "Add outcomes.",
  analysis_match_score: 68,
  job_vs_resume_analysis: "One keyword missing.",
};

vi.mock("@/api/auth", () => ({
  fetchProfile: vi.fn(),
  logoutUser: vi.fn(),
}));

vi.mock("@/hooks/useResume", async () => {
  const { useState } = await import("react");
  return {
    useAnalyzeResume: () => {
      const [data, setData] = useState<unknown>(null);
      return {
        data,
        isPending: false,
        mutateAsync: async (variables: unknown) => {
          const result = await analyzeMutateAsync(variables);
          setData(result);
          return result;
        },
      };
    },
    useDeepMatch: () => ({ mutateAsync: deepMatchMutateAsync, isPending: false }),
  };
});

describe("Deep Match and analysis reuse", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    analyzeMutateAsync.mockResolvedValue(analysis);
    deepMatchMutateAsync.mockResolvedValue(deepMatchResult);
  });

  it("runs Deep Match from a completed analysis and shows the detailed review", async () => {
    const user = userEvent.setup();
    const { container } = renderApp(<Analyze />);
    const fileInput = container.querySelector('input[type="file"]');
    if (!fileInput) throw new Error("file input not rendered");

    await user.upload(fileInput, new File(["%PDF-1.4"], "resume.pdf", { type: "application/pdf" }));
    fireEvent.change(screen.getByLabelText("Job description"), { target: { value: "Python, SQL, FastAPI" } });
    await user.click(screen.getByRole("button", { name: "Analyze resume" }));

    expect(await screen.findByRole("button", { name: "Run Deep Match" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Run Deep Match" }));

    await waitFor(() => {
      expect(deepMatchMutateAsync).toHaveBeenCalledWith({
        analysisId: 5,
        jobDescription: "Python, SQL, FastAPI",
      });
    });
    expect(await screen.findByRole("region", { name: "Deep match" })).toBeInTheDocument();
    expect(screen.getByText("Strong backend signal; missing SQL evidence.")).toBeInTheDocument();
    expect(screen.getByText("SQL")).toBeInTheDocument();
    expect(screen.getByText("Add quantified outcomes")).toBeInTheDocument();
    expect(screen.getByText("Lead with API delivery and reliability work.")).toBeInTheDocument();
    expect(screen.getByText("68/100")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Rewrite using this analysis" })).toBeInTheDocument();
  });

  it("hides Deep Match when no job description was supplied", async () => {
    analyzeMutateAsync.mockResolvedValueOnce({ ...analysis, has_job_description: false });
    const user = userEvent.setup();
    const { container } = renderApp(<Analyze />);
    const fileInput = container.querySelector('input[type="file"]');
    if (!fileInput) throw new Error("file input not rendered");

    await user.upload(fileInput, new File(["%PDF-1.4"], "resume.pdf", { type: "application/pdf" }));
    await user.click(screen.getByRole("button", { name: "Analyze resume" }));

    await screen.findByText("Clear structure.");
    expect(screen.queryByRole("button", { name: "Run Deep Match" })).toBeNull();
    expect(screen.getByRole("button", { name: "Rewrite using this analysis" })).toBeInTheDocument();
  });
});
