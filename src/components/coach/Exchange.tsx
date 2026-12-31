import type { ChatMessage } from "@/types";

const BOUNDARY_HEADINGS: Record<string, string> = {
  crisis: "Support instead of career advice",
  injection: "Outside these instructions",
  off_topic: "Outside career help",
  harmful: "Answer withheld",
  output_blocked: "Answer withheld",
};

/** A ruled question, then the answer with honest margin notes. */
export function Exchange({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <h2 className="flex items-start gap-3 whitespace-pre-wrap break-words border-t border-line pt-6 text-lg font-medium leading-snug text-ink first:border-t-0 first:pt-0 dark:border-line-dark dark:text-ink-dark">
        <span className="margin-mark shrink-0" aria-hidden="true">Q</span>
        <span>
          <span className="sr-only">You asked: </span>
          {message.content}
        </span>
      </h2>
    );
  }

  if (message.verdict !== "ok") {
    return (
      <div className="border-l-2 border-l-danger bg-surface-sunken px-4 py-3 dark:border-l-danger-dark dark:bg-surface-sunken-dark">
        <p className="mb-2 flex items-center gap-2.5 text-sm font-medium text-danger dark:text-danger-dark">
          <span className="margin-mark warn shrink-0" aria-hidden="true">!</span>
          {BOUNDARY_HEADINGS[message.verdict] ?? "Answer withheld"}
        </p>
        <p className="max-w-[68ch] whitespace-pre-wrap break-words leading-relaxed text-ink dark:text-ink-dark">
          {message.content}
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-x-8 gap-y-4 md:grid-cols-[minmax(0,1fr)_13rem]">
      <p className="max-w-[68ch] whitespace-pre-wrap break-words leading-relaxed text-ink dark:text-ink-dark">
        {message.content}
      </p>
      {message.sources.length > 0 ? (
        <aside aria-label="Guides used for this answer" className="border-l border-accent pl-4 dark:border-accent-dark">
          <p className="text-xs font-medium text-accent dark:text-accent-dark">From the guides</p>
          <ul className="mt-2 flex flex-col gap-2.5">
            {message.sources.map((source) => (
              <li key={source.chunk_id} className="flex flex-col gap-0.5">
                <span className="text-sm leading-snug text-ink dark:text-ink-dark">{source.title}</span>
                <span className="text-xs text-ink-muted dark:text-ink-muted-dark">{source.source}</span>
              </li>
            ))}
          </ul>
        </aside>
      ) : (
        <aside aria-label="Source note" className="border-l border-line pl-4 dark:border-line-dark">
          <p className="text-xs text-ink-muted dark:text-ink-muted-dark">
            General advice — not from a guide
          </p>
        </aside>
      )}
    </div>
  );
}
