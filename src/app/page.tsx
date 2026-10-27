"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";

export default function LandingPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  // Fetch institutional landing settings
  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);
  
  // Resolve the Hero Banner coordinate
  const heroUrl = useResolvedMedia(landingSettings?.heroImageUrl);

  return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center relative overflow-hidden font-body text-white">
      
      {/* BACKGROUND SECTOR */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {heroUrl ? (
          <motion.div 
            initial={{ opacity: 0, filter: "blur(10px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="relative w-full h-full"
          >
            <Image 
              src={heroUrl} 
              alt="Background" 
              fill 
              className="object-cover object-center"
              priority
            />
            {/* Professional Grid Overlays */}
            <div className="absolute inset-0 bg-[#020617]/50" /> 
            <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/40 via-transparent to-[#020617]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-transparent" />
          </motion.div>
        ) : (
          /* 3D METALLIC GEOMETRY FALLBACK */
          <>
            {/* Primary Top Shape (Orange Metallic) */}
            <motion.div 
              animate={{ 
                y: [0, -30, 0],
                rotate: [15, 20, 15],
                scale: [1, 1.05, 1]
              }}
              transition={{ repeat: Infinity, duration: 12, ease: "easeInOut" }}
              className="absolute top-[10%] right-[10%] w-[350px] h-[400px] bg-gradient-to-br from-[#ff7a00] via-[#8a4a00] to-[#201000] rounded-[4.5rem] shadow-[0_50px_100px_rgba(255,122,0,0.3)] rotate-[15deg] opacity-90 border-t border-white/20" 
            />
            
            {/* Secondary Left Shape (Navy Metallic) */}
            <motion.div 
              animate={{ 
                y: [0, 40, 0],
                rotate: [-25, -20, -25],
                scale: [0.8, 0.9, 0.8]
              }}
              transition={{ repeat: Infinity, duration: 15, ease: "easeInOut", delay: 2 }}
              className="absolute top-[40%] left-[-5%] w-72 h-72 bg-gradient-to-br from-[#161b22] to-[#0a0a0c] rounded-[3.5rem] shadow-2xl opacity-90 border-t border-white/5" 
            />

            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,122,0,0.08)_0%,transparent_70%)]" />
          </>
        )}
      </div>

      {/* CONTENT SECTOR */}
      <div className="max-w-xl w-full px-10 flex flex-col items-center text-center space-y-16 relative z-10">
        <div className="space-y-8">
          <motion.h1 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="text-6xl md:text-8xl font-headline font-black text-white leading-[0.85] tracking-tighter drop-shadow-2xl"
          >
            Welcome to <br /> Family Hubs
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="text-slate-100 text-lg md:text-xl font-medium leading-relaxed max-w-[360px] mx-auto italic drop-shadow-lg"
          >
            Connect, Learn, Grow, Lead together.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="w-full max-w-[320px]"
        >
          <Button asChild className="w-full h-20 bg-[#ff7a00] hover:bg-[#e67e00] text-white rounded-full font-black uppercase italic text-sm md:text-base shadow-[0_30px_70px_rgba(255,122,0,0.4)] transition-all hover:scale-105 active:scale-95 border-none">
            <Link href={user ? "/dashboard" : "/login"}>
              Let's begin
            </Link>
          </Button>
        </motion.div>
      </div>

      <div className="absolute inset-0 sidebar-grid-pattern opacity-[0.05] pointer-events-none" />
    </div>
  );
}
