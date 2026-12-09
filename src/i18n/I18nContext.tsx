import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { detectInitialTourYear } from '../data/editions';
import type { TourYear } from '../data/types';
import {
  ensureZhLocaleLoaded,
  getZhLoadedRevision,
  subscribeZhLoaded,
} from './localization';
import { MESSAGES, type Locale, type Messages } from './messages';

const LOCALE_STORAGE_KEY = 'tdf2026-locale';
const ZH_FONTS_LINK_ID = 'tdf-zh-fonts';
const ZH_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700&family=Noto+Serif+SC:wght@500;600;700&display=swap';

function ensureZhFontsInjected(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(ZH_FONTS_LINK_ID)) return;
  const link = document.createElement('link');
  link.id = ZH_FONTS_LINK_ID;
  link.rel = 'stylesheet';
  link.href = ZH_FONTS_HREF;
  document.head.appendChild(link);
}

function parseLocaleToken(raw: string | null | undefined): Locale | null {
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'zh' || normalized === 'zh-cn' || normalized === 'zh-hans') {
    return 'zh-CN';
  }
  if (normalized === 'en' || normalized.startsWith('en-')) {
    return 'en';
  }
  return null;
}

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';

  try {
    const queryLang = new URLSearchParams(window.location.search).get('lang');
    const parsedQuery = parseLocaleToken(queryLang);
    if (parsedQuery) return parsedQuery;
  } catch {
    // Ignore malformed query string
  }

  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored === 'en' || stored === 'zh-CN') return stored;
  } catch {
    // Ignore storage access errors
  }

  try {
    const browserLocales = navigator.languages?.length
      ? navigator.languages
      : [navigator.language];
    for (const candidate of browserLocales) {
      if (candidate && candidate.toLowerCase().startsWith('zh')) {
        return 'zh-CN';
      }
    }
  } catch {
    // Ignore navigator errors
  }

  return 'en';
}

export interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: Messages;
  zhVersion: number;
  ensureYearLocalized: (year: TourYear) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectInitialLocale);
  const [zhVersion, setZhVersion] = useState<number>(() => getZhLoadedRevision());
  const activeYearRef = useRef<TourYear>(detectInitialTourYear());

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, []);

  useEffect(() => {
    setZhVersion((prev) => Math.max(prev, getZhLoadedRevision()));
    return subscribeZhLoaded(() => {
      setZhVersion((v) => v + 1);
    });
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    if (locale === 'zh-CN') {
      ensureZhFontsInjected();
      void ensureZhLocaleLoaded(activeYearRef.current);
    }
  }, [locale]);

  const ensureYearLocalized = useCallback(
    (year: TourYear) => {
      activeYearRef.current = year;
      if (locale === 'zh-CN') {
        ensureZhFontsInjected();
        void ensureZhLocaleLoaded(year);
      }
    },
    [locale],
  );

  const t = MESSAGES[locale];

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t,
      zhVersion,
      ensureYearLocalized,
    }),
    [locale, setLocale, t, zhVersion, ensureYearLocalized],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
