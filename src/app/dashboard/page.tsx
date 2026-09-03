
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
  Sparkles
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { useTranslation } from "@/context/LanguageContext";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";

/**
 * Institutional Sovereign Dashboard
 * Re-engineered to match the Command Grid visual specification.
 * Every tile is a strategic coordinate for Kingdom deployment.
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
    <div className="min-h-screen bg-[#020617] -m-8 md:-m-12 p-6 md:p-12 flex flex-col items-center animate-fade-in pb-32">
      {/* COMMAND HEADER */}
      <header className="text-center space-y-2 mb-12 mt-4">
        <p className="text-slate-400 text-sm font-medium tracking-tight">Welcome to</p>
        <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-none">Family Hubs</h1>
        <p className="text-slate-400 text-xs md:text-sm font-medium mt-4 max-w-xs mx-auto">
          Building strong families on the foundation of Christ.
        </p>
      </header>

      {/* TACTICAL GRID */}
      <div className="w-full max-w-3xl grid grid-cols-3 gap-3 md:gap-6">
        {GRID_ITEMS.map((item, idx) => (
          <Card 
            key={idx}
            className="aspect-square bg-[#0a1120] border-none rounded-2xl md:rounded-[2rem] flex flex-col items-center justify-center p-2 md:p-6 cursor-pointer transition-all hover:bg-primary/20 hover:scale-105 group active:scale-95 shadow-2xl"
            onClick={() => router.push(item.href)}
          >
            <item.icon className="h-8 w-8 md:h-12 md:w-12 text-[#facc15] mb-2 md:mb-4 group-hover:scale-110 transition-transform" />
            <span className="text-[7px] md:text-[10px] font-black text-white text-center uppercase tracking-widest leading-tight px-1">
              <AutoTranslate>{item.label}</AutoTranslate>
            </span>
          </Card>
        ))}
      </div>

      {/* PROPHETIC ANCHOR */}
      <div className="w-full max-w-3xl mt-8">
        <Card 
          className="bg-[#0a1120] border-none rounded-2xl md:rounded-[2rem] h-14 md:h-16 flex items-center justify-center gap-4 cursor-pointer hover:bg-primary/20 transition-all group shadow-2xl"
          onClick={() => router.push('/dashboard/affirmations')}
        >
          <Sun className="h-5 w-5 md:h-6 md:w-6 text-[#facc15] group-hover:rotate-90 transition-transform duration-700" />
          <span className="text-[8px] md:text-[11px] font-black text-white uppercase tracking-[0.3em] italic">
            <AutoTranslate>DAILY PROPHETIC AFFIRMATIONS</AutoTranslate>
          </span>
        </Card>
      </div>

      {/* DECORATIVE GRID SYNC */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-0">
        <svg width="100%" height="100%">
          <pattern id="grid-command" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid-command)" />
        </svg>
      </div>
    </div>
  );
}
