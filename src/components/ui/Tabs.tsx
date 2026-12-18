import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
  /** Short count or hint shown beside the label (e.g. number of suggestions). */
  hint?: ReactNode;
  content: ReactNode;
}

interface TabsProps {
  items: TabItem[];
  /** Accessible name for the tab list. */
  ariaLabel?: string;
  className?: string;
  panelClassName?: string;
}

/**
 * Lightweight, dependency-free tabs built to the WAI-ARIA tabs pattern:
 * `role="tablist/tab/tabpanel"`, roving tabindex, and arrow/Home/End keys.
 * Mirrors the interaction model already used by the template radiogroup.
 */
export function Tabs({ items, ariaLabel, className, panelClassName }: TabsProps) {
  const [activeId, setActiveId] = useState(items[0]?.id);
  const triggersRef = useRef<(HTMLButtonElement | null)[]>([]);

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId)
  );
  const active = items[activeIndex];

  function move(next: number) {
    const count = items.length;
    if (!count) return;
    const index = ((next % count) + count) % count;
    const target = items[index];
    if (!target) return;
    setActiveId(target.id);
    triggersRef.current[index]?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        e.preventDefault();
        move(activeIndex + 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        e.preventDefault();
        move(activeIndex - 1);
        break;
      case "Home":
        e.preventDefault();
        move(0);
        break;
      case "End":
        e.preventDefault();
        move(items.length - 1);
        break;
    }
  }

  if (!active) return null;

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex flex-wrap gap-1 rounded-sm border border-line bg-surface-sunken p-1 dark:border-line-dark dark:bg-surface-sunken-dark"
        onKeyDown={handleKeyDown}
      >
        {items.map((item, index) => {
          const selected = item.id === active.id;
          return (
            <button
              key={item.id}
              ref={(node) => {
                triggersRef.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`tabpanel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(item.id)}
              className={cn(
                "inline-flex min-h-10 items-center gap-2 rounded-sm border border-transparent px-3 py-2 text-sm font-medium transition-colors",
                selected
                  ? "border border-line-strong bg-surface-raised text-ink dark:border-line-strong-dark dark:bg-surface-raised-dark dark:text-ink-dark"
                  : "text-ink-muted hover:text-ink dark:text-ink-muted-dark dark:hover:text-ink-dark"
              )}
            >
              {item.label}
              {item.hint !== undefined && (
                <span
                  className={cn(
                    "rounded-sm px-1.5 text-[11px] tabular-nums",
                    selected
                      ? "bg-accent-soft text-accent dark:bg-accent-soft-dark dark:text-accent-dark"
                      : "bg-muted text-ink-muted dark:bg-muted/60 dark:text-ink-muted-dark"
                  )}
                >
                  {item.hint}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`tabpanel-${active.id}`}
        aria-labelledby={`tab-${active.id}`}
        tabIndex={0}
        className={cn("animate-[fadeIn_0.25s_ease-out]", panelClassName)}
      >
        {active.content}
      </div>
    </div>
  );
}
