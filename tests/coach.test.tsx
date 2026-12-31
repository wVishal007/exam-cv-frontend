import { beforeEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";

import { AnalysisReport } from "@/components/AnalysisReport";
import { Navbar } from "@/components/layout/Navbar";
import { navLinks } from "@/components/layout/navLinks";
import { ResultPanel } from "@/components/rewrite/ResultPanel";
import { Coach } from "@/pages/Coach";
import { History } from "@/pages/History";
import { renderApp } from "./testUtils";

const { analysisHistoryState } = vi.hoisted(() => ({
  analysisHistoryState: {
    data: [] as Array<{ resume_id: number; file_name: string }>,
    isLoading: false,
    isError: false,
  },
}));

const sendChatMessage = vi.fn();
const fetchChatSessions = vi.fn();
const fetchChatMessages = vi.fn();
const deleteChatSession = vi.fn();

vi.mock("@/api/auth", () => ({
  fetchProfile: vi.fn(),
  loginUser: vi.fn(),
  registerUser: vi.fn(),
  logoutUser: vi.fn(),
}));

vi.mock("@/api/chat", () => ({
  sendChatMessage: (...args: unknown[]) => sendChatMessage(...args),
  fetchChatSessions: () => fetchChatSessions(),
  fetchChatMessages: (...args: unknown[]) => fetchChatMessages(...args),
  deleteChatSession: (...args: unknown[]) => deleteChatSession(...args),
}));

vi.mock("@/hooks/useResume", () => ({
  useAnalysisHistory: () => analysisHistoryState,
  useRewriteHistory: () => ({ data: [] }),
  useGeneratedResumePdf: () => ({ mutateAsync: vi.fn() }),
}));

const SOURCE = { chunk_id: 11, title: "Resume writing", source: "resume_writing.md" };
const CRISIS_COPY =
  "I'm really sorry you're carrying this. You deserve support from a person right now.";

describe("career coach", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    analysisHistoryState.data = [];
    analysisHistoryState.isLoading = false;
    analysisHistoryState.isError = false;
    fetchChatSessions.mockResolvedValue([]);
    fetchChatMessages.mockResolvedValue([]);
    sendChatMessage.mockResolvedValue({
      session_id: 7,
      answer: "Use concrete outcomes and keep it to two lines.",
      verdict: "ok",
      sources: [SOURCE],
    });
  });

  it("exposes Coach in the primary navigation", () => {
    expect(navLinks).toContainEqual({ to: "/app/coach", label: "Coach" });
    renderApp(<Navbar />, { route: "/app/coach" });
    const nav = screen.getByRole("navigation", { name: "Primary" });
    expect(within(nav).getByRole("link", { name: "Coach" })).toHaveAttribute(
      "href",
      "/app/coach"
    );
  });

  it("shows a grounded starter sheet with no empty saved-chat rail", () => {
    renderApp(<Coach />, { route: "/app/coach" });

    expect(screen.getByRole("heading", { name: "Resume writing" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Interview prep" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Job search & referrals" })).toBeTruthy();
    expect(screen.getByText(/General advice is labeled as such/)).toBeTruthy();
    expect(screen.queryByRole("navigation", { name: "Saved consultations" })).toBeNull();
    expect(screen.queryByRole("button", { name: "New chat" })).toBeNull();
  });

  it("sends a starter prompt from the sheet", async () => {
    renderApp(<Coach />, { route: "/app/coach" });

    fireEvent.click(screen.getByRole("button", { name: /How should I ask someone for a referral/ }));

    await waitFor(() => {
      expect(sendChatMessage).toHaveBeenCalledWith(
        { message: "How should I ask someone for a referral?", sessionId: null, resumeId: null },
        expect.anything()
      );
    });
  });

  it("sends a question and displays the answer with guide margin notes", async () => {
    fetchChatMessages.mockResolvedValue([
      { message_id: 1, role: "user", content: "How do I write bullets?", verdict: "ok", sources: [], created_at: "" },
      { message_id: 2, role: "assistant", content: "Use concrete outcomes and keep it to two lines.", verdict: "ok", sources: [SOURCE], created_at: "" },
    ]);

    renderApp(<Coach />, { route: "/app/coach" });

    fireEvent.change(screen.getByLabelText("Your question"), {
      target: { value: "How do I write bullets?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    await waitFor(() => {
      expect(screen.getByText("Use concrete outcomes and keep it to two lines.")).toBeTruthy();
    });
    expect(sendChatMessage).toHaveBeenCalledWith(
      { message: "How do I write bullets?", sessionId: null, resumeId: null },
      expect.anything()
    );
    expect(screen.getByText("From the guides")).toBeTruthy();
    expect(screen.getByText("Resume writing")).toBeTruthy();
    expect(screen.getByText("resume_writing.md")).toBeTruthy();
  });

  it("labels grounded replies without sources as general advice", async () => {
    sendChatMessage.mockResolvedValue({
      session_id: 8,
      answer: "Start with your most relevant project.",
      verdict: "ok",
      sources: [],
    });

    renderApp(<Coach />, { route: "/app/coach" });
    fireEvent.change(screen.getByLabelText("Your question"), {
      target: { value: "What should I lead with?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    await waitFor(() => {
      expect(screen.getByText("General advice — not from a guide")).toBeTruthy();
    });
  });

  it("shows a subdued boundary note while preserving the backend crisis copy", async () => {
    sendChatMessage.mockResolvedValue({
      session_id: 9,
      answer: CRISIS_COPY,
      verdict: "crisis",
      sources: [],
    });

    renderApp(<Coach />, { route: "/app/coach" });
    fireEvent.change(screen.getByLabelText("Your question"), {
      target: { value: "I want to end my life" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    await waitFor(() => {
      expect(screen.getByText("Support instead of career advice")).toBeTruthy();
    });
    expect(screen.getByText(new RegExp(CRISIS_COPY.slice(0, 40)))).toBeTruthy();
    expect(screen.queryByText("General advice — not from a guide")).toBeNull();
  });

  it("attaches a validated resume from ?resume= and clears it on request", async () => {
    analysisHistoryState.data = [{ resume_id: 42, file_name: "alex.pdf" }];
    renderApp(<Coach />, { route: "/app/coach?resume=42" });

    expect(screen.getByText("Resume on the desk")).toBeTruthy();
    expect(screen.getAllByText("alex.pdf").length).toBeGreaterThan(0);
    expect(screen.getByLabelText("Resume to discuss")).toHaveValue("42");

    fireEvent.change(screen.getByLabelText("Your question"), {
      target: { value: "Check my bullets" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    await waitFor(() => {
      expect(sendChatMessage).toHaveBeenCalledWith(
        { message: "Check my bullets", sessionId: null, resumeId: 42 },
        expect.anything()
      );
    });

    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByLabelText("Resume to discuss")).toHaveValue("");
  });

  it("warns when ?resume= names a resume outside analysis history", () => {
    renderApp(<Coach />, { route: "/app/coach?resume=999" });
    expect(screen.getByRole("alert").textContent).toContain("not in your analysis history");
  });

  it("restores the draft without showing an error when cancelled", async () => {
    sendChatMessage.mockImplementation(
      (_payload: unknown, signal?: AbortSignal) =>
        new Promise((_resolve, reject) => {
          signal?.addEventListener("abort", () => {
            const canceled = new Error("canceled") as Error & { __CANCEL__?: boolean };
            canceled.__CANCEL__ = true;
            reject(canceled);
          });
        })
    );

    renderApp(<Coach />, { route: "/app/coach" });
    fireEvent.change(screen.getByLabelText("Your question"), {
      target: { value: "How do I prepare for an interview?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    fireEvent.click(await screen.findByRole("button", { name: "Cancel" }));

    await waitFor(() => {
      expect(screen.getByLabelText("Your question")).toHaveValue(
        "How do I prepare for an interview?"
      );
    });
    expect(axios.isCancel).toBeTypeOf("function");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("links from reports and history into the coach with the resume attached", () => {
    const analysis = {
      resume_id: 42,
      analysis_id: 5,
      has_job_description: true,
      ats_score: 80,
      feedback: "Clear structure.",
      suggestions: "Add outcomes.",
      analysis_match_score: 72,
      job_vs_resume_analysis: "Two keywords missing.",
    };
    const { unmount } = renderApp(<AnalysisReport result={analysis} />);
    expect(screen.getByRole("link", { name: "Ask the coach about this resume" }))
      .toHaveAttribute("href", "/app/coach?resume=42");
    unmount();

    const rewrite = renderApp(
      <ResultPanel
        result={{ ...analysis, new_resume_id: 99, analysis_reused: false, pdf_url: "", preview_img_url: null }}
        pdfUrl={null}
        isLoading={false}
        pdfLoading={false}
      />
    );
    expect(screen.getByRole("link", { name: "Ask the coach about this resume" }))
      .toHaveAttribute("href", "/app/coach?resume=42");
    rewrite.unmount();

    analysisHistoryState.data = [{ resume_id: 42, file_name: "alex.pdf" }];
    renderApp(<History />);
    const links = screen.getAllByRole("link", { name: "Ask the coach" });
    expect(links.length).toBe(1);
    expect(links[0]).toHaveAttribute("href", "/app/coach?resume=42");
  });
});
