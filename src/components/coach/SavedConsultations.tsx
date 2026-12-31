import { Ellipsis } from "lucide-react";

import type { ChatSession } from "@/types";
import { Button } from "@/components/ui/Button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/DropdownMenu";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { Skeleton } from "@/components/ui/Skeleton";

interface SavedConsultationsProps {
  sessions: ChatSession[];
  activeId: number | null;
  isLoading: boolean;
  isError: boolean;
  disabled: boolean;
  onRetry: () => void;
  onSelect: (sessionId: number) => void;
  onDelete: (session: ChatSession) => void;
}

function formatDate(iso: string) {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime())
    ? ""
    : parsed.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function SavedConsultations({
  sessions,
  activeId,
  isLoading,
  isError,
  disabled,
  onRetry,
  onSelect,
  onDelete,
}: SavedConsultationsProps) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="font-serif text-base font-medium tracking-tight text-ink dark:text-ink-dark">
        Saved consultations
      </h2>
      {isLoading && <Skeleton className="h-10 w-full" />}
      {isError && (
        <InlineMessage tone="error" action={<Button size="sm" variant="secondary" onClick={onRetry}>Try again</Button>}>
          Saved chats did not load.
        </InlineMessage>
      )}
      <ul className="flex max-h-44 flex-col gap-1 overflow-y-auto lg:max-h-[32rem]">
        {sessions.map((session) => {
          const active = session.session_id === activeId;
          return (
            <li
              key={session.session_id}
              className={`flex items-center gap-1 border-l-2 ${
                active
                  ? "border-accent dark:border-accent-dark"
                  : "border-transparent hover:border-line dark:hover:border-line-dark"
              }`}
            >
              <button
                type="button"
                disabled={disabled}
                aria-current={active ? "true" : undefined}
                onClick={() => onSelect(session.session_id)}
                className="min-w-0 flex-1 px-2.5 py-2.5 text-left disabled:opacity-50"
              >
                <span className={`block truncate text-sm ${active ? "font-medium text-ink dark:text-ink-dark" : "text-ink-muted dark:text-ink-muted-dark"}`}>
                  {session.title}
                </span>
                <span className="mt-0.5 block text-xs tabular-nums text-ink-muted dark:text-ink-muted-dark">
                  {formatDate(session.updated_at)}
                </span>
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={disabled}
                    aria-label={`Actions for ${session.title}`}
                    className="h-9 w-9"
                  >
                    <Ellipsis className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => onDelete(session)}>Delete chat</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
