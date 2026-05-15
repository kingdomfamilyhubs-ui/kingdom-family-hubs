
'use client';

import React, { useEffect, useState, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { usePersistentSignal } from '@/lib/persistent-signal';
import { getEmbedUrl } from '@/lib/live';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Maximize2, Wifi } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Global Signal Terminal
 * Orchestrates the persistent video signal across the grid.
 * Uses a single persistent element in the layout to ensure the iframe never reloads.
 */
export function GlobalSignalPlayer() {
  const { activeSignal, setActiveSignal } = usePersistentSignal();
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [rect, setRect] = useState<{ top: number, left: number, width: number, height: number } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Measurement Logic: Measures the 'hero-signal-slot' on the current page to anchor the player
  useEffect(() => {
    if (!mounted || !activeSignal) return;

    const updatePosition = () => {
      const isHeroMode = pathname === activeSignal.path;
      const slot = document.getElementById('hero-signal-slot');
      
      if (isHeroMode && slot) {
        const r = slot.getBoundingClientRect();
        setRect({
          top: r.top,
          left: r.left,
          width: r.width,
          height: r.height
        });
      } else {
        setRect(null); // Fallback to mini-player mode
      }
    };

    updatePosition();
    // Poll for layout changes (handling lazy loads and dynamic content)
    const interval = setInterval(updatePosition, 100);
    window.addEventListener('resize', updatePosition);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', updatePosition);
    };
  }, [mounted, activeSignal, pathname]);

  if (!mounted || !activeSignal) return null;

  const isHeroMode = !!rect;

  // Mini-player tactical coordinates
  const miniWidth = 320;
  const miniHeight = 180;
  const miniRight = 24;
  const miniBottom = 96;

  const style: React.CSSProperties = rect ? {
    position: 'fixed',
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
    zIndex: 100,
    transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
    pointerEvents: 'none'
  } : {
    position: 'fixed',
    bottom: miniBottom,
    right: miniRight,
    width: miniWidth,
    height: miniHeight,
    zIndex: 100,
    transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
    pointerEvents: 'none'
  };

  return (
    <div style={style} className="print:hidden">
      <Card className={cn(
        "w-full h-full border-none shadow-2xl overflow-hidden relative group pointer-events-auto transition-all duration-500",
        !isHeroMode ? "rounded-2xl border-2 border-primary/20 bg-[#0b0e14]" : "rounded-none bg-black"
      )}>
        <div className="relative w-full h-full bg-black overflow-hidden">
          <iframe
            key={activeSignal.id + activeSignal.url}
            src={getEmbedUrl(activeSignal.url)}
            className="w-full h-full border-none pointer-events-none"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            scrolling="no"
          />
          {/* Institutional Shield: Prevents user interaction with the player controls */}
          <div className="absolute inset-0 z-10 bg-transparent cursor-default" />
        </div>
        
        {/* Tactical Overlay for Mini Player Mode */}
        {!isHeroMode && (
          <div className="absolute inset-0 z-20 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-between pointer-events-none">
            <div className="flex justify-between items-start pointer-events-auto">
              <div className="bg-red-600 text-white text-[7px] font-black uppercase px-2 py-0.5 rounded-full animate-pulse border-none">
                LIVE SIGNAL
              </div>
              <div className="flex gap-1">
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="h-6 w-6 rounded-lg bg-white/10 text-white hover:bg-primary"
                  onClick={() => router.push(activeSignal.path)}
                >
                  <Maximize2 className="h-3 w-3" />
                </Button>
                <Button 
                  size="icon" 
                  variant="ghost" 
                  className="h-6 w-6 rounded-lg bg-red-600/20 text-red-500 hover:bg-red-600 hover:text-white"
                  onClick={() => setActiveSignal(null)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
            
            <div className="space-y-1 pointer-events-none">
              <p className="text-[9px] font-black uppercase italic text-white truncate">{activeSignal.title}</p>
              <div className="flex items-center gap-1 text-primary">
                <Wifi className="h-2 w-2" />
                <span className="text-[6px] font-black uppercase tracking-widest">Signal Verified</span>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
