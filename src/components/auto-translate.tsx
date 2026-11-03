'use client';

import React from 'react';

interface AutoTranslateProps {
  children: string | undefined | null;
  className?: string;
  targetLang?: 'en' | 'ny';
  style?: 'GENERAL' | 'CHILDREN';
}

/**
 * Neutralized Auto-Translation Wrapper.
 * AI signal path removed. Renders children directly as the authoritative source.
 */
export function AutoTranslate({ children, className }: AutoTranslateProps) {
  if (!children) return null;
  return <span className={className}>{children}</span>;
}
