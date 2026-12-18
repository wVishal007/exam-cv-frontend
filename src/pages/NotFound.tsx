import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";

export function NotFound() {
  const { isAuthenticated } = useAuth();
  useDocumentTitle("Page not found");
  return (
    <div className="flex min-h-screen flex-col bg-paper dark:bg-paper-dark">
      <PublicHeader />
      <main id="main" className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
        <p className="font-serif text-6xl font-semibold tabular-nums text-accent dark:text-accent-dark">404</p>
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-ink dark:text-ink-dark">Page not found</h1>
        <p className="max-w-sm text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark">The link may be broken, or the page may have moved.</p>
        <Button asChild variant="secondary">
          <Link to={isAuthenticated ? "/app/analyze" : "/"}>{isAuthenticated ? "Go to workspace" : "Go to home"}</Link>
        </Button>
      </main>
      <Footer />
    </div>
  );
}