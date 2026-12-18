import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { History } from "@/pages/History";
import { renderApp } from "./testUtils";

vi.mock("@/api/auth", () => ({
  fetchProfile: vi.fn(),
  logoutUser: vi.fn(),
}));

vi.mock("@/hooks/useResume", () => ({
  useAnalysisHistory: vi.fn(),
  useRewriteHistory: vi.fn(),
  useGeneratedResumePdf: vi.fn(),
}));

import {
  useAnalysisHistory,
  useRewriteHistory,
  useGeneratedResumePdf,
} from "@/hooks/useResume";

const rewriteRecord = {
  new_resume_id: 9001,
  resume_id: 12,
  preview_img_url: "https://example.test/generated.png",
  generated_created_at: "2026-12-18T10:00:00Z",
  resume_created_at: "2026-12-18T09:00:00Z",
  file_name: "original_resume.pdf",
  template_id: 3,
  template_name: "Ink rule",
  preview_img: "https://example.test/template.png",
  ats_score: 78,
  analysis_created_at: "2026-12-18T09:01:00Z",
  feedback: "Clear impact.",
  suggestions: "Add role terms.",
  analysis_match_score: 64,
  job_vs_resume_analysis: "Two terms missing.",
};

describe("History rewrite downloads", () => {
  beforeEach(() => {
    vi.mocked(useAnalysisHistory).mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as never);
  });

  it("downloads the generated row, not the source resume", async () => {
    const user = userEvent.setup();
    const mutateAsync = vi.fn().mockResolvedValue(new Blob(["%PDF-1.4"]));

    vi.mocked(useRewriteHistory).mockReturnValue({
      data: [rewriteRecord],
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as never);
    vi.mocked(useGeneratedResumePdf).mockReturnValue({ mutateAsync } as never);

    renderApp(<History />);
    await user.click(screen.getByRole("button", { name: "Download PDF" }));

    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith(9001);
    });
    expect(mutateAsync).not.toHaveBeenCalledWith(12);
  });

  it("labels a template-image fallback so it is not read as a generated preview", () => {
    vi.mocked(useRewriteHistory).mockReturnValue({
      data: [{ ...rewriteRecord, preview_img_url: null }],
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    } as never);
    vi.mocked(useGeneratedResumePdf).mockReturnValue({
      mutateAsync: vi.fn(),
    } as never);

    renderApp(<History />);

    expect(screen.getByText("Template preview")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Ink rule template preview/i })
    ).toHaveAttribute("src", "https://example.test/template.png");
  });
});
