import { FileText } from "lucide-react";
import type { RewriteResult } from "@/types";
import { AskCoachLink } from "@/components/coach/AskCoachLink";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { LongTaskProgress } from "@/components/ui/LongTaskProgress";
import { ScoreGauge } from "@/components/ui/ScoreGauge";

interface ResultPanelProps {
  result: RewriteResult | null;
  pdfUrl: string | null;
  isLoading: boolean;
  pdfLoading: boolean;
  pdfError?: string | null;
}

export function ResultPanel({ result, pdfUrl, isLoading, pdfLoading, pdfError }: ResultPanelProps) {
  return (
    <Card className="min-h-[420px] border-t-4 border-t-accent dark:border-t-accent-dark">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>3. Your rewritten resume</CardTitle>
            <CardDescription>Preview the PDF, then download it.</CardDescription>
          </div>
          {pdfUrl && <Button asChild variant="secondary" size="sm"><a href={pdfUrl} download="resume.pdf">Download PDF</a></Button>}
        </div>
      </CardHeader>
      <CardBody className="flex min-w-0 flex-col gap-6">
        {isLoading ? (
          <LongTaskProgress active={isLoading} title="Rewriting your resume" description="Rewriting content, applying the template, and compiling the PDF." estimatedSeconds={80} className="mx-auto mt-8 max-w-md" />
        ) : result ? (
          <>
            <div className="grid gap-7 border-b border-line pb-6 dark:border-line-dark sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <ScoreGauge score={result.ats_score} label="ATS score" size={120} />
                <p className="text-xs leading-relaxed text-ink-muted dark:text-ink-muted-dark">Readability score for the rewritten version.</p>
              </div>
              <div className="flex flex-col gap-2">
                <ScoreGauge score={result.analysis_match_score} label="Job match" size={120} />
                <p className="text-xs leading-relaxed text-ink-muted dark:text-ink-muted-dark">How closely the rewrite matches the job description.</p>
              </div>
            </div>

            {result.analysis_reused && (
              <p className="border-l-2 border-accent pl-3 text-xs text-ink-muted dark:border-accent-dark dark:text-ink-muted-dark">
                Saved analysis reused — no extra analysis call.
              </p>
            )}

            {pdfLoading && <InlineMessage tone="info">Loading PDF preview...</InlineMessage>}
            {pdfError && <InlineMessage tone="error">{pdfError}</InlineMessage>}

            {pdfUrl ? (
              <div className="overflow-hidden rounded-sm border border-line-strong bg-surface-sunken dark:border-line-strong-dark dark:bg-surface-sunken-dark">
                <div className="flex items-center justify-between gap-3 border-b border-line px-3 py-2 dark:border-line-dark">
                  <span className="text-xs font-medium text-ink-muted dark:text-ink-muted-dark">PDF preview</span>
                  <span className="text-xs tabular-nums text-ink-muted dark:text-ink-muted-dark">resume.pdf</span>
                </div>
                <iframe src={pdfUrl} title="Rewritten resume PDF" className="h-[680px] w-full bg-surface-sunken dark:bg-surface-sunken-dark" />
              </div>
            ) : !pdfLoading && (
              <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-line-strong px-6 py-14 text-center dark:border-line-strong-dark">
                <span className="margin-mark" aria-hidden="true"><FileText className="h-4 w-4" /></span>
                <p className="mt-4 text-sm text-ink-muted dark:text-ink-muted-dark">
                  The rewrite was saved, but its preview is unavailable. Download it again from History.
                </p>
              </div>
            )}

            <AskCoachLink resumeId={result.resume_id} />
          </>
        ) : (
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-sm border border-dashed border-line-strong px-6 py-14 text-center dark:border-line-strong-dark">
            <span className="margin-mark" aria-hidden="true"><FileText className="h-4 w-4" /></span>
            <p className="mt-4 font-serif text-2xl font-semibold text-ink dark:text-ink-dark">No rewrite yet</p>
            <p className="mt-2 max-w-[36ch] text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark">
              Upload a resume, choose a template, then generate your rewritten PDF.
            </p>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
