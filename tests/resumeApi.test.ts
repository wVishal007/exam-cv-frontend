import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/axios", () => ({
  api: { get: vi.fn(), post: vi.fn() },
}));

import { api } from "@/lib/axios";
import { getGeneratedResumePdf, rewriteResume, runDeepMatch } from "@/api/resume";

describe("resume API", () => {
  beforeEach(() => {
    vi.mocked(api.get).mockReset();
    vi.mocked(api.post).mockReset();
  });

  it("downloads by generated rewrite id, not source resume id", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: new Blob(["%PDF-1.4"], { type: "application/pdf" }),
    } as never);

    const blob = await getGeneratedResumePdf(77);

    expect(blob.size).toBeGreaterThan(0);
    expect(api.get).toHaveBeenCalledWith("/generated-rewrites/77/pdf", {
      responseType: "blob",
    });
  });

  it("posts Deep Match with the stored analysis id and job description", async () => {
    const deepMatch = { analysis_match_score: 72, job_analysis_feedback: "Good fit." };
    vi.mocked(api.post).mockResolvedValue({ data: deepMatch } as never);

    const result = await runDeepMatch({ analysisId: 5, jobDescription: "Backend engineer" });

    expect(result).toEqual(deepMatch);
    const [url, form] = vi.mocked(api.post).mock.calls[0];
    expect(url).toBe("/deep_match");
    expect(form).toBeInstanceOf(FormData);
    expect((form as FormData).get("analysis_id")).toBe("5");
    expect((form as FormData).get("job_description")).toBe("Backend engineer");
    expect((form as FormData).has("file")).toBe(false);
  });

  it("sends analysis reuse fields only when an analysis is attached", async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { new_resume_id: 99 } } as never);

    await rewriteResume({ file: new File(["%PDF-1.4"], "a.pdf"), jobDescription: "", templateId: 3, analysisId: 5, sourceResumeId: 42 });

    const form = vi.mocked(api.post).mock.calls[0][1] as FormData;
    expect(form.get("analysis_id")).toBe("5");
    expect(form.get("source_resume_id")).toBe("42");

    await rewriteResume({ file: new File(["%PDF-1.4"], "a.pdf"), jobDescription: "", templateId: 3 });
    const plainForm = vi.mocked(api.post).mock.calls[1][1] as FormData;
    expect(plainForm.has("analysis_id")).toBe(false);
  });
});
