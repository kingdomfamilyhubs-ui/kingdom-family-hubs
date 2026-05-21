'use client';

/**
 * @fileOverview Persistent Signal Context
 * Manages the global state of active broadcasts and audio briefings to ensure 
 * uninterrupted spiritual intelligence transmission during grid navigation.
 */

import React, { createContext, useContext, useState, ReactNode, useEffect, useRef } from 'react';

export interface Signal {
  id: string;
  url: string;
  title: string;
  author?: string;
  thumbnailUrl?: string;
  type: 'EXTERNAL' | 'WEBRTC' | 'AUDIO';
  targetNetwork?: 'GLOBAL' | 'KIDS' | 'ROYAL_TV' | 'TRAINING';
}

interface PersistentSignalContextType {
  activeSignal: Signal | null;
  setActiveSignal: (signal: Signal | null) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  progress: number;
  setProgress: (p: number) => void;
  duration: number;
  setDuration: (d: number) => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
}

const PersistentSignalContext = createContext<PersistentSignalContextType | undefined>(undefined);

export function PersistentSignalProvider({ children }: { children: ReactNode }) {
  const [activeSignal, setActiveSignal] = useState<Signal | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Synchronize audio state
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    const onLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const onEnded = () => {
      setIsPlaying(false);
      setProgress(0);
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  // Handle signal changes
  useEffect(() => {
    if (activeSignal?.type === 'AUDIO' && audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, activeSignal]);

  return (
    <PersistentSignalContext.Provider value={{ 
      activeSignal, 
      setActiveSignal, 
      isPlaying, 
      setIsPlaying,
      progress,
      setProgress,
      duration,
      setDuration,
      audioRef
    }}>
      {children}
      <audio ref={audioRef} className="hidden" preload="auto" />
    </PersistentSignalContext.Provider>
  );
}

export function usePersistentSignal() {
  const context = useContext(PersistentSignalContext);
  if (!context) {
    throw new Error("usePersistentSignal must be used within a PersistentSignalProvider");
  }
  return context;
}
