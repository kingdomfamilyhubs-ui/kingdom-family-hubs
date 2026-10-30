
"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";
import { Users, Zap, ShieldCheck } from "lucide-react";

/**
 * SOVEREIGN LANDING GRID
 * Re-engineered for professional vertical centering and high-impact identity.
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

        {/* LOGO OVERLAY - CENTERED UNBOUND GRID SIGNAL */}
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
          <motion.div 
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex items-center justify-center"
          >
            {/* Halo Glow */}
            <div className="absolute inset-[-60px] bg-primary/20 blur-[80px] rounded-full animate-pulse" />
            
            <div className="relative h-48 w-48 md:h-[500px] md:w-[500px] flex items-center justify-center group animate-float">
               {logoUrl ? (
                 <img 
                   src={logoUrl} 
                   className="w-full h-full object-contain drop-shadow-[0_0_40px_rgba(255,122,0,0.4)]" 
                   alt="Institutional Logo" 
                 />
               ) : (
                 <Users className="h-32 w-32 md:h-64 md:w-64 text-primary drop-shadow-[0_0_30px_rgba(255,122,0,0.5)]" />
               )}
            </div>
          </motion.div>
        </div>

        {/* Cinematic Fade Transition */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black" />
      </section>

      {/* BOTTOM SECTOR: COMMAND CONTENT */}
      <section className="flex-1 bg-black p-8 md:p-12 lg:p-20 flex flex-col items-center justify-center text-center relative z-10 pt-16 md:pt-24 pb-20">
        <div className="max-w-3xl w-full space-y-10 md:space-y-14 mb-20">
          <div className="space-y-6 md:space-y-8">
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
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="pt-4"
          >
            <Button asChild className="w-full max-w-[340px] h-14 md:h-20 bg-[#ff7a00] hover:bg-[#e67e00] text-white rounded-full font-black uppercase italic text-sm md:text-lg shadow-[0_20px_60px_rgba(255,122,0,0.3)] transition-all hover:scale-105 active:scale-95 border-none">
              <Link href={user ? "/dashboard" : "/login"}>
                Authorize Connection
              </Link>
            </Button>
          </motion.div>
        </div>

        {/* INSTITUTIONAL LINEAR FOOTER */}
        <footer className="w-full max-w-5xl mx-auto pt-20 border-t border-white/5 flex flex-col items-center gap-4 relative z-20">
           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60">
             Growing In Faith Global Church © 2026
           </span>
           
           <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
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
