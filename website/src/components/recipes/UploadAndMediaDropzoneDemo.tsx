import { useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  RefreshCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';

interface DemoQueuedFile {
  id: string;
  name: string;
  sizeBytes: number;
  progress: number;
  status: 'uploading' | 'complete' | 'error';
  errorMessage?: string;
}

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

const INITIAL_QUEUE: DemoQueuedFile[] = [
  {
    id: 'seed-1',
    name: 'brand-tokens-v6.pdf',
    sizeBytes: 428_120,
    progress: 100,
    status: 'complete',
  },
  {
    id: 'seed-2',
    name: 'hero-stage-capture.webp',
    sizeBytes: 1_240_900,
    progress: 64,
    status: 'uploading',
  },
  {
    id: 'seed-3',
    name: 'legacy-export.png',
    sizeBytes: 912_400,
    progress: 0,
    status: 'error',
    errorMessage: 'Checksum mismatch on chunk 2. Use retry to resume.',
  },
];

export function UploadAndMediaDropzoneDemo() {
  const inputId = useId();
  const hintId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<DemoQueuedFile[]>(INITIAL_QUEUE);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  function acceptFiles(rawList: FileList | null) {
    if (!rawList || rawList.length === 0) return;
    const incoming = Array.from(rawList);

    if (files.length + incoming.length > 5) {
      setValidationError('Maximum 5 files allowed in the upload queue.');
      return;
    }

    const nextItems: DemoQueuedFile[] = [];
    for (const file of incoming) {
      if (file.type && !ALLOWED_MIME.includes(file.type)) {
        setValidationError(`Unsupported MIME type "${file.type}".`);
        return;
      }
      if (file.size > MAX_BYTES) {
        setValidationError(`"${file.name}" exceeds the ${formatBytes(MAX_BYTES)} limit.`);
        return;
      }
      nextItems.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        sizeBytes: file.size,
        progress: 100,
        status: 'complete',
      });
    }

    setValidationError(null);
    setFiles((prev) => [...prev, ...nextItems]);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    acceptFiles(e.target.files);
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
    acceptFiles(e.dataTransfer.files);
  }

  function retryFile(id: string) {
    setFiles((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: 'complete', progress: 100, errorMessage: undefined }
          : item
      )
    );
  }

  function removeFile(id: string) {
    setFiles((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <section
      data-slot="file-upload-dropzone"
      className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-sm font-semibold text-[var(--text-primary)]">
          Upload design assets
        </label>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
            {files.length}/5 files
          </span>
          <button
            type="button"
            onClick={() => setValidationError('Simulated error: "oversized-raw.tiff" exceeds 5.00 MB limit.')}
            className="inline-flex min-h-11 touch-manipulation items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            Simulate error
          </button>
        </div>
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
          accept={ALLOWED_MIME.join(',')}
          aria-describedby={hintId}
          onChange={handleChange}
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
            PNG, JPG, WEBP, PDF up to {formatBytes(MAX_BYTES)}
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
          className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-xs text-[var(--text-primary)]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{validationError}</span>
          </div>
          <button
            type="button"
            onClick={() => setValidationError(null)}
            aria-label="Dismiss validation error"
            className="inline-flex min-h-11 min-w-11 shrink-0 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            Dismiss
          </button>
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
                  <FileText
                    className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {file.name}
                    </p>
                    <p className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                      {formatBytes(file.sizeBytes)} ·{' '}
                      {file.status === 'complete'
                        ? 'Uploaded'
                        : file.status === 'error'
                          ? 'Failed'
                          : `${file.progress}%`}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {file.status === 'complete' && (
                    <CheckCircle2
                      className="mr-1 h-4 w-4 text-[var(--brand-primary)]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                  {file.status === 'error' && (
                    <button
                      type="button"
                      onClick={() => retryFile(file.id)}
                      aria-label={`Retry upload for ${file.name}`}
                      className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-canvas)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none"
                    >
                      <RefreshCw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeFile(file.id)}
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
