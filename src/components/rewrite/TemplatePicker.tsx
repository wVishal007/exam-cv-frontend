import { Check, Search, X } from "lucide-react";
import type { TemplateOption } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

interface TemplatePickerProps {
  templates: TemplateOption[] | undefined;
  isLoading: boolean;
  error: unknown;
  selectedId: number | null;
  onSelect: (id: number) => void;
  search: string;
  onSearchChange: (value: string) => void;
  canRewrite: boolean;
  isPending: boolean;
  errorMessage?: string | null;
  onRewrite: () => void;
}

export function TemplatePicker({ templates, isLoading, error, selectedId, onSelect, search, onSearchChange, canRewrite, isPending, errorMessage, onRewrite }: TemplatePickerProps) {
  const normalized = search.trim().toLowerCase();
  const filtered = templates?.filter((t) => !normalized || t.name.toLowerCase().includes(normalized) || `template ${t.template_id}`.includes(normalized)) ?? [];
  const selected = templates?.find((t) => t.template_id === selectedId);

  return (
    <Card className="border-t-4 border-t-ink dark:border-t-ink-dark">
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <CardTitle>2. Choose a template</CardTitle>
            <CardDescription>Pick the layout for your rewritten PDF.</CardDescription>
          </div>
          {templates && templates.length > 0 && (
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted dark:text-ink-muted-dark" aria-hidden="true" />
              <Input type="search" value={search} onChange={(e) => onSearchChange(e.target.value)} placeholder="Find a template" aria-label="Find a template" className="pl-9 pr-9" />
              {search && (
                <button type="button" onClick={() => onSearchChange("")} aria-label="Clear search" className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-sm text-ink-muted hover:bg-muted hover:text-ink dark:text-ink-muted-dark dark:hover:bg-muted-dark dark:hover:text-ink-dark">
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </CardHeader>
      <CardBody className="flex flex-col gap-5">
        {isLoading && <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] w-full" />)}</div>}
        {!!error && <InlineMessage tone="error">Couldn't load templates. Refresh the page to try again.</InlineMessage>}

        {templates && templates.length > 0 && (
          filtered.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {filtered.map((t) => {
                const selectedCard = selectedId === t.template_id;
                return (
                  <button
                    key={t.template_id}
                    type="button"
                    aria-label={`Select ${t.name} template`}
                    aria-pressed={selectedCard}
                    onClick={() => onSelect(t.template_id)}
                    className={cn(
                      "group rounded-sm border bg-surface-raised text-left transition-colors dark:bg-surface-raised-dark",
                      selectedCard
                        ? "border-accent bg-accent-soft/40 dark:border-accent-dark dark:bg-accent-soft-dark/40"
                        : "border-line hover:border-line-strong dark:border-line-dark dark:hover:border-line-strong-dark"
                    )}
                  >
                    <div className="relative aspect-[3/4] overflow-hidden border-b border-line bg-muted dark:border-line-dark dark:bg-muted-dark">
                      <img src={t.preview_img} alt={`${t.name} template preview`} className="h-full w-full object-cover object-top" loading="lazy" />
                      {selectedCard && (
                        <span className="margin-mark absolute right-2 top-2 bg-surface-raised dark:bg-surface-raised-dark">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                    <div className="px-3 py-3">
                      <p className="text-sm font-medium text-ink dark:text-ink-dark">{t.name}</p>
                      <p className="mt-1 text-xs tabular-nums text-ink-muted dark:text-ink-muted-dark">Template {t.template_id}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : <InlineMessage tone="info">No templates match "{search}".</InlineMessage>
        )}

        {templates && templates.length === 0 && <InlineMessage tone="info">No templates are available right now.</InlineMessage>}

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4 dark:border-line-dark">
          <Button onClick={onRewrite} loading={isPending} disabled={!canRewrite}>
            {isPending ? "Rewriting..." : "Rewrite resume"}
          </Button>
          <p className="text-sm text-ink-muted dark:text-ink-muted-dark">
            {selected ? `Selected: ${selected.name}` : "Select a template to continue."}
          </p>
        </div>
        {errorMessage && <InlineMessage tone="error">{errorMessage}</InlineMessage>}
      </CardBody>
    </Card>
  );
}
