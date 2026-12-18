import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { forgotPassword } from "@/api/auth";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { getErrorMessage } from "@/lib/axios";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

export function ForgotPassword() {
  const location = useLocation();
  const [email, setEmail] = useState(((location.state as { email?: string } | null)?.email) ?? "");
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  useDocumentTitle("Forgot password");

  const mutation = useMutation({
    mutationFn: forgotPassword,
    onSuccess: (data) => { setError(null); setSentMessage(data.message || "If an account exists for this email, a reset code has been sent."); },
    onError: async (err) => setError(await getErrorMessage(err, "Could not send a reset code.")),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSentMessage(null);
    mutation.mutate({ email: email.trim() });
  }

  return (
    <AuthShell title="Reset your password" subtitle="Enter your email and we?ll send a code to reset your password.">
      <Card>
        <CardBody className="p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {sentMessage && (
              <InlineMessage tone="success" action={<Link to="/reset-password" state={{ email: email.trim() }} className="font-medium underline underline-offset-4">Enter code</Link>}>
                {sentMessage}
              </InlineMessage>
            )}
            {error && <InlineMessage tone="error">{error}</InlineMessage>}

            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" spellCheck={false} required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>

            <Button type="submit" loading={mutation.isPending} className="mt-1 w-full">Send reset code</Button>
          </form>

          <p className="mt-6 text-sm text-ink-muted dark:text-ink-muted-dark">
            Remembered it? <Link to="/login" state={{ email: email.trim() }} className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink dark:text-ink-dark dark:decoration-line-strong-dark dark:hover:decoration-ink-dark">Sign in</Link>
          </p>
        </CardBody>
      </Card>
    </AuthShell>
  );
}
