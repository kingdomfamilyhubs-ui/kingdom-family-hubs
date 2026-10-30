
"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";
import { Users, Zap, ShieldCheck, ArrowRight, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * SOVEREIGN LANDING GRID
 * Re-engineered with 5D Metallic Volumetric Buttons for high-impact professional identity.
 */
export default function LandingPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  // Fetch institutional landing settings
  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);
  
  // Resolve the Hero Banner and Logo coordinates
  const heroUrl = useResolvedMedia(landingSettings?.heroImageUrl);
  const logoUrl = useResolvedMedia(landingSettings?.logoImageUrl);

  return (
    <div className="min-h-screen bg-black flex flex-col relative overflow-hidden font-body text-white">
      
      {/* TOP SECTOR: HERO IMAGE - RESPONSIVE ASPECT GUARD */}
      <section className="relative w-full overflow-hidden shrink-0 bg-[#020617] shadow-2xl aspect-[9/16] md:aspect-video lg:h-[60vh]">
        {heroUrl ? (
          <motion.div 
            initial={{ opacity: 0, scale: 1.05 }}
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
              className="absolute top-[10%] right-[10%] w-[200px] h-[250px] md:w-[350px] md:h-[400px] bg-gradient-to-br from-[#ff7a00] via-[#8a4a00] to-[#201000] rounded-[4.5rem] shadow-[0_50px_100px_rgba(255,122,0,0.3)] rotate-[15deg] opacity-90 border-t border-white/20" 
            />
            <motion.div 
              animate={{ 
                y: [0, 30, 0],
                rotate: [-25, -20, -25],
              }}
              transition={{ repeat: Infinity, duration: 15, ease: "easeInOut", delay: 2 }}
              className="absolute top-[30%] left-[-5%] w-56 h-56 bg-gradient-to-br from-[#1c1c1e] to-black rounded-[3.5rem] shadow-2xl opacity-80" 
            />
          </div>
        )}

        {/* LOGO & ACTION OVERLAY - CENTERED UNBOUND GRID SIGNAL */}
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-10 md:gap-16"
          >
            {/* Logo Part */}
            <div className="relative flex items-center justify-center">
              {/* Halo Glow */}
              <div className="absolute inset-[-40px] md:inset-[-60px] bg-primary/20 blur-[60px] md:blur-[80px] rounded-full animate-pulse" />
              
              <div className="relative h-40 w-40 md:h-[400px] md:w-[400px] flex items-center justify-center animate-float">
                 {logoUrl ? (
                   <img 
                     src={logoUrl} 
                     className="h-full w-auto object-contain drop-shadow-[0_0_30px_rgba(255,122,0,0.4)]" 
                     alt="Institutional Logo" 
                   />
                 ) : (
                   <Users className="h-24 w-24 md:h-48 md:w-48 text-primary" />
                 )}
              </div>
            </div>

            {/* 5D METALLIC CONNECT BUTTON */}
            <div className="relative group cursor-pointer">
              {/* Outer Metallic Frame */}
              <div className="p-[3px] rounded-full bg-gradient-to-b from-yellow-200 via-yellow-500 to-yellow-900 shadow-[0_20px_60px_-10px_rgba(255,122,0,0.5)]">
                {/* Inner Bevel Rim */}
                <div className="p-[2px] rounded-full bg-gradient-to-t from-yellow-400 via-yellow-100 to-yellow-600">
                  <Button asChild className="h-16 md:h-24 px-12 md:px-20 bg-gradient-to-b from-yellow-300 via-yellow-500 to-yellow-700 text-yellow-950 hover:brightness-110 rounded-full font-black uppercase italic text-sm md:text-xl shadow-[inset_0_4px_10px_rgba(255,255,255,0.8),inset_0_-4px_10px_rgba(0,0,0,0.4)] transition-all hover:scale-105 active:scale-95 border-none relative overflow-hidden">
                    <Link href={user ? "/dashboard" : "/login"}>
                      <span className="relative z-10 flex items-center gap-3 drop-shadow-[0_1px_1px_rgba(255,255,255,0.5)]">
                        Connect Now
                        <ArrowRight className="h-5 w-5 md:h-6 md:w-6 transition-transform group-hover:translate-x-1" />
                      </span>
                    </Link>
                  </Button>
                </div>
              </div>
              {/* Corner Specular Highlights */}
              <div className="absolute top-1 left-[20%] w-4 h-1 bg-white/40 blur-sm rounded-full" />
              <div className="absolute bottom-1 right-[20%] w-6 h-1.5 bg-white/20 blur-md rounded-full" />
            </div>
          </motion.div>
        </div>

        {/* Cinematic Fade Transition */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black" />
      </section>

      {/* BOTTOM SECTOR: COMMAND CONTENT */}
      <section className="flex-1 bg-black p-8 md:p-12 lg:p-20 flex flex-col items-center justify-start text-center relative z-10 pt-20 md:pt-32 pb-20">
        <div className="max-w-3xl w-full space-y-8 md:space-y-12 mb-20">
          <div className="space-y-6 md:space-y-10">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-primary font-black uppercase tracking-[0.4em] text-xs"
            >
              Growing In Faith Global Church
            </motion.p>
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="text-4xl md:text-8xl font-headline font-black text-white leading-[0.9] tracking-tighter"
            >
              Welcome to <br /> Family Hubs
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="text-slate-400 text-sm md:text-xl font-medium italic max-w-xl mx-auto leading-relaxed px-4"
            >
              "Connect, Learn, Grow, Lead together. Your journey into the Kingdom mandate begins here."
            </motion.p>
            
            {/* 5D METALLIC JOIN BUTTON */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="pt-6 flex justify-center"
            >
              <div className="relative group cursor-pointer">
                <div className="p-[2px] rounded-full bg-gradient-to-b from-yellow-200 via-yellow-500 to-yellow-900 shadow-[0_15px_40px_-5px_rgba(255,122,0,0.2)]">
                  <div className="p-[1px] rounded-full bg-gradient-to-t from-yellow-400 via-yellow-100 to-yellow-600">
                    <Button asChild className="h-14 md:h-16 px-12 md:px-16 bg-gradient-to-b from-yellow-300 via-yellow-500 to-yellow-700 text-yellow-950 hover:brightness-110 rounded-full font-black uppercase italic text-xs tracking-widest transition-all shadow-[inset_0_2px_5px_rgba(255,255,255,0.7),inset_0_-2px_5px_rgba(0,0,0,0.3)] hover:scale-105 active:scale-95 border-none">
                      <Link href="/login">
                        <span className="relative z-10 flex items-center gap-3 drop-shadow-[0_1px_0px_rgba(255,255,255,0.3)]">
                          <UserPlus className="h-4 w-4 transition-transform group-hover:scale-110" />
                          Join the Mandate
                        </span>
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* INSTITUTIONAL LINEAR FOOTER */}
        <footer className="w-full max-w-5xl mx-auto pt-20 border-t border-white/5 flex flex-col items-center gap-6 relative z-20">
           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60">
             Growing In Faith Global Church © 2026
           </span>
           
           <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
             <Link href="/privacy" className="hover:text-primary transition-colors">Privacy Protocol</Link>
             <span className="h-1 w-1 rounded-full bg-slate-800 hidden md:block" />
             <Link href="/terms" className="hover:text-primary transition-colors">Terms of Alignment</Link>
             <span className="h-1 w-1 rounded-full bg-slate-800 hidden md:block" />
             <Link href="/support" className="hover:text-primary transition-colors">Support Signal</Link>
           </div>

           <div className="flex items-center gap-4 text-[8px] font-bold text-slate-600 uppercase tracking-[0.4em] italic opacity-50 pt-4">
              <div className="h-px w-10 bg-slate-800" />
              Transforming Non-Extinct into Existence
              <div className="h-px w-10 bg-slate-800" />
           </div>
        </footer>
      </section>

      <div className="absolute inset-0 sidebar-grid-pattern opacity-[0.03] pointer-events-none" />
    </div>
  );
}
