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
    ctaEyebrow: string;
    ctaTitle: string;
    ctaSubtitle: string;
    ctaAudit: string;
    ctaDocs: string;
    colBrandTitle: string;
    colNavTitle: string;
    colStandardsTitle: string;
    colHealthTitle: string;
    copyInstall: string;
    copiedInstall: string;
    llmsIndex: string;
    githubRepo: string;
    mcpSpec: string;
    probeLabel: string;
    probeOk: string;
    probeChecking: string;
    probeError: string;
    probeRefresh: string;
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
      ctaEyebrow: 'READY TO AUDIT',
      ctaTitle: 'Ship deterministic interfaces without contrast regressions.',
      ctaSubtitle: 'Run the 14-rule static UI auditor in your browser or connect the MCP server to your coding agent.',
      ctaAudit: 'Open Audit Sandbox',
      ctaDocs: 'Read Specification',
      colBrandTitle: 'Skill & CLI',
      colNavTitle: 'Navigation',
      colStandardsTitle: 'MCP & Standards',
      colHealthTitle: 'Edge Health Probe',
      copyInstall: 'Copy',
      copiedInstall: 'Copied',
      llmsIndex: 'llms.txt Machine Index',
      githubRepo: 'GitHub Repository',
      mcpSpec: 'MCP 2026-07-28 (10 tools)',
      probeLabel: '/api/health',
      probeOk: 'Operational',
      probeChecking: 'Probing...',
      probeError: 'Unavailable',
      probeRefresh: 'Re-probe',
      treeToggle: '$ tree ./precision-lab-ui',
      treeSearchPlaceholder: 'Filter routes, docs, or recipes...',
      treeEmpty: 'No matching entries in tree.',
      treeRoutesLabel: 'Routes',
      treeDocsLabel: 'References (11)',
      treeRecipesLabel: 'Recipes (12)',
    },
    playground: {
      eyebrow: 'CREATIVE DESIGN ENGINE',
      title: 'Synthesize distinct creative directions, not cookie-cutter templates.',
      subtitle: 'Switch between 6 aesthetic archetypes, shift the OKLCH hue, and inspect real-time WCAG AA + APCA contrast math before exporting tokens or calling MCP.',
      archetypeLabel: 'Aesthetic Archetype',
      hueLabel: 'OKLCH Hue',
      polarityLabel: 'Preview Polarity',
      darkLabel: 'Dark',
      lightLabel: 'Light',
      motionLabel: 'Motion / 3D Archetype',
      motionSubtle: 'Subtle Hairline',
      motionEditorial: 'Editorial Ease',
      motionKinetic: 'Kinetic Snap',
      motionSpatial: 'Spatial Tilt 3D',
      previewBadge: 'SCOPED LIVE PREVIEW',
      previewTitle: 'Object-First Surface Contract',
      previewBody: 'Every token—background, border weight, radius, display type, and auto-contrast CTA ink—adapts deterministically to the chosen archetype.',
      previewPrimaryCta: 'Deploy Tokens',
      previewSecondaryCta: 'Inspect Diff',
      previewMetricLabel: 'Contrast Gate',
      wcagLabel: 'WCAG AA',
      apcaLabel: 'APCA Lc',
      tabCss: 'CSS OKLCH Tokens',
      tabDtcg: 'W3C DTCG JSON',
      tabMcp: 'MCP Call',
      copyOutput: 'Copy Output',
      copiedOutput: 'Copied',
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
      ctaEyebrow: 'SẴN SÀNG KIỂM ĐỊNH',
      ctaTitle: 'Xuất bản giao diện chuẩn xác, không lỗi tương phản.',
      ctaSubtitle: 'Chạy bộ kiểm định tĩnh 14 quy tắc ngay trên trình duyệt hoặc kết nối máy chủ MCP vào tác tử lập trình.',
      ctaAudit: 'Mở Kiểm định UI',
      ctaDocs: 'Đọc Đặc tả',
      colBrandTitle: 'Kỹ năng & CLI',
      colNavTitle: 'Điều hướng',
      colStandardsTitle: 'MCP & Tiêu chuẩn',
      colHealthTitle: 'Kiểm tra Edge Health',
      copyInstall: 'Sao chép',
      copiedInstall: 'Đã chép',
      llmsIndex: 'Chỉ mục llms.txt',
      githubRepo: 'Kho mã GitHub',
      mcpSpec: 'MCP 2026-07-28 (10 công cụ)',
      probeLabel: '/api/health',
      probeOk: 'Hoạt động tốt',
      probeChecking: 'Đang kiểm tra...',
      probeError: 'Không phản hồi',
      probeRefresh: 'Đo lại',
      treeToggle: '$ tree ./precision-lab-ui',
      treeSearchPlaceholder: 'Lọc tuyến trang, tài liệu hoặc mẫu UI...',
      treeEmpty: 'Không có mục phù hợp trong cây.',
      treeRoutesLabel: 'Tuyến trang',
      treeDocsLabel: 'Tài liệu chuẩn (11)',
      treeRecipesLabel: 'Mẫu thành phần (12)',
    },
    playground: {
      eyebrow: 'BỘ MÁY THIẾT KẾ SÁNG TẠO',
      title: 'Tổng hợp hướng thẩm mỹ riêng biệt, thoát khỏi khuôn mẫu rập khuôn.',
      subtitle: 'Chuyển đổi 6 phong cách thẩm mỹ, điều chỉnh góc sắc độ OKLCH và kiểm chứng độ tương phản WCAG AA + APCA theo thời gian thực trước khi xuất token hoặc gọi MCP.',
      archetypeLabel: 'Phong cách thẩm mỹ',
      hueLabel: 'Sắc độ OKLCH',
      polarityLabel: 'Cực giao diện xem trước',
      darkLabel: 'Tối',
      lightLabel: 'Sáng',
      motionLabel: 'Chuyển động / 3D',
      motionSubtle: 'Viền tinh tế',
      motionEditorial: 'Nhịp biên tập',
      motionKinetic: 'Bật nảy động lực',
      motionSpatial: 'Nghiêng không gian 3D',
      previewBadge: 'XEM TRƯỚC ĐỘC LẬP',
      previewTitle: 'Hợp đồng bề mặt hướng đối tượng',
      previewBody: 'Mọi token—nền, độ dày viền, bo góc, kiểu chữ hiển thị và màu chữ nút tự động tương phản—đều biến đổi nhất quán theo phong cách đã chọn.',
      previewPrimaryCta: 'Triển khai Token',
      previewSecondaryCta: 'Xem thay đổi',
      previewMetricLabel: 'Cổng tương phản',
      wcagLabel: 'WCAG AA',
      apcaLabel: 'APCA Lc',
      tabCss: 'Token CSS OKLCH',
      tabDtcg: 'JSON W3C DTCG',
      tabMcp: 'Lệnh gọi MCP',
      copyOutput: 'Sao chép mã',
      copiedOutput: 'Đã chép',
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

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [locale]);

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
