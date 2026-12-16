import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useI18n, type Locale } from '@/lib/i18n';

const DEMO_COPY: Record<
  Locale,
  {
    breadcrumbLabel: string;
    tocLabel: string;
    paginationLabel: string;
    sections: string[];
    pagePrefix: string;
  }
> = {
  en: {
    breadcrumbLabel: 'Breadcrumbs',
    tocLabel: 'ScrollSpyToc (aria-current="location")',
    paginationLabel: 'Pagination (tabular-nums)',
    sections: ['Overview', 'Token Matrix', 'Accessibility', 'Verification'],
    pagePrefix: 'Page',
  },
  vi: {
    breadcrumbLabel: 'Breadcrumbs (Đường dẫn)',
    tocLabel: 'ScrollSpyToc (aria-current="location")',
    paginationLabel: 'Phân trang (tabular-nums)',
    sections: ['Tổng quan', 'Ma trận Token', 'Khả năng tiếp cận', 'Kiểm chứng'],
    pagePrefix: 'Trang',
  },
  zh: {
    breadcrumbLabel: '面包屑导航',
    tocLabel: 'ScrollSpyToc (aria-current="location")',
    paginationLabel: '分页器 (tabular-nums)',
    sections: ['概览', '令牌矩阵', '无障碍', '验证清单'],
    pagePrefix: '第',
  },
  ja: {
    breadcrumbLabel: 'パンくずリスト',
    tocLabel: 'ScrollSpyToc (aria-current="location")',
    paginationLabel: 'ページネーション (tabular-nums)',
    sections: ['概要', 'トークン行列', 'アクセシビリティ', '検証'],
    pagePrefix: 'ページ',
  },
  ko: {
    breadcrumbLabel: '브레드크럼',
    tocLabel: 'ScrollSpyToc (aria-current="location")',
    paginationLabel: '페이지네이션 (tabular-nums)',
    sections: ['개요', '토큰 매트릭스', '접근성', '검증'],
    pagePrefix: '페이지',
  },
  es: {
    breadcrumbLabel: 'Migas de pan',
    tocLabel: 'ScrollSpyToc (aria-current="location")',
    paginationLabel: 'Paginación (tabular-nums)',
    sections: ['Resumen', 'Matriz de Tokens', 'Accesibilidad', 'Verificación'],
    pagePrefix: 'Página',
  },
};

export function NavigationChromeDemo() {
  const { locale } = useI18n();
  const copy = DEMO_COPY[locale];
  const [activeSection, setActiveSection] = useState(0);
  const [page, setPage] = useState(2);
  const totalPages = 5;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 space-y-3">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          {copy.breadcrumbLabel}
        </p>
        <nav aria-label={copy.breadcrumbLabel}>
          <ol className="flex flex-wrap items-center gap-1 text-xs text-[var(--text-muted)]">
            <li>
              <span className="inline-flex min-h-11 items-center px-1.5">Docs</span>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </li>
            <li>
              <span className="inline-flex min-h-11 items-center px-1.5">Chrome</span>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </li>
            <li>
              <span aria-current="page" className="inline-flex min-h-11 items-center px-1.5 font-semibold text-[var(--text-primary)]">
                {copy.sections[activeSection]}
              </span>
            </li>
          </ol>
        </nav>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {copy.tocLabel}
          </p>
          <div className="space-y-1">
            {copy.sections.map((section, idx) => {
              const isActive = idx === activeSection;
              return (
                <button
                  key={section}
                  type="button"
                  onClick={() => setActiveSection(idx)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`flex min-h-11 w-full touch-manipulation items-center rounded-lg px-3 text-left text-xs transition-colors ${
                    isActive
                      ? 'bg-[var(--surface-muted)] font-semibold text-[var(--text-primary)] border-l-2 border-[var(--brand-primary)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {section}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 flex flex-col justify-between space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {copy.paginationLabel}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              aria-label="Previous page"
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <div className="flex flex-wrap items-center gap-1 font-mono text-xs tabular-nums">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const num = idx + 1;
                const active = num === page;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPage(num)}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg border text-xs ${
                      active
                        ? 'brand-gradient-surface border-transparent font-semibold text-[var(--on-brand-gradient)]'
                        : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              aria-label="Next page"
              className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
          <p className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
            {copy.pagePrefix} {page} / {totalPages}
          </p>
        </div>
      </div>
    </div>
  );
}
