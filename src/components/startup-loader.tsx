"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Zap, ShieldCheck } from "lucide-react";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";

/**
 * Sovereign Grid Initialization Terminal
 * Re-engineered for high-impact international standard.
 */
export function StartupLoader() {
  const firestore = useFirestore();
  const [progress, setProgress] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);

  const words = ["Connect", "Grow", "Lead", "Together", "Welcome Saint"];

  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);
  
  const loadingLogoUrl = useResolvedMedia(landingSettings?.loadingLogoUrl);
  const primaryLogoUrl = useResolvedMedia(landingSettings?.logoImageUrl);
  const activeLogo = loadingLogoUrl || primaryLogoUrl;

  useEffect(() => {
    const duration = 12000; // Optimized 12-second cycle
    const interval = 50;
    const increment = (interval / duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment;
        if (next >= 100) return 100;
        return next;
      });
    }, interval);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const segment = 100 / words.length;
    const index = Math.min(Math.floor(progress / segment), words.length - 1);
    setWordIndex(index);
  }, [progress, words.length]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.5, ease: "easeInOut" }}
      className="fixed inset-0 z-[1000] bg-[#020617] flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Grid Pattern Background */}
      <div className="absolute inset-0 sidebar-grid-pattern opacity-[0.03] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(250,204,21,0.05)_0%,transparent_70%)]" />

      <div className="relative flex flex-col items-center z-10 w-full max-w-sm px-10">
        <div className="flex flex-col items-center mb-10">
           <div className="h-32 w-32 md:h-48 md:w-48 flex items-center justify-center relative">
             <AnimatePresence mode="wait">
               {activeLogo ? (
                 <motion.img 
                   key="logo-active"
                   src={activeLogo} 
                   initial={{ opacity: 0, scale: 0.8 }}
                   animate={{ opacity: 1, scale: 1 }}
                   exit={{ opacity: 0, scale: 1.2 }}
                   transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                   className="h-full w-full object-contain drop-shadow-[0_0_40px_rgba(250,204,21,0.3)]" 
                   alt="Identity" 
                 />
               ) : (
                 <motion.div
                   key="logo-fallback"
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   className="h-full w-full flex items-center justify-center"
                 >
                   <Users className="h-full w-full text-accent drop-shadow-[0_0_20px_rgba(250,204,21,0.4)]" strokeWidth={1} />
                 </motion.div>
               )}
             </AnimatePresence>
             <div className="absolute inset-[-20px] border border-white/5 rounded-full animate-ping opacity-20" />
           </div>
        </div>

        <div className="space-y-4 w-full flex flex-col items-center">
          <div className="h-12 md:h-16 flex items-center justify-center overflow-hidden w-full">
            <AnimatePresence mode="wait">
              <motion.h1 
                key={words[wordIndex]}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="text-3xl md:text-5xl font-headline font-black uppercase italic tracking-tighter text-white text-center whitespace-nowrap drop-shadow-xl"
              >
                {words[wordIndex]}
              </motion.h1>
            </AnimatePresence>
          </div>

          {/* Progress Rail - RESTORED GOLD LOADING LINE */}
          <div className="w-64 md:w-80 h-[3px] bg-white/5 rounded-full overflow-hidden relative shadow-inner">
            <motion.div
              className="h-full bg-accent shadow-[0_0_20px_rgba(250,204,21,0.8)]"
              style={{ width: `${progress}%` }}
              transition={{ type: "spring", bounce: 0, duration: 0.5 }}
            />
          </div>
          
          <div className="flex items-center gap-3 text-[10px] font-black uppercase text-slate-600 tracking-[0.4em] pt-4">
             <ShieldCheck className="h-4 w-4 animate-pulse" />
             <span>Syncing Grid</span>
          </div>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        transition={{ delay: 1, duration: 2 }}
        className="absolute bottom-16 flex flex-col items-center gap-3 text-center"
      >
        <span className="text-[9px] font-black text-white uppercase tracking-[0.8em]">
          SOVEREIGN ACCESS GRANTED
        </span>
        <div className="h-px w-32 bg-white/10" />
        <span className="text-[8px] font-bold text-white uppercase tracking-[0.4em] opacity-60">
          Growing In Faith Global Church • 2026
        </span>
      </motion.div>
    </motion.div>
  );
}
