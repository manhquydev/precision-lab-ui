import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { ChevronDown, Menu, X } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { BackToTop } from '@/components/chrome/BackToTop';
import { SkipToContent } from '@/components/chrome/SkipToContent';
import { ToastProvider, ToastRegion } from '@/components/chrome/ToastProvider';
import { CommandPalette, type CommandItem } from '@/components/CommandPalette';
import { getProjectDocs } from '@/components/docs/docs-data';
import { EditorialFooter, TOKENS_NAV_LABELS } from '@/components/EditorialFooter';
import { SiteParallaxBackdrop } from '@/components/parallax/SiteParallaxBackdrop';
import { RECIPE_META, REFERENCE_META, SKILL_VERSION } from '@/generated/meta';
import { LOCALE_OPTIONS, isValidLocale, useI18n } from '@/lib/i18n';
import { registerPrecisionLabWebMcp } from '@/lib/webmcp';
import {
  PRESET_OPTIONS,
  isValidPreset,
  type PresetId,
  type ThemePolarity,
} from '@/lib/theme';

interface LayoutShellProps {
  children: ReactNode;
  theme: ThemePolarity;
  preset: PresetId;
  themeMounted: boolean;
  onToggleTheme: (origin?: { x?: number; y?: number }) => void;
  onChangePreset: (preset: PresetId) => void;
}

export function LayoutShell({
  children,
  theme,
  preset,
  themeMounted,
  onToggleTheme,
  onChangePreset,
}: LayoutShellProps) {
  const navigate = useNavigate();
  const { locale, setLocale, t } = useI18n();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (drawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!drawerOpen && dialog.open) {
      dialog.close();
    }
  }, [drawerOpen]);

  useEffect(() => {
    return registerPrecisionLabWebMcp((path) => {
      void navigate({ to: path as never });
    });
  }, [navigate]);

  const navLinks = useMemo(
    () => [
      { to: '/' as const, label: t.nav.overview },
      { to: '/recipes' as const, label: t.nav.recipes },
      { to: '/audit' as const, label: t.nav.audit },
      { to: '/glossary' as const, label: t.nav.glossary },
      { to: '/docs' as const, label: t.nav.docs },
    ],
    [t]
  );

  const projectDocs = useMemo(() => getProjectDocs(locale), [locale]);
  const tokensLabel = TOKENS_NAV_LABELS[locale];

  const commandItems = useMemo<CommandItem[]>(() => {
    const navCommands: CommandItem[] = [
      ...navLinks.map((item) => ({
        id: `nav-${item.to}`,
        label: item.label,
        section: t.commandSections.navigation,
        onSelect: () => {
          void navigate({ to: item.to });
        },
      })),
      {
        id: 'nav-/tokens',
        label: tokensLabel,
        section: t.commandSections.navigation,
        keywords: 'tokens dtcg compiler theme studio css design.md',
        onSelect: () => {
          void navigate({ to: '/tokens' });
        },
      },
    ];

    const themeCommand: CommandItem = {
      id: 'toggle-theme',
      label: theme === 'dark' ? t.actions.switchThemeToLight : t.actions.switchThemeToDark,
      section: t.commandSections.theme,
      onSelect: () => onToggleTheme(),
    };

    const presetCommands: CommandItem[] = PRESET_OPTIONS.map((opt) => ({
      id: `preset-${opt.id}`,
      label: opt.label,
      section: t.commandSections.presets,
      keywords: opt.id,
      onSelect: () => onChangePreset(opt.id),
    }));

    const localeCommands: CommandItem[] = LOCALE_OPTIONS.map((opt) => ({
      id: `locale-${opt.id}`,
      label: `${opt.shortLabel} — ${opt.nativeLabel}`,
      section: t.commandSections.language,
      keywords: `${opt.id} ${opt.shortLabel} ${opt.nativeLabel} language locale`,
      onSelect: () => setLocale(opt.id),
    }));

    const projectDocCommands: CommandItem[] = projectDocs.map((doc) => ({
      id: `project-doc-${doc.slug}`,
      label: doc.title,
      section: t.commandSections.docs,
      keywords: `${doc.slug} ${doc.filename} ${doc.summary}`,
      onSelect: () => {
        void navigate({ to: '/docs/$slug', params: { slug: doc.slug } });
      },
    }));

    const docCommands: CommandItem[] = REFERENCE_META.map((doc) => ({
      id: `doc-${doc.slug}`,
      label: doc.title,
      section: t.commandSections.docs,
      keywords: `${doc.slug} ${doc.summary}`,
      onSelect: () => {
        void navigate({ to: '/docs/$slug', params: { slug: doc.slug } });
      },
    }));

    const recipeCommands: CommandItem[] = RECIPE_META.map((recipe) => ({
      id: `recipe-${recipe.slug}`,
      label: recipe.name,
      section: t.commandSections.recipes,
      keywords: `${recipe.slug} ${recipe.description}`,
      onSelect: () => {
        void navigate({ to: '/recipes', hash: recipe.slug });
      },
    }));

    const glossaryCommand: CommandItem = {
      id: 'glossary-index',
      label: t.nav.glossary,
      section: t.commandSections.glossary,
      keywords: 'glossary terminology ui ux ia ixd a11y ax disambiguation',
      onSelect: () => {
        void navigate({ to: '/glossary' });
      },
    };

    return [
      ...navCommands,
      themeCommand,
      ...presetCommands,
      ...localeCommands,
      glossaryCommand,
      ...projectDocCommands,
      ...docCommands,
      ...recipeCommands,
    ];
  }, [
    navLinks,
    tokensLabel,
    projectDocs,
    t,
    theme,
    onToggleTheme,
    onChangePreset,
    setLocale,
    navigate,
  ]);

  const themeLabel = themeMounted
    ? theme === 'dark'
      ? t.actions.switchThemeToLight
      : t.actions.switchThemeToDark
    : t.actions.switchThemeToLight;

  return (
    <ToastProvider>
      <div className="relative isolate min-h-[100dvh] text-[var(--text-primary)]">
        <SiteParallaxBackdrop theme={theme} />
        <div className="relative z-0">
        <SkipToContent />
        <div aria-hidden="true" className="reading-progress-bar" />
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)]/95 md:bg-[var(--surface-canvas)]/90 md:backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2 sm:gap-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 lg:gap-4">
            <Link
              to="/"
              className="inline-flex min-h-11 min-w-0 shrink items-center gap-2 whitespace-nowrap font-site-display text-xs font-semibold tracking-tight text-[var(--text-primary)] sm:text-sm"
            >
              <BrandMark size="sm" />
              <span className="truncate">{t.brand}</span>
              <span className="hidden rounded border border-[var(--border-hairline)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)] xl:inline">
                v{SKILL_VERSION}
              </span>
            </Link>

            <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  activeProps={{
                    className:
                      'text-[var(--text-primary)] bg-[var(--surface-muted)]',
                  }}
                  className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-lg px-2.5 text-[13px] font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] xl:px-3 xl:text-sm"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <CommandPalette items={commandItems} />

            <label className="sr-only" htmlFor="preset-switcher">
              {t.actions.presetLabel}
            </label>
            <div className="relative hidden shrink-0 items-center md:inline-flex">
              <select
                id="preset-switcher"
                value={preset}
                onChange={(e) => {
                  if (isValidPreset(e.target.value)) {
                    onChangePreset(e.target.value);
                  }
                }}
                aria-label={t.actions.presetLabel}
                className="pl-select h-11 min-w-[10.5rem] appearance-none bg-none whitespace-nowrap rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] pl-3 pr-9 leading-[2.75rem] font-mono text-base text-[var(--text-primary)] md:text-sm"
              >
                {PRESET_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 h-4 w-4 text-[var(--text-muted)]"
                strokeWidth={1.75}
              />
            </div>

            <label className="sr-only" htmlFor="locale-switcher">
              {t.actions.languageLabel}
            </label>
            <select
              id="locale-switcher"
              value={locale}
              onChange={(e) => {
                if (isValidLocale(e.target.value)) {
                  setLocale(e.target.value);
                }
              }}
              aria-label={t.actions.languageLabel}
              className="min-h-11 shrink-0 whitespace-nowrap rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 py-2 font-mono text-base uppercase leading-normal text-[var(--text-primary)] md:text-sm"
            >
              {LOCALE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.shortLabel}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX || rect.left + rect.width / 2;
                const y = e.clientY || rect.top + rect.height / 2;
                onToggleTheme({ x, y });
              }}
              aria-label={themeLabel}
              title={themeLabel}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                data-theme-icon={themeMounted && theme === 'light' ? 'sun' : 'moon'}
                className="theme-morph-svg overflow-visible"
              >
                <g
                  className="theme-morph-sun"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="4" fill="currentColor" />
                  <line x1="12" y1="2" x2="12" y2="4" />
                  <line x1="12" y1="20" x2="12" y2="22" />
                  <line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
                  <line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
                  <line x1="2" y1="12" x2="4" y2="12" />
                  <line x1="20" y1="12" x2="22" y2="12" />
                  <line x1="4.93" y1="19.07" x2="6.34" y2="17.66" />
                  <line x1="17.66" y1="6.34" x2="19.07" y2="4.93" />
                </g>
                <g className="theme-morph-moon">
                  <path
                    d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646Z"
                    fill="currentColor"
                  />
                </g>
              </svg>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-label={t.actions.openMenu}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] lg:hidden"
            >
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={drawerRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        onClose={() => setDrawerOpen(false)}
        onPointerDown={(e) => {
          if (e.target === drawerRef.current) setDrawerOpen(false);
        }}
        aria-label={t.actions.openMenu}
        className="mobile-nav-drawer overscroll-contain ml-auto mr-0 my-0 h-[100dvh] max-h-[100dvh] w-[min(84vw,20rem)] border-l border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-0 text-[var(--text-primary)] backdrop:bg-black/60"
      >
        <div className="safe-top safe-bottom flex min-h-full flex-col justify-between gap-4 overflow-y-auto overscroll-contain bg-[var(--surface-canvas)] p-4 text-[var(--text-primary)]">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <div className="flex items-center gap-2">
                <BrandMark size="sm" />
                <span className="font-site-display text-sm font-semibold">{t.brand}</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t.actions.closeMenu}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  activeProps={{ className: 'bg-[var(--surface-muted)] font-semibold' }}
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/tokens"
                activeProps={{ className: 'bg-[var(--surface-muted)] font-semibold' }}
                onClick={() => setDrawerOpen(false)}
                className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
              >
                {tokensLabel}
              </Link>
              <div className="mt-2 border-t border-[var(--border-hairline)] pt-2">
                {projectDocs.map((doc) => (
                  <Link
                    key={doc.slug}
                    to="/docs/$slug"
                    params={{ slug: doc.slug }}
                    onClick={() => setDrawerOpen(false)}
                    className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
                  >
                    {doc.title}
                  </Link>
                ))}
              </div>
            </nav>

            <div className="space-y-2 border-t border-[var(--border-hairline)] pt-4">
              <label
                htmlFor="mobile-preset-switcher"
                className="block font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
              >
                {t.actions.presetLabel}
              </label>
              <select
                id="mobile-preset-switcher"
                value={preset}
                onChange={(e) => {
                  if (isValidPreset(e.target.value)) {
                    onChangePreset(e.target.value);
                  }
                }}
                className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 font-mono text-base leading-normal text-[var(--text-primary)] md:text-sm"
              >
                {PRESET_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <label
                htmlFor="mobile-locale-switcher"
                className="block pt-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]"
              >
                {t.actions.languageLabel}
              </label>
              <select
                id="mobile-locale-switcher"
                value={locale}
                onChange={(e) => {
                  if (isValidLocale(e.target.value)) {
                    setLocale(e.target.value);
                  }
                }}
                className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 font-mono text-base leading-normal text-[var(--text-primary)] md:text-sm"
              >
                {LOCALE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.shortLabel} — {opt.nativeLabel}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="border-t border-[var(--border-hairline)] pt-3 font-mono text-xs text-[var(--text-muted)]">
            {t.brand} v{SKILL_VERSION}
          </div>
        </div>
      </dialog>

      <main id="main-content" className="mx-auto min-h-[calc(100dvh-9rem)] max-w-6xl px-4 py-8 sm:px-6">
        {children}
      </main>

      <EditorialFooter />
      <BackToTop />
      <ToastRegion />
        </div>
      </div>
    </ToastProvider>
  );
}
