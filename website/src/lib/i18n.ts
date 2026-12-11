import { createContext, useContext, useEffect, useState } from 'react';

export type Locale = 'en' | 'vi';

export const LOCALE_STORAGE_KEY = 'pl-locale';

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
    docs: string;
    recipes: string;
  };
  footer: {
    tagline: string;
    license: string;
  };
}

const DICTIONARIES: Record<Locale, Dictionary> = {
  en: {
    brand: 'Precision Lab UI',
    nav: {
      overview: 'Overview',
      recipes: 'Recipes',
      audit: 'Audit',
      docs: 'Docs',
    },
    actions: {
      search: 'Search',
      searchPlaceholder: 'Search docs, recipes, presets, or commands...',
      noResults: 'No matching commands or pages.',
      close: 'Close',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      switchThemeToLight: 'Switch to Crisp Light',
      switchThemeToDark: 'Switch to Obsidian Dark',
      presetLabel: 'Preset',
      languageLabel: 'Language',
    },
    commandSections: {
      navigation: 'Navigate',
      theme: 'Polarity',
      presets: 'Preset',
      docs: 'Reference',
      recipes: 'Recipe',
    },
    footer: {
      tagline: 'Obsidian Dark & Crisp Light Swiss editorial design system.',
      license: 'MIT License',
    },
  },
  vi: {
    brand: 'Precision Lab UI',
    nav: {
      overview: 'Tong quan',
      recipes: 'Mau thanh phan',
      audit: 'Kiem dinh',
      docs: 'Tai lieu',
    },
    actions: {
      search: 'Tim kiem',
      searchPlaceholder: 'Tim tai lieu, mau thanh phan, preset hoac lenh...',
      noResults: 'Khong tim thay lenh hoac trang phu hop.',
      close: 'Dong',
      openMenu: 'Mo menu dieu huong',
      closeMenu: 'Dong menu dieu huong',
      switchThemeToLight: 'Chuyen sang Crisp Light',
      switchThemeToDark: 'Chuyen sang Obsidian Dark',
      presetLabel: 'Bang mau',
      languageLabel: 'Ngon ngu',
    },
    commandSections: {
      navigation: 'Dieu huong',
      theme: 'Che do',
      presets: 'Bang mau',
      docs: 'Tai lieu',
      recipes: 'Mau UI',
    },
    footer: {
      tagline: 'He thong thiet ke Swiss editorial voi hai cuc Obsidian Dark & Crisp Light.',
      license: 'Giay phep MIT',
    },
  },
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
      if (stored === 'en' || stored === 'vi') {
        setLocaleState(stored);
      }
    } catch {
      // Ignore storage errors
    }
    setMounted(true);
  }, []);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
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
    setLocale(locale === 'en' ? 'vi' : 'en');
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
