"use client";

import React from "react";
import { useRouter, usePathname } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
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
  ChevronRight,
  Sparkles,
  User,
  Waypoints,
  Home,
  Crown,
  Briefcase,
  ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import Image from "next/image";
import { useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";

/**
 * SCREEN 14: INTERNATIONAL VISITOR CENTRE
 * Re-engineered for high-impact edge-to-edge 16:9 hero alignment.
 */
export default function GlobalVisitorPortal() {
  const router = useRouter();
  const pathname = usePathname();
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
    <div className="animate-fade-in -m-6 md:-m-12 lg:-m-16 pb-32">
      {/* PROFESSIONAL 16:9 HERO SECTOR - FLUSH FIT LEFT TO RIGHT */}
      <div className="relative aspect-video w-full overflow-hidden shadow-2xl group mb-12 bg-[#020617]">
        <Image 
          src={visitorHeroUrl || "https://picsum.photos/seed/global-reach/1200/800"} 
          alt="International Hub" 
          fill 
          className="object-cover opacity-80 transition-transform duration-1000 group-hover:scale-105"
          priority
          data-ai-hint="global connectivity"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
        
        <div className="absolute bottom-10 left-10 right-10 text-center space-y-6">
           <Badge className="bg-primary/80 backdrop-blur-md text-white border-none font-black text-[9px] uppercase tracking-[0.4em] px-6 py-2 rounded-full mx-auto w-fit shadow-xl">
              <Globe className="h-4 w-4 mr-2" /> GLOBAL HUB NETWORK
           </Badge>
           <h1 className="text-4xl md:text-7xl font-black uppercase italic leading-none tracking-tighter text-white drop-shadow-2xl">CONNECT FROM <br /> ANYWHERE</h1>
           <p className="text-primary font-black uppercase text-xs tracking-[0.6em] italic">ONE FAMILY • ONE MANDATE</p>
        </div>
      </div>

      <section className="max-w-xl mx-auto space-y-16 px-6 pt-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10">
          {OPTIONS.map((opt) => (
            <div 
              key={opt.id} 
              className="flex flex-col items-center gap-4 group cursor-pointer"
              onClick={() => router.push(opt.href)}
            >
               <div className={cn(
                 "h-16 w-16 md:h-20 md:w-20 rounded-[2.2rem] flex items-center justify-center text-white shadow-2xl transition-all duration-500 group-hover:scale-110 group-hover:rotate-6",
                 opt.color
               )}>
                  <opt.icon className="h-8 w-8" />
               </div>
               <span className="text-[10px] font-black uppercase text-slate-900 tracking-widest text-center leading-tight max-w-[90px] italic">
                 <AutoTranslate>{opt.label}</AutoTranslate>
               </span>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <Button 
            onClick={() => router.push('/dashboard/visitor-centre/events')}
            className="w-full h-24 bg-[#0047ab] text-white rounded-[2.5rem] font-black uppercase italic text-sm shadow-2xl transition-all hover:scale-[1.02] active:scale-95 border-b-8 border-[#003d96]"
          >
             Explore Global Opportunities <ChevronRight className="ml-3 h-6 w-6" />
          </Button>
          
          <div className="flex items-center justify-center gap-3 py-6 opacity-30">
             <ShieldCheck className="h-5 w-5 text-slate-400" />
             <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Authorized International Terminal</span>
          </div>
        </div>
      </section>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 h-24 flex items-center justify-around px-8 shadow-[0_-10px_60px_rgba(0,0,0,0.08)] rounded-t-[3rem]">
         {[
           { icon: Home, label: "Home", href: "/dashboard/visitor-centre" },
           { icon: Waypoints, label: "Journey", href: "/dashboard/visitor-centre/journey" },
           { icon: Heart, label: "Prayer", href: "/dashboard/prayer-wall" },
           { icon: Users, label: "Family Hub", href: "/dashboard/hubs" },
           { icon: User, label: "Profile", href: "/dashboard/profile" }
         ].map((t) => (
           <button 
            key={t.label} 
            onClick={() => router.push(t.href)} 
            className={cn(
              "flex flex-col items-center gap-2 transition-all duration-500", 
              pathname === t.href ? "text-[#0047ab] scale-110" : "text-slate-300 hover:text-slate-400"
            )}
           >
              <t.icon className={cn("h-7 w-7", pathname === t.href && "fill-[#0047ab]")} />
              <span className="text-[9px] font-black uppercase tracking-[0.2em]">{t.label}</span>
           </button>
         ))}
      </nav>
    </div>
  );
}