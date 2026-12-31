import { cn } from '@/lib/utils';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

interface ToastProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

function getIcon(type: ToastType): string {
  switch (type) {
    case 'success': return '✓';
    case 'error': return '✕';
    case 'info': return 'ℹ';
    case 'warning': return '⚠';
    default: return '•';
  }
}

const colors: Record<ToastType, string> = {
  success: 'border-success bg-success-soft text-success',
  error: 'border-danger bg-danger-soft text-danger',
  info: 'border-accent bg-accent-soft text-accent',
  warning: 'border-warning bg-warning-soft text-warning',
};

export function ToastComponent({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  return (
    <div
      className={cn(
        'pointer-events-auto flex items-start gap-3 p-4 rounded-lg border min-w-[300px] max-w-md shadow-lg animate-slide-up',
        colors[toast.type]
      )}
      role="alert"
    >
      <span className="w-5 h-5 flex-shrink-0 mt-0.5 text-lg">{getIcon(toast.type)}</span>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm">{toast.title}</p>
        {toast.message && (
          <p className="mt-1 text-xs opacity-90">{toast.message}</p>
        )}
      </div>
      <button
        onClick={() => onRemove(toast.id)}
        className="flex-shrink-0 p-1 rounded hover:bg-black/10 transition-colors"
        aria-label="Dismiss"
      >
        <span className="text-lg">✕</span>
      </button>
    </div>
  );
}

function getIcon(type: ToastType): string {
  switch (type) {
    case 'success': return '✓';
    case 'error': return '✕';
    case 'info': return 'ℹ';
    case 'warning': return '⚠';
    default: return '•';
  }
}

const colors: Record<ToastType, string> = {
  success: 'border-success bg-success-soft text-success',
  error: 'border-danger bg-danger-soft text-danger',
  info: 'border-accent bg-accent-soft text-accent',
  warning: 'border-warning bg-warning-soft text-warning',
};