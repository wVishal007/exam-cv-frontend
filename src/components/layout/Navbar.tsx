import { Link, NavLink } from "react-router-dom";
import { LogOut, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/DropdownMenu";
import { MobileNav } from "./MobileNav";
import { navLinks } from "./navLinks";

export function Navbar() {
  const { isAuthenticated, logout, user } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-chrome-border bg-chrome-bg/95 text-chrome-fg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6">
        <div className="flex min-w-0 items-center gap-8">
          <Link
            to="/app/analyze"
            className="shrink-0 font-serif text-xl font-semibold tracking-tight text-chrome-fg focus-visible:outline-chrome-accent"
          >
            exam-cv
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `border-b pb-0.5 text-sm transition-colors focus-visible:outline-chrome-accent ${
                    isActive
                      ? "border-chrome-accent font-medium text-chrome-fg"
                      : "border-transparent text-chrome-muted hover:border-chrome-border hover:text-chrome-fg"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden lg:block"><ThemeToggle /></div>
          {isAuthenticated && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="chrome"
                  size="icon"
                  aria-label="Open account menu"
                  className="hidden lg:inline-flex"
                >
                  <User className="h-4 w-4" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="text-chrome-fg">
                  {user ? `Account #${user.user_id}` : "Account"}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-chrome-muted dark:text-chrome-muted-dark" disabled>
                  <span>Unlimited credits</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={logout}
                  className="text-chrome-danger data-[highlighted]:text-chrome-danger"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
