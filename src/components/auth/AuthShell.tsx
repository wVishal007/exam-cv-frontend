import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

const notes = [
  { title: "ATS score and job match", body: "See what an applicant tracking system reads and how your resume matches the role." },
  { title: "A clearer rewrite", body: "Keep your facts. Improve wording, structure, and fit for the job." },
  { title: "Clean PDF output", body: "Pick a LaTeX template and download a typeset PDF." },
];

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-paper dark:bg-paper-dark">
      <PublicHeader />
      <main id="main" className="mx-auto grid w-full max-w-6xl flex-1 gap-10 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:items-start lg:py-16">
        <section className="max-w-xl">
          <p className="font-serif text-lg font-semibold text-accent dark:text-accent-dark">exam-cv</p>
          <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight text-ink dark:text-ink-dark sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-ink-muted dark:text-ink-muted-dark">{subtitle}</p>
          <div className="mt-10 border-t border-line dark:border-line-dark">
            {notes.map((note) => (
              <div key={note.title} className="grid gap-1 border-b border-line py-4 dark:border-line-dark sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-6">
                <p className="text-sm font-medium text-ink dark:text-ink-dark">{note.title}</p>
                <p className="text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark">{note.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm text-ink-muted dark:text-ink-muted-dark">
            Need help? <Link to="/contact" className="text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink dark:text-ink-dark dark:decoration-line-strong-dark dark:hover:decoration-ink-dark">Contact us</Link>.
          </p>
        </section>
        <section aria-label={title} className="w-full">
          {children}
        </section>
      </main>
      <Footer />
    </div>
  );
}