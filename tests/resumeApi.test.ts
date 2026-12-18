import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/axios", () => ({
  api: { get: vi.fn() },
}));

import { api } from "@/lib/axios";
import { getGeneratedResumePdf } from "@/api/resume";

describe("getGeneratedResumePdf", () => {
  beforeEach(() => {
    vi.mocked(api.get).mockReset();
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
});
