
'use client';

import { useState, useEffect } from 'react';

/**
 * Tactical hook for device-specific layout logic.
 * Ensures hydration safety by only accessing window after mount.
 */
export function useResponsive() {
  const [responsive, setResponsive] = useState({
    isMobile: false,
    isTablet: false,
    isDesktop: false,
    isHydrated: false
  });

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setResponsive({
        isMobile: width < 768,
        isTablet: width >= 768 && width < 1024,
        isDesktop: width >= 1024,
        isHydrated: true
      });
    };

    // Initial check
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return responsive;
}
