import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { loginUser } from "@/api/auth";
import { useAuth } from "@/context/AuthContext";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { getErrorMessage } from "@/lib/axios";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { PasswordInput } from "@/components/ui/PasswordInput";


interface LoginLocationState {
  from?: string;
  registered?: boolean;
  reason?: string;
  verified?: boolean;
  reset?: boolean;
  email?: string;
  message?: string;
}

function isSafeInternalPath(value: unknown): value is string {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//");
}

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { setTokens } = useAuth();
  useDocumentTitle("Sign in");

  const state = (location.state ?? {}) as LoginLocationState;
  const from = isSafeInternalPath(state.from) ? state.from : "/app/analyze";

  const login = useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => {
      setTokens(data.access_token, data.refresh_token);
      navigate(from, { replace: true });
    },
    onError: async (err: unknown) => {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 403) {
        setNeedsVerification(true);
        setError("Your email is not verified yet. Enter the code we sent you, or request a new one.");
        return;
      }
      setNeedsVerification(false);
      setError(await getErrorMessage(err, "Could not sign in. Check your email and password."));
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNeedsVerification(false);
    login.mutate({ email: email.trim(), password });
  }

  const effectiveEmail = email.trim() || state.email || "";

  return (
    <AuthShell title="Sign in" subtitle="Sign in to analyze a resume, review past reports, and download rewrites.">
      <Card>
        <CardBody className="p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {state.reason === "expired" && (
              <InlineMessage tone="info">Your session expired. Sign in again to continue.</InlineMessage>
            )}
            {state.message && !error && (
              <InlineMessage tone="success">{state.message}</InlineMessage>
            )}
            {state.verified && !state.message && !error && (
              <InlineMessage tone="success">Email verified. You can sign in now.</InlineMessage>
            )}
            {state.reset && !state.message && !error && (
              <InlineMessage tone="success">Password updated. Sign in with your new password.</InlineMessage>
            )}
            {(state.verified || state.reset || needsVerification) && !error && (
              <InlineMessage tone="info">
                Verification and reset codes arrive by email. If you don&apos;t see the message, check your spam folder.
              </InlineMessage>
            )}
            {error && (
              <InlineMessage
                tone="error"
                action={needsVerification ? <Link to="/verify-email" state={{ email: effectiveEmail }} className="font-medium underline underline-offset-4">Verify email</Link> : undefined}
              >
                {error}
              </InlineMessage>
            )}

            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" spellCheck={false} required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="password">Password</Label>
                <Link to="/forgot-password" state={{ email: effectiveEmail }} className="text-sm text-ink-muted underline decoration-line-strong underline-offset-4 hover:text-ink dark:text-ink-muted-dark dark:hover:text-ink-dark">
                  Forgot password?
                </Link>
              </div>
              <PasswordInput id="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
            </div>

            <Button type="submit" loading={login.isPending} className="mt-1 w-full">
              Sign in
            </Button>
          </form>

          <p className="mt-6 text-sm text-ink-muted dark:text-ink-muted-dark">
            No account? <Link to="/register" className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink dark:text-ink-dark dark:decoration-line-strong-dark dark:hover:decoration-ink-dark">Create one</Link>
          </p>
        </CardBody>
      </Card>
    </AuthShell>
  );
}
