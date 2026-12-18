import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { resendVerificationOtp, verifyEmail } from "@/api/auth";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { getErrorMessage } from "@/lib/axios";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

interface LocationState { email?: string; message?: string }

export function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state ?? {}) as LocationState;
  const [email, setEmail] = useState(state.email ?? "");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(state.message ?? null);
  useDocumentTitle("Verify email");

  const verify = useMutation({
    mutationFn: verifyEmail,
    onSuccess: (data) => {
      navigate("/login", { replace: true, state: { verified: true, email: email.trim(), message: data.message } });
    },
    onError: async (err) => setError(await getErrorMessage(err, "Could not verify this code.")),
  });

  const resend = useMutation({
    mutationFn: resendVerificationOtp,
    onSuccess: (data) => { setError(null); setNotice(data.message || "If an unverified account exists, a new code was sent."); },
    onError: async (err) => setError(await getErrorMessage(err, "Could not resend the code.")),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    verify.mutate({ email: email.trim(), otp: otp.trim() });
  }

  function handleResend() {
    if (!email.trim()) { setError("Enter your email first."); return; }
    setError(null);
    resend.mutate({ email: email.trim() });
  }

  return (
    <AuthShell title="Verify your email" subtitle="Enter the 6-digit code sent to your email address.">
      <Card>
        <CardBody className="p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {notice && <InlineMessage tone="success">{notice}</InlineMessage>}
            {error && <InlineMessage tone="error">{error}</InlineMessage>}

            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" spellCheck={false} required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="otp">Verification code</Label>
              <Input id="otp" type="text" inputMode="numeric" autoComplete="one-time-code" required value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="123456" maxLength={6} className="font-sans tabular-nums tracking-[0.25em]" />
              <p className="text-xs text-ink-muted dark:text-ink-muted-dark">Enter the 6-digit code from your email.</p>
            </div>

            <Button type="submit" loading={verify.isPending} className="mt-1 w-full">Verify email</Button>
          </form>

          <div className="mt-6 flex flex-col gap-3 text-sm text-ink-muted dark:text-ink-muted-dark">
            <button type="button" onClick={handleResend} disabled={resend.isPending} className="self-start text-left font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink disabled:opacity-50 dark:text-ink-dark dark:decoration-line-strong-dark dark:hover:decoration-ink-dark">
              {resend.isPending ? "Sending..." : "Send a new code"}
            </button>
            <p><Link to="/login" state={{ email: email.trim() }} className="underline decoration-line-strong underline-offset-4 hover:text-ink dark:hover:text-ink-dark">Back to sign in</Link></p>
          </div>
        </CardBody>
      </Card>
    </AuthShell>
  );
}
