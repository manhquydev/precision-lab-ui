import { useI18n } from '@/lib/i18n';

export function SkipToContent({ targetId = 'main-content' }: { targetId?: string }) {
  const { t } = useI18n();

  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:inline-flex focus:min-h-11 focus:touch-manipulation focus:items-center focus:rounded-lg focus:px-4 focus:text-sm focus:font-semibold focus:shadow-lg brand-gradient-surface text-[var(--on-brand-gradient)]"
    >
      {t.chrome.skipToContent}
    </a>
  );
}
