'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/context/LanguageContext';
import { Skeleton } from '@/components/ui/skeleton';

interface AutoTranslateProps {
  children: string | undefined | null;
  className?: string;
  targetLang?: 'en' | 'ny';
  style?: 'GENERAL' | 'CHILDREN';
}

/**
 * Institutional Auto-Translation Wrapper.
 * Automatically translates content based on the active language signal.
 * targetLang prop allows forcing a specific linguistic coordinate.
 */
export function AutoTranslate({ children, className, targetLang, style = 'GENERAL' }: AutoTranslateProps) {
  const { language: contextLanguage, translateDynamic } = useTranslation();
  const language = targetLang || contextLanguage;
  const [translated, setTranslated] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!children) {
      setTranslated(null);
      setLoading(false);
      return;
    }

    // If English is requested, return original signal instantly
    if (language === 'en') {
      setTranslated(children);
      setLoading(false);
      return;
    }

    let isMounted = true;
    const fetchTranslation = async () => {
      setLoading(true);
      const result = await translateDynamic(children, style);
      if (isMounted) {
        setTranslated(result);
        setLoading(false);
      }
    };

    fetchTranslation();
    return () => { isMounted = false; };
  }, [children, language, translateDynamic, style]);

  if (!children) return null;
  
  if (loading) {
    return <Skeleton className="h-4 w-full opacity-20" />;
  }

  return <span className={className}>{translated || children}</span>;
}
