import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';

export type ThemePolarity = 'dark' | 'light';
export type PresetId = 'a4-duo' | 'indigo-cyan' | 'amber-rose' | 'monochrome-ink';
export type MotionPreference = 'system' | 'full' | 'reduced';

export const THEME_STORAGE_KEY = 'pl-theme';
export const PRESET_STORAGE_KEY = 'pl-preset';
export const MOTION_STORAGE_KEY = 'pl-motion';

type ViewTransitionHandle = {
  ready: Promise<void>;
  finished: Promise<void>;
};

type DocumentWithViewTransition = Document & {
  startViewTransition?: (
    callbackOrOptions:
      | (() => void)
      | { update: () => void; types?: string[] }
  ) => ViewTransitionHandle;
};

let activeTransitionId = 0;
let fallbackTimer: number | undefined;

export interface TriggerThemeTransitionOptions {
  x?: number;
  y?: number;
  nextTheme: ThemePolarity;
  setTheme: (theme: ThemePolarity) => void;
  duration?: number;
}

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
    lightSecondary: '#047857',
    darkPrimary: '#3387FF',
    darkSecondary: '#34D399',
  },
  {
    id: 'indigo-cyan',
    label: 'Indigo Cyan',
    lightPrimary: '#4F46E5',
    lightSecondary: '#0E7490',
    darkPrimary: '#818CF8',
    darkSecondary: '#22D3EE',
  },
  {
    id: 'amber-rose',
    label: 'Amber Rose',
    lightPrimary: '#B45309',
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

export function isValidMotionPreference(
  value: string | null | undefined
): value is MotionPreference {
  return value === 'system' || value === 'full' || value === 'reduced';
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

export function resolveInitialMotionPreference(): MotionPreference {
  if (typeof window === 'undefined') return 'system';
  try {
    const stored = window.localStorage.getItem(MOTION_STORAGE_KEY);
    if (isValidMotionPreference(stored)) {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'system';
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
  root.style.colorScheme = theme;
  const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="color-scheme"]');
  metas.forEach((meta) => {
    meta.content = theme;
  });
}

export function applyMotionToDocument(motion: MotionPreference): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.motion = motion;
}

export function isMotionReduced(): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  const motionAttr = document.documentElement.dataset.motion;
  if (motionAttr === 'full') return false;
  if (motionAttr === 'reduced') return true;
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function triggerThemeTransition({
  x,
  y,
  nextTheme,
  setTheme,
  duration = 500,
}: TriggerThemeTransitionOptions): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    setTheme(nextTheme);
    return;
  }

  const transitionId = ++activeTransitionId;
  const doc = document as DocumentWithViewTransition;
  const root = document.documentElement;

  if (fallbackTimer !== undefined) {
    window.clearTimeout(fallbackTimer);
    fallbackTimer = undefined;
    root.classList.remove('theme-transition-fallback');
  }

  if (isMotionReduced()) {
    delete root.dataset.themeTransition;
    setTheme(nextTheme);
    applyThemeToDocument(nextTheme);
    return;
  }

  if (typeof doc.startViewTransition !== 'function') {
    root.classList.add('theme-transition-fallback');
    setTheme(nextTheme);
    applyThemeToDocument(nextTheme);
    fallbackTimer = window.setTimeout(() => {
      if (transitionId === activeTransitionId) {
        root.classList.remove('theme-transition-fallback');
        fallbackTimer = undefined;
      }
    }, 340);
    return;
  }

  const originX =
    typeof x === 'number' && Number.isFinite(x)
      ? x
      : Math.max(window.innerWidth - 48, 0);
  const originY = typeof y === 'number' && Number.isFinite(y) ? y : 32;

  const maxRadius = Math.hypot(
    Math.max(originX, window.innerWidth - originX),
    Math.max(originY, window.innerHeight - originY)
  );

  root.dataset.themeTransition = 'true';

  const update = () => {
    flushSync(() => {
      setTheme(nextTheme);
    });
    applyThemeToDocument(nextTheme);
  };

  try {
    const vtProto = (
      window as unknown as { ViewTransition?: { prototype?: object } }
    ).ViewTransition?.prototype;
    const supportsVtTypes = Boolean(vtProto && 'types' in vtProto);

    const transition = supportsVtTypes
      ? doc.startViewTransition({ update, types: ['theme-switch'] })
      : doc.startViewTransition(update);

    transition.ready
      .then(() => {
        if (transitionId !== activeTransitionId) return;
        if (typeof root.animate === 'function') {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${originX}px ${originY}px)`,
                `circle(${maxRadius}px at ${originX}px ${originY}px)`,
              ],
            },
            {
              duration,
              easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        }
      })
      .catch(() => {});

    transition.finished
      .finally(() => {
        if (transitionId === activeTransitionId) {
          delete root.dataset.themeTransition;
        }
      })
      .catch(() => {});
  } catch {
    if (transitionId === activeTransitionId) {
      delete root.dataset.themeTransition;
    }
    setTheme(nextTheme);
    applyThemeToDocument(nextTheme);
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
export const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem('pl-theme');var t=(s==='light'||s==='dark')?s:(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');var r=document.documentElement;if(t==='dark'){r.classList.add('dark');r.classList.remove('light');r.setAttribute('data-theme','dark');}else{r.classList.remove('dark');r.classList.add('light');r.setAttribute('data-theme','light');}r.style.colorScheme=t;var ms=document.querySelectorAll('meta[name="color-scheme"]');for(var i=0;i<ms.length;i++){ms[i].setAttribute('content',t);}var p=localStorage.getItem('pl-preset');if(p==='a4-duo'||p==='indigo-cyan'||p==='amber-rose'||p==='monochrome-ink'){r.setAttribute('data-preset',p);}else{r.setAttribute('data-preset','a4-duo');}var mp=localStorage.getItem('pl-motion');r.setAttribute('data-motion',(mp==='system'||mp==='full'||mp==='reduced')?mp:'system');var l=localStorage.getItem('pl-locale');if(l==='en'||l==='vi'||l==='zh'||l==='ja'||l==='ko'||l==='es'){r.lang=l;}}catch(e){}})();`;

export interface ThemeContextValue {
  mounted: boolean;
  theme: ThemePolarity;
  setTheme: (theme: ThemePolarity) => void;
  setThemeWithTransition: (
    nextTheme: ThemePolarity,
    origin?: { x?: number; y?: number }
  ) => void;
  toggleTheme: (origin?: { x?: number; y?: number }) => void;
  preset: PresetId;
  setPreset: (preset: PresetId) => void;
  motionPreference: MotionPreference;
  systemReducedMotion: boolean;
  setMotionPreference: (motion: MotionPreference) => void;
}

export const ThemeContext = createContext<ThemeContextValue>({
  mounted: false,
  theme: 'dark',
  setTheme: () => {},
  setThemeWithTransition: () => {},
  toggleTheme: () => {},
  preset: 'a4-duo',
  setPreset: () => {},
  motionPreference: 'system',
  systemReducedMotion: false,
  setMotionPreference: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

export function useThemeState(): ThemeContextValue {
  const [mounted, setMounted] = useState(false);
  const [theme, setThemeState] = useState<ThemePolarity>('dark');
  const [preset, setPresetState] = useState<PresetId>('a4-duo');
  const [motionPreference, setMotionPreferenceState] = useState<MotionPreference>('system');
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);

  useEffect(() => {
    const initialTheme = resolveInitialTheme();
    const initialPreset = resolveInitialPreset();
    const initialMotion = resolveInitialMotionPreference();
    setThemeState(initialTheme);
    setPresetState(initialPreset);
    setMotionPreferenceState(initialMotion);
    applyThemeToDocument(initialTheme);
    applyPresetToDocument(initialPreset);
    applyMotionToDocument(initialMotion);

    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setSystemReducedMotion(reducedMq.matches);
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
    const handleReducedChange = (event: MediaQueryListEvent) => {
      setSystemReducedMotion(event.matches);
    };
    mediaQuery.addEventListener('change', handleMediaChange);
    reducedMq.addEventListener('change', handleReducedChange);
    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange);
      reducedMq.removeEventListener('change', handleReducedChange);
    };
  }, []);

  const setTheme = useCallback((nextTheme: ThemePolarity) => {
    setThemeState(nextTheme);
    applyThemeToDocument(nextTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore
    }
  }, []);

  const setThemeWithTransition = useCallback(
    (nextTheme: ThemePolarity, origin?: { x?: number; y?: number }) => {
      if (nextTheme === theme) return;
      triggerThemeTransition({
        x: origin?.x,
        y: origin?.y,
        nextTheme,
        setTheme,
      });
    },
    [theme, setTheme]
  );

  const toggleTheme = useCallback(
    (origin?: { x?: number; y?: number }) => {
      const nextTheme: ThemePolarity = theme === 'dark' ? 'light' : 'dark';
      triggerThemeTransition({
        x: origin?.x,
        y: origin?.y,
        nextTheme,
        setTheme,
      });
    },
    [theme, setTheme]
  );

  const setPreset = useCallback((nextPreset: PresetId) => {
    setPresetState(nextPreset);
    applyPresetToDocument(nextPreset);
    try {
      window.localStorage.setItem(PRESET_STORAGE_KEY, nextPreset);
    } catch {
      // Ignore
    }
  }, []);

  const setMotionPreference = useCallback((nextMotion: MotionPreference) => {
    setMotionPreferenceState(nextMotion);
    applyMotionToDocument(nextMotion);
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, nextMotion);
    } catch {
      // Ignore
    }
  }, []);

  return useMemo(
    () => ({
      mounted,
      theme,
      setTheme,
      setThemeWithTransition,
      toggleTheme,
      preset,
      setPreset,
      motionPreference,
      systemReducedMotion,
      setMotionPreference,
    }),
    [
      mounted,
      theme,
      setTheme,
      setThemeWithTransition,
      toggleTheme,
      preset,
      setPreset,
      motionPreference,
      systemReducedMotion,
      setMotionPreference,
    ]
  );
}
