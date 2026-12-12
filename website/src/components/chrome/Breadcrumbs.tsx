import { Fragment } from 'react';
import { Link } from '@tanstack/react-router';
import { ChevronRight } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  const { t } = useI18n();

  if (items.length === 0) return null;

  return (
    <nav aria-label={t.chrome.breadcrumbLabel} className="mb-4">
      <ol className="flex flex-wrap items-center gap-1 text-xs text-[var(--text-muted)]">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <Fragment key={`${item.label}-${idx}`}>
              {idx > 0 ? (
                <li aria-hidden="true" className="inline-flex items-center">
                  <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </li>
              ) : null}
              <li className="inline-flex items-center">
                {item.to && !isLast ? (
                  <Link
                    to={item.to}
                    className="inline-flex min-h-11 touch-manipulation items-center rounded-md px-1.5 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    aria-current={isLast ? 'page' : undefined}
                    className="inline-flex min-h-11 items-center px-1.5 font-medium text-[var(--text-primary)]"
                  >
                    {item.label}
                  </span>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
