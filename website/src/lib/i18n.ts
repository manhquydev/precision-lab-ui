import { createContext, useContext, useEffect, useState } from 'react';
import { m } from '@/paraglide/messages';
import { setLocale as setParaglideLocale } from '@/paraglide/runtime';

export type Locale = 'en' | 'vi' | 'zh' | 'ja' | 'ko' | 'es';

export const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'vi', 'zh', 'ja', 'ko', 'es'] as const;

export interface LocaleOption {
  id: Locale;
  shortLabel: string;
  nativeLabel: string;
}

export const LOCALE_OPTIONS: readonly LocaleOption[] = [
  { id: 'en', shortLabel: 'EN', nativeLabel: 'English' },
  { id: 'vi', shortLabel: 'VI', nativeLabel: 'Tiếng Việt' },
  { id: 'zh', shortLabel: 'ZH', nativeLabel: '中文' },
  { id: 'ja', shortLabel: 'JA', nativeLabel: '日本語' },
  { id: 'ko', shortLabel: 'KO', nativeLabel: '한국어' },
  { id: 'es', shortLabel: 'ES', nativeLabel: 'Español' },
] as const;

export const LOCALE_STORAGE_KEY = 'pl-locale';

export function isValidLocale(value: string | null | undefined): value is Locale {
  return (
    value === 'en' ||
    value === 'vi' ||
    value === 'zh' ||
    value === 'ja' ||
    value === 'ko' ||
    value === 'es'
  );
}

/**
 * Diacritic-insensitive Vietnamese normalization for CommandPalette and doc search.
 */
export function normalizeVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export interface Dictionary {
  brand: string;
  nav: {
    overview: string;
    recipes: string;
    glossary: string;
    audit: string;
    docs: string;
  };
  actions: {
    search: string;
    searchPlaceholder: string;
    noResults: string;
    close: string;
    openMenu: string;
    closeMenu: string;
    switchThemeToLight: string;
    switchThemeToDark: string;
    presetLabel: string;
    languageLabel: string;
  };
  commandSections: {
    navigation: string;
    theme: string;
    presets: string;
    language: string;
    docs: string;
    recipes: string;
    glossary: string;
  };
  chrome: {
    skipToContent: string;
    backToTop: string;
    breadcrumbLabel: string;
    tocTitle: string;
    tocToggle: string;
    copiedToast: string;
    dismissToast: string;
    emptyReset: string;
  };
  footer: {
    tagline: string;
    license: string;
    ctaEyebrow: string;
    ctaTitle: string;
    ctaSubtitle: string;
    ctaAudit: string;
    ctaDocs: string;
    colBrandTitle: string;
    colNavTitle: string;
    colStandardsTitle: string;
    colEcosystemTitle: string;
    colHealthTitle: string;
    copyInstall: string;
    copiedInstall: string;
    llmsIndex: string;
    githubRepo: string;
    mcpEndpoint: string;
    registryIndex: string;
    changelogLink: string;
    issuesLink: string;
    mcpSpec: string;
    probeLabel: string;
    probeOk: string;
    probeChecking: string;
    probeError: string;
    probeRefresh: string;
    statusOperational: string;
    statusDegraded: string;
    statusChecking: string;
    statusDetailsLabel: string;
    statusLatencyLabel: string;
    statusRefresh: string;
    treeToggle: string;
    treeSearchPlaceholder: string;
    treeEmpty: string;
    treeRoutesLabel: string;
    treeDocsLabel: string;
    treeRecipesLabel: string;
  };
  playground: {
    eyebrow: string;
    title: string;
    subtitle: string;
    archetypeLabel: string;
    hueLabel: string;
    polarityLabel: string;
    darkLabel: string;
    lightLabel: string;
    motionLabel: string;
    motionSubtle: string;
    motionEditorial: string;
    motionKinetic: string;
    motionSpatial: string;
    previewBadge: string;
    previewTitle: string;
    previewBody: string;
    previewPrimaryCta: string;
    previewSecondaryCta: string;
    previewMetricLabel: string;
    wcagLabel: string;
    apcaLabel: string;
    tabCss: string;
    tabDtcg: string;
    tabMcp: string;
    copyOutput: string;
    copiedOutput: string;
  };
}

/**
 * Build a typed Dictionary backed by Paraglide JS v2 compiled message functions.
 */
export function getDictionary(locale: Locale): Dictionary {
  const opts = { locale };
  return {
    brand: m.brand({}, opts),
    nav: {
      overview: m.nav_overview({}, opts),
      recipes: m.nav_recipes({}, opts),
      glossary: m.nav_glossary({}, opts),
      audit: m.nav_audit({}, opts),
      docs: m.nav_docs({}, opts),
    },
    actions: {
      search: m.actions_search({}, opts),
      searchPlaceholder: m.actions_searchPlaceholder({}, opts),
      noResults: m.actions_noResults({}, opts),
      close: m.actions_close({}, opts),
      openMenu: m.actions_openMenu({}, opts),
      closeMenu: m.actions_closeMenu({}, opts),
      switchThemeToLight: m.actions_switchThemeToLight({}, opts),
      switchThemeToDark: m.actions_switchThemeToDark({}, opts),
      presetLabel: m.actions_presetLabel({}, opts),
      languageLabel: m.actions_languageLabel({}, opts),
    },
    commandSections: {
      navigation: m.commandSections_navigation({}, opts),
      theme: m.commandSections_theme({}, opts),
      presets: m.commandSections_presets({}, opts),
      language: m.commandSections_language({}, opts),
      docs: m.commandSections_docs({}, opts),
      recipes: m.commandSections_recipes({}, opts),
      glossary: m.commandSection_glossary({}, opts),
    },
    chrome: {
      skipToContent: m.chrome_skipToContent({}, opts),
      backToTop: m.chrome_backToTop({}, opts),
      breadcrumbLabel: m.chrome_breadcrumbLabel({}, opts),
      tocTitle: m.chrome_tocTitle({}, opts),
      tocToggle: m.chrome_tocToggle({}, opts),
      copiedToast: m.chrome_copiedToast({}, opts),
      dismissToast: m.chrome_dismissToast({}, opts),
      emptyReset: m.chrome_emptyReset({}, opts),
    },
    footer: {
      tagline: m.footer_tagline({}, opts),
      license: m.footer_license({}, opts),
      ctaEyebrow: m.footer_ctaEyebrow({}, opts),
      ctaTitle: m.footer_ctaTitle({}, opts),
      ctaSubtitle: m.footer_ctaSubtitle({}, opts),
      ctaAudit: m.footer_ctaAudit({}, opts),
      ctaDocs: m.footer_ctaDocs({}, opts),
      colBrandTitle: m.footer_colBrandTitle({}, opts),
      colNavTitle: m.footer_colNavTitle({}, opts),
      colStandardsTitle: m.footer_colStandardsTitle({}, opts),
      colEcosystemTitle: m.footer_colEcosystemTitle({}, opts),
      colHealthTitle: m.footer_colHealthTitle({}, opts),
      copyInstall: m.footer_copyInstall({}, opts),
      copiedInstall: m.footer_copiedInstall({}, opts),
      llmsIndex: m.footer_llmsIndex({}, opts),
      githubRepo: m.footer_githubRepo({}, opts),
      mcpEndpoint: m.footer_mcpEndpoint({}, opts),
      registryIndex: m.footer_registryIndex({}, opts),
      changelogLink: m.footer_changelogLink({}, opts),
      issuesLink: m.footer_issuesLink({}, opts),
      mcpSpec: m.footer_mcpSpec({}, opts),
      probeLabel: m.footer_probeLabel({}, opts),
      probeOk: m.footer_probeOk({}, opts),
      probeChecking: m.footer_probeChecking({}, opts),
      probeError: m.footer_probeError({}, opts),
      probeRefresh: m.footer_probeRefresh({}, opts),
      statusOperational: m.footer_statusOperational({}, opts),
      statusDegraded: m.footer_statusDegraded({}, opts),
      statusChecking: m.footer_statusChecking({}, opts),
      statusDetailsLabel: m.footer_statusDetailsLabel({}, opts),
      statusLatencyLabel: m.footer_statusLatencyLabel({}, opts),
      statusRefresh: m.footer_statusRefresh({}, opts),
      treeToggle: m.footer_treeToggle({}, opts),
      treeSearchPlaceholder: m.footer_treeSearchPlaceholder({}, opts),
      treeEmpty: m.footer_treeEmpty({}, opts),
      treeRoutesLabel: m.footer_treeRoutesLabel({}, opts),
      treeDocsLabel: m.footer_treeDocsLabel({}, opts),
      treeRecipesLabel: m.footer_treeRecipesLabel({}, opts),
    },
    playground: {
      eyebrow: m.playground_eyebrow({}, opts),
      title: m.playground_title({}, opts),
      subtitle: m.playground_subtitle({}, opts),
      archetypeLabel: m.playground_archetypeLabel({}, opts),
      hueLabel: m.playground_hueLabel({}, opts),
      polarityLabel: m.playground_polarityLabel({}, opts),
      darkLabel: m.playground_darkLabel({}, opts),
      lightLabel: m.playground_lightLabel({}, opts),
      motionLabel: m.playground_motionLabel({}, opts),
      motionSubtle: m.playground_motionSubtle({}, opts),
      motionEditorial: m.playground_motionEditorial({}, opts),
      motionKinetic: m.playground_motionKinetic({}, opts),
      motionSpatial: m.playground_motionSpatial({}, opts),
      previewBadge: m.playground_previewBadge({}, opts),
      previewTitle: m.playground_previewTitle({}, opts),
      previewBody: m.playground_previewBody({}, opts),
      previewPrimaryCta: m.playground_previewPrimaryCta({}, opts),
      previewSecondaryCta: m.playground_previewSecondaryCta({}, opts),
      previewMetricLabel: m.playground_previewMetricLabel({}, opts),
      wcagLabel: m.playground_wcagLabel({}, opts),
      apcaLabel: m.playground_apcaLabel({}, opts),
      tabCss: m.playground_tabCss({}, opts),
      tabDtcg: m.playground_tabDtcg({}, opts),
      tabMcp: m.playground_tabMcp({}, opts),
      copyOutput: m.playground_copyOutput({}, opts),
      copiedOutput: m.playground_copiedOutput({}, opts),
    },
  };
}

export function formatSwitchLocale(locale: Locale, targetLocale: string): string {
  return m.actions_switchLocale({ locale: targetLocale }, { locale });
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  en: getDictionary('en'),
  vi: getDictionary('vi'),
  zh: getDictionary('zh'),
  ja: getDictionary('ja'),
  ko: getDictionary('ko'),
  es: getDictionary('es'),
};

export interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  t: Dictionary;
  mounted: boolean;
}

export const I18nContext = createContext<I18nContextValue>({
  locale: 'en',
  setLocale: () => {},
  toggleLocale: () => {},
  t: DICTIONARIES.en,
  mounted: false,
});

export function useI18nState(): I18nContextValue {
  const [mounted, setMounted] = useState(false);
  const [locale, setLocaleState] = useState<Locale>('en');

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isValidLocale(stored)) {
        setLocaleState(stored);
        setParaglideLocale(stored, { reload: false });
      }
    } catch {
      // Ignore storage errors
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    setParaglideLocale(next, { reload: false });
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
    }
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore
    }
  };

  const toggleLocale = () => {
    const idx = SUPPORTED_LOCALES.indexOf(locale);
    const next = SUPPORTED_LOCALES[(idx + 1) % SUPPORTED_LOCALES.length];
    setLocale(next);
  };

  return {
    locale,
    setLocale,
    toggleLocale,
    t: DICTIONARIES[locale],
    mounted,
  };
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
