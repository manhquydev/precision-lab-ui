import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useToast } from '@/components/chrome/ToastProvider';
import { useI18n } from '@/lib/i18n';

interface CopyCodeButtonProps {
  code: string;
  label?: string;
  toastMessage?: string;
  className?: string;
}

export function CopyCodeButton({
  code,
  label = 'Copy',
  toastMessage,
  className = '',
}: CopyCodeButtonProps) {
  const { t } = useI18n();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast({
        title: toastMessage ?? t.chrome.copiedToast,
        tone: 'success',
      });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={label}
      className={`inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)] ${className}`}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.75} />
      ) : (
        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
      )}
      <span>{label}</span>
    </button>
  );
}
