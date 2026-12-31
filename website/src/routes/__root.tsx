import { createRootRoute, HeadContent, Link, Outlet, Scripts } from '@tanstack/react-router';
import { ArrowLeft, BookOpen, Compass, Layers } from 'lucide-react';
import { BrandTopProgress } from '@/components/BrandTopProgress';
import { LayoutShell } from '@/components/LayoutShell';
import { I18nContext, useI18n, useI18nState, type Locale } from '@/lib/i18n';
import { THEME_INIT_SCRIPT, ThemeContext, useThemeState } from '@/lib/theme';
import appCss from '@/styles/app.css?url';

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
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
      { property: 'og:image', content: '/logo.png?v=20261231-clean' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'twitter:title', content: 'Precision Lab UI — Design System & Static UI Auditor' },
      {
        name: 'twitter:description',
        content:
          'Obsidian Dark & Crisp Light Swiss editorial design system, object-first Admin Ops UX, and static UI audit engine.',
      },
    ],
    links: [
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg?v=20261231-clean' },
      { rel: 'icon', href: '/favicon.ico?v=20261231-clean', sizes: '32x32' },
      { rel: 'apple-touch-icon', href: '/logo.png?v=20261231-clean' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: GOOGLE_FONTS_URL },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  component: RootComponent,
  notFoundComponent: RootNotFound,
});

const NOT_FOUND_COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    description: string;
    home: string;
    docs: string;
    recipes: string;
    glossary: string;
  }
> = {
  en: {
    eyebrow: 'HTTP 404 / Route Not Found',
    title: 'This surface is not in the index.',
    description:
      'The requested route does not exist in Precision Lab UI. Return to the overview or jump directly to documentation, component recipes, or the terminology glossary.',
    home: 'Back to Overview',
    docs: 'Documentation',
    recipes: 'Component Recipes',
    glossary: 'UI Glossary',
  },
  vi: {
    eyebrow: 'HTTP 404 / Không tìm thấy trang',
    title: 'Đường dẫn này chưa có trong hệ thống.',
    description:
      'Trang bạn yêu cầu không tồn tại trong Precision Lab UI. Quay lại trang tổng quan hoặc mở trực tiếp tài liệu, thư viện mẫu thành phần hoặc từ điển thuật ngữ.',
    home: 'Về trang tổng quan',
    docs: 'Tài liệu',
    recipes: 'Mẫu thành phần',
    glossary: 'Từ điển UI',
  },
  zh: {
    eyebrow: 'HTTP 404 / 未找到路由',
    title: '索引中不存在该页面。',
    description:
      'Precision Lab UI 中不存在所请求的路由。请返回概览，或直接前往文档、组件配方或术语表。',
    home: '返回概览',
    docs: '文档',
    recipes: '组件配方',
    glossary: 'UI 术语表',
  },
  ja: {
    eyebrow: 'HTTP 404 / ルートが見つかりません',
    title: 'このページはインデックスに存在しません。',
    description:
      '指定されたルートは Precision Lab UI に存在しません。概要に戻るか、ドキュメント、レシピ、用語集へ直接移動してください。',
    home: '概要へ戻る',
    docs: 'ドキュメント',
    recipes: 'コンポーネントレシピ',
    glossary: 'UI 用語集',
  },
  ko: {
    eyebrow: 'HTTP 404 / 경로를 찾을 수 없음',
    title: '이 경로는 인덱스에 없습니다.',
    description:
      '요청한 경로가 Precision Lab UI에 존재하지 않습니다. 개요로 돌아가거나 문서, 컴포넌트 레시피, 용어집으로 바로 이동하세요.',
    home: '개요로 돌아가기',
    docs: '문서',
    recipes: '컴포넌트 레시피',
    glossary: 'UI 용어집',
  },
  es: {
    eyebrow: 'HTTP 404 / Ruta no encontrada',
    title: 'Esta superficie no está en el índice.',
    description:
      'La ruta solicitada no existe en Precision Lab UI. Vuelve al resumen o ve directamente a la documentación, recetas de componentes o glosario.',
    home: 'Volver al resumen',
    docs: 'Documentación',
    recipes: 'Recetas',
    glossary: 'Glosario UI',
  },
};

function RootNotFound() {
  const { locale } = useI18n();
  const copy = NOT_FOUND_COPY[locale] ?? NOT_FOUND_COPY.en;

  return (
    <section
      aria-labelledby="not-found-title"
      className="mx-auto my-8 max-w-2xl rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-6 sm:p-8"
    >
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--brand-primary)]">
        {copy.eyebrow}
      </p>
      <h1
        id="not-found-title"
        className="mt-3 font-site-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl"
      >
        {copy.title}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
        {copy.description}
      </p>
      <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--border-hairline)] pt-5">
        <Link
          to="/"
          className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-lg border border-[var(--brand-primary)] bg-[var(--brand-primary)] px-4 text-sm font-medium text-[var(--brand-foreground)] transition-opacity hover:opacity-90"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          <span>{copy.home}</span>
        </Link>
        <Link
          to="/docs"
          className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
        >
          <BookOpen className="h-4 w-4" strokeWidth={1.75} />
          <span>{copy.docs}</span>
        </Link>
        <Link
          to="/recipes"
          className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
        >
          <Layers className="h-4 w-4" strokeWidth={1.75} />
          <span>{copy.recipes}</span>
        </Link>
        <Link
          to="/glossary"
          className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
        >
          <Compass className="h-4 w-4" strokeWidth={1.75} />
          <span>{copy.glossary}</span>
        </Link>
      </div>
    </section>
  );
}

function RootComponent() {
  const i18n = useI18nState();
  const themeState = useThemeState();
  const { mounted, theme, toggleTheme, preset, setPreset } = themeState;

  return (
    <html lang="en" className="dark" data-preset="a4-duo" data-motion="system" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html: `if(!document.querySelector('meta[name="color-scheme"]')){var m=document.createElement('meta');m.name='color-scheme';m.content='dark light';document.head.appendChild(m);}${THEME_INIT_SCRIPT}`,
          }}
        />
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
