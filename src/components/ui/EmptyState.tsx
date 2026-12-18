import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps { icon?: ReactNode; title: string; description?: ReactNode; action?: ReactNode; className?: string; }

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-sm border border-dashed border-line-strong px-6 py-12 text-center dark:border-line-strong-dark", className)}>
      {icon && <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-sm border border-line text-ink-muted dark:border-line-dark dark:text-ink-muted-dark">{icon}</div>}
      <p className="font-serif text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark">{title}</p>
      {description && <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
