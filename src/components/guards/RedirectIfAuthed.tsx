import type { ReactNode } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export function RedirectIfAuthed({ children }: { children?: ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/app/analyze" replace />;
  return children ? <>{children}</> : <Outlet />;
}
