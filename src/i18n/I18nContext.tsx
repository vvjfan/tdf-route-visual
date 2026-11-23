import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { MESSAGES, type Locale, type Messages } from './messages';

const LOCALE_STORAGE_KEY = 'tdf2026-locale';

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

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: Messages;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectInitialLocale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, []);

  const t = MESSAGES[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t.meta.documentTitle;
    const descMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (descMeta) {
      descMeta.content = t.meta.documentDescription;
    }
  }, [locale, t]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t,
    }),
    [locale, setLocale, t],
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
