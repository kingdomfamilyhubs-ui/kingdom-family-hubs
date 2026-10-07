
"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, ShieldCheck, Zap } from "lucide-react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";

/**
 * Sovereign Grid Initialization Terminal
 * Cinematic splash sequence for elite professional first-contact.
 * Enhanced with priority loading for the official church logo.
 */
export function StartupLoader() {
  const firestore = useFirestore();
  const [statusIndex, setStatusIndex] = useState(0);

  const landingSettingsRef = useMemoFirebase(() => doc(firestore, "settings", "landing"), [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);
  
  // Resolution Priority: 1. loadingLogoUrl -> 2. logoImageUrl -> 3. Fallback Icon
  const loadingLogoUrl = useResolvedMedia(landingSettings?.loadingLogoUrl);
  const primaryLogoUrl = useResolvedMedia(landingSettings?.logoImageUrl);
  const activeLogo = loadingLogoUrl || primaryLogoUrl;

  const statuses = [
    "Initializing Platform...",
    "Syncing Prophetic Frequencies...",
    "Securing System Coordinates...",
    "Authorizing User Access...",
    "Connecting to Global Hub..."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % statuses.length);
    }, 800);
    return () => clearInterval(interval);
  }, [statuses.length]);

  return (
    <div className="fixed inset-0 z-[1000] bg-[#020617] flex flex-col items-center justify-center overflow-hidden">
      {/* ATMOSPHERIC BACKGROUND */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(30,108,49,0.08)_0%,transparent_60%)] animate-pulse" />
        <div className="absolute inset-0 sidebar-grid-pattern opacity-10" />
      </div>

      <div className="relative flex flex-col items-center gap-12 z-10">
        {/* LOGO HEARTBEAT */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, filter: "blur(20px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-[80px] animate-pulse scale-150" />
          <motion.div
            animate={{ 
              scale: [1, 1.08, 1],
              opacity: [0.8, 1, 0.8]
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="relative h-28 w-28 md:h-40 md:w-40 flex items-center justify-center"
          >
            {activeLogo ? (
              <img src={activeLogo} className="h-full w-full object-contain drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]" alt="Institutional Identity" />
            ) : (
              <Users className="h-full w-full text-primary drop-shadow-[0_0_20px_rgba(30,108,49,0.5)]" />
            )}
          </motion.div>
        </motion.div>

        {/* INITIALIZATION STATUS */}
        <div className="space-y-6 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col items-center gap-2"
          >
            <h1 className="text-xl md:text-3xl font-headline font-black italic tracking-tighter text-white uppercase leading-none">
              Family Hubs
            </h1>
            <div className="h-px w-12 bg-accent/30 rounded-full" />
          </motion.div>

          <div className="h-6 flex flex-col items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={statusIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="text-[9px] md:text-[11px] font-black uppercase italic tracking-[0.6em] text-accent/80"
              >
                {statuses[statusIndex]}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* PROGRESS RAIL */}
          <div className="w-48 h-0.5 bg-white/5 rounded-full overflow-hidden mx-auto mt-4">
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
              className="h-full bg-primary"
            />
          </div>
        </div>
      </div>

      {/* FOOTER SIGIL */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 1 }}
        className="absolute bottom-12 flex flex-col items-center gap-3 opacity-20"
      >
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span className="text-[8px] font-black uppercase tracking-[0.5em] text-white">Authorized Protocol Active</span>
        </div>
        <p className="text-[7px] font-bold text-slate-500 uppercase tracking-widest">Growing In Faith Global Church • 2026</p>
      </motion.div>
    </div>
  );
}
