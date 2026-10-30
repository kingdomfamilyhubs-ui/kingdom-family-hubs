"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";
import { Loader2, ShieldCheck, Zap } from "lucide-react";

/**
 * Sovereign Grid Initialization Terminal
 * Re-engineered for high-impact institutional standard.
 * Features a progressive loading sequence with identity synchronization.
 * UPDATED: Spiritual and welcoming linguistic coordinates.
 */
export function StartupLoader() {
  const firestore = useFirestore();
  const [progress, setProgress] = useState(0);
  const [show, setShow] = useState(true);
  const [phase, setPhase] = useState("Preparing Holy Ground...");

  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);
  
  const primaryLogoUrl = useResolvedMedia(landingSettings?.logoImageUrl);

  useEffect(() => {
    // TACTICAL TIMING: Total duration of the induction protocol
    const duration = 4000; 
    const intervalTime = 40;
    const increment = (intervalTime / duration) * 100;
    
    const timer = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(timer);
          // GRACEFUL EXIT: Delay termination for visual persistence
          setTimeout(() => setShow(false), 800);
          return 100;
        }
        
        // SPIRITUAL MANTLE PHASE LOGIC
        if (p > 85) setPhase("Welcome Home");
        else if (p > 60) setPhase("Receiving Divine Intelligence...");
        else if (p > 40) setPhase("Opening the Heavens...");
        else if (p > 15) setPhase("Synchronizing Your Signal...");
        
        return p + increment;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div 
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: "blur(10px)" }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[1000] bg-[#020617] flex flex-col items-center justify-center overflow-hidden font-body"
        >
          {/* ATMOSPHERIC LAYER */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,122,0,0.08)_0%,transparent_70%)]" />
          <div className="absolute inset-0 sidebar-grid-pattern opacity-[0.02] pointer-events-none" />
          
          <div className="relative flex flex-col items-center z-10 w-full max-sm px-10 space-y-16">
            
            {/* LOGO SECTOR: UNBOUND SIGNAL */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="relative h-40 w-40 flex items-center justify-center"
            >
              {/* HALO GLOW */}
              <div className="absolute inset-[-40px] bg-primary/10 blur-[60px] rounded-full animate-pulse" />
              
              {primaryLogoUrl ? (
                <motion.img 
                  src={primaryLogoUrl} 
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="h-full w-auto object-contain drop-shadow-[0_0_40px_rgba(255,122,0,0.4)] relative z-10" 
                  alt="Identity" 
                />
              ) : (
                <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
              )}
            </motion.div>

            {/* PROGRESS SYSTEM: LINEAR COMMAND */}
            <div className="w-full space-y-8">
              <div className="flex justify-between items-end px-1">
                <div className="flex flex-col gap-2 text-left">
                  <span className="text-[8px] font-black uppercase text-slate-500 tracking-[0.6em]">Induction Protocol</span>
                  <motion.span 
                    key={phase}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-[10px] font-black text-white uppercase italic tracking-wider"
                  >
                    {phase}
                  </motion.span>
                </div>
                <div className="flex flex-col items-end">
                   <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Spirit Sync</span>
                   <span className="text-3xl font-black italic text-primary tabular-nums tracking-tighter leading-none">
                     {Math.round(progress)}%
                   </span>
                </div>
              </div>

              {/* TACTICAL TRACK */}
              <div className="relative h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 shadow-inner">
                 <motion.div 
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary/50 to-primary shadow-[0_0_20px_rgba(255,122,0,0.8)] rounded-full"
                    style={{ width: `${progress}%` }}
                    transition={{ ease: "linear" }}
                 />
                 
                 {/* SCANNING GLINT */}
                 <motion.div 
                   animate={{ left: ["-100%", "200%"] }}
                   transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                   className="absolute inset-y-0 w-32 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[45deg]"
                 />
              </div>

              <div className="flex items-center justify-center gap-3 pt-4 border-t border-white/5">
                 <ShieldCheck className="h-4 w-4 text-emerald-500" />
                 <span className="text-[8px] font-black uppercase tracking-[0.5em] text-slate-500">Secure Kingdom Alignment</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}