
"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users } from "lucide-react";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";

/**
 * Sovereign Grid Initialization Terminal
 * Re-engineered for high-impact international standard.
 * Focuses exclusively on the institutional logo.
 */
export function StartupLoader() {
  const firestore = useFirestore();

  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);
  
  const loadingLogoUrl = useResolvedMedia(landingSettings?.loadingLogoUrl);
  const primaryLogoUrl = useResolvedMedia(landingSettings?.logoImageUrl);
  const activeLogo = loadingLogoUrl || primaryLogoUrl;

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
        <div className="flex flex-col items-center">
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
      </div>
    </motion.div>
  );
}
