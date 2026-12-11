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

export const DICTIONARIES: Record<Locale, Dictionary> = {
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
      overview: 'Tổng quan',
      recipes: 'Mẫu thành phần',
      audit: 'Kiểm định',
      docs: 'Tài liệu',
    },
    actions: {
      search: 'Tìm kiếm',
      searchPlaceholder: 'Tìm tài liệu, mẫu thành phần, bảng màu hoặc lệnh...',
      noResults: 'Không tìm thấy lệnh hoặc trang phù hợp.',
      close: 'Đóng',
      openMenu: 'Mở menu điều hướng',
      closeMenu: 'Đóng menu điều hướng',
      switchThemeToLight: 'Chuyển sang Crisp Light',
      switchThemeToDark: 'Chuyển sang Obsidian Dark',
      presetLabel: 'Bảng màu',
      languageLabel: 'Ngôn ngữ',
    },
    commandSections: {
      navigation: 'Điều hướng',
      theme: 'Chế độ',
      presets: 'Bảng màu',
      docs: 'Tài liệu',
      recipes: 'Mẫu UI',
    },
    footer: {
      tagline: 'Hệ thống thiết kế Swiss editorial với hai cực Obsidian Dark & Crisp Light.',
      license: 'Giấy phép MIT',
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
