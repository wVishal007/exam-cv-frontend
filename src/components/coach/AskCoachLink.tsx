import { Link } from "react-router-dom";
import { MessageSquareText } from "lucide-react";

import { cn } from "@/lib/utils";

interface AskCoachLinkProps {
  resumeId: number;
  label?: string;
  className?: string;
}

/** Hands a resume's extracted text to the coach without changing the API. */
export function AskCoachLink({
  resumeId,
  label = "Ask the coach about this resume",
  className,
}: AskCoachLinkProps) {
  return (
    <Link
      to={`/app/coach?resume=${resumeId}`}
      className={cn(
        "inline-flex items-center gap-2 font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:text-ink dark:text-accent-dark dark:decoration-accent-dark/40 dark:hover:text-ink-dark",
        className
      )}
    >
      <MessageSquareText className="h-4 w-4 shrink-0" aria-hidden="true" />
      {label}
    </Link>
  );
}
