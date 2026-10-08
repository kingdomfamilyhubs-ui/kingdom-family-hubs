"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users } from "lucide-react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";

/**
 * Sovereign Grid Initialization Terminal
 * Re-engineered to match elite professional minimalist standard.
 * Features a clean center-lockup with tight brand spacing and sequenced word reveals.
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

      <div className="relative flex flex-col items-center gap-2 z-10 w-full max-w-sm px-10">
        {/* Tight Logo & Brand Lockup */}
        <div className="flex flex-col items-center gap-2 mb-8">
           <motion.div
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             transition={{ duration: 2, ease: "easeInOut" }}
             className="relative"
           >
             <div className="h-20 w-20 md:h-24 md:w-24 flex items-center justify-center">
               {activeLogo ? (
                 <img 
                   src={activeLogo} 
                   className="h-full w-full object-contain drop-shadow-[0_0_20px_rgba(250,204,21,0.2)]" 
                   alt="Institutional Identity" 
                 />
               ) : (
                 <Users className="h-full w-full text-[#facc15] drop-shadow-[0_0_20px_rgba(250,204,21,0.4)]" strokeWidth={1.5} />
               )}
             </div>
           </motion.div>
           
           <motion.span 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             transition={{ delay: 0.5, duration: 1.5 }}
             className="text-2xl md:text-3xl font-headline font-black uppercase italic tracking-tighter text-white drop-shadow-xl"
           >
             Family Hubs
           </motion.span>
        </div>

        {/* Sequenced Word reveal & Progress Section */}
        <div className="space-y-6 w-full flex flex-col items-center">
          <div className="h-8 flex items-center justify-center overflow-hidden w-full">
            <AnimatePresence mode="wait">
              <motion.h1 
                key={words[wordIndex]}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="text-[10px] md:text-xs font-black uppercase italic tracking-[0.6em] text-[#facc15] text-center whitespace-nowrap"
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
        className="absolute bottom-12 text-[8px] font-bold text-white uppercase tracking-[0.8em]"
      >
        Authorized Access Only
      </motion.div>
    </motion.div>
  );
}
