'use client';

import { useEffect } from 'react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useResolvedMedia } from '@/lib/media-vault';

/**
 * Institutional Theme Synchronizer
 * Injects administrative visual coordinates directly into the DOM instantly.
 * Handles Photo, Gradient, and Primary Color overrides with zero-latency synchronization.
 * UPDATED: Dynamic Luminance check ensures text is always legible on the brand color.
 */
export function ThemeSynchronizer() {
  const firestore = useFirestore();
  const themeRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "theme") : null,
    [firestore]
  );
  const { data: theme } = useDoc(themeRef);
  const resolvedBgUrl = useResolvedMedia(theme?.backgroundImageUrl);

  useEffect(() => {
    if (!theme) return;

    const root = document.documentElement;

    // 1. PRIMARY BRAND COLOR SYNC WITH LUMINANCE GUARD
    if (theme.primaryColor) {
      const getRgb = (hex: string) => {
        let r = 0, g = 0, b = 0;
        if (hex.length === 4) {
          r = parseInt(hex[1] + hex[1], 16);
          g = parseInt(hex[2] + hex[2], 16);
          b = parseInt(hex[3] + hex[3], 16);
        } else if (hex.length === 7) {
          r = parseInt(hex.slice(1, 3), 16);
          g = parseInt(hex.slice(3, 5), 16);
          b = parseInt(hex.slice(5, 7), 16);
        }
        return { r, g, b };
      };

      const hexToHsl = (hex: string) => {
        let { r, g, b } = getRgb(hex);
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h = 0, s, l = (max + min) / 2;
        if (max === min) h = s = 0;
        else {
          const d = max - min;
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
          switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
          }
          h /= 6;
        }
        return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
      };
      
      const { r, g, b } = getRgb(theme.primaryColor);
      const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const foregroundHsl = luminance > 0.5 ? "0 0% 0%" : "0 0% 100%";

      const hslValue = hexToHsl(theme.primaryColor);
      root.style.setProperty('--primary', hslValue);
      root.style.setProperty('--primary-foreground', foregroundHsl);
      root.style.setProperty('--ring', hslValue);
      root.style.setProperty('--sidebar-primary', hslValue);
      root.style.setProperty('--sidebar-primary-foreground', foregroundHsl);
      root.style.setProperty('--sidebar-ring', hslValue);
      root.style.setProperty('--accent', hslValue);
      root.style.setProperty('--accent-foreground', foregroundHsl);
    }

    // 2. BACKGROUND ATMOSPHERE SYNC
    if (theme.mode === 'PHOTO' && resolvedBgUrl) {
      document.body.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${resolvedBgUrl})`;
      document.body.style.backgroundSize = 'cover';
      document.body.style.backgroundAttachment = 'fixed';
      document.body.style.backgroundPosition = 'center';
      document.body.style.backgroundColor = '#000';
    } else if (theme.mode === 'GRADIENT') {
      const g1 = theme.gradientStart || '#0b0e14';
      const g2 = theme.gradientEnd || '#020617';
      const angle = theme.gradientAngle || '135deg';
      document.body.style.backgroundImage = `linear-gradient(${angle}, ${g1}, ${g2})`;
      document.body.style.backgroundAttachment = 'fixed';
      document.body.style.backgroundSize = '100% 100%';
    } else {
      document.body.style.backgroundImage = '';
      document.body.style.backgroundColor = '#000';
    }

    console.log(`[THEME_SYNC] Visual grid re-calibrated. Mode: ${theme.mode}`);

  }, [theme, resolvedBgUrl]);

  return null;
}
