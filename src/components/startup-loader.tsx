"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users } from "lucide-react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";

/**
 * Sovereign Grid Synchronization Terminal
 * Re-engineered to match elite professional minimalist standard.
 * Features a clean center-lockup with high-fidelity progress rail.
 */
export function StartupLoader() {
  const firestore = useFirestore();
  const [progress, setProgress] = useState(0);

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
        if (prev >= 100) return 100;
        return prev + increment;
      });
    }, interval);

    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1, ease: "easeInOut" }}
      className="fixed inset-0 z-[1000] bg-[#020617] flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Grid Pattern Background */}
      <div className="absolute inset-0 sidebar-grid-pattern opacity-[0.03] pointer-events-none" />

      <div className="relative flex flex-col items-center gap-10 z-10 w-full max-w-sm px-10">
        {/* Logo Section */}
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

        {/* Text & Progress Section */}
        <div className="space-y-6 w-full flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 1.5 }}
            className="flex flex-col items-center"
          >
            <h1 className="text-[10px] md:text-xs font-black uppercase italic tracking-[0.6em] text-[#facc15] text-center whitespace-nowrap">
              Synchronizing Grid
            </h1>
          </motion.div>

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
