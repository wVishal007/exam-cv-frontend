import type { ReactNode } from "react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";

interface LegalLayoutProps { title: string; children: ReactNode; }

export function LegalLayout({ title, children }: LegalLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-paper dark:bg-paper-dark">
      <PublicHeader />
      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-6 py-14 sm:py-16">
        <p className="font-serif text-lg font-semibold text-accent dark:text-accent-dark">Legal</p>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-ink dark:text-ink-dark">{title}</h1>
        <div className="mt-8 max-w-[65ch] space-y-8 text-sm leading-7 text-ink dark:text-ink-dark">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}