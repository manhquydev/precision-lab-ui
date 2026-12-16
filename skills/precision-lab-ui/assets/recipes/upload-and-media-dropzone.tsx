/**
 * Precision Lab Recipe: Accessible File Upload & Media Dropzone
 * Includes: FileUploadDropzone
 *
 * Guidelines:
 * - Zero `<div onClick>`: uses a real `<input type="file" className="sr-only">` paired with `<label htmlFor>` and a `>= 44px` browse `<button type="button">`.
 * - Client-side MIME & max-size validation announced via `role="alert"`.
 * - Queued file list with `tabular-nums` byte sizes, `role="progressbar"` upload progress, and `>= 44x44px` (`min-h-11 min-w-11`) remove/retry buttons with `aria-label`.
 * - Zero UI emojis; Lucide 1.75px stroke icons only.
 */
'use client';

import { useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { AlertCircle, CheckCircle2, FileText, RefreshCw, Trash2, UploadCloud } from 'lucide-react';

export type UploadFileStatus = 'queued' | 'uploading' | 'complete' | 'error';

export interface QueuedUploadFile {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  progress: number;
  status: UploadFileStatus;
  errorMessage?: string;
}

export interface FileUploadDropzoneProps {
  label?: string;
  accept?: string[];
  maxSizeBytes?: number;
  maxFiles?: number;
  files: QueuedUploadFile[];
  onFilesAccepted: (files: File[]) => void;
  onRetryFile?: (fileId: string) => void;
  onRemoveFile: (fileId: string) => void;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function FileUploadDropzone({
  label = 'Upload assets',
  accept = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'],
  maxSizeBytes = 5 * 1024 * 1024,
  maxFiles = 5,
  files,
  onFilesAccepted,
  onRetryFile,
  onRemoveFile,
}: FileUploadDropzoneProps) {
  const inputId = useId();
  const hintId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  function validateAndEmit(rawFiles: FileList | null) {
    if (!rawFiles || rawFiles.length === 0) return;
    const incoming = Array.from(rawFiles);

    if (files.length + incoming.length > maxFiles) {
      setValidationError(`Maximum ${maxFiles} files allowed in queue.`);
      return;
    }

    const accepted: File[] = [];
    for (const file of incoming) {
      if (accept.length > 0 && !accept.includes(file.type)) {
        setValidationError(`Unsupported file type "${file.type || file.name}".`);
        return;
      }
      if (file.size > maxSizeBytes) {
        setValidationError(`"${file.name}" exceeds ${formatBytes(maxSizeBytes)} limit.`);
        return;
      }
      accepted.push(file);
    }

    setValidationError(null);
    onFilesAccepted(accepted);
  }

  function handleInputChange(e: ChangeEvent<HTMLInputElement>) {
    validateAndEmit(e.target.files);
    e.target.value = '';
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (!isDragging) setIsDragging(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    validateAndEmit(e.dataTransfer.files);
  }

  return (
    <section
      data-slot="file-upload-dropzone"
      className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 text-[var(--text-primary)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-sm font-semibold text-[var(--text-primary)]">
          {label}
        </label>
        <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
          {files.length}/{maxFiles} files
        </span>
      </div>

      <div
        data-slot="dropzone-surface"
        data-state={isDragging ? 'dragging' : 'idle'}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={
          isDragging
            ? 'flex min-w-0 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[var(--brand-primary)] bg-[var(--surface-canvas)] p-6 text-center transition-colors motion-reduce:transition-none'
            : 'flex min-w-0 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-6 text-center transition-colors motion-reduce:transition-none'
        }
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple
          accept={accept.join(',')}
          aria-describedby={hintId}
          onChange={handleInputChange}
          className="sr-only"
        />

        <div
          aria-hidden="true"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)]"
        >
          <UploadCloud className="h-5 w-5" strokeWidth={1.75} />
        </div>

        <div className="space-y-1">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Drag and drop files here, or browse from your device
          </p>
          <p id={hintId} className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
            PNG, JPG, WEBP, PDF up to {formatBytes(maxSizeBytes)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex min-h-11 touch-manipulation items-center justify-center rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-medium text-[var(--brand-foreground)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
        >
          Choose files
        </button>
      </div>

      {validationError && (
        <div
          role="alert"
          data-slot="upload-validation-error"
          className="flex items-start gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-xs text-[var(--text-primary)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}

      {files.length > 0 && (
        <ul aria-label="Queued uploads" className="space-y-2.5">
          {files.map((file) => (
            <li
              key={file.id}
              data-slot="upload-file-row"
              data-state={file.status}
              className="flex min-w-0 flex-col gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3.5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileText className="h-4 w-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">{file.name}</p>
                    <p className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                      {formatBytes(file.sizeBytes)} · {file.status === 'complete' ? 'Uploaded' : file.status === 'error' ? 'Failed' : `${file.progress}%`}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {file.status === 'complete' && (
                    <CheckCircle2 className="mr-1 h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  {file.status === 'error' && onRetryFile && (
                    <button
                      type="button"
                      onClick={() => onRetryFile(file.id)}
                      aria-label={`Retry upload for ${file.name}`}
                      className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-canvas)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
                    >
                      <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemoveFile(file.id)}
                    aria-label={`Remove ${file.name}`}
                    className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {file.status !== 'error' && (
                <div
                  role="progressbar"
                  aria-label={`Upload progress for ${file.name}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={file.progress}
                  className="h-1.5 w-full overflow-hidden rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)]"
                >
                  <div
                    className="h-full rounded-full bg-[var(--brand-primary)] transition-[width] duration-200 motion-reduce:transition-none"
                    style={{ width: `${file.progress}%` }}
                  />
                </div>
              )}

              {file.status === 'error' && file.errorMessage && (
                <p role="alert" className="text-xs text-[var(--text-muted)]">
                  {file.errorMessage}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
