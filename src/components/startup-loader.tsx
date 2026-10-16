
"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users } from "lucide-react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";

/**
 * Sovereign Grid Initialization Terminal
 * Re-engineered for high-impact institutional standard.
 * Focuses on the institutional logo with a high-fidelity progress track.
 */
export function StartupLoader() {
  const firestore = useFirestore();
  const [progress, setProgress] = useState(0);

  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);
  
  const loadingLogoUrl = useResolvedMedia(landingSettings?.loadingLogoUrl);
  const primaryLogoUrl = useResolvedMedia(landingSettings?.logoImageUrl);
  const activeLogo = loadingLogoUrl || primaryLogoUrl;

  useEffect(() => {
    const duration = 5000; // 5 seconds synchronization
    const intervalTime = 50;
    const increment = (intervalTime / duration) * 100;
    
    const timer = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(timer);
          return 100;
        }
        return p + increment;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, []);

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
        <div className="flex flex-col items-center space-y-12">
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

           <div className="w-full space-y-4">
              <div className="flex justify-between items-end px-1">
                 <span className="text-[8px] font-black uppercase text-slate-500 tracking-[0.4em]">Grid Sync</span>
                 <span className="text-[10px] font-black text-primary tabular-nums">{Math.round(progress)}%</span>
              </div>
              <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                 <motion.div 
                    className="h-full bg-primary shadow-[0_0_15px_rgba(250,204,21,0.5)]"
                    style={{ width: `${progress}%` }}
                 />
              </div>
              <p className="text-[7px] font-black uppercase tracking-[0.6em] text-slate-600 text-center">Establishing Secure Handshake</p>
           </div>
        </div>
      </div>
    </motion.div>
  );
}
