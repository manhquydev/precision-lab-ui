import { useEffect, useState } from 'react';

export type ThemePolarity = 'dark' | 'light';
export type PresetId = 'a4-duo' | 'indigo-cyan' | 'amber-rose' | 'monochrome-ink';

export const THEME_STORAGE_KEY = 'pl-theme';
export const PRESET_STORAGE_KEY = 'pl-preset';

export interface PresetOption {
  id: PresetId;
  label: string;
  lightPrimary: string;
  lightSecondary: string;
  darkPrimary: string;
  darkSecondary: string;
}

export const PRESET_OPTIONS: PresetOption[] = [
  {
    id: 'a4-duo',
    label: 'A4 Duo',
    lightPrimary: '#0069FF',
    lightSecondary: '#10B981',
    darkPrimary: '#3387FF',
    darkSecondary: '#34D399',
  },
  {
    id: 'indigo-cyan',
    label: 'Indigo Cyan',
    lightPrimary: '#4F46E5',
    lightSecondary: '#06B6D4',
    darkPrimary: '#6366F1',
    darkSecondary: '#22D3EE',
  },
  {
    id: 'amber-rose',
    label: 'Amber Rose',
    lightPrimary: '#D97706',
    lightSecondary: '#E11D48',
    darkPrimary: '#F59E0B',
    darkSecondary: '#FB7185',
  },
  {
    id: 'monochrome-ink',
    label: 'Monochrome Ink',
    lightPrimary: '#18181B',
    lightSecondary: '#52525B',
    darkPrimary: '#FAFAFA',
    darkSecondary: '#A1A1AA',
  },
];

export function isValidPreset(value: string | null | undefined): value is PresetId {
  return (
    value === 'a4-duo' ||
    value === 'indigo-cyan' ||
    value === 'amber-rose' ||
    value === 'monochrome-ink'
  );
}

export function resolveInitialTheme(): ThemePolarity {
  if (typeof window === 'undefined') return 'dark';
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function resolveInitialPreset(): PresetId {
  if (typeof window === 'undefined') return 'a4-duo';
  try {
    const stored = window.localStorage.getItem(PRESET_STORAGE_KEY);
    if (isValidPreset(stored)) {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'a4-duo';
}

export function applyThemeToDocument(theme: ThemePolarity): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
    root.setAttribute('data-theme', 'dark');
  } else {
    root.classList.remove('dark');
    root.classList.add('light');
    root.setAttribute('data-theme', 'light');
  }
}

export function applyPresetToDocument(preset: PresetId): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-preset', preset);
}

/**
 * Inline <head> script that runs before first paint to prevent FOUC and honor
 * prefers-color-scheme: light when no explicit localStorage override exists.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('pl-theme');var t=(s==='light'||s==='dark')?s:(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');var r=document.documentElement;if(t==='dark'){r.classList.add('dark');r.classList.remove('light');r.setAttribute('data-theme','dark');}else{r.classList.remove('dark');r.classList.add('light');r.setAttribute('data-theme','light');}var p=localStorage.getItem('pl-preset');if(p==='a4-duo'||p==='indigo-cyan'||p==='amber-rose'||p==='monochrome-ink'){r.setAttribute('data-preset',p);}else{r.setAttribute('data-preset','a4-duo');}}catch(e){}})();`;

export function useThemeState() {
  const [mounted, setMounted] = useState(false);
  const [theme, setThemeState] = useState<ThemePolarity>('dark');
  const [preset, setPresetState] = useState<PresetId>('a4-duo');

  useEffect(() => {
    const initialTheme = resolveInitialTheme();
    const initialPreset = resolveInitialPreset();
    setThemeState(initialTheme);
    setPresetState(initialPreset);
    applyThemeToDocument(initialTheme);
    applyPresetToDocument(initialPreset);
    setMounted(true);

    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
    const handleMediaChange = (event: MediaQueryListEvent) => {
      try {
        const explicit = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (explicit === 'light' || explicit === 'dark') return;
      } catch {
        // Ignore
      }
      const nextTheme: ThemePolarity = event.matches ? 'light' : 'dark';
      setThemeState(nextTheme);
      applyThemeToDocument(nextTheme);
    };
    mediaQuery.addEventListener('change', handleMediaChange);
    return () => mediaQuery.removeEventListener('change', handleMediaChange);
  }, []);

  const setTheme = (nextTheme: ThemePolarity) => {
    setThemeState(nextTheme);
    applyThemeToDocument(nextTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const setPreset = (nextPreset: PresetId) => {
    setPresetState(nextPreset);
    applyPresetToDocument(nextPreset);
    try {
      window.localStorage.setItem(PRESET_STORAGE_KEY, nextPreset);
    } catch {
      // Ignore
    }
  };

  return {
    mounted,
    theme,
    setTheme,
    toggleTheme,
    preset,
    setPreset,
  };
}
