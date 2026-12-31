import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Plus, Building2, Sparkles, Search } from "lucide-react";
import { Button } from "./Button";

interface EmptyStateProps {
  variant?: "jobs" | "searches" | "default";
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

const illustrations = {
  jobs: (
    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-accent-soft text-accent dark:bg-accent-soft-dark dark:text-accent-dark">
      <Building2 className="h-10 w-10" />
    </div>
  ),
  searches: (
    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-good-soft text-good dark:bg-good-soft-dark dark:text-good-dark">
      <Sparkles className="h-10 w-10" />
    </div>
  ),
  default: (
    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted text-ink-muted dark:bg-muted-dark dark:text-ink-muted-dark">
      <Search className="h-10 w-10" />
    </div>
  ),
};

const defaultDescriptions = {
  jobs: "No job listings match your criteria yet. Try broadening your search or create a saved search to get notified when new matches appear.",
  searches: "You haven't created any saved searches yet. Set up a search with your preferred keywords, location, and filters to get automatic job matches.",
  default: "No results found. Try adjusting your search terms or filters.",
};

export function EmptyState({ variant = "default", title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-line-strong px-6 py-12 text-center dark:border-line-strong-dark",
        className
      )}
    >
      {illustrations[variant]}
      <h3 className="mb-2 font-serif text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark">{title}</h3>
      <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark">
        {description ?? defaultDescriptions[variant]}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function EmptyJobsState({ onCreateSearch }: { onCreateSearch?: () => void }) {
  return (
    <EmptyState
      variant="jobs"
      title="No jobs found"
      action={
        onCreateSearch ? (
          <Button onClick={onCreateSearch}>
            <Plus className="mr-2 h-4 w-4" />
            Create Saved Search
          </Button>
        ) : undefined
      }
    />
  );
}

export function EmptySearchesState({ onCreateSearch }: { onCreateSearch?: () => void }) {
  return (
    <EmptyState
      variant="searches"
      title="No saved searches yet"
      action={
        onCreateSearch ? (
          <Button onClick={onCreateSearch}>
            <Plus className="mr-2 h-4 w-4" />
            Create Your First Search
          </Button>
        ) : undefined
      }
    />
  );
}
