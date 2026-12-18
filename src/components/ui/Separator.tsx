import * as SeparatorPrimitive from "@radix-ui/react-separator";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

interface SeparatorProps
  extends ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root> {
  /** `chrome` keeps the divider readable on the inverse header/footer shell. */
  tone?: "surface" | "chrome";
}

export function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  tone = "surface",
  ...props
}: SeparatorProps) {
  return (
    <SeparatorPrimitive.Root
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "shrink-0",
        tone === "chrome" ? "bg-chrome-border" : "bg-line dark:bg-line-dark",
        orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
        className
      )}
      {...props}
    />
  );
}
