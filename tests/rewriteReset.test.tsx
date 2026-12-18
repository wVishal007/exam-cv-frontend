import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Rewrite } from "@/pages/Rewrite";
import { makeAxiosError, renderApp } from "./testUtils";

vi.mock("@/api/auth", () => ({
  fetchProfile: vi.fn(),
  logoutUser: vi.fn(),
}));

vi.mock("@/hooks/useResume", () => ({
  useTemplates: vi.fn(),
  useRewriteResume: vi.fn(),
  useGeneratedResumePdf: vi.fn(),
}));

import {
  useTemplates,
  useRewriteResume,
  useGeneratedResumePdf,
} from "@/hooks/useResume";

const successfulRewrite = {
  new_resume_id: 77,
  resume_id: 12,
  pdf_url: "/generated-rewrites/77/pdf",
  preview_img_url: "https://example.test/preview.png",
  ats_score: 81,
  feedback: "Strong impact.",
  suggestions: "Add role terms.",
  analysis_match_score: 70,
  job_vs_resume_analysis: "Two terms missing.",
};

describe("Rewrite retry", () => {
  beforeEach(() => {
    vi.mocked(useTemplates).mockReturnValue({
      data: [{ template_id: 3, name: "Ink rule", preview_img: "https://example.test/template.png" }],
      isLoading: false,
      error: null,
    } as never);
    vi.mocked(useGeneratedResumePdf).mockReturnValue({
      mutateAsync: vi.fn().mockResolvedValue(new Blob(["%PDF-1.4"])),
    } as never);
  });

  it("clears the previous result and download before a failed retry", async () => {
    const user = userEvent.setup();
    const rewriteMock = vi
      .fn()
      .mockResolvedValueOnce(successfulRewrite)
      .mockRejectedValueOnce(
        makeAxiosError(500, { detail: "Resume rewrite failed." })
      );

    vi.mocked(useRewriteResume).mockReturnValue({
      mutateAsync: rewriteMock,
      isPending: false,
    } as never);

    const { container } = renderApp(<Rewrite />);

    const fileInput = container.querySelector('input[type="file"]');
    if (!fileInput) throw new Error("file input not rendered");
    await user.upload(fileInput, new File(["%PDF-1.4"], "resume.pdf", { type: "application/pdf" }));
    await user.click(screen.getByRole("button", { name: "Select Ink rule template" }));
    await user.click(screen.getByRole("button", { name: "Rewrite resume" }));

    expect(await screen.findByText("3. Your rewritten resume")).toBeInTheDocument();
    expect(screen.getByText("PDF preview")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Rewrite resume" }));

    await waitFor(() => {
      expect(screen.getByText(/Resume rewrite failed/i)).toBeInTheDocument();
    });
    expect(screen.getByText("No rewrite yet")).toBeInTheDocument();
    expect(screen.queryByText("PDF preview")).not.toBeInTheDocument();
    expect(rewriteMock).toHaveBeenCalledTimes(2);
  });
});
