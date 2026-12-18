import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { resetPassword } from "@/api/auth";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { getErrorMessage } from "@/lib/axios";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { PasswordInput } from "@/components/ui/PasswordInput";

export function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(((location.state as { email?: string } | null)?.email) ?? "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  useDocumentTitle("Set new password");

  const mutation = useMutation({
    mutationFn: resetPassword,
    onSuccess: (data) => {
      navigate("/login", { replace: true, state: { reset: true, email: email.trim(), message: data.message } });
    },
    onError: async (err) => setError(await getErrorMessage(err, "Could not reset your password.")),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 8) { setError("Password must be at least 8 characters long."); return; }
    if (newPassword !== confirm) { setError("Passwords do not match."); return; }
    mutation.mutate({ email: email.trim(), otp: otp.trim(), new_password: newPassword });
  }

  return (
    <AuthShell title="Choose a new password" subtitle="Enter the code from your email and set a new password.">
      <Card>
        <CardBody className="p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {error && <InlineMessage tone="error">{error}</InlineMessage>}

            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" spellCheck={false} required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="otp">Reset code</Label>
              <Input id="otp" type="text" inputMode="numeric" autoComplete="one-time-code" required value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="123456" maxLength={6} className="font-sans tabular-nums tracking-[0.25em]" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="newPassword">New password</Label>
              <PasswordInput id="newPassword" autoComplete="new-password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="At least 8 characters" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="confirmPassword">Confirm new password</Label>
              <PasswordInput id="confirmPassword" autoComplete="new-password" required minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Type your new password again" />
            </div>

            <Button type="submit" loading={mutation.isPending} className="mt-1 w-full">Set new password</Button>
          </form>

          <p className="mt-6 text-sm text-ink-muted dark:text-ink-muted-dark">
            <Link to="/forgot-password" state={{ email: email.trim() }} className="underline decoration-line-strong underline-offset-4 hover:text-ink dark:hover:text-ink-dark">Need a new code?</Link>
          </p>
        </CardBody>
      </Card>
    </AuthShell>
  );
}
