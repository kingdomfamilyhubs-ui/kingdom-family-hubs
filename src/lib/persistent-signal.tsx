'use client';

/**
 * @fileOverview Sovereign Persistent Signal Context
 * Manages global acoustic dispatches and real-time frequency analysis.
 * Ensures an unbroken spiritual signal during grid-wide navigation.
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
   * Initializes the Global Acoustic Pipeline.
   * Only triggers on citizen interaction to satisfy browser security protocols.
   */
  const initAudioNodes = () => {
    if (typeof window === 'undefined' || !audioRef.current || audioContextRef.current) return;

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;

      const ctx = new AudioContextClass();
      
      // POLICY: Resume context after user interaction
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      
      const source = ctx.createMediaElementSource(audioRef.current);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      audioContextRef.current = ctx;
      analyserRef.current = analyser;
      sourceRef.current = source;
    } catch (e) {
      console.warn("[AUDIO_PIPELINE] Acoustic node initialization failed. Falling back to native playback.", e);
    }
  };

  const playSignal = (signal: Signal) => {
    // Attempt pipeline initialization
    initAudioNodes();
    
    if (audioContextRef.current?.state === 'suspended') {
      audioContextRef.current.resume();
    }

    // Toggle logic for active signal
    if (activeSignal?.id === signal.id) {
      setIsPlaying(!isPlaying);
      return;
    }

    // Ignite new signal
    setActiveSignal(signal);
    setIsPlaying(true);
    
    if (audioRef.current) {
      // CORS Hardening for Cloudflare R2 Range Requests
      audioRef.current.crossOrigin = "anonymous";
      audioRef.current.src = signal.url;
      audioRef.current.load();
      
      // Forced Playback with Error Capture
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(e => {
          console.warn("[AUDIO_GRID] Playback blocked by terminal or network noise:", e);
          setIsPlaying(false);
        });
      }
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

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || activeSignal?.type !== 'AUDIO') return;

    if (isPlaying) {
      if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume();
      }
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying, activeSignal]);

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
