import type { ReactNode } from "react";
import type { DeepMatchResult, ResumeAnalysis } from "@/types";
import { AskCoachLink } from "@/components/coach/AskCoachLink";
import { DeepMatchPanel } from "@/components/DeepMatchPanel";
import { Button } from "@/components/ui/Button";
import { ScoreGauge } from "@/components/ui/ScoreGauge";

interface AnalysisReportProps {
  result: ResumeAnalysis | undefined;
  deepMatch?: DeepMatchResult | null;
  deepMatchPending?: boolean;
  onDeepMatch?: () => void;
  onDismissDeepMatch?: () => void;
  onRewriteWithAnalysis?: () => void;
}

function lines(value: string | null | undefined, fallback: string) {
  if (!value) return [fallback];
  const parts = value.split(/\r?\n/).map((part) => part.trim()).filter(Boolean);
  return parts.length ? parts : [fallback];
}

export function AnalysisReport({
  result,
  deepMatch,
  deepMatchPending = false,
  onDeepMatch,
  onDismissDeepMatch,
  onRewriteWithAnalysis,
}: AnalysisReportProps) {
  if (!result) return <IllustrativeReport />;

  const scores = [result.ats_score, result.analysis_match_score];
  const ready = scores.every((score) => Number.isFinite(score) && score >= 80);

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b-2 border-ink pb-4 dark:border-ink-dark">
        <span className="verdict-stamp">{ready ? "READY" : "REVIEW"}</span>
        <p className="text-sm font-medium text-ink dark:text-ink-dark">
          {ready
            ? "Both scores are strong. Check the rewrite before sending."
            : "Review the marked notes below before sending."}
        </p>
      </div>

      <div className="grid gap-7 border-b border-line py-6 dark:border-line-dark sm:grid-cols-2">
        <ScoreGauge score={result.ats_score} label="ATS score" size={120} />
        <ScoreGauge score={result.analysis_match_score} label="Job match" size={120} />
      </div>

      <ReportSection title="What works" mark="K" tone="good">
        {lines(result.feedback, "No feedback available.").map((line, index) => (
          <MarkedLine key={`feedback-${index}`} mark="K" tone="good">
            {line}
          </MarkedLine>
        ))}
      </ReportSection>

      <ReportSection title="What to improve" mark="F" tone="warn">
        {lines(result.suggestions, "No suggestions available.").map((line, index) => (
          <MarkedLine key={`suggestion-${index}`} mark="F" tone="warn">
            {line}
          </MarkedLine>
        ))}
      </ReportSection>

      <ReportSection title="Job description match" mark="M" tone="neutral" last>
        {lines(result.job_vs_resume_analysis, "No job match analysis available.").map((line, index) => (
          <MarkedLine key={`match-${index}`} mark="M" tone="neutral">
            {line}
          </MarkedLine>
        ))}
      </ReportSection>

      {deepMatch && <DeepMatchPanel result={deepMatch} onDismiss={onDismissDeepMatch} />}

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-5 dark:border-line-dark">
        {result.has_job_description && onDeepMatch && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={deepMatchPending}
            onClick={onDeepMatch}
          >
            {deepMatch ? "Refresh Deep Match" : "Run Deep Match"}
          </Button>
        )}
        {onRewriteWithAnalysis && (
          <Button type="button" variant="secondary" size="sm" onClick={onRewriteWithAnalysis}>
            Rewrite using this analysis
          </Button>
        )}
        <AskCoachLink resumeId={result.resume_id} />
      </div>
    </div>
  );
}

function ReportSection({
  title,
  mark,
  tone,
  last,
  children,
}: {
  title: string;
  mark: string;
  tone: "good" | "warn" | "neutral";
  last?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={last ? "pt-6" : "border-b border-line py-6 dark:border-line-dark"}>
      <div className="mb-4 flex items-center gap-3">
        <span className={`margin-mark ${tone === "warn" ? "warn" : ""}`} aria-hidden="true">
          {mark}
        </span>
        <h3 className="font-serif text-xl font-semibold tracking-tight text-ink dark:text-ink-dark">
          {title}
        </h3>
      </div>
      <div className="max-w-[70ch] space-y-3">{children}</div>
    </section>
  );
}

function MarkedLine({
  mark,
  tone,
  children,
}: {
  mark: string;
  tone: "good" | "warn" | "neutral";
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-3 border-b border-line/70 pb-3 last:border-0 dark:border-line-dark/70">
      <span className={`margin-mark ${tone === "warn" ? "warn" : ""}`} aria-hidden="true">
        {mark}
      </span>
      <p className="text-sm leading-relaxed text-ink dark:text-ink-dark">{children}</p>
    </div>
  );
}

function IllustrativeReport() {
  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b-2 border-ink pb-4 dark:border-ink-dark">
        <span className="verdict-stamp">SAMPLE</span>
        <p className="text-sm font-medium text-ink dark:text-ink-dark">
          Illustrative report. These marks are synthetic, not your results.
        </p>
      </div>

      <div className="grid gap-7 border-b border-line py-6 dark:border-line-dark sm:grid-cols-2">
        <ScoreGauge score={78} label="ATS score" size={120} />
        <ScoreGauge score={64} label="Job match" size={120} />
      </div>

      <ReportSection title="What works" mark="K" tone="good">
        <MarkedLine mark="K" tone="good">
          Project bullets show scope and outcomes a reader can scan.
        </MarkedLine>
        <MarkedLine mark="K" tone="good">
          Section order survives ATS parsing.
        </MarkedLine>
      </ReportSection>

      <ReportSection title="What to improve" mark="F" tone="warn">
        <MarkedLine mark="F" tone="warn">
          Add role terms like design systems, SQL, and stakeholder research where you actually used them.
        </MarkedLine>
        <MarkedLine mark="F" tone="warn">
          Move email, phone, and portfolio into the first third of the page.
        </MarkedLine>
      </ReportSection>

      <ReportSection title="Next action" mark="M" tone="neutral" last>
        <MarkedLine mark="M" tone="neutral">
          Rewrite with a clean template and download the PDF.
        </MarkedLine>
        <p className="text-xs text-ink-muted dark:text-ink-muted-dark">
          Synthetic example for demonstration only. Upload a resume to see your report.
        </p>
      </ReportSection>
    </div>
  );
}
