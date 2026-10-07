
"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, ShieldCheck, Sparkles, Zap, Heart } from "lucide-react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";

/**
 * Sovereign Grid Initialization Terminal
 * Cinematic splash sequence for elite professional first-contact.
 * Designed to be welcoming, attractive, influential, and super inspiring.
 */
export function StartupLoader() {
  const firestore = useFirestore();
  const [statusIndex, setStatusIndex] = useState(0);
  const [quoteIndex, setQuoteIndex] = useState(0);

  const landingSettingsRef = useMemoFirebase(() => doc(firestore, "settings", "landing"), [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);
  
  // Resolution Priority: 1. loadingLogoUrl -> 2. logoImageUrl -> 3. Fallback Icon
  const loadingLogoUrl = useResolvedMedia(landingSettings?.loadingLogoUrl);
  const primaryLogoUrl = useResolvedMedia(landingSettings?.logoImageUrl);
  const activeLogo = loadingLogoUrl || primaryLogoUrl;

  const technicalStatuses = [
    "Synchronizing Platform...",
    "Securing Grid Coordinates...",
    "Authorizing Access...",
    "Connecting to Global Hub...",
    "Sync Complete."
  ];

  const inspiringStatements = [
    "Transforming Vision into Existence",
    "Discover Your True Purpose",
    "Your Mission Path is Ready",
    "Welcome to the Family",
    "Expect the Extraordinary"
  ];

  useEffect(() => {
    const statusTimer = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % technicalStatuses.length);
    }, 800);

    const quoteTimer = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % inspiringStatements.length);
    }, 1200);

    return () => {
      clearInterval(statusTimer);
      clearInterval(quoteTimer);
    };
  }, [technicalStatuses.length, inspiringStatements.length]);

  return (
    <div className="fixed inset-0 z-[1000] bg-[#020617] flex flex-col items-center justify-center overflow-hidden">
      {/* CINEMATIC ATMOSPHERE */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div 
          animate={{ 
            opacity: [0.05, 0.12, 0.05],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(30,108,49,0.15)_0%,transparent_70%)]" 
        />
        <div className="absolute inset-0 sidebar-grid-pattern opacity-10" />
      </div>

      <div className="relative flex flex-col items-center gap-16 z-10 w-full max-w-lg px-6">
        {/* LOGO HEARTBEAT & RADIANCE */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, filter: "blur(20px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <div className="absolute inset-0 bg-primary/30 rounded-full blur-[100px] animate-pulse scale-150" />
          <motion.div
            animate={{ 
              scale: [1, 1.05, 1],
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="relative h-32 w-32 md:h-48 md:w-48 flex items-center justify-center"
          >
            {activeLogo ? (
              <img 
                src={activeLogo} 
                className="h-full w-full object-contain drop-shadow-[0_0_40px_rgba(255,255,255,0.15)]" 
                alt="Institutional Identity" 
              />
            ) : (
              <Users className="h-full w-full text-primary drop-shadow-[0_0_30px_rgba(30,108,49,0.6)]" strokeWidth={1} />
            )}
          </motion.div>
        </motion.div>

        {/* IDENTITY & INSPIRATION SECTOR */}
        <div className="space-y-8 text-center w-full">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col items-center gap-3"
          >
            <h1 className="text-2xl md:text-4xl font-headline font-black italic tracking-tighter text-white uppercase leading-none">
              Family Hubs
            </h1>
            <div className="h-0.5 w-16 bg-accent/40 rounded-full" />
          </motion.div>

          {/* DUAL SIGNAL CHANNEL */}
          <div className="h-20 flex flex-col items-center justify-center gap-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={`quote-${quoteIndex}`}
                initial={{ opacity: 0, scale: 0.98, filter: "blur(10px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.02, filter: "blur(10px)" }}
                transition={{ duration: 0.6 }}
                className="flex flex-col items-center gap-2"
              >
                <div className="flex items-center gap-2 text-accent/90">
                   <Sparkles className="h-3 w-3" />
                   <p className="text-xs md:text-sm font-black uppercase italic tracking-[0.2em]">
                     {inspiringStatements[quoteIndex]}
                   </p>
                </div>
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.p
                key={`status-${statusIndex}`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.3 }}
                className="text-[8px] md:text-[9px] font-black uppercase tracking-[0.5em] text-slate-500"
              >
                {technicalStatuses[statusIndex]}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* PROGRESS RAIL */}
          <div className="w-full max-w-[200px] h-[3px] bg-white/5 rounded-full overflow-hidden mx-auto mt-6">
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="h-full bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_15px_rgba(30,108,49,1)]"
            />
          </div>
        </div>
      </div>

      {/* FOOTER SIGIL */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 1 }}
        className="absolute bottom-12 flex flex-col items-center gap-4 opacity-40"
      >
        <div className="flex items-center gap-4 bg-white/5 px-6 py-2 rounded-full border border-white/10 backdrop-blur-md">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          <span className="text-[8px] font-black uppercase tracking-[0.4em] text-white">Authorized Protocol Active</span>
        </div>
        <div className="flex items-center gap-2 text-[7px] font-bold text-slate-600 uppercase tracking-widest">
           <span>Transforming Non-Extinct into Existence</span>
        </div>
      </motion.div>
    </div>
  );
}
