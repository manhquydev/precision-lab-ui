import { useI18n } from '@/lib/i18n';

export function SkipToContent({ targetId = 'main-content' }: { targetId?: string }) {
  const { t } = useI18n();

  return (
    <a
      href={`#${targetId}`}
      className="fixed -top-24 left-3 z-[60] inline-flex min-h-11 min-w-11 touch-manipulation items-center rounded-lg px-4 text-sm font-semibold opacity-0 focus:top-3 focus:opacity-100 focus:shadow-lg brand-gradient-surface text-[var(--on-brand-gradient)]"
    >
      {t.chrome.skipToContent}
    </a>
  );
}
