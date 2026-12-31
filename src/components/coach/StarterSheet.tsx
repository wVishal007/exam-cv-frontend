const FAMILIES = [
  {
    guide: "Resume writing",
    prompts: [
      "How do I write a strong project bullet if I have no metrics?",
      "Which sections of my resume should come first for an ATS?",
    ],
  },
  {
    guide: "Interview prep",
    prompts: [
      "Help me prepare for “tell me about a time you failed”.",
      "How do I answer “why are you leaving your current role”?",
    ],
  },
  {
    guide: "Job search & referrals",
    prompts: [
      "How should I ask someone for a referral?",
      "What should I include in a short follow-up after applying?",
    ],
  },
];

interface StarterSheetProps {
  onSelect: (prompt: string) => void;
  disabled?: boolean;
}

/** Ruled starter questions drawn from the three career guides. */
export function StarterSheet({ onSelect, disabled = false }: StarterSheetProps) {
  return (
    <section aria-label="Suggested questions" className="flex flex-col">
      <p className="max-w-[68ch] text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark">
        Answers use the career guides and your resume when you attach one. General advice is labeled as such.
      </p>
      <div className="mt-5 divide-y divide-line border-y border-line dark:divide-line-dark dark:border-line-dark">
        {FAMILIES.map((family) => (
          <div key={family.guide} className="grid gap-3 py-5 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8">
            <div>
              <h2 className="font-serif text-lg font-medium tracking-tight text-ink dark:text-ink-dark">
                {family.guide}
              </h2>
              <p className="mt-1 text-xs text-ink-muted dark:text-ink-muted-dark">Career guide</p>
            </div>
            <ul className="flex flex-col gap-1">
              {family.prompts.map((prompt) => (
                <li key={prompt}>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelect(prompt)}
                    className="group flex w-full items-start gap-3 py-2 text-left text-sm leading-relaxed text-ink transition-colors hover:text-accent disabled:opacity-50 dark:text-ink-dark dark:hover:text-accent-dark"
                  >
                    <span className="margin-mark shrink-0" aria-hidden="true">?</span>
                    <span>{prompt}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
