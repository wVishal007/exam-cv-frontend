import { CheckCircle2, XCircle, Info, AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Toast } from "./ToastContext";

type ToastType = Toast["type"];

const icons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle2 className="h-5 w-5" />,
  error: <XCircle className="h-5 w-5" />,
  info: <Info className="h-5 w-5" />,
  warning: <AlertTriangle className="h-5 w-5" />,
};

const colors: Record<ToastType, string> = {
  success: "border-good bg-good-soft text-good dark:border-good-dark dark:bg-good-soft-dark dark:text-good-dark",
  error: "border-danger bg-danger-soft text-danger dark:border-danger-dark dark:bg-danger-soft-dark dark:text-danger-dark",
  info: "border-accent bg-accent-soft text-accent dark:border-accent-dark dark:bg-accent-soft-dark dark:text-accent-dark",
  warning: "border-warn bg-warn-soft text-warn dark:border-warn-dark dark:bg-warn-soft-dark dark:text-warn-dark",
};

export function ToastComponent({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  return (
    <div
      className={cn(
        "pointer-events-auto flex min-w-[300px] max-w-md items-start gap-3 rounded-lg border p-4 shadow-lg",
        colors[toast.type]
      )}
      role="alert"
    >
      <span className="mt-0.5 flex-shrink-0">{icons[toast.type]}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{toast.title}</p>
        {toast.message && <p className="mt-1 text-xs opacity-90">{toast.message}</p>}
      </div>
      <button
        onClick={() => onRemove(toast.id)}
        className="flex-shrink-0 rounded p-1 transition-colors hover:bg-black/10"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
