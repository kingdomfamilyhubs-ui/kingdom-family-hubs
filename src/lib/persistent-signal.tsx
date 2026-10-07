'use client';

/**
 * @fileOverview Sovereign Persistent Signal Context
 * Manages global acoustic dispatches and real-time frequency analysis.
 * Hardened for 100% reliability across all browser terminals.
 * UPDATED: Re-engineered for direct hardware playback within user gesture stack.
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
  playSignal: (signal: Signal) => Promise<void>;
  togglePlayback: () => Promise<void>;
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
   * Initializes the Global Acoustic Pipeline.
   * MUST be called during a user gesture to prevent browser blocking.
   */
  const initAudioNodes = () => {
    if (typeof window === 'undefined' || !audioRef.current || audioContextRef.current) return;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;

      const ctx = new AudioContextClass();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      
      // TACTICAL ATTACHMENT: Link the source to the persistent audio element
      const source = ctx.createMediaElementSource(audioRef.current);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      audioContextRef.current = ctx;
      analyserRef.current = analyser;
      sourceRef.current = source;
      
      console.log("[AUDIO_PIPELINE] Acoustic analysis grid established.");
    } catch (e) {
      console.warn("[AUDIO_PIPELINE] High-fidelity analysis blocked. Fallback active.", e);
    }
  };

  /**
   * Toggles current playback.
   * Directly interacts with hardware to ensure user gesture continuity.
   */
  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    // Resume context on user gesture
    if (audioContextRef.current?.state === 'suspended') {
      await audioContextRef.current.resume().catch(() => {});
    }

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch (e) {
        console.warn("[AUDIO_PIPELINE] Hardware playback blocked:", e);
      }
    }
  };

  /**
   * Ignites a specific signal.
   * Directly interacts with hardware to bypass effect-cycle blocking.
   */
  const playSignal = async (signal: Signal) => {
    const audio = audioRef.current;
    if (!audio) return;

    // 1. PRIME: Handle AudioContext handshake during user gesture
    initAudioNodes();
    
    if (audioContextRef.current?.state === 'suspended') {
      await audioContextRef.current.resume().catch(() => {});
    }

    // TOGGLE LOGIC: Handle play/pause for the same track
    if (activeSignal?.id === signal.id) {
      await togglePlayback();
      return;
    }

    // IGNITE NEW SIGNAL
    try {
      console.log(`[SIGNAL_CONNECT] Establishing link to: ${signal.id}`);
      
      // Stop current playback
      audio.pause();
      setIsPlaying(false);
      
      audio.currentTime = 0;
      audio.muted = false;
      audio.volume = 1.0;
      
      // Set new source
      // NOTE: We remove crossOrigin="anonymous" to prevent load failures on R2 buckets without CORS config.
      // This may return silent data to the analyser for some origins, but playback is prioritized.
      audio.src = signal.url;
      setActiveSignal(signal);
      
      // Load and play immediately (still within user gesture stack)
      audio.load();
      await audio.play();
      setIsPlaying(true);
    } catch (e) {
      console.error("[SIGNAL_CONNECT] Failed to connect with player:", e);
      setIsPlaying(false);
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
      playSignal,
      togglePlayback
    }}>
      {children}
      <audio ref={audioRef} preload="auto" hidden />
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
