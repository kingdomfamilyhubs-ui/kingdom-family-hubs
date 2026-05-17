'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { usePersistentSignal } from '@/lib/persistent-signal';
import { getEmbedUrl } from '@/lib/live';
import { Card } from '@/components/ui/card';

/**
 * Professional Global Signal Terminal
 * Orchestrates the persistent video signal across the grid.
 * 
 * PROTOCOL: RIGID LOCKING
 * - No transitions: Signal must snap instantly to coordinates to avoid "floating" feel.
 * - No interaction: Pointer events disabled to prevent interference with the broadcast.
 * - Persistent execution: Stream stays alive off-screen during navigation to prevent restarts.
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
    // High-frequency sync for rigid locking
    const interval = setInterval(updatePosition, 16); // ~60fps sync
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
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
    // Removed transitions to ensure rigid "stuck" feel
    pointerEvents: 'none', // Block all interactions for professional standard
    opacity: 1,
    overflow: 'hidden'
  } : {
    position: 'fixed',
    top: -3000, // Absolute background isolation
    left: -3000,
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
            className="w-full h-full border-none pointer-events-none"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            scrolling="no"
          />
          
          {/* Institutional Shield: Hard-blocks all click interference */}
          <div className="absolute inset-0 z-50 bg-transparent cursor-default pointer-events-auto" />
        </div>
      </Card>
    </div>
  );
}
