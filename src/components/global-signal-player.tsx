'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { usePersistentSignal } from '@/lib/persistent-signal';
import { getEmbedUrl } from '@/lib/live';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

/**
 * Professional Global Signal Terminal
 * Orchestrates the persistent video signal across the grid.
 * UPDATED: Removed mini-player mode. Video now only renders into Hero Slots.
 * Stream stays alive in background to prevent restarts during navigation.
 */
export function GlobalSignalPlayer() {
  const { activeSignal } = usePersistentSignal();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [rect, setRect] = useState<{ top: number, left: number, width: number, height: number } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Measurement Logic: Measures the 'hero-signal-slot' on the current page to anchor the player
  useEffect(() => {
    if (!mounted || !activeSignal) return;

    const updatePosition = () => {
      // Find a slot on the current page. If found, we move the player there.
      const slot = document.getElementById('hero-signal-slot');
      
      if (slot) {
        const r = slot.getBoundingClientRect();
        setRect({
          top: r.top,
          left: r.left,
          width: r.width,
          height: r.height
        });
      } else {
        setRect(null); // Hide visually if no slot exists
      }
    };

    updatePosition();
    const interval = setInterval(updatePosition, 100);
    window.addEventListener('resize', updatePosition);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', updatePosition);
    };
  }, [mounted, activeSignal, pathname]);

  if (!mounted || !activeSignal) return null;

  // The player is "Active" if we have a rect (meaning we are on a page with a video slot)
  const isVisible = !!rect;

  const style: React.CSSProperties = rect ? {
    position: 'fixed',
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
    zIndex: 100,
    transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
    pointerEvents: 'auto',
    opacity: 1
  } : {
    position: 'fixed',
    top: -2000, // Move off-screen instead of display:none to keep iframe playing
    left: -2000,
    width: 100,
    height: 100,
    opacity: 0,
    pointerEvents: 'none'
  };

  return (
    <div style={style} className="print:hidden">
      <Card className="w-full h-full border-none shadow-2xl overflow-hidden bg-black rounded-none">
        <div className="relative w-full h-full bg-black overflow-hidden">
          <iframe
            key={activeSignal.id + activeSignal.url}
            src={getEmbedUrl(activeSignal.url)}
            className="w-full h-full border-none"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            scrolling="no"
          />
          {/* Institutional Shield: Optional overlay if you want to block YouTube UI interactions */}
          {/* <div className="absolute inset-0 z-10 bg-transparent cursor-default" /> */}
        </div>
      </Card>
    </div>
  );
}
