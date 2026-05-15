
'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

/**
 * @fileOverview Persistent Signal Context
 * Manages the global state of the active broadcast to ensure uninterrupted 
 * spiritual intelligence transmission during grid navigation.
 */

export interface Signal {
  id: string;
  url: string;
  title: string;
  type: 'EXTERNAL' | 'WEBRTC';
  targetNetwork: 'GLOBAL' | 'KIDS' | 'ROYAL_TV' | 'TRAINING';
  path: string; // The origin path to determine Hero vs Mini mode
}

interface PersistentSignalContextType {
  activeSignal: Signal | null;
  setActiveSignal: (signal: Signal | null) => void;
}

const PersistentSignalContext = createContext<PersistentSignalContextType | undefined>(undefined);

export function PersistentSignalProvider({ children }: { children: ReactNode }) {
  const [activeSignal, setActiveSignal] = useState<Signal | null>(null);

  return (
    <PersistentSignalContext.Provider value={{ activeSignal, setActiveSignal }}>
      {children}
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
