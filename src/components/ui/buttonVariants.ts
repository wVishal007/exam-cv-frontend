import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm border text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50 dark:focus-visible:outline-accent-dark",
  {
    variants: {
      variant: {
        primary:
          "border-ink bg-ink text-paper hover:bg-ink/90 dark:border-accent-dark dark:bg-accent-dark dark:text-paper-dark dark:hover:bg-accent-dark/90",
        secondary:
          "border-line-strong bg-transparent text-ink hover:bg-muted dark:border-line-strong-dark dark:text-ink-dark dark:hover:bg-muted-dark",
        outline:
          "border-line-strong bg-transparent text-ink hover:bg-muted dark:border-line-strong-dark dark:text-ink-dark dark:hover:bg-muted-dark",
        ghost:
          "border-transparent bg-transparent text-ink-muted hover:bg-muted hover:text-ink dark:text-ink-muted-dark dark:hover:bg-muted-dark dark:hover:text-ink-dark",
        danger:
          "border-danger bg-danger text-paper hover:bg-danger/90 dark:border-danger-dark dark:bg-danger-dark dark:text-paper-dark dark:hover:bg-danger-dark/90",
        // Chrome variants sit on the inverse shell, never on the body surface.
        chrome:
          "border-chrome-border bg-transparent text-chrome-fg hover:border-chrome-fg/50 hover:bg-chrome-fg/10 focus-visible:outline-chrome-accent",
        "chrome-primary":
          "border-chrome-accent bg-chrome-accent text-chrome-on-accent hover:bg-chrome-accent/90 hover:text-chrome-on-accent focus-visible:outline-chrome-accent",
      },
      size: {
        default: "h-11 px-4 py-2",
        sm: "h-10 px-3 text-[13px]",
        lg: "h-12 px-5",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  }
);
