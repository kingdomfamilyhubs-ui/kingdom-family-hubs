"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { 
  BookOpen, 
  GraduationCap, 
  Radio, 
  Users, 
  UserCheck, 
  Globe, 
  Heart, 
  MessageSquare, 
  Video, 
  Phone, 
  Mic, 
  Headphones, 
  MonitorPlay, 
  ShoppingBag, 
  Library, 
  Gamepad2, 
  Zap, 
  Flame,
  Sun,
  Sparkles,
  ShieldCheck
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { useTranslation } from "@/context/LanguageContext";
import { AutoTranslate } from "@/components/auto-translate";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Elite Institutional Dashboard
 * Re-engineered for maximum professionalism and tactical clarity.
 * Optimized with staggered Framer Motion entrances and atmospheric signal layers.
 */
export default function Dashboard() {
  const router = useRouter();
  const { t } = useTranslation();

  const GRID_ITEMS = [
    { label: "PRAYERS", href: "/dashboard/interactive-prayers", icon: Flame },
    { label: "BIBLE STUDY", href: "/dashboard/bible-study", icon: BookOpen },
    { label: "COURSES", href: "/dashboard/academy", icon: GraduationCap },
    { label: "LIVE STREAMS", href: "/dashboard/live", icon: Radio },
    { label: "FAMILY HUBS", href: "/dashboard/hubs", icon: Users },
    { label: "MENTORSHIP", href: "/dashboard/mentorship", icon: UserCheck },
    { label: "BIBLE TRANSLATIONS", href: "/dashboard/bible", icon: Globe },
    { label: "HEALING STREAMS", href: "/dashboard/healing", icon: Heart },
    { label: "CHATTING", href: "/dashboard/communications", icon: MessageSquare },
    { label: "VIDEO CALLS", href: "/dashboard/communications", icon: Video },
    { label: "AUDIO CALLS", href: "/dashboard/communications", icon: Phone },
    { label: "VOICE NOTES", href: "/dashboard/communications", icon: Mic },
    { label: "PODCASTS", href: "/dashboard/podcasts", icon: Headphones },
    { label: "CONFERENCE CALLS", href: "/dashboard/meetings", icon: MonitorPlay },
    { label: "DIGITAL STORE", href: "/dashboard/store", icon: ShoppingBag },
    { label: "LIBRARY", href: "/dashboard/library", icon: Library },
    { label: "KIDS MINISTRY & RESOURCES", href: "/dashboard/kids", icon: Gamepad2 },
    { label: "DEVOTIONS", href: "/dashboard/devotional", icon: Zap },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.2
      }
    }
  };

  const item = {
    hidden: { opacity: 0, scale: 0.9, y: 20 },
    show: { 
      opacity: 1, 
      scale: 1, 
      y: 0,
      transition: {
        type: "spring",
        stiffness: 260,
        damping: 20
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] -m-8 md:-m-12 p-6 md:p-12 flex flex-col items-center pb-40 relative overflow-hidden">
      {/* ATMOSPHERIC SIGNAL LAYER */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(250,204,21,0.08)_0%,transparent_70%)]" />
        <svg width="100%" height="100%" className="opacity-[0.04]">
          <pattern id="grid-command" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid-command)" />
        </svg>
      </div>

      {/* COMMAND HEADER */}
      <motion.header 
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="text-center space-y-4 mb-20 relative z-10 pt-4"
      >
        <div className="inline-flex items-center gap-3 bg-white/5 backdrop-blur-xl border border-white/10 px-6 py-2 rounded-full shadow-2xl signal-pulse">
          <ShieldCheck className="h-4 w-4 text-[#facc15]" />
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/80">Sovereign Grid Established</span>
        </div>
        <div className="space-y-2">
          <p className="text-[#facc15] text-xs font-black tracking-[0.3em] uppercase opacity-60"><AutoTranslate>High Command Terminal</AutoTranslate></p>
          <h1 className="text-6xl md:text-9xl font-headline font-black text-white tracking-tighter leading-none italic uppercase drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]">
            Family Hubs
          </h1>
        </div>
        <p className="text-slate-500 text-xs md:text-lg font-medium max-w-lg mx-auto leading-relaxed italic">
          <AutoTranslate>"Establishing unshakeable spiritual coordinates through the mandate of Christ Jesus."</AutoTranslate>
        </p>
      </motion.header>

      {/* TACTICAL GRID */}
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="w-full max-w-5xl grid grid-cols-3 gap-3 md:gap-8 relative z-10"
      >
        {GRID_ITEMS.map((gridItem, idx) => (
          <motion.div key={idx} variants={item}>
            <Card 
              className={cn(
                "aspect-square bg-[#0a1120]/60 backdrop-blur-xl border border-white/5 rounded-2xl md:rounded-[3rem] flex flex-col items-center justify-center p-4 md:p-10 cursor-pointer transition-all duration-500 light-sweep",
                "hover:bg-[#111a2e] hover:border-[#facc15]/40 hover:scale-105 hover:shadow-[0_30px_60px_-15px_rgba(250,204,21,0.2)] group active:scale-95 shadow-2xl"
              )}
              onClick={() => router.push(gridItem.href)}
            >
              <div className="relative mb-4 md:mb-8">
                <div className="absolute inset-0 bg-[#facc15]/30 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <gridItem.icon className="h-10 w-10 md:h-16 md:w-16 text-[#facc15] relative z-10 transition-all duration-500 group-hover:rotate-6 group-hover:scale-110" />
              </div>
              <span className="text-[8px] md:text-[12px] font-black text-white/80 text-center uppercase tracking-[0.25em] leading-tight px-1 group-hover:text-white transition-colors group-hover:tracking-[0.35em] duration-500">
                <AutoTranslate>{gridItem.label}</AutoTranslate>
              </span>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* PROPHETIC ANCHOR */}
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="w-full max-w-5xl mt-16 relative z-10"
      >
        <Card 
          className="bg-gradient-to-r from-[#0a1120] via-[#111a2e] to-[#0a1120] border border-[#facc15]/20 rounded-2xl md:rounded-[2.5rem] h-20 md:h-24 flex items-center justify-center gap-8 cursor-pointer hover:border-[#facc15]/50 transition-all group shadow-2xl overflow-hidden light-sweep"
          onClick={() => router.push('/dashboard/affirmations')}
        >
          <Sun className="h-8 w-8 md:h-10 md:w-10 text-[#facc15] group-hover:rotate-180 transition-transform duration-1000 group-hover:scale-125" />
          <span className="text-[10px] md:text-[15px] font-black text-white uppercase tracking-[0.5em] italic drop-shadow-lg group-hover:tracking-[0.6em] transition-all duration-700">
            <AutoTranslate>DAILY PROPHETIC AFFIRMATIONS</AutoTranslate>
          </span>
          <Sparkles className="h-5 w-5 md:h-6 md:w-6 text-[#facc15] animate-pulse" />
        </Card>
      </motion.div>

      {/* FOOTER SYNC */}
      <footer className="mt-20 text-center opacity-30 relative z-10">
        <div className="flex items-center justify-center gap-4 mb-4">
           <div className="h-1 w-12 bg-white/10 rounded-full" />
           <ShieldCheck className="h-4 w-4 text-primary" />
           <div className="h-1 w-12 bg-white/10 rounded-full" />
        </div>
        <p className="text-[9px] font-black text-white uppercase tracking-[0.6em]">Growing In Faith Global Church • Command Interface v2.0</p>
      </footer>
    </div>
  );
}
