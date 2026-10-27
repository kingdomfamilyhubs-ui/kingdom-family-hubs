"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "@/firebase";
import { StartupLoader } from "@/components/startup-loader";

/**
 * ELITE LANDING TERMINAL
 * Matches the reference image exactly.
 */
export default function LandingPage() {
  const { user } = useUser();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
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
          className="min-h-screen bg-[#0b0e14] flex flex-col items-center justify-center relative overflow-hidden"
        >
          {/* FLOATING 3D OBJECTS - MATCHING REFERENCE */}
          <div className="absolute inset-0 pointer-events-none z-0">
            {/* Top Right Orange Shape */}
            <motion.div 
              animate={{ 
                y: [0, -40, 0],
                rotate: [45, 50, 45],
                scale: [1, 1.05, 1]
              }}
              transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
              className="absolute top-[10%] right-[10%] w-64 h-80 bg-gradient-to-br from-[#ff7a00] to-[#8a4a00] rounded-[3.5rem] shadow-[0_30px_100px_rgba(255,122,0,0.4)] rotate-45" 
            />
            
            {/* Mid Left Dark Shape */}
            <motion.div 
              animate={{ 
                y: [0, 30, 0],
                rotate: [-20, -15, -20],
                scale: [0.9, 1, 0.9]
              }}
              transition={{ repeat: Infinity, duration: 10, ease: "easeInOut", delay: 1 }}
              className="absolute top-[35%] left-[5%] w-48 h-48 bg-gradient-to-br from-[#2c2c2e] to-[#0b0e14] opacity-90 rotate-[30deg] rounded-[2.5rem] shadow-2xl" 
            />

            {/* Bottom Mid Shape */}
            <motion.div 
              animate={{ 
                y: [0, -20, 0],
                rotate: [15, 20, 15]
              }}
              transition={{ repeat: Infinity, duration: 7, ease: "easeInOut", delay: 2 }}
              className="absolute bottom-[20%] right-[20%] w-32 h-32 bg-[#ff7a00]/20 blur-xl rounded-full" 
            />

            {/* Subtle Middle Glow */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,122,0,0.03)_0%,transparent_70%)]" />
          </div>

          <div className="max-w-xl w-full px-10 flex flex-col items-center text-center space-y-16 relative z-10">
            {/* HERO TEXT SECTOR */}
            <div className="space-y-6">
              <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="text-5xl md:text-8xl font-headline font-black text-white leading-[0.85] tracking-tighter"
              >
                Achieve more <br /> every day
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                className="text-slate-400 text-base md:text-xl font-medium leading-relaxed max-w-[320px] mx-auto italic"
              >
                Plan smarter, work faster, and keep everything under control.
              </motion.p>
            </div>

            {/* ACTION SECTOR */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 1.2 }}
              className="w-full max-w-sm"
            >
              <Button asChild className="w-full h-16 md:h-20 bg-[#ff7a00] hover:bg-[#e67e00] text-white rounded-full font-black uppercase italic text-xs md:text-sm shadow-[0_20px_60px_rgba(255,122,0,0.4)] transition-all hover:scale-105 active:scale-95 border-none">
                <Link href={user ? "/dashboard" : "/login"}>
                  Let's begin
                </Link>
              </Button>
            </motion.div>
          </div>

          {/* DECORATIVE GRID PATTERN */}
          <div className="absolute inset-0 sidebar-grid-pattern opacity-[0.02] pointer-events-none" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
