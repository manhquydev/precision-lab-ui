import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Globe, Menu, Moon, Sun, X } from 'lucide-react';
import { CommandPalette, type CommandItem } from '@/components/CommandPalette';
import { RECIPES, REFERENCES, SKILL_VERSION } from '@/generated/content';
import { useI18n } from '@/lib/i18n';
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
  onToggleTheme: () => void;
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
  const { locale, toggleLocale, t } = useI18n();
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

  const navLinks = useMemo(
    () => [
      { to: '/' as const, label: t.nav.overview },
      { to: '/recipes' as const, label: t.nav.recipes },
      { to: '/audit' as const, label: t.nav.audit },
      { to: '/docs' as const, label: t.nav.docs },
    ],
    [t]
  );

  const commandItems = useMemo<CommandItem[]>(() => {
    const navCommands: CommandItem[] = navLinks.map((item) => ({
      id: `nav-${item.to}`,
      label: item.label,
      section: t.commandSections.navigation,
      onSelect: () => {
        void navigate({ to: item.to });
      },
    }));

    const themeCommand: CommandItem = {
      id: 'toggle-theme',
      label: theme === 'dark' ? t.actions.switchThemeToLight : t.actions.switchThemeToDark,
      section: t.commandSections.theme,
      onSelect: onToggleTheme,
    };

    const presetCommands: CommandItem[] = PRESET_OPTIONS.map((opt) => ({
      id: `preset-${opt.id}`,
      label: opt.label,
      section: t.commandSections.presets,
      keywords: opt.id,
      onSelect: () => onChangePreset(opt.id),
    }));

    const docCommands: CommandItem[] = REFERENCES.map((doc) => ({
      id: `doc-${doc.slug}`,
      label: doc.title,
      section: t.commandSections.docs,
      keywords: `${doc.slug} ${doc.summary}`,
      onSelect: () => {
        void navigate({ to: '/docs/$slug', params: { slug: doc.slug } });
      },
    }));

    const recipeCommands: CommandItem[] = RECIPES.map((recipe) => ({
      id: `recipe-${recipe.slug}`,
      label: recipe.name,
      section: t.commandSections.recipes,
      keywords: `${recipe.slug} ${recipe.description}`,
      onSelect: () => {
        void navigate({ to: '/recipes' });
      },
    }));

    return [
      ...navCommands,
      themeCommand,
      ...presetCommands,
      ...docCommands,
      ...recipeCommands,
    ];
  }, [navLinks, t, theme, onToggleTheme, onChangePreset, navigate]);

  const themeLabel = themeMounted
    ? theme === 'dark'
      ? t.actions.switchThemeToLight
      : t.actions.switchThemeToDark
    : t.actions.switchThemeToLight;

  return (
    <div className="min-h-[100dvh] bg-[var(--surface-canvas)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-2.5 font-site-display text-sm font-semibold tracking-tight text-[var(--text-primary)]"
            >
              <span
                aria-hidden="true"
                className="brand-gradient-surface h-3 w-3 rounded-xs"
              />
              <span>{t.brand}</span>
              <span className="hidden rounded border border-[var(--border-hairline)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)] sm:inline">
                v{SKILL_VERSION}
              </span>
            </Link>

            <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  activeProps={{
                    className:
                      'text-[var(--text-primary)] bg-[var(--surface-muted)]',
                  }}
                  className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <CommandPalette items={commandItems} />

            <label className="sr-only" htmlFor="preset-switcher">
              {t.actions.presetLabel}
            </label>
            <select
              id="preset-switcher"
              value={preset}
              onChange={(e) => {
                if (isValidPreset(e.target.value)) {
                  onChangePreset(e.target.value);
                }
              }}
              aria-label={t.actions.presetLabel}
              className="hidden min-h-11 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 font-mono text-base md:text-sm text-[var(--text-primary)] sm:inline-block"
            >
              {PRESET_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={toggleLocale}
              aria-label={t.actions.languageLabel}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 font-mono text-xs uppercase text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
            >
              <Globe className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              <span>{locale.toUpperCase()}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={themeLabel}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
            >
              {themeMounted && theme === 'light' ? (
                <Moon className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Sun className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t.actions.openMenu}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] md:hidden"
            >
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={drawerRef}
        onClose={() => setDrawerOpen(false)}
        onClick={(e) => {
          if (e.target === drawerRef.current) setDrawerOpen(false);
        }}
        aria-label={t.actions.openMenu}
        className="ml-auto mr-0 my-0 h-[100dvh] max-h-[100dvh] w-[min(84vw,20rem)] border-l border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-0 text-[var(--text-primary)] backdrop:bg-black/60"
      >
        <div className="flex h-full flex-col justify-between p-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <span className="font-site-display text-sm font-semibold">{t.brand}</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t.actions.closeMenu}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
                >
                  {item.label}
                </Link>
              ))}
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
                className="min-h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 font-mono text-base md:text-sm text-[var(--text-primary)]"
              >
                {PRESET_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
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

      <main className="mx-auto min-h-[calc(100dvh-9rem)] max-w-6xl px-4 py-8 sm:px-6">
        {children}
      </main>

      <footer className="border-t border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:px-6">
          <p>{t.footer.tagline}</p>
          <p className="font-mono tabular-nums">
            {t.brand} v{SKILL_VERSION} - {t.footer.license}
          </p>
        </div>
      </footer>
    </div>
  );
}
