import React, { createContext, useContext, useState } from 'react';
import { en, type TranslationKeys } from '@/locales/en';
import { kn } from '@/locales/kn';
import { hi } from '@/locales/hi';
import type { LanguageCode } from '@/types';

const dictionaries: Record<LanguageCode, TranslationKeys> = { en, kn, hi };

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationKeys;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLangState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem('dharohar_lang') as LanguageCode | null;
      return saved === 'kn' || saved === 'hi' || saved === 'en' ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  const setLanguage = (lang: LanguageCode) => {
    setLangState(lang);
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('dharohar_lang', lang);
    } catch {
      // ignore
    }
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: dictionaries[language] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
