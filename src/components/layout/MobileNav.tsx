import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/Sheet";
import { Separator } from "@/components/ui/Separator";
import { useAuth } from "@/context/AuthContext";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { navLinks } from "./navLinks";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button type="button" variant="chrome" size="icon" aria-label="Open menu" className="lg:hidden">
          <Menu className="h-4 w-4" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex flex-col bg-chrome-bg text-chrome-fg">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <nav aria-label="Primary" className="flex flex-col gap-1">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `rounded-sm px-3 py-2.5 text-sm transition-colors focus-visible:outline-chrome-accent ${
                  isActive
                    ? "bg-chrome-fg/10 font-medium text-chrome-fg"
                    : "text-chrome-muted hover:bg-chrome-fg/10 hover:text-chrome-fg"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <Separator tone="chrome" className="my-4" />
        <div className="mt-auto flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3 px-1">
            <span className="text-sm text-chrome-muted">Theme</span>
            <ThemeToggle />
          </div>
          {isAuthenticated && (
            <Button type="button" variant="chrome" className="w-full" onClick={() => { logout(); setOpen(false); }}>Sign out</Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
