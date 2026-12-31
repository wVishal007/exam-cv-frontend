import type { ReactNode } from "react";
import { ToastProvider as ToastContextProvider } from "./ToastContext";
import { ToastContainer } from "./ToastContainer";

export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <ToastContextProvider>
      {children}
      <ToastContainer />
    </ToastContextProvider>
  );
}

export { useToast, useSuccessToast, useErrorToast, useInfoToast, useWarningToast } from "@/hooks/useToast";
