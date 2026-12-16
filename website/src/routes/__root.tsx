import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import { BrandTopProgress } from '@/components/BrandTopProgress';
import { LayoutShell } from '@/components/LayoutShell';
import { I18nContext, useI18nState } from '@/lib/i18n';
import { THEME_INIT_SCRIPT, ThemeContext, useThemeState } from '@/lib/theme';
import appCss from '@/styles/app.css?url';

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'color-scheme', content: 'dark light' },
      { title: 'Precision Lab UI — Design System & Static UI Auditor' },
      {
        name: 'description',
        content:
          'Obsidian Dark & Crisp Light Swiss editorial design system, object-first Admin Ops UX, and static UI audit engine.',
      },
      { property: 'og:title', content: 'Precision Lab UI — Design System & Static UI Auditor' },
      {
        property: 'og:description',
        content:
          'Obsidian Dark & Crisp Light Swiss editorial design system, object-first Admin Ops UX, and static UI audit engine.',
      },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Precision Lab UI' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'twitter:title', content: 'Precision Lab UI — Design System & Static UI Auditor' },
      {
        name: 'twitter:description',
        content:
          'Obsidian Dark & Crisp Light Swiss editorial design system, object-first Admin Ops UX, and static UI audit engine.',
      },
    ],
    links: [
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: GOOGLE_FONTS_URL },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  const i18n = useI18nState();
  const themeState = useThemeState();
  const { mounted, theme, toggleTheme, preset, setPreset } = themeState;

  return (
    <html lang="en" className="dark" data-preset="a4-duo" data-motion="system" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <ThemeContext.Provider value={themeState}>
          <I18nContext.Provider value={i18n}>
            <BrandTopProgress />
            <LayoutShell
              theme={theme}
              preset={preset}
              themeMounted={mounted}
              onToggleTheme={toggleTheme}
              onChangePreset={setPreset}
            >
              <Outlet />
            </LayoutShell>
          </I18nContext.Provider>
        </ThemeContext.Provider>
        <Scripts />
      </body>
    </html>
  );
}
