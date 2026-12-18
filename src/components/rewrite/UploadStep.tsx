import { ResumeUploadForm } from "@/components/ResumeUploadForm";
import { Card, CardBody, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";

interface UploadStepProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
  jobDescription: string;
  onJobDescriptionChange: (value: string) => void;
  hasResult: boolean;
}

export function UploadStep({ file, onFileSelect, jobDescription, onJobDescriptionChange, hasResult }: UploadStepProps) {
  return (
    <Card className="border-t-4 border-t-ink dark:border-t-ink-dark">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>1. Upload resume</CardTitle>
            <CardDescription>Add your PDF and, if you want, the job description to tailor the rewrite.</CardDescription>
          </div>
          {file && !hasResult && (
            <span className="flex items-center gap-2 text-sm font-medium text-accent dark:text-accent-dark">
              <span className="margin-mark" aria-hidden="true">✓</span>
              Ready
            </span>
          )}
        </div>
      </CardHeader>
      <CardBody>
        <ResumeUploadForm file={file} onFileSelect={onFileSelect} jobDescription={jobDescription} onJobDescriptionChange={onJobDescriptionChange} />
      </CardBody>
    </Card>
  );
}
