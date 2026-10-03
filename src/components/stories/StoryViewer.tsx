"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Dialog, 
  DialogContent, 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, X, Volume2, Loader2, Clock } from "lucide-react";
import { useResolvedMedia } from "@/lib/media-vault";
import { SmartAvatar } from "@/components/smart-avatar";
import { AutoTranslate } from "@/components/auto-translate";
import { usePersistentSignal } from "@/lib/persistent-signal";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface StoryViewerProps {
  stories: any[];
  startIndex: number;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StoryViewer({ stories, startIndex, isOpen, onOpenChange }: StoryViewerProps) {
  const [index, setIndex] = useState(startIndex);
  const [progress, setProgress] = useState(0);
  const { playSignal } = usePersistentSignal();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const currentStory = stories[index];
  const mediaUrl = useResolvedMedia(currentStory?.mediaId);
  const audioUrl = useResolvedMedia(currentStory?.audioId);

  useEffect(() => {
    if (isOpen) {
      setIndex(startIndex);
      startTimer();
    } else {
      stopTimer();
    }
  }, [isOpen, startIndex]);

  useEffect(() => {
    if (isOpen) startTimer();
  }, [index]);

  const startTimer = () => {
    stopTimer();
    setProgress(0);
    
    // Play audio if present
    if (audioUrl && isOpen) {
      playSignal({
        id: `story_audio_${currentStory.id}`,
        url: audioUrl,
        title: "Story Note",
        author: currentStory.userName,
        type: 'AUDIO'
      });
    }

    const duration = 5000; // 5 seconds per story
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
      <DialogContent className="max-w-md w-full h-[85vh] p-0 rounded-[3rem] overflow-hidden bg-black border-none text-white shadow-2xl">
        <div className="absolute top-0 left-0 right-0 z-50 p-6 flex flex-col gap-4 bg-gradient-to-b from-black/60 to-transparent">
          <div className="flex gap-1">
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
              <SmartAvatar src={currentStory.userAvatar} fallback={currentStory.userName[0]} className="h-10 w-10 border-2 border-white/20" />
              <div className="flex flex-col leading-none">
                 <span className="text-sm font-black uppercase italic truncate max-w-[150px]">{currentStory.userName}</span>
                 <span className="text-[8px] font-bold text-white/60 uppercase mt-1">24H DISPATCH</span>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-full hover:bg-white/10 text-white/60"><X className="h-5 w-5" /></Button>
          </div>
        </div>

        <div className="relative w-full h-full flex items-center justify-center">
           {currentStory.type === 'IMAGE' ? (
             <img src={mediaUrl || `https://picsum.photos/seed/${currentStory.id}/800/1200`} className="w-full h-full object-cover" alt="Story" />
           ) : currentStory.type === 'VIDEO' ? (
             <video src={mediaUrl} className="w-full h-full object-cover" autoPlay muted loop playsInline />
           ) : (
             <div className="w-full h-full flex flex-col items-center justify-center p-12 text-center space-y-8 bg-gradient-to-br from-primary via-[#0b0e14] to-primary">
                <div className="h-16 w-16 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl mb-4">
                  <Volume2 className={cn("h-8 w-8 text-primary", audioUrl && "animate-pulse")} />
                </div>
                <p className="text-2xl md:text-3xl font-black uppercase italic leading-tight text-white drop-shadow-2xl">
                   <AutoTranslate>"{currentStory.text}"</AutoTranslate>
                </p>
                {audioUrl && (
                  <Badge className="bg-emerald-500 text-white font-black uppercase text-[8px] tracking-[0.4em] px-4 py-1.5 rounded-full shadow-lg">
                    Acoustic Link Active
                  </Badge>
                )}
             </div>
           )}

           <div className="absolute inset-y-0 left-0 w-1/4 z-40 cursor-pointer" onClick={handlePrev} />
           <div className="absolute inset-y-0 right-0 w-1/4 z-40 cursor-pointer" onClick={handleNext} />
        </div>

        {!mediaUrl && currentStory.type !== 'NOTE' && (
           <div className="absolute inset-0 flex items-center justify-center">
             <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
           </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
