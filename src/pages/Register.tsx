import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { registerUser } from "@/api/auth";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { getErrorMessage } from "@/lib/axios";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { InlineMessage } from "@/components/ui/InlineMessage";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { PasswordInput } from "@/components/ui/PasswordInput";

const MIN_PASSWORD_LENGTH = 8;

export function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  useDocumentTitle("Create account");

  const mutation = useMutation({
    mutationFn: registerUser,
    onSuccess: (data) => {
      navigate("/verify-email", {
        state: {
          email: email.trim(),
          message: data.message || "We sent a verification code to your email.",
        },
      });
    },
    onError: async (err) => {
      setError(await getErrorMessage(err, "Could not create your account. Try again."));
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) { setError("Passwords do not match."); return; }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
      return;
    }
    mutation.mutate({ name: name.trim(), email: email.trim(), password });
  }

  return (
    <AuthShell title="Create your account" subtitle="Make an account to analyze resumes, save reports, and download rewritten PDFs.">
      <Card>
        <CardBody className="p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {error && <InlineMessage tone="error">{error}</InlineMessage>}

            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" type="text" autoComplete="name" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="email" spellCheck={false} required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <PasswordInput id="password" autoComplete="new-password" required minLength={MIN_PASSWORD_LENGTH} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
              <p className="text-xs text-ink-muted dark:text-ink-muted-dark">Use at least 8 characters.</p>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <PasswordInput id="confirmPassword" autoComplete="new-password" required minLength={MIN_PASSWORD_LENGTH} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Type your password again" />
            </div>

            <Button type="submit" loading={mutation.isPending} className="mt-1 w-full">
              Create account
            </Button>
          </form>

          <p className="mt-6 text-sm text-ink-muted dark:text-ink-muted-dark">
            Already have an account? <Link to="/login" className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink dark:text-ink-dark dark:decoration-line-strong-dark dark:hover:decoration-ink-dark">Sign in</Link>
          </p>
        </CardBody>
      </Card>
    </AuthShell>
  );
}
