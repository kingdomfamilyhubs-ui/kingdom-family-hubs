'use client';

import { useEffect } from 'react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useResolvedMedia } from '@/lib/media-vault';

/**
 * Institutional Theme Synchronizer
 * Injects administrative visual coordinates directly into the DOM.
 * Handles Photo, Gradient, and Primary Color overrides.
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

    // 1. PRIMARY BRAND COLOR SYNC
    if (theme.primaryColor) {
      // Assuming primaryColor is a HEX string from the picker
      const hexToHsl = (hex: string) => {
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
      root.style.setProperty('--primary', hexToHsl(theme.primaryColor));
      root.style.setProperty('--ring', hexToHsl(theme.primaryColor));
    }

    // 2. BACKGROUND ATMOSPHERE SYNC
    if (theme.mode === 'PHOTO' && resolvedBgUrl) {
      root.style.setProperty('--background', '0 0% 0%'); // Force black base
      document.body.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${resolvedBgUrl})`;
      document.body.style.backgroundSize = 'cover';
      document.body.style.backgroundAttachment = 'fixed';
      document.body.style.backgroundPosition = 'center';
    } else if (theme.mode === 'GRADIENT') {
      const g1 = theme.gradientStart || '#0b0e14';
      const g2 = theme.gradientEnd || '#020617';
      const angle = theme.gradientAngle || '135deg';
      document.body.style.backgroundImage = `linear-gradient(${angle}, ${g1}, ${g2})`;
      document.body.style.backgroundAttachment = 'fixed';
    } else {
      // Default Obsidian Grid
      document.body.style.backgroundImage = '';
      root.style.setProperty('--background', '0 0% 0%');
    }

    return () => {
      // Cleanup is handled by the next effect run
    };
  }, [theme, resolvedBgUrl]);

  return null;
}
