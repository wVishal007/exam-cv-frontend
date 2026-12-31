import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { DeepMatchResult } from "@/types";
import { useAnalyzeResume, useDeepMatch } from "@/hooks/useResume";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { getErrorMessage } from "@/lib/axios";
import { PageHeader } from "@/components/layout/PageHeader";
import { ResumeUploadForm } from "@/components/ResumeUploadForm";
import { AnalysisReport } from "@/components/AnalysisReport";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { LongTaskProgress } from "@/components/ui/LongTaskProgress";

export function Analyze() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [deepMatchState, setDeepMatchState] = useState<{ analysisId: number; result: DeepMatchResult } | null>(null);
  const [deepMatchErrorState, setDeepMatchErrorState] = useState<{ analysisId: number; message: string } | null>(null);
  const mutation = useAnalyzeResume();
  const deepMatchMutation = useDeepMatch();
  const navigate = useNavigate();
  useDocumentTitle("Analyze");

  const analysisId = mutation.data?.analysis_id ?? null;
  const deepMatch = deepMatchState?.analysisId === analysisId ? deepMatchState.result : null;
  const deepMatchError = deepMatchErrorState?.analysisId === analysisId ? deepMatchErrorState.message : null;

  async function handleAnalyze() {
    if (!file) return;
    setError(null);
    try {
      await mutation.mutateAsync({ file, jobDescription });
    } catch (err) {
      setError(await getErrorMessage(err, "Something went wrong while analyzing. Try again."));
    }
  }

  async function handleDeepMatch() {
    const currentAnalysisId = mutation.data?.analysis_id;
    if (!currentAnalysisId || !jobDescription.trim()) return;
    setDeepMatchErrorState(null);
    try {
      const result = await deepMatchMutation.mutateAsync({
        analysisId: currentAnalysisId,
        jobDescription,
      });
      setDeepMatchState({ analysisId: currentAnalysisId, result });
    } catch (err) {
      setDeepMatchErrorState({
        analysisId: currentAnalysisId,
        message: await getErrorMessage(err, "Deep Match did not finish. Try again."),
      });
    }
  }

  function handleRewriteWithAnalysis() {
    if (!mutation.data) return;
    navigate("/app/rewrite", {
      state: {
        analysisId: mutation.data.analysis_id,
        sourceResumeId: mutation.data.resume_id,
        jobDescription,
      },
    });
  }

  return (
    <div className="page-enter flex flex-col gap-7">
      <PageHeader
        title="Analyze a resume"
        description="Upload a PDF to see how an ATS reads it, how it matches a role, and what to fix before sending."
      />

      <div className="grid gap-7 lg:grid-cols-[minmax(0,390px)_minmax(0,1fr)] lg:items-start">
        <Card className="border-t-4 border-t-ink dark:border-t-ink-dark">
          <CardHeader>
            <CardTitle>Start the review</CardTitle>
            <CardDescription>Your file is used to generate the report.</CardDescription>
          </CardHeader>
          <CardBody>
            <ResumeUploadForm
              file={file}
              onFileSelect={setFile}
              jobDescription={jobDescription}
              onJobDescriptionChange={setJobDescription}
              submitLabel={mutation.isPending ? "Analyzing..." : "Analyze resume"}
              onSubmit={handleAnalyze}
              loading={mutation.isPending}
              error={error}
            />
            <div className="mt-4 flex items-center gap-2 text-xs text-ink-muted dark:text-ink-muted-dark">
              <span className="inline-flex items-center gap-1 rounded-sm border border-accent bg-accent-soft px-2 py-0.5 font-medium text-accent dark:border-accent-dark dark:bg-accent-soft-dark dark:text-accent-dark">
                Beta
              </span>
              <span>Unlimited credits during beta — analyze, rewrite, and run Deep Match without credit limits.</span>
            </div>
          </CardBody>
        </Card>

        <div className="min-w-0">
          <div className="mb-4 flex items-end justify-between gap-4 border-b border-line pb-3 dark:border-line-dark">
            <h2 className="font-serif text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark">
              Resume report
            </h2>
            {mutation.data?.resume_id && (
              <span className="text-xs tabular-nums text-ink-muted dark:text-ink-muted-dark">
                ID {mutation.data.resume_id}
              </span>
            )}
          </div>

          <Card className="min-h-[420px]">
            <CardBody className="p-6 sm:p-7">
              {mutation.isPending ? (
                <LongTaskProgress
                  active={mutation.isPending}
                  title="Analyzing your resume"
                  description="Reading the PDF, checking ATS signals, and comparing it with the job description."
                  estimatedSeconds={26}
                  className="mx-auto mt-10 max-w-md"
                />
              ) : (
                <>
                  {deepMatchError && <InlineMessage tone="error">{deepMatchError}</InlineMessage>}
                  <AnalysisReport
                    result={mutation.data}
                    deepMatch={deepMatch}
                    deepMatchPending={deepMatchMutation.isPending}
                    onDeepMatch={() => void handleDeepMatch()}
                    onDismissDeepMatch={() => setDeepMatchState(null)}
                    onRewriteWithAnalysis={mutation.data ? handleRewriteWithAnalysis : undefined}
                  />
                </>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
