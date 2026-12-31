import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

import { Composer } from "@/components/coach/Composer";
import { Exchange } from "@/components/coach/Exchange";
import { SavedConsultations } from "@/components/coach/SavedConsultations";
import { StarterSheet } from "@/components/coach/StarterSheet";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/Dialog";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { Skeleton } from "@/components/ui/Skeleton";
import { useChatMessages, useChatSessions, useDeleteChatSession, useSendChatMessage } from "@/hooks/useChat";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useAnalysisHistory } from "@/hooks/useResume";
import { getErrorMessage } from "@/lib/axios";
import type { ChatSession } from "@/types";

export function Coach() {
  useDocumentTitle("Coach");
  const [searchParams] = useSearchParams();
  const [sessionId, setSessionId] = useState<number | null>(null);
  // undefined = follow ?resume=; null = user explicitly cleared the attachment.
  const [manualResumeId, setManualResumeId] = useState<number | null | undefined>(undefined);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<ChatSession | null>(null);
  const [mobileSavedOpen, setMobileSavedOpen] = useState(false);
  const [showJump, setShowJump] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const nearBottomRef = useRef(true);

  const sessions = useChatSessions();
  const messages = useChatMessages(sessionId);
  const history = useAnalysisHistory();
  const send = useSendChatMessage();
  const remove = useDeleteChatSession();

  const thread = sessionId === null ? [] : messages.data ?? [];
  const pending = send.isPending ? send.variables.message : null;
  const resumes = useMemo(
    () => [...new Map((history.data ?? []).map((r) => [r.resume_id, r])).values()],
    [history.data]
  );
  const savedSessions = sessions.data ?? [];
  const hasSavedRail = savedSessions.length > 0 || sessions.isError;

  const rawResumeParam = searchParams.get("resume");
  const requestedResumeId = rawResumeParam && /^\d+$/.test(rawResumeParam)
    ? Number(rawResumeParam)
    : -1;
  const paramResume = rawResumeParam === null
    ? null
    : resumes.find((r) => r.resume_id === requestedResumeId) ?? null;
  const paramInvalid =
    rawResumeParam !== null &&
    !history.isLoading &&
    !history.isError &&
    paramResume === null &&
    manualResumeId === undefined;

  const effectiveResumeId = manualResumeId === undefined
    ? paramResume?.resume_id ?? null
    : manualResumeId;
  const attachedResume = resumes.find((r) => r.resume_id === effectiveResumeId) ?? null;
  const displayedError = paramInvalid
    ? "That resume is not in your analysis history. Choose one from the list above."
    : error;

  useEffect(() => {
    function updateNearBottom() {
      const near =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 160;
      nearBottomRef.current = near;
      setShowJump(!near && thread.length > 0);
    }
    window.addEventListener("scroll", updateNearBottom, { passive: true });
    return () => window.removeEventListener("scroll", updateNearBottom);
  }, [thread.length, pending]);

  useEffect(() => {
    if (nearBottomRef.current && (thread.length || pending)) {
      endRef.current?.scrollIntoView?.({ block: "nearest" });
    }
  }, [thread.length, pending]);

  function open(id: number | null) {
    setSessionId(id);
    setError(null);
    setMobileSavedOpen(false);
  }

  async function submit(text: string) {
    const message = text.trim();
    if (!message || send.isPending) return;
    setError(null);
    setDraft("");
    try {
      const reply = await send.mutateAsync({ message, sessionId, resumeId: effectiveResumeId });
      setSessionId(reply.session_id);
    } catch (cause) {
      setDraft(message); // never lose what was typed
      if (axios.isCancel(cause)) return;
      setError(await getErrorMessage(cause, "Your message was not sent. Try again."));
    }
  }

  function onSubmit() {
    void submit(draft);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit(draft);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    const { session_id } = toDelete;
    setToDelete(null);
    try {
      await remove.mutateAsync(session_id);
      if (session_id === sessionId) open(null);
    } catch (cause) {
      setError(await getErrorMessage(cause, "The chat was not deleted. Try again."));
    }
  }

  return (
    <div className="page-enter flex flex-col gap-8">
      <PageHeader
        title="Career coach"
        description="Ask about resumes, interviews, or your next step. Check anything that matters before you act on it."
        actions={
          <>
            {hasSavedRail && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="lg:hidden"
                aria-expanded={mobileSavedOpen}
                onClick={() => setMobileSavedOpen((wasOpen) => !wasOpen)}
              >
                Saved ({sessions.data?.length ?? 0})
              </Button>
            )}
            {(sessionId !== null || thread.length > 0) && (
              <Button variant="secondary" size="sm" disabled={send.isPending} onClick={() => open(null)}>
                New chat
              </Button>
            )}
          </>
        }
      />

      <div className={hasSavedRail ? "grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)]" : "grid gap-8"}>
        {hasSavedRail && (
          <nav
            aria-label="Saved consultations"
            className={`lg:border-r lg:border-line lg:pr-5 lg:dark:border-line-dark ${mobileSavedOpen ? "block" : "hidden"} lg:block`}
          >
            <SavedConsultations
              sessions={savedSessions}
              activeId={sessionId}
              isLoading={sessions.isLoading}
              isError={sessions.isError}
              disabled={send.isPending}
              onRetry={() => void sessions.refetch()}
              onSelect={open}
              onDelete={setToDelete}
            />
          </nav>
        )}

        <section aria-label="Conversation" className="flex min-w-0 flex-col gap-6">
          <div className="sticky top-16 z-20 -mx-1 border-y border-line bg-paper px-1 py-3 dark:border-line-dark dark:bg-paper-dark">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="margin-mark shrink-0" aria-hidden="true">R</span>
                <div className="min-w-0">
                  <p className="text-xs text-ink-muted dark:text-ink-muted-dark">Resume on the desk</p>
                  {attachedResume ? (
                    <p className="truncate text-sm font-medium text-ink dark:text-ink-dark">
                      {attachedResume.file_name}
                    </p>
                  ) : (
                    <p className="text-sm text-ink-muted dark:text-ink-muted-dark">
                      None — general career guidance
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="coach-resume" className="sr-only">Resume to discuss</label>
                <select
                  id="coach-resume"
                  value={effectiveResumeId ?? ""}
                  onChange={(event) => setManualResumeId(event.target.value ? Number(event.target.value) : null)}
                  className="h-10 max-w-[11rem] rounded-sm border border-line-strong bg-surface-raised px-2 text-sm text-ink dark:border-line-strong-dark dark:bg-surface-raised-dark dark:text-ink-dark"
                >
                  <option value="">No resume</option>
                  {resumes.map((r) => (
                    <option key={r.resume_id} value={r.resume_id}>{r.file_name}</option>
                  ))}
                </select>
                {effectiveResumeId !== null && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => setManualResumeId(null)}>
                    Clear
                  </Button>
                )}
              </div>
            </div>
            {attachedResume && (
              <p className="mt-1.5 pl-[2.25rem] text-xs text-ink-muted dark:text-ink-muted-dark">
                Attached to new questions in this chat.
              </p>
            )}
          </div>

          {sessionId !== null && messages.isLoading && <Skeleton className="h-24 w-full" />}
          {sessionId !== null && messages.isError && (
            <InlineMessage tone="error" action={<Button size="sm" variant="secondary" onClick={() => messages.refetch()}>Try again</Button>}>
              This chat did not load.
            </InlineMessage>
          )}

          {sessionId === null && !pending && (
            <StarterSheet onSelect={(prompt) => void submit(prompt)} disabled={send.isPending} />
          )}

          <div role="log" aria-label="Messages" className="flex flex-col gap-6">
            {thread.map((message) => <Exchange key={message.message_id} message={message} />)}
            {pending && (
              <>
                <Exchange message={{ message_id: 0, role: "user", content: pending, verdict: "ok", sources: [], created_at: "" }} />
                <div role="status" className="flex items-center gap-3 border-l-2 border-accent py-1 pl-4 dark:border-accent-dark">
                  <span className="margin-mark shrink-0" aria-hidden="true">…</span>
                  <span className="text-sm text-ink-muted dark:text-ink-muted-dark">Reading the guides…</span>
                </div>
              </>
            )}
          </div>
          <div ref={endRef} />

          {displayedError && <InlineMessage tone="error">{displayedError}</InlineMessage>}

          <div className="flex flex-col gap-3">
            {showJump && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="self-start"
                onClick={() => endRef.current?.scrollIntoView?.({ block: "end" })}
              >
                Jump to latest
              </Button>
            )}
            <Composer
              draft={draft}
              isPending={send.isPending}
              onDraftChange={setDraft}
              onSubmit={onSubmit}
              onKeyDown={onKeyDown}
              onCancel={send.cancel}
            />
          </div>
        </section>
      </div>

      <Dialog open={toDelete !== null} onOpenChange={(next) => !next && setToDelete(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this chat?</DialogTitle>
            <DialogDescription>“{toDelete?.title}” will be removed permanently.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setToDelete(null)}>Cancel</Button>
            <Button variant="danger" onClick={() => void confirmDelete()}>Delete chat</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
