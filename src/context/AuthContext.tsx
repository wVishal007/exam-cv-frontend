/* eslint-disable react-refresh/only-export-components -- Provider and hook are intentionally colocated. */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchProfile, logoutUser } from "../api/auth";
import { purgeAccountData } from "../lib/accountData";
import type { User } from "../types";

interface AuthContextValue {
  user: User | undefined;
  isAuthenticated: boolean;
  isLoading: boolean;
  setTokens: (access: string, refresh: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [hasToken, setHasToken] = useState<boolean>(!!localStorage.getItem("access_token"));

  // Prevent parallel unauthorized handlers from navigating multiple times.
  const expiredRef = useRef(false);

  const { data: user, isLoading, error } = useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
    enabled: hasToken,
    staleTime: Infinity,
    retry: false,
  });

  const isUnauthorized =
    !!error &&
    typeof error === "object" &&
    "response" in error &&
    (error as { response?: { status?: number } }).response?.status === 401;

  const isAuthenticated = hasToken && !isUnauthorized;

  useEffect(() => {
    if (!isUnauthorized) return;
    queryClient.removeQueries({ queryKey: ["profile"] });
  }, [isUnauthorized, queryClient]);

  useEffect(() => {
    if (!isAuthenticated) return;

    function handleUnauthorized() {
      if (expiredRef.current) return;
      expiredRef.current = true;
      purgeAccountData(queryClient);
      setHasToken(false);
      navigate("/login", { replace: true, state: { reason: "expired" } });
    }

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [isAuthenticated, queryClient, navigate]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated,
      isLoading: hasToken && isLoading && !isUnauthorized,
      setTokens: (access, refresh) => {
        localStorage.setItem("access_token", access);
        localStorage.setItem("refresh_token", refresh);
        setHasToken(true);
        expiredRef.current = false;
      },
      logout: () => {
        const refresh = localStorage.getItem("refresh_token");
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        setHasToken(false);
        purgeAccountData(queryClient);
        // Best-effort server-side revocation; local logout is the source of truth.
        if (refresh) {
          void logoutUser({ refresh_token: refresh }).catch(() => undefined);
        }
      },
    }),
    [user, isAuthenticated, hasToken, isLoading, isUnauthorized, queryClient]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
