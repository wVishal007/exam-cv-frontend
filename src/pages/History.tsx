import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAnalysisHistory, useRewriteHistory, useGeneratedResumePdf } from "@/hooks/useResume";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { getErrorMessage } from "@/lib/axios";
import { AskCoachLink } from "@/components/coach/AskCoachLink";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { Skeleton } from "@/components/ui/Skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table";

function formatDate(iso: string | null | undefined) {
  if (!iso) return "?";
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? "?" : parsed.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function Score({ value }: { value: number | null | undefined }) {
  return <span className="font-serif text-lg font-semibold tabular-nums text-ink dark:text-ink-dark">{value ?? "?"}</span>;
}

export function History() {
  const analysisQuery = useAnalysisHistory();
  const rewriteQuery = useRewriteHistory();
  const downloadPdf = useGeneratedResumePdf();
  useDocumentTitle("History");
  const [message, setMessage] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  useEffect(() => {
    const error = analysisQuery.error ?? rewriteQuery.error;
    if (!error) return;
    let cancelled = false;
    getErrorMessage(error, "History is unavailable right now.").then((m) => { if (!cancelled) setMessage(m); });
    return () => { cancelled = true; };
  }, [analysisQuery.error, rewriteQuery.error]);

  async function handleDownload(newResumeId: number, fileName: string) {
    try {
      setDownloadingId(newResumeId);
      const blob = await downloadPdf.mutateAsync(newResumeId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName || `resume_${newResumeId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      // Revoke after the click has been dispatched; some browsers need the
      // object URL to live until the next task.
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (error) {
      setMessage(await getErrorMessage(error, "Unable to download the generated resume."));
    } finally {
      setDownloadingId(null);
    }
  }

  const isLoading = analysisQuery.isLoading || rewriteQuery.isLoading;
  const analyses = analysisQuery.data ?? [];
  const rewrites = rewriteQuery.data ?? [];
  const isEmpty = !analyses.length && !rewrites.length && !analysisQuery.isError && !rewriteQuery.isError;

  if (isLoading) {
    return (
      <div className="flex flex-col gap-8">
        <PageHeader title="History" description="Your past analyses and generated resumes." />
        <Card><CardBody className="flex flex-col gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="flex items-center gap-4"><Skeleton className="h-4 w-40" /><Skeleton className="h-4 w-24" /><Skeleton className="h-4 w-12" /><Skeleton className="h-4 flex-1" /></div>)}</CardBody></Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      <PageHeader title="History" description="Your past analyses and generated resumes." />

      {message && (
        <InlineMessage tone="error" action={<Button variant="secondary" size="sm" onClick={() => { setMessage(null); analysisQuery.refetch(); rewriteQuery.refetch(); }}>Try again</Button>}>
          {message}
        </InlineMessage>
      )}

      {isEmpty && (
        <EmptyState
          variant="default"
          title="No history yet"
          description="When you analyze or rewrite a resume, it will show up here."
          action={<div className="flex flex-wrap items-center justify-center gap-3"><Button asChild><Link to="/app/analyze">Analyze a resume</Link></Button><Button asChild variant="secondary"><Link to="/app/rewrite">Rewrite a resume</Link></Button></div>}
        />
      )}

      {analyses.length > 0 && (
        <section className="flex flex-col gap-4">
          <div>
            <h2 className="font-serif text-2xl font-medium tracking-tight text-ink dark:text-ink-dark">Analyses</h2>
            <p className="mt-1 text-sm text-ink-muted dark:text-ink-muted-dark">Scores and feedback from previous uploads.</p>
          </div>
          <Card className="overflow-hidden">
            <Table className="min-w-[700px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Resume</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>ATS</TableHead>
                  <TableHead>Job match</TableHead>
                  <TableHead>Feedback</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {analyses.map((record) => (
                  <TableRow key={`${record.resume_id}-${record.analysis_created_at}`}>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="font-medium text-ink dark:text-ink-dark">{record.file_name}</span>
                        <span className="text-xs tabular-nums text-ink-muted dark:text-ink-muted-dark">#{record.resume_id}</span>
                        <AskCoachLink resumeId={record.resume_id} label="Ask the coach" className="mt-1 text-xs" />
                      </div>
                    </TableCell>
                    <TableCell className="text-ink-muted dark:text-ink-muted-dark">{formatDate(record.analysis_created_at)}</TableCell>
                    <TableCell><Score value={record.ats_score} /></TableCell>
                    <TableCell><Score value={record.analysis_match_score} /></TableCell>
                    <TableCell className="max-w-sm"><p className="line-clamp-2 text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark">{record.feedback || "?"}</p></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </section>
      )}

      {rewrites.length > 0 && (
        <section className="flex flex-col gap-4">
          <div>
            <h2 className="font-serif text-2xl font-medium tracking-tight text-ink dark:text-ink-dark">Generated resumes</h2>
            <p className="mt-1 text-sm text-ink-muted dark:text-ink-muted-dark">Rewritten PDFs you can download again.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rewrites.map((record) => {
              const previewSrc = record.preview_img_url ?? record.preview_img;
              const isTemplatePreview = !record.preview_img_url && !!record.preview_img;

              return (
              <Card key={record.new_resume_id} className="overflow-hidden">
                {previewSrc ? (
                  <div className="relative">
                    <img src={previewSrc} alt={`${record.template_name ?? "Resume"} ${isTemplatePreview ? "template" : "generated"} preview`} className="aspect-[3/4] w-full border-b border-line object-cover object-top dark:border-line-dark" loading="lazy" />
                    {isTemplatePreview && (
                      <span className="absolute bottom-2 left-2 border border-line-strong bg-surface px-2 py-1 text-[11px] font-medium text-ink-muted dark:border-line-strong-dark dark:bg-surface-dark dark:text-ink-muted-dark">
                        Template preview
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex aspect-[3/4] w-full items-center justify-center border-b border-line bg-muted text-sm text-ink-muted dark:border-line-dark dark:bg-muted-dark dark:text-ink-muted-dark">No preview available</div>
                )}
                <CardBody className="flex flex-col gap-4">
                  <div>
                    <p className="font-medium text-ink dark:text-ink-dark">{record.template_name ?? "Unknown template"}</p>
                    <p className="mt-1 truncate text-sm text-ink-muted dark:text-ink-muted-dark">{record.file_name}</p>
                    <p className="mt-1 text-xs tabular-nums text-ink-muted dark:text-ink-muted-dark">{formatDate(record.generated_created_at)}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 border-y border-line py-3 text-sm dark:border-line-dark">
                    <div><p className="text-ink-muted dark:text-ink-muted-dark">ATS score</p><p className="mt-1 font-medium"><Score value={record.ats_score} /></p></div>
                    <div><p className="text-ink-muted dark:text-ink-muted-dark">Job match</p><p className="mt-1 font-medium"><Score value={record.analysis_match_score} /></p></div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button variant="secondary" disabled={downloadingId === record.new_resume_id} onClick={() => handleDownload(record.new_resume_id, record.file_name)}>
                      {downloadingId === record.new_resume_id ? "Downloading..." : "Download PDF"}
                    </Button>
                    <AskCoachLink resumeId={record.resume_id} label="Ask the coach" className="text-xs" />
                  </div>
                </CardBody>
              </Card>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
