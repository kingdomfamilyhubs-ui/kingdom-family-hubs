"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  Globe, 
  Flame, 
  BookOpen, 
  Users, 
  UserCheck, 
  Zap, 
  MonitorPlay,
  Calendar,
  Heart,
  Plane,
  ShieldCheck,
  ChevronRight,
  ArrowRight,
  Sparkles,
  User,
  Waypoints,
  Home,
  Crown,
  Briefcase
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import Image from "next/image";

/**
 * SCREEN 14: INTERNATIONAL VISITOR CENTRE
 * Global portal for high-fidelity international synchronization.
 * UPDATED: Linked Conference options to the central Events terminal.
 */
export default function GlobalVisitorPortal() {
  const router = useRouter();

  const OPTIONS = [
    { id: "PRAYER", label: "Prayer", icon: Flame, color: "bg-red-500", href: "/dashboard/prayer-wall" },
    { id: "MENTOR", label: "Mentorship", icon: UserCheck, color: "bg-blue-600", href: "/dashboard/mentorship" },
    { id: "BIBLE", label: "Online Bible Study", icon: BookOpen, color: "bg-emerald-600", href: "/dashboard/bible-study" },
    { id: "HUBS", label: "Global Family Hub", icon: Globe, color: "bg-slate-900", href: "/dashboard/hubs" },
    { id: "LEAD", label: "Leadership Development", icon: Crown, color: "bg-amber-600", href: "/dashboard/academy" },
    { id: "CONF", label: "Conference", icon: Calendar, color: "bg-indigo-600", href: "/dashboard/visitor-centre/events" },
    { id: "VISIT", label: "Visit Zambia", icon: Plane, color: "bg-teal-500", href: "/dashboard/visitor-centre/international/visit-zambia" },
    { id: "MINISTRY", label: "Ministry Partnership", icon: Briefcase, color: "bg-slate-700", href: "/dashboard/visitor-centre/ministry" }
  ];

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fade-in pb-32">
      <div className="relative h-[45vh] w-full shrink-0 overflow-hidden rounded-b-[4rem] shadow-2xl">
        <Image 
          src="https://picsum.photos/seed/global-reach/1200/800" 
          alt="International Hub" 
          fill 
          className="object-cover opacity-80"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        
        <header className="absolute top-6 left-6 right-6 flex items-center justify-between z-50">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-white/20 text-white backdrop-blur-md">
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-white/10 backdrop-blur-md rounded-lg flex items-center justify-center p-1 border border-white/20">
                 <Globe className="h-full w-auto text-primary" />
              </div>
              <span className="font-headline text-sm font-black uppercase italic text-white">Global Centre</span>
          </div>
          <div className="w-8" />
        </header>

        <div className="absolute bottom-10 left-0 right-0 px-8 text-center space-y-4">
           <h1 className="text-3xl md:text-5xl font-black uppercase italic leading-none tracking-tighter text-white">CONNECT FROM <br /> ANYWHERE</h1>
           <p className="text-primary font-black uppercase text-[10px] tracking-[0.4em]">Global Family. Same Mission.</p>
        </div>
      </div>

      <section className="px-6 space-y-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {OPTIONS.map((opt) => (
            <div 
              key={opt.id} 
              className="flex flex-col items-center gap-3 group cursor-pointer"
              onClick={() => router.push(opt.href)}
            >
               <div className={cn(
                 "h-16 w-16 md:h-20 md:w-20 rounded-[2.2rem] flex items-center justify-center text-white shadow-xl transition-all group-hover:scale-110",
                 opt.color
               )}>
                  <opt.icon className="h-8 w-8" />
               </div>
               <span className="text-[8px] font-black uppercase text-slate-900 tracking-widest text-center leading-tight max-w-[80px]">
                 {opt.label}
               </span>
            </div>
          ))}
        </div>

        <Button 
          onClick={() => router.push('/dashboard/visitor-centre/events')}
          className="w-full h-16 bg-[#0047ab] text-white rounded-full font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-[1.02]"
        >
           Explore Upcoming Conferences
        </Button>
      </section>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 h-20 flex items-center justify-around px-6 shadow-2xl">
         {[
           { icon: Home, label: "Home", href: "/dashboard/visitor-centre" },
           { icon: Waypoints, label: "Journey", href: "/dashboard/visitor-centre/journey" },
           { icon: Heart, label: "Prayer", href: "/dashboard/prayer-wall" },
           { icon: Users, label: "Family Hub", href: "/dashboard/hubs" },
           { icon: User, label: "Profile", href: "/dashboard/profile" }
         ].map((t) => (
           <button key={t.label} onClick={() => router.push(t.href)} className="flex flex-col items-center gap-1.5 text-slate-300">
              <t.icon className="h-5 w-5" />
              <span className="text-[8px] font-black uppercase tracking-widest">{t.label}</span>
           </button>
         ))}
      </nav>
    </div>
  );
}
