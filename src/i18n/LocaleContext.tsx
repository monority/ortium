import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { MODALS_DICTIONARY, type ModalsDictionary } from './modalsDictionary';
import type { Locale } from './types';
import { UI_DICTIONARY, type UiDictionary } from './uiDictionary';

const STORAGE_KEY = 'ortium-locale';

const DOCUMENT_META: Record<Locale, { title: string; description: string }> = {
  en: {
    title: 'ORTIUM — 3D Celestial Observatory',
    description:
      'ORTIUM is an interactive 3D celestial observatory featuring a J2000 starfield, volumetric deep-sky objects, the Solar System, and a shared Star Vault.',
  },
  fr: {
    title: 'ORTIUM — Observatoire Céleste 3D',
    description:
      'ORTIUM est un observatoire céleste 3D interactif réunissant un ciel étoilé J2000, des nébuleuses en 3D, le Système Solaire et un Sanctuaire stellaire partagé.',
  },
};

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'fr' || saved === 'en') return saved;
  } catch {
    // Storage unavailable in restricted browser context
  }
  const browserLang = window.navigator.language?.toLowerCase() ?? '';
  return browserLang.startsWith('fr') ? 'fr' : 'en';
}

export interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  ui: UiDictionary;
  modals: ModalsDictionary;
}

const LocaleContext = createContext<I18nContextValue | null>(null);

export const LocaleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(detectInitialLocale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore private browsing storage errors
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'fr' ? 'en' : 'fr');
  }, [locale, setLocale]);

  useEffect(() => {
    document.documentElement.lang = locale;
    const meta = DOCUMENT_META[locale];
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
  }, [locale]);

  const value = useMemo<I18nContextValue>(() => ({
    locale,
    setLocale,
    toggleLocale,
    ui: UI_DICTIONARY[locale],
    modals: MODALS_DICTIONARY[locale],
  }), [locale, setLocale, toggleLocale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error('useI18n must be used within a LocaleProvider');
  }
  return ctx;
}
