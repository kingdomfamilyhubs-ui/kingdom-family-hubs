"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users } from "lucide-react";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";

/**
 * Sovereign Grid Initialization Terminal
 * Re-engineered to match elite professional minimalist standard.
 * Features a high-impact center-lockup with condensed typography.
 * Word sequence: Connect -> Grow -> Lead -> Together -> Welcome Saint
 */
export function StartupLoader() {
  const firestore = useFirestore();
  const [progress, setProgress] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);

  const words = ["Connect", "Grow", "Lead", "Together", "Welcome Saint"];

  const landingSettingsRef = useMemoFirebase(() => doc(firestore, "settings", "landing"), [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);
  
  const loadingLogoUrl = useResolvedMedia(landingSettings?.loadingLogoUrl);
  const primaryLogoUrl = useResolvedMedia(landingSettings?.logoImageUrl);
  const activeLogo = loadingLogoUrl || primaryLogoUrl;

  useEffect(() => {
    // 15-second professional synchronization cycle
    const duration = 15000; 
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

  // Update word index based on progress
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

      <div className="relative flex flex-col items-center z-10 w-full max-w-sm px-10">
        {/* Logo Sector with Cross-Fade Synchronization */}
        <div className="flex flex-col items-center mb-2">
           <div className="h-24 w-24 md:h-32 md:w-32 flex items-center justify-center">
             <AnimatePresence mode="wait">
               {activeLogo ? (
                 <motion.img 
                   key="logo-active"
                   src={activeLogo} 
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   exit={{ opacity: 0 }}
                   transition={{ duration: 1, ease: "easeInOut" }}
                   className="h-full w-full object-contain drop-shadow-[0_0_20px_rgba(250,204,21,0.2)]" 
                   alt="Institutional Identity" 
                 />
               ) : (
                 <motion.div
                   key="logo-fallback"
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   exit={{ opacity: 0 }}
                   transition={{ duration: 1, ease: "easeInOut" }}
                   className="h-full w-full flex items-center justify-center"
                 >
                   <Users className="h-full w-full text-[#facc15] drop-shadow-[0_0_20px_rgba(250,204,21,0.4)]" strokeWidth={1.5} />
                 </motion.div>
               )}
             </AnimatePresence>
           </div>
        </div>

        {/* High-Impact Sequenced Word reveal & Progress Section */}
        <div className="space-y-1 w-full flex flex-col items-center">
          <div className="h-10 md:h-12 flex items-center justify-center overflow-hidden w-full">
            <AnimatePresence mode="wait">
              <motion.h1 
                key={words[wordIndex]}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="text-2xl md:text-4xl font-headline font-black uppercase italic tracking-tighter text-white text-center whitespace-nowrap"
              >
                {words[wordIndex]}
              </motion.h1>
            </AnimatePresence>
          </div>

          {/* Progress Rail */}
          <div className="w-48 md:w-64 h-[2px] bg-white/10 rounded-full overflow-hidden relative">
            <motion.div
              className="h-full bg-[#facc15] shadow-[0_0_10px_#facc15]"
              style={{ width: `${progress}%` }}
              transition={{ type: "spring", bounce: 0, duration: 0.5 }}
            />
          </div>
        </div>
      </div>

      {/* Footer Branding */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.2 }}
        transition={{ delay: 2, duration: 2 }}
        className="absolute bottom-12 flex flex-col items-center gap-2 text-center"
      >
        <span className="text-[8px] font-bold text-white uppercase tracking-[0.8em]">
          Authorized Access Only
        </span>
        <span className="text-[7px] font-bold text-white uppercase tracking-[0.4em] opacity-60">
          Powered by Growing In Faith Global Church
        </span>
      </motion.div>
    </motion.div>
  );
}
