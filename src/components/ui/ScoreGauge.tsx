interface ScoreGaugeProps {
  score: number;
  label: string;
  size?: number;
}

function statusFor(score: number): { word: string; tone: "good" | "warn" } {
  if (score >= 80) return { word: "Strong", tone: "good" };
  if (score >= 60) return { word: "Good", tone: "good" };
  return { word: "Needs work", tone: "warn" };
}

/** A ruled score box: the number is the mark, not a decorative gauge. */
export function ScoreGauge({ score, label, size = 128 }: ScoreGaugeProps) {
  const isValid = Number.isFinite(score);
  const clamped = isValid ? Math.min(100, Math.max(0, score)) : 0;
  const status = isValid ? statusFor(clamped) : null;

  return (
    <div className="flex min-w-0 flex-col gap-2" style={{ maxWidth: size }}>
      <div
        className="flex items-end justify-between gap-3 border-b-2 border-ink/80 pb-1.5 dark:border-ink-dark/80"
        role="img"
        aria-label={
          isValid
            ? `${label}: ${score} out of 100, ${status?.word}`
            : `${label}: not scored`
        }
      >
        <span className="font-serif text-4xl font-semibold leading-none tabular-nums text-ink dark:text-ink-dark">
          {isValid ? score : "?"}
        </span>
        {status && (
          <span
            className={`text-xs font-semibold ${
              status.tone === "warn"
                ? "text-danger dark:text-danger-dark"
                : "text-accent dark:text-accent-dark"
            }`}
          >
            {status.word}
          </span>
        )}
      </div>
      <div className={`score-track ${status?.tone === "warn" ? "warn" : ""}`}>
        <span className="score-fill" style={{ width: `${clamped}%` }} />
      </div>
      <span className="text-xs font-medium text-ink-muted dark:text-ink-muted-dark">
        {label}
      </span>
    </div>
  );
}
