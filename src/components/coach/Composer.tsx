import type { KeyboardEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";

const MAX_LENGTH = 2000;

interface ComposerProps {
  draft: string;
  isPending: boolean;
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  onCancel: () => void;
}

/** Ruled writing line with explicit keyboard and cancel affordances. */
export function Composer({
  draft,
  isPending,
  onDraftChange,
  onSubmit,
  onKeyDown,
  onCancel,
}: ComposerProps) {
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }} className="flex flex-col gap-3">
      <label htmlFor="coach-message" className="sr-only">Your question</label>
      <Textarea
        id="coach-message"
        className="min-h-[96px]"
        placeholder="Ask about a resume, interview, or job search"
        maxLength={MAX_LENGTH}
        value={draft}
        onChange={(event) => onDraftChange(event.target.value)}
        onKeyDown={onKeyDown}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-ink-muted dark:text-ink-muted-dark">
          Enter to send · Shift+Enter for a new line
        </p>
        <div className="flex items-center gap-3">
          {draft.length > MAX_LENGTH - 200 && (
            <span className="text-xs tabular-nums text-ink-muted dark:text-ink-muted-dark">
              {draft.length}/{MAX_LENGTH}
            </span>
          )}
          {isPending && (
            <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
          )}
          <Button type="submit" loading={isPending} disabled={!draft.trim()}>Send</Button>
        </div>
      </div>
    </form>
  );
}
