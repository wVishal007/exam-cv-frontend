import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

export function Card({ children, className = "", ...rest }: CardProps) {
  return (
    <div
      className={cn(
        "border border-line bg-surface-raised text-card-foreground dark:border-line-dark dark:bg-surface-raised-dark",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "" }: CardProps) {
  return (
    <div className={cn("border-b border-line px-5 py-4 dark:border-line-dark", className)}>
      {children}
    </div>
  );
}

export function CardBody({ children, className = "" }: CardProps) {
  return <div className={cn("px-5 py-5", className)}>{children}</div>;
}

export function CardTitle({ children, className = "" }: CardProps) {
  return <h3 className={cn("font-serif text-lg font-semibold tracking-tight text-ink dark:text-ink-dark", className)}>{children}</h3>;
}

export function CardDescription({ children, className = "" }: CardProps) {
  return <p className={cn("mt-1 text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark", className)}>{children}</p>;
}
