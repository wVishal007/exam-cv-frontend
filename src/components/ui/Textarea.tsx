import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: ComponentPropsWithoutRef<"textarea">) {
  return (
    <textarea
      className={cn(
        "flex min-h-[140px] w-full resize-y rounded-sm border border-line-strong bg-surface-raised px-3 py-2.5 text-sm leading-relaxed text-ink transition-colors placeholder:text-ink-muted focus:border-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 dark:border-line-strong-dark dark:bg-surface-raised-dark dark:text-ink-dark dark:placeholder:text-ink-muted-dark dark:focus:border-accent-dark dark:focus-visible:outline-accent-dark",
        className
      )}
      {...props}
    />
  );
}
