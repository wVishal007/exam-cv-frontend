import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "error" | "success" | "info";

interface InlineMessageProps {
  tone?: Tone;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

const toneStyles: Record<Tone, string> = {
  error:
    "border-danger bg-danger-soft text-danger dark:border-danger-dark dark:bg-danger-soft-dark dark:text-danger-dark",
  success:
    "border-good bg-good-soft text-good dark:border-good-dark dark:bg-good-soft-dark dark:text-good-dark",
  info: "border-line-strong bg-surface-sunken text-ink dark:border-line-strong-dark dark:bg-surface-sunken-dark dark:text-ink-dark",
};

const toneIcons = { error: CircleAlert, success: CircleCheck, info: Info };

export function InlineMessage({ tone = "info", children, action, className }: InlineMessageProps) {
  const Icon = toneIcons[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex flex-wrap items-start justify-between gap-3 rounded-sm border px-4 py-3 text-sm leading-relaxed", toneStyles[tone], className)}
    >
      <span className="flex min-w-0 items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0">{children}</span>
      </span>
      {action && <span className="shrink-0">{action}</span>}
    </div>
  );
}
