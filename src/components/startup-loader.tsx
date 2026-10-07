
"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, ShieldCheck, Sparkles, Zap, Heart } from "lucide-react";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";

/**
 * Sovereign Grid Initialization Terminal
 * Cinematic splash sequence for elite professional first-contact.
 * Designed to be welcoming, attractive, influential, and super inspiring.
 * Calibrated for a 15-second high-fidelity engagement.
 */
export function StartupLoader() {
  const firestore = useFirestore();
  const [statusIndex, setStatusIndex] = useState(0);
  const [quoteIndex, setQuoteIndex] = useState(0);

  const landingSettingsRef = useMemoFirebase(() => doc(firestore, "settings", "landing"), [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);
  
  const loadingLogoUrl = useResolvedMedia(landingSettings?.loadingLogoUrl);
  const primaryLogoUrl = useResolvedMedia(landingSettings?.logoImageUrl);
  const activeLogo = loadingLogoUrl || primaryLogoUrl;

  const technicalStatuses = [
    "Activating Secure Grid Access...",
    "Verifying Citizen Credentials...",
    "Synchronizing Territorial Coordinates...",
    "Establishing Global Connection...",
    "Calibrating Identity Mantle...",
    "Accessing Bible Academy Archives...",
    "Connecting to Hub Network...",
    "Optimizing Acoustic Frequency...",
    "Securing Treasury Vault...",
    "Authenticating Vision Alignment...",
    "Finalizing System Handshake...",
    "Grid Active."
  ];

  const inspiringStatements = [
    "Transforming Vision into Existence",
    "Your Purpose is Calling",
    "The Mandate is Active",
    "Welcome Home, Saint",
    "Expect a Divine Shift Today",
    "You are God's Masterpiece",
    "The Kingdom of God is Now",
    "Step Into Your Destiny",
    "Restore. Accelerate. Occupy.",
    "Walk in the Light of the Word",
    "Empowering Global Citizens",
    "This is Where You Belong"
  ];

  useEffect(() => {
    // Calibrated for a smooth 15s transition
    const statusTimer = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % technicalStatuses.length);
    }, 1100);

    const quoteTimer = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % inspiringStatements.length);
    }, 2000);

    return () => {
      clearInterval(statusTimer);
      clearInterval(quoteTimer);
    };
  }, [technicalStatuses.length, inspiringStatements.length]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.5, ease: "easeInOut" }}
      className="fixed inset-0 z-[1000] bg-[#020617] flex flex-col items-center justify-center overflow-hidden"
    >
      {/* CINEMATIC ATMOSPHERE */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div 
          animate={{ 
            opacity: [0.05, 0.15, 0.05],
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(30,108,49,0.2)_0%,transparent_70%)]" 
        />
        <div className="absolute inset-0 sidebar-grid-pattern opacity-10" />
      </div>

      <div className="relative flex flex-col items-center gap-4 z-10 w-full max-w-lg px-6">
        {/* LOGO CROSS-FADE ENTRANCE */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2.5, ease: "easeInOut" }}
          className="relative"
        >
          <div className="absolute inset-0 bg-primary/30 rounded-full blur-[100px] animate-pulse scale-150" />
          <motion.div
            animate={{ 
              scale: [1, 1.05, 1],
              opacity: [0.9, 1, 0.9]
            }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="relative h-32 w-32 md:h-48 md:w-48 flex items-center justify-center"
          >
            {activeLogo ? (
              <img 
                src={activeLogo} 
                className="h-full w-full object-contain drop-shadow-[0_0_40px_rgba(255,255,255,0.15)]" 
                alt="Institutional Identity" 
              />
            ) : (
              <Users className="h-full w-full text-primary drop-shadow-[0_0_30px_rgba(30,108,49,0.5)]" strokeWidth={1} />
            )}
          </motion.div>
        </motion.div>

        {/* IDENTITY & INSPIRATION SECTOR */}
        <div className="space-y-6 text-center w-full">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 2 }}
            className="flex flex-col items-center gap-3"
          >
            <h1 className="text-3xl md:text-5xl font-headline font-black italic tracking-tighter text-white uppercase leading-none drop-shadow-lg">
              Family Hubs
            </h1>
            <div className="h-0.5 w-16 bg-accent/30 rounded-full shadow-[0_0_10px_rgba(250,204,21,0.3)]" />
          </motion.div>

          {/* DUAL SIGNAL CHANNEL */}
          <div className="h-28 flex flex-col items-center justify-center gap-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={`quote-${quoteIndex}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, ease: "easeInOut" }}
                className="flex flex-col items-center gap-3"
              >
                <div className="flex items-center gap-3 text-accent/90">
                   <Sparkles className="h-4 w-4" />
                   <p className="text-sm md:text-lg font-black uppercase italic tracking-[0.2em] leading-tight">
                     {inspiringStatements[quoteIndex]}
                   </p>
                </div>
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.p
                key={`status-${statusIndex}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
                className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.6em] text-slate-500 italic"
              >
                {technicalStatuses[statusIndex]}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* PROGRESS RAIL */}
          <div className="w-full max-w-[200px] h-[2px] bg-white/5 rounded-full overflow-hidden mx-auto mt-8 relative">
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="h-full bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_20px_rgba(30,108,49,0.8)]"
            />
          </div>
        </div>
      </div>

      {/* FOOTER SIGIL */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 2 }}
        className="absolute bottom-12 flex flex-col items-center gap-4 opacity-20"
      >
        <div className="flex items-center gap-4 bg-white/5 px-8 py-3 rounded-full border border-white/10 backdrop-blur-md">
          <ShieldCheck className="h-5 w-5 text-emerald-500" />
          <span className="text-[9px] font-black uppercase tracking-[0.5em] text-white">Authorized Grid Sync Active</span>
        </div>
        <div className="flex items-center gap-2 text-[8px] font-bold text-slate-600 uppercase tracking-[0.3em]">
           <span>TRANSFORMING NON-EXTINCT INTO EXISTENCE</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
