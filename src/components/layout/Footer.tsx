import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="border-t border-chrome-border bg-chrome-bg text-chrome-fg">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-8 text-sm sm:flex-row sm:items-center">
        <div className="space-y-1">
          <p className="font-serif text-base text-chrome-fg">exam-cv</p>
          <p className="text-chrome-muted">Resume analysis and LaTeX rewrites.</p>
        </div>
        <nav aria-label="Legal" className="flex items-center gap-5">
          <Link
            to="/privacy"
            className="-my-2 rounded-sm px-1 py-2 underline-offset-4 transition-colors hover:underline focus-visible:underline focus-visible:outline-chrome-accent"
          >
            Privacy
          </Link>
          <Link
            to="/terms"
            className="-my-2 rounded-sm px-1 py-2 underline-offset-4 transition-colors hover:underline focus-visible:underline focus-visible:outline-chrome-accent"
          >
            Terms
          </Link>
          <Link
            to="/contact"
            className="-my-2 rounded-sm px-1 py-2 underline-offset-4 transition-colors hover:underline focus-visible:underline focus-visible:outline-chrome-accent"
          >
            Contact
          </Link>
        </nav>
      </div>
    </footer>
  );
}
