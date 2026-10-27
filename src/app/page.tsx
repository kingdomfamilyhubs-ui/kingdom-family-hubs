
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "@/firebase";
import { StartupLoader } from "@/components/startup-loader";
import { cn } from "@/lib/utils";
import { Zap, ArrowRight, ShieldCheck } from "lucide-react";

/**
 * ELITE PERSONALIZED LANDING PAGE
 * Architected to match the high-fidelity reference image.
 * Uses Deep Blue (#020617), White, and Apostolic Orange (#ff8c00).
 */
export default function LandingPage() {
  const { user } = useUser();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    // Calibrated 5-second initialization cycle
    const timer = setTimeout(() => setIsInitializing(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence mode="wait">
      {isInitializing ? (
        <StartupLoader key="loader" />
      ) : (
        <motion.div 
          key="content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="min-h-screen bg-[#020617] flex flex-col items-center justify-center relative overflow-hidden"
        >
          {/* FLOATING 3D SHAPES (Abstract Representation as per reference) */}
          <div className="absolute inset-0 pointer-events-none z-0">
            {/* Top Right Orange Shape */}
            <motion.div 
              animate={{ 
                y: [0, -20, 0],
                rotate: [45, 50, 45],
                scale: [1, 1.1, 1]
              }}
              transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
              className="absolute top-[10%] right-[15%] w-48 h-64 md:w-64 md:h-80 bg-gradient-to-br from-[#ff8c00] to-[#b8860b] opacity-60 rounded-[3rem] shadow-[0_0_80px_rgba(255,140,0,0.3)] rotate-45" 
            />
            
            {/* Bottom Left Small Shape */}
            <motion.div 
              animate={{ 
                y: [0, 30, 0],
                rotate: [-20, -15, -20],
                scale: [0.9, 1, 0.9]
              }}
              transition={{ repeat: Infinity, duration: 10, ease: "easeInOut", delay: 1 }}
              className="absolute bottom-[20%] left-[10%] w-32 h-32 bg-[#ff8c00] opacity-40 blur-md rotate-[30deg] rounded-[2rem]" 
            />

            {/* Subtle Middle Glow */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,140,0,0.05)_0%,transparent_70%)]" />
          </div>

          <div className="max-w-xl w-full px-8 flex flex-col items-center text-center space-y-16 relative z-10">
            {/* HERO TEXT SECTOR */}
            <div className="space-y-6">
              <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="text-5xl md:text-7xl font-headline font-black text-white leading-[0.9] tracking-tighter"
              >
                Achieve more <br /> every day
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                className="text-slate-400 text-base md:text-xl font-medium leading-relaxed max-w-xs mx-auto italic"
              >
                "Plan smarter, work faster, and keep everything under control."
              </motion.p>
            </div>

            {/* ACTION SECTOR */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 1.2 }}
              className="w-full"
            >
              <Button asChild className="w-full h-16 md:h-20 bg-[#ff8c00] hover:bg-[#e67e00] text-white rounded-full font-black uppercase italic text-xs md:text-sm shadow-[0_25px_60px_rgba(255,140,0,0.25)] transition-all hover:scale-105 active:scale-95 border-none">
                <Link href={user ? "/dashboard" : "/login"}>
                  Let's begin
                </Link>
              </Button>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.2 }}
              transition={{ delay: 2 }}
              className="flex items-center gap-2 text-white font-black uppercase text-[8px] tracking-[0.6em]"
            >
              <ShieldCheck className="h-3 w-3" />
              Institutional Protocol Active
            </motion.div>
          </div>

          {/* DECORATIVE GRID PATTERN */}
          <div className="absolute inset-0 sidebar-grid-pattern opacity-[0.02] pointer-events-none" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
