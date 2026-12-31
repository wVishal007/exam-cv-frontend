import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Plus, Building2, Sparkles, Search } from 'lucide-react';

interface EmptyStateProps {
  variant?: 'jobs' | 'searches' | 'default';
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

const illustrations = {
  jobs: (
    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)]">
      <Building2 className="w-10 h-10" />
    </div>
  ),
  searches: (
    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-accent-light)] text-[var(--color-accent)]">
      <Sparkles className="w-10 h-10" />
    </div>
  ),
  default: (
    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-[var(--color-text-muted)]">
      <Search className="w-10 h-10" />
    </div>
  ),
};

const defaultDescriptions = {
  jobs: "No job listings match your criteria yet. Try broadening your search or create a saved search to get notified when new matches appear.",
  searches: "You haven't created any saved searches yet. Set up a search with your preferred keywords, location, and filters to get automatic job matches.",
  default: "No results found. Try adjusting your search terms or filters.",
};

const defaultActions = {
  jobs: (
    <button className="btn btn-primary">
      <Plus className="w-4 h-4 mr-2" />
      Create Saved Search
    </button>
  ),
  searches: (
    <button className="btn btn-primary">
      <Plus className="w-4 h-4 mr-2" />
      Create Your First Search
    </button>
  ),
  default: null,
};

export function EmptyState({ variant = 'default', title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn(
      "flex flex-col items-center justify-center rounded-lg border border-dashed border-[var(--color-border)] px-6 py-12 text-center dark:border-[var(--color-border-dark)]",
      className
    )}>
      {illustrations[variant]}
      <h3 className="font-serif text-2xl font-semibold tracking-tight text-[var(--color-text)] mb-2">
        {title}
      </h3>
      {description ? (
        <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-[var(--color-text-muted)]">
          {description}
        </p>
      ) : (
        <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-[var(--color-text-muted)]">
          {defaultDescriptions[variant]}
        </p>
      )}
      {action ? (
        <div className="mt-6">{action}</div>
      ) : defaultActions[variant] ? (
        <div className="mt-6">{defaultActions[variant]}</div>
      ) : null}
    </div>
  );
}

// Convenience components for common empty states
export function EmptyJobsState({ onCreateSearch }: { onCreateSearch?: () => void }) {
  return (
    <EmptyState
      variant="jobs"
      title="No jobs found"
      action={onCreateSearch ? (
        <button onClick={onCreateSearch} className="btn btn-primary">
          <Plus className="w-4 h-4 mr-2" />
          Create Saved Search
        </button>
      ) : undefined}
    />
  );
}

export function EmptySearchesState({ onCreateSearch }: { onCreateSearch?: () => void }) {
  return (
    <EmptyState
      variant="searches"
      title="No saved searches yet"
      action={onCreateSearch ? (
        <button onClick={onCreateSearch} className="btn btn-primary">
          <Plus className="w-4 h-4 mr-2" />
          Create Your First Search
        </button>
      ) : undefined}
    />
  );
}