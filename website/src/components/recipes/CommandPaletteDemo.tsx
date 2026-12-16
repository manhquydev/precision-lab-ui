import { useEffect, useMemo, useRef, useState } from 'react';
import { Command, CornerDownLeft, Search, Sparkles, X } from 'lucide-react';
import { normalizeVietnamese, useI18n, type Locale } from '@/lib/i18n';
import { RECIPES_COPY } from './recipes-copy';

interface DemoCommandItem {
  id: string;
  section: Record<Locale, string>;
  label: Record<Locale, string>;
  keywords: string;
  shortcut?: string;
}

const DEMO_COMMANDS: DemoCommandItem[] = [
  {
    id: 'audit-strict',
    section: { en: 'Audit', vi: 'Kiểm định', zh: '审计', ja: '監査', ko: '감사', es: 'Auditoría' },
    label: {
      en: 'Run Strict UI Audit (WCAG 2.2 AA)',
      vi: 'Chạy kiểm định giao diện nghiêm ngặt',
      zh: '运行严格 UI 审计 (WCAG 2.2 AA)',
      ja: '厳格 UI 監査を実行 (WCAG 2.2 AA)',
      ko: '엄격 UI 감사 실행 (WCAG 2.2 AA)',
      es: 'Ejecutar auditoría UI estricta (WCAG 2.2 AA)',
    },
    keywords: 'audit kiem dinh wcag strict 44px',
    shortcut: 'A',
  },
  {
    id: 'preset-a4',
    section: { en: 'Preset', vi: 'Bảng màu', zh: '预设', ja: 'プリセット', ko: '프리셋', es: 'Preajuste' },
    label: {
      en: 'Switch Brand Preset: A4 Duo',
      vi: 'Đổi bảng màu thương hiệu: A4 Duo',
      zh: '切换品牌预设：A4 Duo',
      ja: 'ブランドプリセット切替: A4 Duo',
      ko: '브랜드 프리셋 전환: A4 Duo',
      es: 'Cambiar preajuste de marca: A4 Duo',
    },
    keywords: 'preset bang mau a4 duo blue emerald',
    shortcut: 'P',
  },
  {
    id: 'polarity-dark',
    section: { en: 'Theme', vi: 'Chế độ', zh: '主题', ja: 'テーマ', ko: '테마', es: 'Tema' },
    label: {
      en: 'Toggle Obsidian Dark / Crisp Light',
      vi: 'Chuyển chế độ tối Obsidian / sáng Crisp',
      zh: '切换 Obsidian Dark / Crisp Light',
      ja: 'Obsidian Dark / Crisp Light を切替',
      ko: 'Obsidian Dark / Crisp Light 전환',
      es: 'Alternar Obsidian Dark / Crisp Light',
    },
    keywords: 'dark light theme polarity toi sang che do',
    shortcut: 'T',
  },
  {
    id: 'tokens-export',
    section: { en: 'Tokens', vi: 'Token', zh: '令牌', ja: 'トークン', ko: '토큰', es: 'Tokens' },
    label: {
      en: 'Inspect Design Tokens & Typography',
      vi: 'Xem token thiết kế và kiểu chữ',
      zh: '检查设计令牌与排版规范',
      ja: 'デザイントークンとタイポグラフィを確認',
      ko: '디자인 토큰 및 타이포그래피 검사',
      es: 'Inspeccionar tokens de diseño y tipografía',
    },
    keywords: 'tokens design typography font vietnamese',
    shortcut: 'D',
  },
  {
    id: 'admin-ops',
    section: { en: 'Recipe', vi: 'Mẫu UI', zh: '配方', ja: 'レシピ', ko: '레시피', es: 'Receta' },
    label: {
      en: 'Jump to Admin Surface Workspace',
      vi: 'Đến không gian vận hành Admin',
      zh: '跳转至 Admin 运维工作台',
      ja: 'Admin 運用ワークスペースへ移動',
      ko: 'Admin 표면 워크스페이스로 이동',
      es: 'Ir al espacio de trabajo Admin',
    },
    keywords: 'admin ops order table sticky save bar',
    shortcut: 'G',
  },
];

export function CommandPaletteDemo() {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale].commandPalette;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState('');
  const [lastTriggered, setLastTriggered] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = normalizeVietnamese(query);
    if (!q) return DEMO_COMMANDS;
    return DEMO_COMMANDS.filter((item) => {
      const haystack = normalizeVietnamese(
        `${item.label.en} ${item.label.vi} ${item.label.zh} ${item.label.ja} ${item.label.ko} ${item.label.es} ${item.section.en} ${item.section.vi} ${item.section.zh} ${item.section.ja} ${item.section.ko} ${item.section.es} ${item.keywords}`
      );
      return haystack.includes(q);
    });
  }, [query]);

  const handleSelect = (item: DemoCommandItem) => {
    setLastTriggered(item.label[locale]);
    setOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex min-h-11 min-w-11 items-center gap-2.5 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] transition-opacity hover:opacity-90"
          >
            <Command className="h-4 w-4" strokeWidth={1.75} />
            <span>{copy.triggerLabel}</span>
            <kbd className="rounded border border-current/25 bg-current/10 px-1.5 py-0.5 font-mono text-[11px] text-current">
              {mounted ? '⌘K' : 'Ctrl+K'}
            </kbd>
          </button>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {copy.shortcutHint}
          </span>
        </div>

        {lastTriggered && (
          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-mono text-xs text-emerald-700 dark:text-emerald-300"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>
              {copy.lastExecuted} {lastTriggered}
            </span>
          </div>
        )}
      </div>

      {/* Inline Live Bilingual Accent-Insensitive Search Workbench */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label
            htmlFor="recipe-inline-cmd-search"
            className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
          >
            {copy.inlineSearchLabel}
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-[var(--text-muted)]">{copy.tryHint}</span>
            {copy.sampleChips.map((chip) => (
              <button
                key={chip.query}
                type="button"
                onClick={() => setQuery(chip.query)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
          <input
            id="recipe-inline-cmd-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.placeholder}
            className="w-full bg-transparent py-2.5 text-base md:text-sm text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] placeholder:text-[var(--text-muted)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={copy.closeLabel}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}
        </div>

        <ul className="mt-3 divide-y divide-[var(--border-hairline)] rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
          {filtered.length === 0 ? (
            <li className="px-4 py-6 text-center text-sm text-[var(--text-muted)]">
              {copy.emptyMessage}
            </li>
          ) : (
            filtered.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(item)}
                  className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-[var(--surface-muted)]"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      {item.section[locale]}
                    </span>
                    <span className="font-medium text-[var(--text-primary)]">
                      {item.label[locale]}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--text-muted)]">
                    <CornerDownLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {item.shortcut}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>

      {/* Native <dialog> Modal Demo */}
      <dialog
        ref={dialogRef}
        aria-label={copy.dialogTitle}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setOpen(false);
        }}
        className="command-palette-dialog m-auto mt-4 w-[min(92vw,36rem)] max-h-[85dvh] rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0 text-[var(--text-primary)] sm:mt-[12dvh]"
      >
        <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] px-3 py-2">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
          <input
            type="search"
            aria-label={copy.placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.placeholder}
            className="w-full bg-transparent py-2 text-base md:text-sm text-[var(--text-primary)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] placeholder:text-[var(--text-muted)]"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={copy.closeLabel}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="max-h-[60dvh] overflow-y-auto overscroll-contain p-2">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-[var(--text-muted)]">
              {copy.emptyMessage}
            </p>
          ) : (
            <ul className="space-y-1">
              {filtered.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="flex min-h-11 w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-[var(--surface-muted)]"
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        {item.section[locale]}
                      </span>
                      <span>{item.label[locale]}</span>
                    </span>
                    {item.shortcut && (
                      <kbd className="font-mono text-[11px] text-[var(--text-muted)]">
                        {item.shortcut}
                      </kbd>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </dialog>
    </div>
  );
}
