
"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Dialog, 
  DialogContent, 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, X, Volume2, Loader2, Clock, ShieldCheck, Zap } from "lucide-react";
import { useResolvedMedia } from "@/lib/media-vault";
import { SmartAvatar } from "@/components/smart-avatar";
import { AutoTranslate } from "@/components/auto-translate";
import { usePersistentSignal } from "@/lib/persistent-signal";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StoryViewerProps {
  stories: any[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * High-Fidelity Story Theater
 * Displays multiple segments for a single user in sequence.
 * Optimized for professional visual and acoustic briefings.
 */
export function StoryViewer({ stories, isOpen, onOpenChange }: StoryViewerProps) {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const { playSignal, setIsPlaying } = usePersistentSignal();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const currentStory = stories[index];
  const mediaUrl = useResolvedMedia(currentStory?.mediaId);
  const audioUrl = useResolvedMedia(currentStory?.audioId);

  useEffect(() => {
    if (isOpen) {
      setIndex(0);
      startTimer();
    } else {
      stopTimer();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      startTimer();
    }
  }, [index]);

  const startTimer = () => {
    stopTimer();
    setProgress(0);
    
    // Acoustic Synchronization: Trigger audio if present
    if (audioUrl && isOpen) {
      playSignal({
        id: `story_audio_${currentStory.id}`,
        url: audioUrl,
        title: "Story Briefing",
        author: currentStory.userName,
        type: 'AUDIO'
      });
    }

    const duration = 5000; // 5 seconds per segment
    const step = 50;
    const increment = (step / duration) * 100;

    timerRef.current = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          handleNext();
          return 100;
        }
        return p + increment;
      });
    }, step);
  };

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleNext = () => {
    if (index < stories.length - 1) {
      setIndex(index + 1);
    } else {
      onOpenChange(false);
    }
  };

  const handlePrev = () => {
    if (index > 0) {
      setIndex(index - 1);
    }
  };

  if (!currentStory) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-full h-[85vh] p-0 rounded-[3rem] overflow-hidden bg-black border-none text-white shadow-2xl outline-none ring-0">
        <div className="absolute top-0 left-0 right-0 z-50 p-6 flex flex-col gap-4 bg-gradient-to-b from-black/60 via-black/20 to-transparent">
          {/* Multi-Segment Progress Bars */}
          <div className="flex gap-1.5 px-1">
            {stories.map((_, i) => (
              <div key={i} className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
                <div 
                  className={cn(
                    "h-full bg-white transition-all duration-75 ease-linear",
                    i < index ? "w-full" : i === index ? "" : "w-0"
                  )} 
                  style={i === index ? { width: `${progress}%` } : {}}
                />
              </div>
            ))}
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <SmartAvatar src={currentStory.userAvatar} fallback={currentStory.userName[0]} className="h-10 w-10 border-2 border-white/20 shadow-lg" />
              <div className="flex flex-col leading-none">
                 <span className="text-sm font-black uppercase italic truncate max-w-[150px] drop-shadow-md">{currentStory.userName}</span>
                 <span className="text-[8px] font-bold text-white/60 uppercase mt-1 tracking-widest">24H GRID DISPATCH</span>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-full hover:bg-white/10 text-white/60">
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="relative w-full h-full flex items-center justify-center bg-[#0b0e14]">
           {currentStory.type === 'IMAGE' ? (
             <img src={mediaUrl || `https://picsum.photos/seed/${currentStory.id}/800/1200`} className="w-full h-full object-contain" alt="Story" />
           ) : currentStory.type === 'VIDEO' ? (
             <video src={mediaUrl} className="w-full h-full object-contain" autoPlay muted loop playsInline />
           ) : (
             <div className="w-full h-full flex flex-col items-center justify-center p-12 text-center space-y-8 bg-gradient-to-br from-[#0b0e14] via-slate-900 to-[#0b0e14]">
                <div className="h-20 w-20 rounded-[2.2rem] bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl mb-4 relative">
                  <div className="absolute inset-0 bg-primary/20 rounded-[2.2rem] animate-pulse" />
                  <Volume2 className={cn("h-10 w-10 text-primary relative z-10", audioUrl && "animate-pulse")} />
                </div>
                <div className="space-y-4">
                  <p className="text-2xl md:text-3xl font-black uppercase italic leading-tight text-white drop-shadow-2xl">
                    <AutoTranslate>"{currentStory.text}"</AutoTranslate>
                  </p>
                  {audioUrl && (
                    <Badge className="bg-emerald-500 text-white font-black uppercase text-[8px] tracking-[0.4em] px-6 py-2 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.3)] border-none">
                      Acoustic Link Active
                    </Badge>
                  )}
                </div>
             </div>
           )}

           {/* Navigation Overlays */}
           <div className="absolute inset-y-0 left-0 w-1/3 z-40 cursor-pointer" onClick={handlePrev} />
           <div className="absolute inset-y-0 right-0 w-1/3 z-40 cursor-pointer" onClick={handleNext} />
        </div>

        {!mediaUrl && currentStory.type !== 'NOTE' && (
           <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
             <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
             <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">Syncing Signal...</span>
           </div>
        )}

        <div className="absolute bottom-10 left-0 right-0 z-50 flex justify-center px-8 text-center pointer-events-none">
           <div className="bg-black/40 backdrop-blur-md px-6 py-2 rounded-full border border-white/5 flex items-center gap-2">
             <ShieldCheck className="h-3.5 w-3.5 text-primary" />
             <span className="text-[8px] font-black uppercase tracking-widest text-white/60">GIFGC Secure Broadcast</span>
           </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
