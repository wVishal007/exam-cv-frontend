import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-xs font-medium", {
  variants: {
    variant: {
      default: "border-accent bg-accent-soft text-accent dark:border-accent-dark dark:bg-accent-soft-dark dark:text-accent-dark",
      outline: "border-line-strong bg-transparent text-ink-muted dark:border-line-strong-dark dark:text-ink-muted-dark",
      danger: "border-danger bg-danger-soft text-danger dark:border-danger-dark dark:bg-danger-soft-dark dark:text-danger-dark",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Badge({ className, variant, ...props }: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
