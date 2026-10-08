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
  Briefcase,
  Menu
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import Image from "next/image";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";

/**
 * SCREEN 14: INTERNATIONAL VISITOR CENTRE
 * Re-engineered to respond to institutional hero banner signals.
 */
export default function GlobalVisitorPortal() {
  const router = useRouter();
  const firestore = useFirestore();

  // INSTITUTIONAL BRANDING SYNC
  const landingSettingsRef = useMemoFirebase(() => doc(firestore, "settings", "landing"), [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);
  const visitorHeroUrl = useResolvedMedia(landingSettings?.visitorHeroImageUrl);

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
          src={visitorHeroUrl || "https://picsum.photos/seed/global-reach/1200/800"} 
          alt="International Hub" 
          fill 
          className="object-cover opacity-80"
          priority
          data-ai-hint="global connectivity"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        
        <header className="absolute top-6 left-6 right-6 flex items-center justify-between z-50">
          <div className="h-10 w-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center cursor-pointer" onClick={() => router.back()}>
            <ChevronLeft className="h-6 w-6 text-white" />
          </div>
          <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-white/10 backdrop-blur-md rounded-lg flex items-center justify-center p-1 border border-white/20">
                 <Globe className="h-full w-auto text-primary" />
              </div>
              <span className="font-headline text-sm font-black uppercase italic text-white">Global Centre</span>
          </div>
          <div className="h-10 w-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center">
            <Menu className="h-5 w-5 text-white" />
          </div>
        </header>

        <div className="absolute bottom-10 left-0 right-0 px-8 text-center space-y-4">
           <h1 className="text-3xl md:text-5xl font-black uppercase italic leading-none tracking-tighter text-white drop-shadow-2xl">CONNECT FROM <br /> ANYWHERE</h1>
           <p className="text-primary font-black uppercase text-[10px] tracking-[0.4em]">Global Family. Same Mission.</p>
        </div>
      </div>

      <section className="px-6 space-y-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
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
               <span className="text-[9px] font-black uppercase text-slate-900 tracking-widest text-center leading-tight max-w-[80px]">
                 <AutoTranslate>{opt.label}</AutoTranslate>
               </span>
            </div>
          ))}
        </div>

        <Button 
          onClick={() => router.push('/dashboard/visitor-centre/events')}
          className="w-full h-20 bg-[#0047ab] text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-[1.02] active:scale-95"
        >
           Explore Global Opportunities <ChevronRight className="ml-2 h-5 w-5" />
        </Button>
      </section>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 h-24 flex items-center justify-around px-8 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] rounded-t-[2.5rem]">
         {[
           { icon: Home, label: "Home", href: "/dashboard/visitor-centre" },
           { icon: Waypoints, label: "Journey", href: "/dashboard/visitor-centre/journey" },
           { icon: Heart, label: "Prayer", href: "/dashboard/prayer-wall" },
           { icon: Users, label: "Family Hub", href: "/dashboard/hubs" },
           { icon: User, label: "Profile", href: "/dashboard/profile" }
         ].map((t) => (
           <button key={t.label} onClick={() => router.push(t.href)} className={cn("flex flex-col items-center gap-1.5 transition-all duration-300", "/dashboard/visitor-centre/international" === t.href ? "text-[#0047ab] scale-110" : "text-slate-300")}>
              <t.icon className={cn("h-6 w-6", "/dashboard/visitor-centre/international" === t.href && "fill-[#0047ab]")} />
              <span className="text-[8px] font-black uppercase tracking-widest">{t.label}</span>
           </button>
         ))}
      </nav>
    </div>
  );
}
