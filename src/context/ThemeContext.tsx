import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  ReducedMotionPreference,
  ResolvedTheme,
  TextSizePreference,
  ThemePreference,
} from '../types';

interface ThemeContextValue {
  themePreference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setThemePreference: (theme: ThemePreference) => void;
  reducedMotion: ReducedMotionPreference;
  effectiveReducedMotion: boolean;
  setReducedMotion: (pref: ReducedMotionPreference) => void;
  textSize: TextSizePreference;
  setTextSize: (size: TextSizePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_KEY = 'budiq-theme';
const MOTION_KEY = 'budiq-reduced-motion';
const TEXT_SIZE_KEY = 'budiq-text-size';

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getSystemReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themePreference, setThemePrefState] = useState<ThemePreference>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'dark';
  });

  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme);

  const [reducedMotion, setReducedMotionState] = useState<ReducedMotionPreference>(() => {
    const saved = localStorage.getItem(MOTION_KEY);
    return saved === 'on' || saved === 'off' || saved === 'system' ? saved : 'system';
  });

  const [systemReducedMotion, setSystemReducedMotion] = useState<boolean>(
    getSystemReducedMotion
  );

  const [textSize, setTextSizeState] = useState<TextSizePreference>(() => {
    const saved = localStorage.getItem(TEXT_SIZE_KEY);
    return saved === 'sm' || saved === 'base' || saved === 'lg' ? saved : 'base';
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => {
      setSystemReducedMotion(e.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: ResolvedTheme =
    themePreference === 'system' ? systemTheme : themePreference;

  const effectiveReducedMotion =
    reducedMotion === 'system' ? systemReducedMotion : reducedMotion === 'on';

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', resolvedTheme);
    root.style.colorScheme = resolvedTheme;
    localStorage.setItem(THEME_KEY, themePreference);
  }, [resolvedTheme, themePreference]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-reduced-motion', effectiveReducedMotion ? 'on' : 'off');
    localStorage.setItem(MOTION_KEY, reducedMotion);
  }, [effectiveReducedMotion, reducedMotion]);

  useEffect(() => {
    document.documentElement.setAttribute('data-text-size', textSize);
    localStorage.setItem(TEXT_SIZE_KEY, textSize);
  }, [textSize]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      themePreference,
      resolvedTheme,
      setThemePreference: setThemePrefState,
      reducedMotion,
      effectiveReducedMotion,
      setReducedMotion: setReducedMotionState,
      textSize,
      setTextSize: setTextSizeState,
    }),
    [themePreference, resolvedTheme, reducedMotion, effectiveReducedMotion, textSize]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
