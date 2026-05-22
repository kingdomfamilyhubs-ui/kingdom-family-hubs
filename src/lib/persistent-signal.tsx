'use client';

/**
 * @fileOverview Sovereign Persistent Signal Context
 * Manages global acoustic dispatches and real-time frequency analysis.
 * Hardened for 100% reliability across all browser terminals (AppCreator24, etc).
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
  duration: number;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  analyser: AnalyserNode | null;
  playSignal: (signal: Signal) => void;
}

const PersistentSignalContext = createContext<PersistentSignalContextType | undefined>(undefined);

export function PersistentSignalProvider({ children }: { children: ReactNode }) {
  const [activeSignal, setActiveSignal] = useState<Signal | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  /**
   * Initializes the Global Acoustic Pipeline defensively.
   */
  const initAudioNodes = () => {
    if (typeof window === 'undefined' || !audioRef.current || audioContextRef.current) return;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;

      const ctx = new AudioContextClass();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      
      // Captured source from the audio element
      const source = ctx.createMediaElementSource(audioRef.current);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      audioContextRef.current = ctx;
      analyserRef.current = analyser;
      sourceRef.current = source;
    } catch (e) {
      console.warn("[AUDIO_PIPELINE] Acoustic analysis blocked. Defaulting to safe native playback.", e);
    }
  };

  const playSignal = (signal: Signal) => {
    const audio = audioRef.current;
    if (!audio) return;

    // Toggle logic for the same track
    if (activeSignal?.id === signal.id) {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        if (audioContextRef.current?.state === 'suspended') {
          audioContextRef.current.resume();
        }
        audio.play().catch(err => {
          console.warn("[AUDIO_RETRY] Resume blocked:", err);
          setIsPlaying(false);
        });
        setIsPlaying(true);
      }
      return;
    }

    // IGNITE NEW SIGNAL
    // 1. Initialize Pipeline (if not already done)
    initAudioNodes();
    
    if (audioContextRef.current?.state === 'suspended') {
      audioContextRef.current.resume();
    }

    // 2. Configure Hardware Handshake
    audio.pause();
    audio.crossOrigin = "anonymous"; // CRITICAL: Required for R2 Range Requests and WebAudio sync
    audio.src = signal.url;
    audio.load();

    // 3. Update Global State
    setActiveSignal(signal);
    setIsPlaying(true);
    
    // 4. Dispatch Play Command
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(e => {
        console.warn("[AUDIO_GRID] Playback interrupted by terminal constraints:", e);
        setIsPlaying(false);
      });
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    const onLoadedMetadata = () => setDuration(audio.duration);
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

  return (
    <PersistentSignalContext.Provider value={{ 
      activeSignal, 
      setActiveSignal, 
      isPlaying, 
      setIsPlaying,
      progress,
      duration,
      audioRef,
      analyser: analyserRef.current,
      playSignal
    }}>
      {children}
      <audio ref={audioRef} className="hidden" preload="auto" crossOrigin="anonymous" />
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
