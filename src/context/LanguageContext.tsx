'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { translations, Language } from '@/lib/translations';
import { useFirestore } from '@/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { translateText } from '@/ai/flows/translate-text';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  translateDynamic: (text: string) => Promise<string>;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

/**
 * Generates a stable hash for caching purposes.
 */
function generateCacheId(text: string) {
  let hash = 0;
  const str = text.substring(0, 200).toLowerCase();
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16) + text.length.toString();
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const firestore = useFirestore();

  useEffect(() => {
    const savedLang = localStorage.getItem('gifgc_lang') as Language;
    if (savedLang && (savedLang === 'en' || savedLang === 'ny')) {
      setLanguageState(savedLang);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('gifgc_lang', lang);
  };

  const t = (key: string): string => {
    const keys = key.split('.');
    let value: any = translations[language];
    
    for (const k of keys) {
      if (value && value[k]) {
        value = value[k];
      } else {
        return key; // Fallback to key if not found
      }
    }
    
    return value;
  };

  /**
   * Translates dynamic content using AI with grid-wide caching.
   * Optimized for large text blocks and spiritual terminology.
   */
  const translateDynamic = async (text: string): Promise<string> => {
    if (language === 'en' || !text || text.trim() === '') return text;

    try {
      // 1. Check Grid Cache
      const cacheId = generateCacheId(text);
      const cacheRef = doc(firestore, "translations_cache", cacheId);
      const cacheSnap = await getDoc(cacheRef);

      if (cacheSnap.exists()) {
        return cacheSnap.data().ny;
      }

      // 2. Dispatch AI Signal
      const result = await translateText({ text });
      const translated = result.translatedText;

      // 3. Archive for Grid Efficiency
      await setDoc(cacheRef, {
        en: text,
        ny: translated,
        createdAt: new Date().toISOString()
      });

      return translated;
    } catch (e) {
      console.error("[TRANSLATION_SIGNAL_ERROR]", e);
      return text; // Fallback to original
    }
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, translateDynamic }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
}
