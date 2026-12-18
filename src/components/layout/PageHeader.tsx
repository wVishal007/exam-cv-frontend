import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children?: ReactNode;
}

export function PageHeader({ title, description, actions, children }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-5 border-b border-line pb-6 dark:border-line-dark">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="max-w-2xl">
          <h1 className="font-serif text-3xl font-medium tracking-tight text-ink dark:text-ink-dark sm:text-4xl">{title}</h1>
          {description && <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark sm:text-base">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  );
}
