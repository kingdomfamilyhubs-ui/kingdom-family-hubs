'use client';

import React from 'react';
import { usePersistentSignal } from '@/lib/persistent-signal';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Pause, X, Radio, Volume2, Activity } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useResolvedMedia } from '@/lib/media-vault';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';

/**
 * Tactical Mini-Waveform
 * Constant frequency indicator for active global audio.
 */
function MiniFrequencyIndicator({ active }: { active: boolean }) {
  const bars = [3, 6, 4, 8, 5, 7, 4, 6];
  return (
    <div className="flex items-center gap-0.5 h-4 px-1">
      {bars.map((h, i) => (
        <div 
          key={i} 
          className={cn(
            "w-0.5 rounded-full bg-emerald-400 transition-all duration-300",
            active ? "animate-pulse" : "opacity-20"
          )}
          style={{ 
            height: active ? `${h}px` : '2px', 
            animationDelay: `${i * 0.1}s` 
          }} 
        />
      ))}
    </div>
  );
}

/**
 * Sovereign Global Signal Player
 * Persistent audio bar that stays active during grid navigation.
 */
export function GlobalSignalPlayer() {
  const { activeSignal, isPlaying, setIsPlaying, setActiveSignal, progress, audioRef } = usePersistentSignal();
  const pathname = usePathname();
  const resolvedThumb = useResolvedMedia(activeSignal?.thumbnailUrl);
  
  // Do not show on the actual podcast page to avoid visual double-up, 
  // unless we want it as a standard persistent bar.
  // For GIFGC standards, we hide it if we're in the dedicated terminal.
  const isPlayerPage = pathname.includes('/dashboard/podcasts/') || pathname.includes('/dashboard/kids/');
  
  if (!activeSignal || activeSignal.type !== 'AUDIO' || isPlayerPage) return null;

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleClose = () => {
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setActiveSignal(null);
  };

  return (
    <div className="fixed bottom-24 md:bottom-10 left-1/2 -translate-x-1/2 w-full max-w-lg px-4 z-[100] animate-in slide-in-from-bottom-10 duration-500">
      <Card className="rounded-[2rem] bg-[#0b0e14]/95 backdrop-blur-3xl text-white p-3 md:p-4 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="h-12 w-12 rounded-2xl overflow-hidden shrink-0 border border-white/10 shadow-lg relative">
            <img src={resolvedThumb || `https://picsum.photos/seed/${activeSignal.id}/200/200`} className="w-full h-full object-cover" alt="" />
            <div className="absolute inset-0 bg-black/20" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <MiniFrequencyIndicator active={isPlaying} />
              <h5 className="font-black uppercase italic text-[10px] md:text-xs truncate text-white leading-none">
                {activeSignal.title}
              </h5>
            </div>
            <p className="text-[8px] font-bold text-accent uppercase tracking-widest mt-1.5 truncate">
              {activeSignal.author || "Global Dispatch"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex flex-col items-center gap-1 mr-2 hidden sm:flex">
             <span className="text-[7px] font-black text-slate-500 uppercase">Signal</span>
             <Badge className="bg-emerald-500/20 text-emerald-500 border-none text-[6px] px-1.5 py-0">ACTIVE</Badge>
          </div>
          
          <Button 
            onClick={togglePlay} 
            className="h-10 w-10 md:h-11 md:w-11 rounded-xl bg-white text-black hover:bg-accent hover:text-white transition-all shadow-xl active:scale-90"
          >
            {isPlaying ? <Pause className="h-4 w-4 md:h-5 md:w-5 fill-current" /> : <Play className="h-4 w-4 md:h-5 md:w-5 fill-current ml-0.5" />}
          </Button>
          
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleClose}
            className="h-8 w-8 rounded-full text-white/20 hover:text-red-500 hover:bg-white/5"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Progress Rail */}
        <div className="absolute bottom-0 left-6 right-6 h-0.5 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-accent transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </Card>
    </div>
  );
}
