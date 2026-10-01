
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
  ShieldCheck,
  Crown,
  Compass,
  Briefcase,
  Volume2
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { useTranslation } from "@/context/LanguageContext";
import { AutoTranslate } from "@/components/auto-translate";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Elite Sovereign Dashboard
 * Portrait of Kingdom Mastery: Wisdom, Knowledge, and Understanding.
 * Re-engineered for maximum professional depth and spiritual atmosphere.
 */
export default function Dashboard() {
  const router = useRouter();
  const { t } = useTranslation();

  const GRID_ITEMS = [
    { label: "PRAYERS", href: "/dashboard/interactive-prayers", icon: Flame, trait: "Fear of God" },
    { label: "BIBLE STUDY", href: "/dashboard/bible-study", icon: BookOpen, trait: "Knowledge" },
    { label: "COURSES", href: "/dashboard/academy", icon: GraduationCap, trait: "Understanding" },
    { label: "ACOUSTIC VAULT", href: "/dashboard/audio-vault", icon: Volume2, trait: "Prophetic" },
    { label: "LIVE STREAMS", href: "/dashboard/live", icon: Radio, trait: "Counsel" },
    { label: "FAMILY HUBS", href: "/dashboard/hubs", icon: Users, trait: "Kingdom" },
    { label: "MENTORSHIP", href: "/dashboard/mentorship", icon: UserCheck, trait: "Mighty" },
    { label: "BIBLE TRANSLATIONS", href: "/dashboard/bible", icon: Globe, trait: "Universal" },
    { label: "HEALING STREAMS", href: "/dashboard/healing", icon: Heart, trait: "Kindness" },
    { label: "CHATTING", href: "/dashboard/communications", icon: MessageSquare, trait: "Love" },
    { label: "VIDEO CALLS", href: "/dashboard/communications", icon: Video, trait: "Presence" },
    { label: "AUDIO CALLS", href: "/dashboard/communications", icon: Phone, trait: "Signal" },
    { label: "VOICE NOTES", href: "/dashboard/communications", icon: Mic, trait: "Acoustic" },
    { label: "PODCASTS", href: "/dashboard/podcasts", icon: Headphones, trait: "Wisdom" },
    { label: "CONFERENCE CALLS", href: "/dashboard/meetings", icon: MonitorPlay, trait: "Structure" },
    { label: "DIGITAL STORE", href: "/dashboard/store", icon: ShoppingBag, trait: "Provision" },
    { label: "LIBRARY", href: "/dashboard/library", icon: Library, trait: "Repository" },
    { label: "KIDS MINISTRY", href: "/dashboard/kids", icon: Gamepad2, trait: "Legacy" },
    { label: "DEVOTIONS", href: "/dashboard/devotional", icon: Zap, trait: "Purity" },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.04,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.92, y: 15, filter: "blur(5px)" },
    show: { 
      opacity: 1, 
      scale: 1, 
      y: 0, 
      filter: "blur(0px)",
      transition: {
        type: "spring",
        stiffness: 180,
        damping: 18
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] -m-6 md:-m-12 lg:-m-16 p-6 md:p-12 lg:p-20 flex flex-col items-center pb-48 relative overflow-hidden">
      {/* ATMOSPHERIC SIGNAL LAYERS */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[80%] bg-[radial-gradient(circle_at_50%_20%,rgba(250,204,21,0.08)_0%,transparent_70%)]" />
        <div className="absolute bottom-0 left-0 right-0 h-[40%] bg-gradient-to-t from-[#020617] to-transparent z-10" />
        <svg width="100%" height="100%" className="opacity-[0.03]">
          <pattern id="grid-command-v14" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="0.5" />
            <circle cx="0" cy="0" r="1" fill="white" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid-command-v14)" />
        </svg>
      </div>

      {/* COMMAND HEADER: Portrait of Authority */}
      <motion.header 
        initial={{ opacity: 0, y: -40, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="text-center space-y-6 mb-24 relative z-20 pt-8"
      >
        <div className="inline-flex items-center gap-4 bg-white/5 backdrop-blur-2xl border border-white/10 px-8 py-2.5 rounded-full shadow-2xl signal-pulse group cursor-default">
          <ShieldCheck className="h-4 w-4 text-[#facc15] group-hover:scale-125 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-[0.5em] text-white/90">Sovereign Grid</span>
        </div>
        <div className="space-y-4">
          <p className="text-[#facc15] text-[10px] font-black tracking-[0.4em] uppercase opacity-40">Mantle Intelligence Terminal</p>
          <h1 className="text-6xl sm:text-8xl md:text-[10rem] font-headline font-black text-white tracking-tighter leading-none italic uppercase drop-shadow-[0_0_40px_rgba(255,255,255,0.15)]">
            Family Hubs
          </h1>
        </div>
        <p className="text-slate-500 text-sm md:text-xl max-w-xl mx-auto leading-relaxed font-medium italic px-6">
          <AutoTranslate>"Establishing unshakeable spiritual coordinates through the mandate of Christ Jesus."</AutoTranslate>
        </p>
      </motion.header>

      {/* TACTICAL GRID: Portrait of Knowledge & Understanding */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="w-full max-w-6xl grid grid-cols-3 gap-4 md:gap-10 relative z-20"
      >
        {GRID_ITEMS.map((gridItem, idx) => (
          <motion.div key={idx} variants={itemVariants} className="h-full">
            <Card 
              className={cn(
                "aspect-square bg-[#0a1120]/40 backdrop-blur-3xl border border-white/5 rounded-[2rem] md:rounded-[4rem] flex flex-col items-center justify-center p-4 md:p-12 cursor-pointer transition-all duration-700 light-sweep relative group",
                "hover:bg-[#111a2e]/80 hover:border-[#facc15]/30 hover:scale-[1.03] hover:shadow-[0_40px_80px_-20px_rgba(250,204,21,0.25)] active:scale-95 shadow-2xl"
              )}
              onClick={() => router.push(gridItem.href)}
            >
              <div className="absolute top-6 right-8 opacity-0 group-hover:opacity-10 transition-opacity duration-700 hidden md:block">
                 <span className="text-[10px] font-black uppercase tracking-widest text-[#facc15]">{gridItem.trait}</span>
              </div>
              
              <div className="relative mb-6 md:mb-10">
                <div className="absolute inset-0 bg-[#facc15]/40 blur-[40px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000 scale-150" />
                <gridItem.icon className="h-12 w-12 md:h-20 md:w-20 text-[#facc15] relative z-10 transition-all duration-700 group-hover:rotate-[8deg] group-hover:scale-110 drop-shadow-[0_0_15px_rgba(250,204,21,0.4)]" strokeWidth={1.5} />
              </div>
              
              <span className="text-[8px] md:text-[14px] font-black text-white/90 text-center uppercase tracking-[0.3em] leading-tight px-2 group-hover:text-white transition-all group-hover:tracking-[0.4em] duration-700 italic">
                <AutoTranslate>{gridItem.label}</AutoTranslate>
              </span>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* PROPHETIC ANCHOR: Portrait of Purity & Wisdom */}
      <motion.div 
        initial={{ opacity: 0, y: 60, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ delay: 1.4, duration: 1, ease: "easeOut" }}
        className="w-full max-w-6xl mt-24 relative z-20 px-1"
      >
        <Card 
          className="bg-gradient-to-r from-[#0a1120] via-[#111a2e] to-[#0a1120] border border-[#facc15]/20 rounded-[2.5rem] md:rounded-[5rem] h-24 md:h-32 flex items-center justify-center gap-10 cursor-pointer hover:border-[#facc15]/60 transition-all group shadow-[0_30px_60px_rgba(0,0,0,0.4)] overflow-hidden light-sweep"
          onClick={() => router.push('/dashboard/affirmations')}
        >
          <div className="absolute inset-0 portrait-shimmer opacity-30" />
          <Sun className="h-10 w-10 md:h-14 md:w-14 text-[#facc15] group-hover:rotate-180 transition-transform duration-1000 group-hover:scale-125 relative z-10" />
          <span className="text-[12px] md:text-[22px] font-black text-white uppercase tracking-[0.6em] italic drop-shadow-2xl group-hover:tracking-[0.7em] transition-all duration-1000 relative z-10">
            <AutoTranslate>DAILY PROPHETIC AFFIRMATIONS</AutoTranslate>
          </span>
          <Sparkles className="h-6 w-6 md:h-8 md:w-8 text-[#facc15] animate-pulse relative z-10" />
        </Card>
      </motion.div>

      {/* FOOTER SYNC */}
      <footer className="mt-32 text-center opacity-30 relative z-20 pb-10">
        <div className="flex items-center justify-center gap-6 mb-6">
           <div className="h-[1px] w-20 bg-gradient-to-r from-transparent to-white/20" />
           <ShieldCheck className="h-5 w-5 text-primary" />
           <div className="h-[1px] w-20 bg-gradient-to-l from-transparent to-white/20" />
        </div>
        <p className="text-[10px] font-black text-white uppercase tracking-[0.8em]">Growing In Faith Global Church</p>
      </footer>
    </div>
  );
}
