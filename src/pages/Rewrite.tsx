import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Check } from "lucide-react";
import type { RewriteResult } from "@/types";
import { useRewriteResume, useTemplates, useGeneratedResumePdf } from "@/hooks/useResume";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { getErrorMessage } from "@/lib/axios";
import { PageHeader } from "@/components/layout/PageHeader";
import { UploadStep } from "@/components/rewrite/UploadStep";
import { TemplatePicker } from "@/components/rewrite/TemplatePicker";
import { ResultPanel } from "@/components/rewrite/ResultPanel";
import { Button } from "@/components/ui/Button";

interface ReuseState {
  analysisId?: number;
  sourceResumeId?: number;
  jobDescription?: string;
}

export function Rewrite() {
  const location = useLocation();
  const incoming = (location.state ?? {}) as ReuseState;
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState(incoming.jobDescription ?? "");
  const [templateId, setTemplateId] = useState<number | null>(null);
  const [templateSearch, setTemplateSearch] = useState("");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [rewriteError, setRewriteError] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [result, setResult] = useState<RewriteResult | null>(null);
  const [reuse, setReuse] = useState<{ analysisId: number; sourceResumeId: number } | null>(
    incoming.analysisId ? { analysisId: incoming.analysisId, sourceResumeId: incoming.sourceResumeId ?? 0 } : null
  );

  const templatesQuery = useTemplates();
  const rewriteMutation = useRewriteResume();
  const pdfMutation = useGeneratedResumePdf();
  useDocumentTitle("Rewrite");

  useEffect(() => {
    return () => { if (pdfUrl) URL.revokeObjectURL(pdfUrl); };
  }, [pdfUrl]);

  async function handleRewrite() {
    if (!file || templateId === null) return;
    // A new attempt must not leave the previous rewrite's result or preview
    // visible if this attempt fails.
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    setPdfUrl(null);
    setResult(null);
    setRewriteError(null);
    setPdfError(null);
    try {
      const data = await rewriteMutation.mutateAsync({
        file,
        jobDescription,
        templateId,
        analysisId: reuse?.analysisId,
        sourceResumeId: reuse?.sourceResumeId,
      });
      setResult(data);
      setPdfLoading(true);
      try {
        const blob = await pdfMutation.mutateAsync(data.new_resume_id);
        setPdfUrl((previous) => { if (previous) URL.revokeObjectURL(previous); return URL.createObjectURL(blob); });
      } catch (err) {
        setPdfError(await getErrorMessage(err, "The rewrite finished, but the PDF could not be loaded."));
      } finally {
        setPdfLoading(false);
      }
    } catch (err) {
      setRewriteError(await getErrorMessage(err, "Something went wrong while rewriting. Try again."));
    }
  }

  const steps = [
    { num: 1, label: "Upload resume", done: !!file },
    { num: 2, label: "Choose template", done: templateId !== null },
    { num: 3, label: "Download PDF", done: !!result },
  ];

  return (
    <div className="page-enter flex flex-col gap-7">
      <PageHeader title="Rewrite a resume" description="Upload your resume, choose a template, and download a clean LaTeX PDF.">
        <nav aria-label="Progress" className="border-t border-line pt-4 dark:border-line-dark">
          <ol className="flex flex-wrap gap-x-6 gap-y-2">
            {steps.map((step) => (
              <li key={step.num} className="flex items-center gap-2 text-sm">
                <span className={`margin-mark ${step.done ? "" : "border-line-strong text-ink-muted dark:border-line-strong-dark dark:text-ink-muted-dark"}`} aria-hidden="true">
                  {step.done ? <Check className="h-3.5 w-3.5" /> : step.num}
                </span>
                <span className={step.done ? "font-medium text-ink dark:text-ink-dark" : "text-ink-muted dark:text-ink-muted-dark"}>
                  {step.label}
                </span>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mt-4 flex items-center gap-2 text-xs text-ink-muted dark:text-ink-muted-dark">
          <span className="inline-flex items-center gap-1 rounded-sm border border-accent bg-accent-soft px-2 py-0.5 font-medium text-accent dark:border-accent-dark dark:bg-accent-soft-dark dark:text-accent-dark">
            Beta
          </span>
          <span>Unlimited credits during beta — analyze, rewrite, and run Deep Match without credit limits.</span>
        </div>
      </PageHeader>

      <div className="grid gap-7 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
        <div className="flex flex-col gap-7">
          {reuse && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-y border-accent bg-accent-soft px-4 py-3 dark:border-accent-dark dark:bg-accent-soft-dark">
              <div className="flex items-center gap-3">
                <span className="margin-mark shrink-0" aria-hidden="true">A</span>
                <div>
                  <p className="text-sm font-medium text-ink dark:text-ink-dark">Saved analysis ready to reuse</p>
                  <p className="text-xs text-ink-muted dark:text-ink-muted-dark">
                    Upload the exact same resume to skip re-analysis.
                  </p>
                </div>
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => setReuse(null)}>
                Don&apos;t reuse
              </Button>
            </div>
          )}
          <UploadStep file={file} onFileSelect={setFile} jobDescription={jobDescription} onJobDescriptionChange={setJobDescription} hasResult={!!result} />
          <TemplatePicker
            templates={templatesQuery.data}
            isLoading={templatesQuery.isLoading}
            error={templatesQuery.error}
            selectedId={templateId}
            onSelect={setTemplateId}
            search={templateSearch}
            onSearchChange={setTemplateSearch}
            canRewrite={!!file && templateId !== null}
            isPending={rewriteMutation.isPending}
            errorMessage={rewriteError}
            onRewrite={handleRewrite}
          />
        </div>

        <ResultPanel result={result} pdfUrl={pdfUrl} isLoading={rewriteMutation.isPending} pdfLoading={pdfLoading} pdfError={pdfError} />
      </div>
    </div>
  );
}
