import type { ReactNode } from "react";
import { FileDropzone } from "@/components/ui/FileDropzone";
import { Textarea } from "@/components/ui/Textarea";
import { Label } from "@/components/ui/Label";
import { Button } from "@/components/ui/Button";
import { InlineMessage } from "@/components/ui/InlineMessage";

const MAX_JD_CHARS = 5000;

interface ResumeUploadFormProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
  jobDescription: string;
  onJobDescriptionChange: (value: string) => void;
  submitLabel?: string;
  onSubmit?: () => void;
  loading?: boolean;
  disabled?: boolean;
  error?: string | null;
  actions?: ReactNode;
}

export function ResumeUploadForm({
  file,
  onFileSelect,
  jobDescription,
  onJobDescriptionChange,
  submitLabel,
  onSubmit,
  loading,
  disabled,
  error,
  actions,
}: ResumeUploadFormProps) {
  return (
    <div className="flex flex-col gap-6">
      <Field label="Resume PDF" htmlFor="resume-upload-label" hint="Upload the resume you want to check or rewrite.">
        <FileDropzone file={file} onFileSelect={onFileSelect} />
      </Field>

      <div className="border-t border-line dark:border-line-dark" />

      <Field label="Job description" htmlFor="job-description" hint="Optional. Paste the role to get a job-match score and more specific suggestions." action={<span className="text-xs tabular-nums text-ink-muted dark:text-ink-muted-dark">{jobDescription.length}/{MAX_JD_CHARS}</span>}>
        <Textarea
          id="job-description"
          value={jobDescription}
          onChange={(e) => onJobDescriptionChange(e.target.value)}
          maxLength={MAX_JD_CHARS}
          placeholder="Paste the job description here..."
          rows={8}
        />
      </Field>

      {error && <InlineMessage tone="error">{error}</InlineMessage>}

      {(submitLabel || actions) && (
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5 dark:border-line-dark">
          {submitLabel && onSubmit && (
            <Button onClick={onSubmit} loading={loading} disabled={disabled || !file}>
              {submitLabel}
            </Button>
          )}
          {actions}
        </div>
      )}
    </div>
  );
}

function Field({ label, htmlFor, hint, action, children }: { label: string; htmlFor?: string; hint?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <Label htmlFor={htmlFor}>{label}</Label>
        {action}
      </div>
      {hint && <p className="max-w-[65ch] text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark">{hint}</p>}
      {children}
    </div>
  );
}
