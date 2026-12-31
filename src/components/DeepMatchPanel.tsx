import type { DeepMatchResult } from "@/types";
import { Button } from "@/components/ui/Button";

interface DeepMatchPanelProps {
  result: DeepMatchResult;
  onDismiss?: () => void;
}

function KeywordRow({
  title,
  mark,
  words,
  warn = false,
}: {
  title: string;
  mark: string;
  words: string[];
  warn?: boolean;
}) {
  if (words.length === 0) return null;
  return (
    <div className="grid gap-3 border-b border-line py-4 last:border-0 dark:border-line-dark sm:grid-cols-[11rem_minmax(0,1fr)]">
      <div className="flex items-center gap-2.5">
        <span className={`margin-mark ${warn ? "warn" : ""}`} aria-hidden="true">{mark}</span>
        <h4 className="font-serif text-base font-medium text-ink dark:text-ink-dark">{title}</h4>
      </div>
      <ul className="flex flex-wrap gap-2">
        {words.map((word) => (
          <li
            key={word}
            className={`border px-2 py-1 text-xs ${
              warn
                ? "border-danger/50 bg-danger-soft text-danger dark:border-danger-dark/50 dark:bg-danger-soft-dark dark:text-danger-dark"
                : "border-line-strong bg-surface-raised text-ink dark:border-line-strong-dark dark:bg-surface-raised-dark dark:text-ink-dark"
            }`}
          >
            {word}
          </li>
        ))}
      </ul>
    </div>
  );
}

function IssueList({ title, mark, items }: { title: string; mark: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="grid gap-2 border-b border-line py-4 last:border-0 dark:border-line-dark sm:grid-cols-[11rem_minmax(0,1fr)]">
      <div className="flex items-center gap-2.5">
        <span className="margin-mark warn" aria-hidden="true">{mark}</span>
        <h4 className="font-serif text-base font-medium text-ink dark:text-ink-dark">{title}</h4>
      </div>
      <ul className="max-w-[68ch] space-y-2">
        {items.map((item, index) => (
          <li key={`${mark}-${index}`} className="text-sm leading-relaxed text-ink dark:text-ink-dark">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Detailed, opt-in job-description analysis from POST /deep_match. */
export function DeepMatchPanel({ result, onDismiss }: DeepMatchPanelProps) {
  return (
    <section aria-label="Deep match" className="mt-6 border-t-2 border-accent pt-5 dark:border-accent-dark">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="margin-mark" aria-hidden="true">D</span>
          <h3 className="mt-3 font-serif text-xl font-semibold tracking-tight text-ink dark:text-ink-dark">
            Deep match
          </h3>
          <p className="mt-1 text-xs text-ink-muted dark:text-ink-muted-dark">
            Detailed keyword and priority review against the job description.
          </p>
        </div>
        {onDismiss && (
          <Button variant="ghost" size="sm" onClick={onDismiss}>Hide details</Button>
        )}
      </div>

      <div className="mt-5 grid gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-medium text-ink dark:text-ink-dark">Job description fit</span>
          <span className="text-sm font-semibold tabular-nums text-ink dark:text-ink-dark">
            {result.analysis_match_score}/100
          </span>
        </div>
        <div className="score-track" aria-hidden="true">
          <span style={{ width: `${Math.max(0, Math.min(100, result.analysis_match_score))}%` }} />
        </div>
      </div>

      <p className="mt-5 max-w-[68ch] whitespace-pre-wrap break-words text-sm leading-relaxed text-ink dark:text-ink-dark">
        {result.job_analysis_feedback}
      </p>

      <div className="mt-5 divide-y divide-line dark:divide-line-dark">
        <KeywordRow title="Matching keywords" mark="K" words={result.matching_keywords} />
        <KeywordRow title="Missing keywords" mark="M" words={result.missing_keywords} warn />
        <KeywordRow title="Weakly demonstrated" mark="W" words={result.weakly_demonstrated_keywords} warn />
        <KeywordRow title="Do not add without evidence" mark="!" words={result.do_not_add_without_evidence} warn />
        <IssueList title="High priority" mark="H" items={result.high_priority_issues} />
        <IssueList title="Medium priority" mark="M" items={result.medium_priority_issues} />
        <IssueList title="Low priority" mark="L" items={result.low_priority_issues} />
      </div>

      <div className="mt-5 border-l-2 border-accent pl-4 dark:border-accent-dark">
        <p className="text-xs font-medium text-accent dark:text-accent-dark">Recommended positioning</p>
        <p className="mt-1.5 max-w-[68ch] text-sm leading-relaxed text-ink dark:text-ink-dark">
          {result.recommended_positioning}
        </p>
      </div>
    </section>
  );
}
