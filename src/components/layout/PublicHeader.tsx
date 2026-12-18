import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Button } from "@/components/ui/Button";

export function PublicHeader() {
  const { isAuthenticated } = useAuth();
  return (
    <header className="border-b border-chrome-border bg-chrome-bg/95 text-chrome-fg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        <Link
          to="/"
          className="font-serif text-xl font-semibold tracking-tight text-chrome-fg focus-visible:outline-chrome-accent"
        >
          exam-cv
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to="/#templates"
            className="hidden min-h-10 rounded-sm px-3 py-2 text-sm text-chrome-muted transition-colors hover:bg-chrome-fg/10 hover:text-chrome-fg focus-visible:outline-chrome-accent sm:inline-flex"
          >
            Templates
          </Link>
          <ThemeToggle />
          {isAuthenticated ? (
            <Button asChild size="sm" variant="chrome-primary"><Link to="/app/analyze">Open workspace</Link></Button>
          ) : (
            <Button asChild size="sm" variant="chrome"><Link to="/login">Sign in</Link></Button>
          )}
        </div>
      </div>
    </header>
  );
}
