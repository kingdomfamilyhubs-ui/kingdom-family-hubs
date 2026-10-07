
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
    "Initializing Global Grid...",
    "Verifying Security Protocols...",
    "Synchronizing Spiritual Coordinates...",
    "Establishing Secure Link...",
    "Calibrating Identity Signal...",
    "Accessing Bible Academy Archives...",
    "Connecting to Hub Network...",
    "Optimizing Acoustic Frequency...",
    "Securing Financial Vault...",
    "Authenticating Mandate Alignment...",
    "Finalizing Handshake...",
    "Grid Ready."
  ];

  const inspiringStatements = [
    "Transforming Vision into Existence",
    "Discover Your True Purpose",
    "Your Mission Path is Ready",
    "Welcome to the Family of Believers",
    "Expect the Extraordinary Today",
    "You Are Fearfully and Wonderfully Made",
    "The Kingdom of God is Within You",
    "Stepping Into Your Divine Destiny",
    "Restore. Accelerate. Occupy.",
    "Walk in the Light of the Word",
    "Empowering the Next Generation",
    "A Place Where You Belong"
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
    <div className="fixed inset-0 z-[1000] bg-[#020617] flex flex-col items-center justify-center overflow-hidden">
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

      <div className="relative flex flex-col items-center gap-16 z-10 w-full max-w-lg px-6">
        {/* LOGO HEARTBEAT & RADIANCE */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, filter: "blur(20px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <div className="absolute inset-0 bg-primary/30 rounded-full blur-[100px] animate-pulse scale-150" />
          <motion.div
            animate={{ 
              scale: [1, 1.08, 1],
              opacity: [0.8, 1, 0.8]
            }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="relative h-32 w-32 md:h-48 md:w-48 flex items-center justify-center"
          >
            {activeLogo ? (
              <img 
                src={activeLogo} 
                className="h-full w-full object-contain drop-shadow-[0_0_40px_rgba(255,255,255,0.2)]" 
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
            transition={{ delay: 0.8, duration: 1 }}
            className="flex flex-col items-center gap-4"
          >
            <h1 className="text-3xl md:text-5xl font-headline font-black italic tracking-tighter text-white uppercase leading-none drop-shadow-lg">
              Family Hubs
            </h1>
            <div className="h-0.5 w-24 bg-accent/40 rounded-full shadow-[0_0_10px_rgba(250,204,21,0.5)]" />
          </motion.div>

          {/* DUAL SIGNAL CHANNEL */}
          <div className="h-28 flex flex-col items-center justify-center gap-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={`quote-${quoteIndex}`}
                initial={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
                transition={{ duration: 0.8, ease: "easeOut" }}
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
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.4 }}
                className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.6em] text-slate-500 italic"
              >
                {technicalStatuses[statusIndex]}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* PROGRESS RAIL - VISUAL ONLY FOR EFFECT */}
          <div className="w-full max-w-[240px] h-[4px] bg-white/5 rounded-full overflow-hidden mx-auto mt-8 relative">
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="h-full bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_20px_rgba(30,108,49,1)]"
            />
          </div>
        </div>
      </div>

      {/* FOOTER SIGIL */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1.5 }}
        className="absolute bottom-12 flex flex-col items-center gap-4 opacity-30"
      >
        <div className="flex items-center gap-4 bg-white/5 px-8 py-3 rounded-full border border-white/10 backdrop-blur-md">
          <ShieldCheck className="h-5 w-5 text-emerald-500" />
          <span className="text-[9px] font-black uppercase tracking-[0.5em] text-white">Authorized Grid Sync Active</span>
        </div>
        <div className="flex items-center gap-2 text-[8px] font-bold text-slate-600 uppercase tracking-[0.3em]">
           <span>TRANSFORMING NON-EXTINCT INTO EXISTENCE</span>
        </div>
      </motion.div>
    </div>
  );
}
