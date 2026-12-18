import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface LongTaskProgressProps {
  active: boolean;
  title: string;
  description?: string;
  estimatedSeconds?: number;
  className?: string;
}

export function LongTaskProgress({ active, title, description, estimatedSeconds = 30, className }: LongTaskProgressProps) {
  const [elapsed, setElapsed] = useState(0);
  const [wasActive, setWasActive] = useState(active);

  // Reset during render when the task starts; effects only sync external timers.
  if (active !== wasActive) {
    setWasActive(active);
    if (active) setElapsed(0);
  }

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [active]);

  if (!active) return null;
  const pct = Math.min(92, Math.round((elapsed / Math.max(estimatedSeconds, 1)) * 100));

  return (
    <div className={cn("flex flex-col gap-3", className)} aria-live="polite">
      <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2 dark:border-line-dark">
        <p className="font-serif text-lg font-semibold text-ink dark:text-ink-dark">{title}</p>
        <span className="text-xs tabular-nums text-ink-muted dark:text-ink-muted-dark">{elapsed}s</span>
      </div>
      <div
        role="progressbar"
        aria-label={title}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-2 w-full overflow-hidden bg-line dark:bg-line-dark"
      >
        <div className="h-full bg-accent transition-[width] duration-500 ease-out dark:bg-accent-dark" style={{ width: `${pct}%` }} />
      </div>
      {description && <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark">{description}</p>}
    </div>
  );
}
