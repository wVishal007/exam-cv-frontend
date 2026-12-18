import { useId, useRef, useState, type DragEvent } from "react";
import { Upload, FileText, X } from "lucide-react";

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;

interface FileDropzoneProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
}

export function FileDropzone({ file, onFileSelect }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  function accept(next: File | null | undefined) {
    if (!next) return;
    if (next.type !== "application/pdf" && !next.name.toLowerCase().endsWith(".pdf")) {
      setError(`"${next.name}" is not a PDF. Choose a .pdf file.`);
      return;
    }
    if (next.size > MAX_FILE_SIZE_BYTES) {
      setError(`"${next.name}" is larger than 20 MB. Choose a smaller PDF.`);
      return;
    }
    setError(null);
    onFileSelect(next);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    accept(e.dataTransfer.files?.[0]);
  }

  function clear() {
    if (inputRef.current) inputRef.current.value = "";
    setError(null);
    onFileSelect(null);
  }

  return (
    <div className="flex flex-col gap-2">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={(e) => { if (e.currentTarget.contains(e.relatedTarget as Node)) return; setIsDragging(false); }}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inputRef.current?.click(); } }}
        role="button"
        tabIndex={0}
        aria-label={file ? `Selected file ${file.name}. Press Enter to replace.` : "Upload resume PDF"}
        aria-describedby={error ? `${errorId} ${hintId}` : hintId}
        className={[
          "group flex min-h-[180px] cursor-pointer flex-col items-center justify-center gap-3 border border-dashed border-t-4 px-6 py-8 text-center transition-colors",
          isDragging
            ? "border-t-accent border-accent bg-accent-soft dark:border-t-accent-dark dark:border-accent-dark dark:bg-accent-soft-dark"
            : "border-line-strong border-t-ink bg-surface-sunken hover:border-accent dark:border-line-strong-dark dark:border-t-ink-dark dark:bg-surface-sunken-dark dark:hover:border-accent-dark",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={(e) => accept(e.target.files?.[0])}
        />
        {file ? (
          <>
            <div className="flex h-11 w-11 items-center justify-center rounded-sm border border-line-strong bg-surface-raised text-ink dark:border-line-strong-dark dark:bg-surface-raised-dark dark:text-ink-dark">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink dark:text-ink-dark">{file.name}</p>
              <p className="mt-1 text-xs tabular-nums text-ink-muted dark:text-ink-muted-dark">
                {(file.size / 1024).toFixed(0)} KB — click to replace
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="flex h-11 w-11 items-center justify-center rounded-sm border border-line-strong bg-surface-raised text-ink dark:border-line-strong-dark dark:bg-surface-raised-dark dark:text-ink-dark">
              <Upload className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-serif text-lg font-semibold text-ink dark:text-ink-dark">Drop your resume PDF here</p>
              <p className="mt-1 text-sm text-ink-muted dark:text-ink-muted-dark">or press Enter to choose a file</p>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <p id={hintId} className="text-xs text-ink-muted dark:text-ink-muted-dark">PDF only, up to 20 MB.</p>
        {file && (
          <button
            type="button"
            onClick={clear}
            className="inline-flex min-h-10 items-center gap-1 rounded-sm px-2 text-xs font-medium text-ink-muted transition-colors hover:bg-danger-soft hover:text-danger dark:text-ink-muted-dark dark:hover:bg-danger-soft-dark dark:hover:text-danger-dark"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Remove
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} role="alert" className="text-sm font-medium text-danger dark:text-danger-dark">
          {error}
        </p>
      )}
    </div>
  );
}
