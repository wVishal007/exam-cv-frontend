import { useToastContext } from "@/hooks/useToastContext";

export function useToast() {
  return useToastContext();
}

export function useSuccessToast() {
  const { addToast } = useToastContext();
  return (title: string, message?: string) => addToast({ type: "success", title, message });
}

export function useErrorToast() {
  const { addToast } = useToastContext();
  return (title: string, message?: string) => addToast({ type: "error", title, message });
}

export function useInfoToast() {
  const { addToast } = useToastContext();
  return (title: string, message?: string) => addToast({ type: "info", title, message });
}

export function useWarningToast() {
  const { addToast } = useToastContext();
  return (title: string, message?: string) => addToast({ type: "warning", title, message });
}
