import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchTemplates } from "@/api/resume";
import { useAuth } from "@/context/AuthContext";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { AnalysisReport } from "@/components/AnalysisReport";
import { Card, CardBody } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";

const steps = [
  { num: "1", title: "Upload your resume", body: "Start with a PDF. Add a job description if you want a role-specific check." },
  { num: "2", title: "Read the report", body: "See an ATS score, job match, and specific changes to make." },
  { num: "3", title: "Download a rewrite", body: "Choose a LaTeX template and export a clean PDF." },
];

export function Landing() {
  useDocumentTitle("Resume analysis and rewrite");
  const { isAuthenticated } = useAuth();
  const cta = isAuthenticated ? "/app/analyze" : "/register";
  const templatesQuery = useQuery({ queryKey: ["templates", "landing"], queryFn: fetchTemplates, staleTime: Infinity });

  return (
    <div className="flex min-h-screen flex-col bg-paper dark:bg-paper-dark">
      <PublicHeader />
      <main id="main" className="flex-1">
        <section className="border-b-2 border-ink dark:border-ink-dark">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:items-center lg:py-20">
            <div className="max-w-xl page-enter">
              <h1 className="font-serif text-5xl font-semibold leading-[1.05] tracking-[-0.035em] text-ink dark:text-ink-dark sm:text-6xl">
                Your resume, marked for the role.
              </h1>
              <p className="mt-6 max-w-[58ch] text-base leading-relaxed text-ink-muted dark:text-ink-muted-dark sm:text-lg">
                See how an applicant tracking system reads it, what the job is missing, and which fixes matter before you send.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg"><Link to={cta}>{isAuthenticated ? "Open workspace" : "Analyze my resume"}</Link></Button>
                {!isAuthenticated && <Button asChild variant="secondary" size="lg"><Link to="/login">Sign in</Link></Button>}
              </div>
              <p className="mt-4 text-sm text-ink-muted dark:text-ink-muted-dark">
                Free account. Your files stay private to your account.
              </p>
            </div>

            <div className="page-enter">
              <Card className="border-t-4 border-t-accent dark:border-t-accent-dark">
                <CardBody className="p-6 sm:p-7">
                  <h2 className="sr-only">Illustrative resume report</h2>
                  <AnalysisReport result={undefined} />
                </CardBody>
              </Card>
            </div>
          </div>
        </section>

        <section className="border-b border-line dark:border-line-dark">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <div className="max-w-2xl">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-ink dark:text-ink-dark sm:text-4xl">
                The path is short.
              </h2>
              <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark">
                Three steps from upload to a document you can send.
              </p>
            </div>
            <div className="mt-10 grid gap-0 border-t border-line dark:border-line-dark md:grid-cols-3">
              {steps.map((step) => (
                <div key={step.num} className="border-b border-line py-6 dark:border-line-dark md:border-b-0 md:border-r md:px-6 md:first:pl-0 md:last:border-r-0 md:last:pr-0">
                  <span className="margin-mark" aria-hidden="true">{step.num}</span>
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-ink dark:text-ink-dark">{step.title}</h3>
                  <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="templates" className="border-b border-line dark:border-line-dark">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <h2 className="font-serif text-3xl font-semibold tracking-tight text-ink dark:text-ink-dark sm:text-4xl">
                  Built for LaTeX, ready to send.
                </h2>
                <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark">
                  Choose a layout after your analysis. The rewrite keeps your facts and compiles a clean PDF.
                </p>
              </div>
              <Button asChild variant="secondary"><Link to={isAuthenticated ? "/app/rewrite" : "/register"}>{isAuthenticated ? "Open rewrite" : "Create account"}</Link></Button>
            </div>

            <div className="mt-10">
              {templatesQuery.isLoading ? (
                <div className="flex flex-col gap-3">
                  <p className="text-sm text-ink-muted dark:text-ink-muted-dark" role="status">Loading template previews...</p>
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="aspect-[3/4] w-full" />)}
                  </div>
                </div>
              ) : templatesQuery.isError ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-ink-muted dark:text-ink-muted-dark">Templates could not be loaded right now.</p>
                  <Button variant="ghost" onClick={() => templatesQuery.refetch()} className="mt-2">Try again</Button>
                </div>
              ) : templatesQuery.data && templatesQuery.data.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  {templatesQuery.data.slice(0, 4).map((t) => (
                    <div key={t.template_id} className="border border-line bg-surface-raised dark:border-line-dark dark:bg-surface-raised-dark">
                      <div className="aspect-[3/4] overflow-hidden border-b border-line bg-muted dark:border-line-dark dark:bg-muted-dark">
                        <img src={t.preview_img} alt={`${t.name} template preview`} className="h-full w-full object-cover object-top" loading="lazy" />
                      </div>
                      <div className="px-3 py-3">
                        <p className="text-sm font-medium text-ink dark:text-ink-dark">{t.name}</p>
                        <p className="mt-1 text-xs tabular-nums text-ink-muted dark:text-ink-muted-dark">Template {t.template_id}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-ink-muted dark:text-ink-muted-dark">Templates will appear here once the service is connected.</p>
              )}
            </div>
          </div>
        </section>

        <section>
          <div className="mx-auto grid max-w-6xl gap-8 px-6 py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-end">
            <div>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-ink dark:text-ink-dark sm:text-4xl">
                Make the next application easier to read.
              </h2>
              <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark">
                Upload a resume, get a clear report, and export a version you can send with confidence.
              </p>
            </div>
            <div className="flex md:justify-end">
              <Button asChild size="lg"><Link to={cta}>{isAuthenticated ? "Go to workspace" : "Create free account"}</Link></Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
