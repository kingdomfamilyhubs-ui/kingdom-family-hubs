
"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface LivePlayerProps {
  stream: MediaStream | null;
  isMuted?: boolean;
  className?: string;
  isMirror?: boolean;
}

export function LivePlayer({ stream, isMuted = false, className, isMirror = false }: LivePlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className={cn("relative w-full h-full bg-[#020617] rounded-none overflow-hidden shadow-2xl aspect-video", className)}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={isMuted}
        className={cn("w-full h-full object-cover", isMirror && "scale-x-[-1]")}
      />
      {/* Broadcast Shield Overlay: Blocks user interaction for professional broadcast standard */}
      <div className="absolute inset-0 z-20 pointer-events-auto bg-transparent cursor-default" />
      
      {!stream && (
        <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 z-30">
          <div className="h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em]">Connecting Signal...</span>
        </div>
      )}
    </div>
  );
}
