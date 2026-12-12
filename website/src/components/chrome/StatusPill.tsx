import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface HealthPayload {
  status: string;
  service?: string;
  version?: string;
  runtime?: string;
}

type ProbeState = 'checking' | 'ok' | 'degraded';

export function StatusPill() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [probeState, setProbeState] = useState<ProbeState>('checking');
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [runtime, setRuntime] = useState('cloudflare-worker');
  const containerRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();

  const runHealthProbe = useCallback(async (signal?: AbortSignal) => {
    setProbeState('checking');
    const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    try {
      const response = await fetch('/api/health', {
        method: 'GET',
        cache: 'no-store',
        signal,
      });
      const elapsed = Math.max(
        1,
        Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt)
      );
      if (!response.ok) {
        setProbeState('degraded');
        setLatencyMs(elapsed);
        return;
      }
      const payload = (await response.json()) as HealthPayload;
      if (payload.runtime) {
        setRuntime(payload.runtime);
      }
      setLatencyMs(elapsed);
      setProbeState(payload.status === 'ok' ? 'ok' : 'degraded');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setProbeState('degraded');
      setLatencyMs(null);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void runHealthProbe(controller.signal);
    return () => controller.abort();
  }, [runHealthProbe]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const statusLabel =
    probeState === 'ok'
      ? t.footer.statusOperational
      : probeState === 'degraded'
        ? t.footer.statusDegraded
        : t.footer.statusChecking;

  const dotClass =
    probeState === 'ok'
      ? 'bg-emerald-500'
      : probeState === 'degraded'
        ? 'bg-amber-500'
        : 'bg-[var(--text-muted)] animate-pulse motion-reduce:animate-none';

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={popoverId}
        className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)]"
      >
        <span className={`h-2 w-2 shrink-0 rounded-full ${dotClass}`} aria-hidden="true" />
        <span>{statusLabel}</span>
        {latencyMs !== null ? (
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            {latencyMs}ms
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          id={popoverId}
          role="dialog"
          aria-label={t.footer.statusDetailsLabel}
          className="absolute right-0 bottom-full z-40 mb-2 w-64 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3.5 text-xs shadow-xl"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
            <span className="font-semibold text-[var(--text-primary)]">
              {t.footer.statusDetailsLabel}
            </span>
            <button
              type="button"
              onClick={() => void runHealthProbe()}
              disabled={probeState === 'checking'}
              aria-label={t.footer.statusRefresh}
              title={t.footer.statusRefresh}
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${probeState === 'checking' ? 'animate-spin motion-reduce:animate-none' : ''}`}
                strokeWidth={1.75}
              />
            </button>
          </div>
          <dl className="mt-2.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">{t.footer.statusLatencyLabel}</dt>
              <dd className="font-mono font-medium tabular-nums text-[var(--text-primary)]">
                {latencyMs !== null ? `${latencyMs} ms` : '--'}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Runtime</dt>
              <dd className="font-mono text-[var(--text-muted)]">{runtime}</dd>
            </div>
          </dl>
        </div>
      ) : null}
    </div>
  );
}
