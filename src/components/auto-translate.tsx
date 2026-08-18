'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/context/LanguageContext';
import { Skeleton } from '@/components/ui/skeleton';

interface AutoTranslateProps {
  children: string | undefined | null;
  className?: string;
}

/**
 * Institutional Auto-Translation Wrapper.
 * Automatically translates content based on the active language signal.
 */
export function AutoTranslate({ children, className }: AutoTranslateProps) {
  const { language, translateDynamic } = useTranslation();
  const [translated, setTranslated] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!children) return;

    if (language === 'en') {
      setTranslated(children);
      setLoading(false);
      return;
    }

    let isMounted = true;
    const fetchTranslation = async () => {
      setLoading(true);
      const result = await translateDynamic(children);
      if (isMounted) {
        setTranslated(result);
        setLoading(false);
      }
    };

    fetchTranslation();
    return () => { isMounted = false; };
  }, [children, language, translateDynamic]);

  if (!children) return null;
  if (loading) return <Skeleton className="h-4 w-full opacity-20" />;

  return <span className={className}>{translated || children}</span>;
}
