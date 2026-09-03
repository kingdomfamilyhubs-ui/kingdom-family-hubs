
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
import { cn } from "@/lib/utils";

/**
 * Elite Institutional Dashboard
 * Re-engineered for maximum professionalism and tactical clarity.
 * Uses High-Fidelity material design principles for the Command Grid.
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

  return (
    <div className="min-h-screen bg-[#020617] -m-8 md:-m-12 p-6 md:p-12 flex flex-col items-center animate-fade-in pb-32 relative overflow-hidden">
      {/* ATMOSPHERIC SIGNAL LAYER */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(250,204,21,0.05)_0%,transparent_70%)]" />
        <svg width="100%" height="100%" className="opacity-[0.03]">
          <pattern id="grid-command" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid-command)" />
        </svg>
      </div>

      {/* COMMAND HEADER */}
      <header className="text-center space-y-4 mb-16 relative z-10 pt-4">
        <div className="inline-flex items-center gap-3 bg-white/5 backdrop-blur-xl border border-white/10 px-6 py-2 rounded-full shadow-2xl">
          <ShieldCheck className="h-4 w-4 text-[#facc15]" />
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/80">Command Terminal Active</span>
        </div>
        <div className="space-y-2">
          <p className="text-slate-400 text-sm font-medium tracking-tight"><AutoTranslate>Welcome to</AutoTranslate></p>
          <h1 className="text-5xl md:text-8xl font-black text-white tracking-tighter leading-none italic uppercase">Family Hubs</h1>
        </div>
        <p className="text-slate-500 text-xs md:text-base font-medium max-w-sm mx-auto leading-relaxed">
          <AutoTranslate>"Building strong families on the unshakeable foundation of Christ Jesus."</AutoTranslate>
        </p>
      </header>

      {/* TACTICAL GRID */}
      <div className="w-full max-w-4xl grid grid-cols-3 gap-3 md:gap-8 relative z-10">
        {GRID_ITEMS.map((item, idx) => (
          <Card 
            key={idx}
            className={cn(
              "aspect-square bg-[#0a1120]/80 backdrop-blur-md border border-white/5 rounded-2xl md:rounded-[2.5rem] flex flex-col items-center justify-center p-4 md:p-8 cursor-pointer transition-all duration-300",
              "hover:bg-[#111a2e] hover:border-[#facc15]/30 hover:scale-105 hover:shadow-[0_20px_50px_-10px_rgba(250,204,21,0.15)] group active:scale-95 shadow-2xl"
            )}
            onClick={() => router.push(item.href)}
          >
            <div className="relative mb-3 md:mb-6">
              <div className="absolute inset-0 bg-[#facc15]/20 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
              <item.icon className="h-9 w-9 md:h-14 md:w-14 text-[#facc15] relative z-10 transition-transform duration-500 group-hover:rotate-6" />
            </div>
            <span className="text-[7px] md:text-[11px] font-black text-white/90 text-center uppercase tracking-[0.2em] leading-tight px-1 group-hover:text-white transition-colors">
              <AutoTranslate>{item.label}</AutoTranslate>
            </span>
          </Card>
        ))}
      </div>

      {/* PROPHETIC ANCHOR */}
      <div className="w-full max-w-4xl mt-12 relative z-10">
        <Card 
          className="bg-gradient-to-r from-[#0a1120] via-[#111a2e] to-[#0a1120] border border-white/5 rounded-2xl md:rounded-[2rem] h-16 md:h-20 flex items-center justify-center gap-6 cursor-pointer hover:border-[#facc15]/30 transition-all group shadow-2xl overflow-hidden"
          onClick={() => router.push('/dashboard/affirmations')}
        >
          <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(250,204,21,0.05),transparent)] translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
          <Sun className="h-6 w-6 md:h-8 md:w-8 text-[#facc15] group-hover:rotate-180 transition-transform duration-700" />
          <span className="text-[9px] md:text-[13px] font-black text-white uppercase tracking-[0.4em] italic drop-shadow-lg">
            <AutoTranslate>DAILY PROPHETIC AFFIRMATIONS</AutoTranslate>
          </span>
          <Sparkles className="h-4 w-4 md:h-5 md:w-5 text-[#facc15] animate-pulse" />
        </Card>
      </div>

      {/* FOOTER SYNC */}
      <footer className="mt-16 text-center opacity-20 relative z-10">
        <p className="text-[8px] font-black text-white uppercase tracking-[0.6em]">Growing In Faith Global Church • Grid Version 2026.04</p>
      </footer>
    </div>
  );
}
