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
    <div className="min-h-screen bg-black flex flex-col relative overflow-hidden font-body text-white">
      
      {/* TOP SECTOR: HERO IMAGE */}
      <section className="relative h-[55vh] md:h-[65vh] w-full overflow-hidden shrink-0">
        {heroUrl ? (
          <motion.div 
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="relative w-full h-full"
          >
            <Image 
              src={heroUrl} 
              alt="Hero" 
              fill 
              className="object-cover object-center"
              priority
            />
          </motion.div>
        ) : (
          /* FALLBACK: 3D GEOMETRY */
          <div className="w-full h-full relative bg-[#020617]">
             <motion.div 
              animate={{ 
                y: [0, -20, 0],
                rotate: [15, 20, 15],
              }}
              transition={{ repeat: Infinity, duration: 12, ease: "easeInOut" }}
              className="absolute top-[20%] right-[15%] w-[250px] h-[300px] md:w-[400px] md:h-[450px] bg-gradient-to-br from-[#ff7a00] via-[#8a4a00] to-[#201000] rounded-[4.5rem] shadow-[0_50px_100px_rgba(255,122,0,0.3)] rotate-[15deg] opacity-90 border-t border-white/20" 
            />
            <motion.div 
              animate={{ 
                y: [0, 30, 0],
                rotate: [-25, -20, -25],
              }}
              transition={{ repeat: Infinity, duration: 15, ease: "easeInOut", delay: 2 }}
              className="absolute top-[40%] left-[-10%] w-64 h-64 bg-gradient-to-br from-[#1c1c1e] to-black rounded-[3.5rem] shadow-2xl opacity-80" 
            />
          </div>
        )}
        {/* Cinematic Fade Transition */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black" />
      </section>

      {/* BOTTOM SECTOR: COMMAND CONTENT */}
      <section className="flex-1 bg-black p-8 md:p-12 flex flex-col items-center justify-center text-center relative z-10">
        <div className="max-w-xl w-full space-y-12">
          <div className="space-y-6">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-primary font-black uppercase tracking-[0.4em] text-[10px] md:text-xs mb-[-1rem]"
            >
              Growing In Faith Global Church
            </motion.p>
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="text-4xl md:text-7xl font-headline font-black text-white leading-[0.9] tracking-tighter"
            >
              Welcome to <br /> Family Hubs
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="text-slate-400 text-sm md:text-lg font-medium italic max-w-sm mx-auto leading-relaxed"
            >
              Connect, Learn, Grow, Lead together.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            <Button asChild className="w-full max-w-[320px] h-16 md:h-20 bg-[#ff7a00] hover:bg-[#e67e00] text-white rounded-full font-black uppercase italic text-sm md:text-base shadow-[0_20px_50px_rgba(255,122,0,0.3)] transition-all hover:scale-105 active:scale-95 border-none">
              <Link href={user ? "/dashboard" : "/login"}>
                Connect
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      <div className="absolute inset-0 sidebar-grid-pattern opacity-[0.03] pointer-events-none" />
    </div>
  );
}