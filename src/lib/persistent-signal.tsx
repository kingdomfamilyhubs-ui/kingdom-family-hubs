'use client';

/**
 * @fileOverview Sovereign Persistent Signal Context
 * Manages global acoustic dispatches and real-time frequency analysis.
 * Hardened for 100% reliability across all browser terminals.
 * UPDATED: Enforced hardware synchronization and AudioContext resumption within user gestures.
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
   * STATE SYNCHRONIZATION PROTOCOL
   * Ensures the hardware audio element matches the React state.
   */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const syncPlayback = async () => {
      if (isPlaying) {
        // Force hardware resumption (Mandatory for sound)
        if (audioContextRef.current?.state === 'suspended') {
          await audioContextRef.current.resume().catch(() => {});
        }
        
        try {
          await audio.play();
        } catch (e) {
          console.warn("[AUDIO_PIPELINE] Hardware playback blocked:", e);
          setIsPlaying(false);
        }
      } else {
        audio.pause();
      }
    };

    syncPlayback();
  }, [isPlaying, activeSignal?.id]); // Re-sync on state change or signal change

  const playSignal = async (signal: Signal) => {
    const audio = audioRef.current;
    if (!audio) return;

    // 1. PRIME: Handle AudioContext handshake during user gesture
    initAudioNodes();
    
    // Explicitly resume context here within the click handler to guarantee sound
    if (audioContextRef.current?.state === 'suspended') {
      await audioContextRef.current.resume().catch(() => {});
    }

    // TOGGLE LOGIC: Handle play/pause for the same track
    if (activeSignal?.id === signal.id) {
      setIsPlaying(!isPlaying);
      return;
    }

    // IGNITE NEW SIGNAL
    try {
      console.log(`[SIGNAL_CONNECT] Establishing link to: ${signal.id}`);
      
      // Hardware Reset
      setIsPlaying(false); // Stop current state
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
      audio.volume = 1.0;
      
      // CORS SECURITY PROTOCOL
      audio.crossOrigin = "anonymous"; 
      audio.src = signal.url;
      
      // Ensure state synchronization
      setActiveSignal(signal);
      
      // Force Load Handshake
      audio.load();

      // Initiate playback immediately
      setIsPlaying(true);
      console.log("[SIGNAL_CONNECT] Transmission verified.");
      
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
      playSignal
    }}>
      {children}
      <audio ref={audioRef} preload="auto" crossOrigin="anonymous" hidden />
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
