
'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname, useRouter } from 'next/navigation';
import { usePersistentSignal } from '@/lib/persistent-signal';
import { getEmbedUrl } from '@/lib/live';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Maximize2, Wifi, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Global Signal Terminal
 * Orchestrates the persistent video signal across the grid.
 * Uses a Portal to render in the page's "Hero Slot" when active, 
 * or floats as a Mini-Player when navigating elsewhere.
 */
export function GlobalSignalPlayer() {
  const { activeSignal, setActiveSignal } = usePersistentSignal();
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !activeSignal) return null;

  const isHeroMode = pathname === activeSignal.path;
  const targetElement = typeof document !== 'undefined' ? document.getElementById('hero-signal-slot') : null;

  const PlayerContent = (
    <div className="relative w-full h-full bg-black overflow-hidden group/player">
      <iframe
        key={activeSignal.id + activeSignal.url}
        src={getEmbedUrl(activeSignal.url)}
        className="w-full h-full border-none pointer-events-none"
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
        scrolling="no"
      />
      {/* Institutional Shield: Blocks all interaction with the source player */}
      <div className="absolute inset-0 z-10 bg-transparent cursor-default" />
    </div>
  );

  // HERO MODE: Render inside the page's designated slot
  if (isHeroMode && targetElement) {
    return createPortal(PlayerContent, targetElement);
  }

  // MINI MODE: Floating tactical window
  if (isHeroMode) return null; // Don't show mini player if we are on the page but slot isn't ready

  return (
    <div className="fixed bottom-24 right-6 z-[100] w-64 md:w-80 aspect-video animate-in slide-in-from-right-10 duration-500 print:hidden">
      <Card className="w-full h-full rounded-2xl bg-[#0b0e14] border-2 border-primary/20 shadow-2xl overflow-hidden relative group">
        {PlayerContent}
        
        {/* Tactical Overlay for Mini Player */}
        <div className="absolute inset-0 z-20 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-between pointer-events-none">
          <div className="flex justify-between items-start pointer-events-auto">
            <Badge className="bg-red-600 text-white text-[7px] font-black uppercase animate-pulse border-none">
              LIVE SIGNAL
            </Badge>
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
      </Card>
    </div>
  );
}

function Badge({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <div className={cn("px-2 py-0.5 rounded-full inline-flex items-center", className)}>
      {children}
    </div>
  );
}
