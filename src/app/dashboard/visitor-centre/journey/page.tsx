"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, where, limit, doc } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  CheckCircle2, 
  Circle, 
  Clock, 
  User, 
  MapPin, 
  Zap, 
  ShieldCheck, 
  ArrowRight,
  Waypoints,
  Loader2,
  Calendar,
  MessageSquare,
  Flame,
  Globe,
  BookOpen,
  Trophy,
  Rocket,
  ShieldAlert,
  Target,
  Heart,
  Activity,
  Menu,
  Crown,
  Users,
  Home
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { Progress } from "@/components/ui/progress";

/**
 * SCREEN 8: MY JOURNEY
 * 11-Stage vertical timeline matching the institutional blueprint.
 */
export default function VisitorJourneyRoadmap() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { t } = useTranslation();

  const visitorQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "visitors"), where("userId", "==", user.uid), limit(1)) : null,
    [firestore, user]
  );
  const { data: visitors, isLoading } = useCollection(visitorQuery);
  const visitor = visitors?.[0];

  if (isLoading) return <div className="p-40 text-center"><Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" /></div>;

  return (
    <div className="max-w-xl mx-auto space-y-10 animate-fade-in pb-32 px-4">
      <header className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
          <ChevronLeft className="h-6 w-6 text-slate-400" />
        </Button>
        <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center p-1">
               <Users className="h-full w-auto text-primary" />
            </div>
            <span className="font-headline text-sm font-black uppercase italic text-slate-900">My Journey</span>
        </div>
        <Button variant="ghost" size="icon" className="rounded-full opacity-0">
          <Menu className="h-6 w-6" />
        </Button>
      </header>

      <div className="space-y-8 relative">
        <div className="absolute left-6 top-10 bottom-10 w-0.5 bg-slate-100" />
        
        {JOURNEY_STAGES.map((stage, idx) => {
          const isDone = visitor?.journey?.find((s: any) => s.id === stage.id)?.status === "COMPLETED";
          const isCurrent = visitor?.currentJourneyStage === stage.id;
          
          return (
            <div key={stage.id} className="relative pl-14 flex items-center group">
               <div className={cn(
                 "absolute left-0 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full border-4 border-white shadow-xl flex items-center justify-center z-10 transition-all",
                 isDone ? "bg-emerald-500 text-white" : isCurrent ? "bg-[#ff8c00] text-white scale-110" : "bg-slate-100 text-slate-300"
               )}>
                  {isDone ? <CheckCircle2 className="h-5 w-5" /> : <span className="text-[10px] font-black">{idx + 1}</span>}
               </div>
               
               <div className="flex-1 py-4">
                  <div className="flex flex-col">
                     <h4 className={cn(
                       "text-sm font-black uppercase italic tracking-tight",
                       isDone ? "text-emerald-600" : isCurrent ? "text-[#ff8c00]" : "text-slate-400"
                     )}>
                       {stage.label}
                     </h4>
                     {isDone && (
                       <div className="flex items-center gap-2 mt-1 text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                          <span>12 Sep 2026</span>
                          <span>•</span>
                          <span>Visitor Care Worker</span>
                       </div>
                     )}
                     {!isDone && !isCurrent && (
                        <span className="text-[8px] font-bold text-slate-300 uppercase tracking-[0.2em] mt-1">Upcoming</span>
                     )}
                  </div>
               </div>
            </div>
          );
        })}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 h-20 flex items-center justify-around px-6 shadow-2xl">
         {[
           { icon: Home, label: "Home", href: "/dashboard/visitor-centre" },
           { icon: Waypoints, label: "Journey", href: "/dashboard/visitor-centre/journey" },
           { icon: Heart, label: "Prayer", href: "/dashboard/prayer-wall" },
           { icon: Users, label: "Family Hub", href: "/dashboard/hubs" },
           { icon: User, label: "Profile", href: "/dashboard/profile" }
         ].map((t) => (
           <button key={t.label} onClick={() => router.push(t.href)} className={cn("flex flex-col items-center gap-1.5 transition-colors", router.asPath === t.href ? "text-[#0047ab]" : "text-slate-300")}>
              <t.icon className="h-5 w-5" />
              <span className="text-[8px] font-black uppercase tracking-widest">{t.label}</span>
           </button>
         ))}
      </nav>
    </div>
  );
}

const JOURNEY_STAGES = [
  { id: "REGISTERED", label: "01 REGISTERED" },
  { id: "WELCOMED", label: "02 WELCOMED" },
  { id: "CONNECTED", label: "03 CONNECTED" },
  { id: "MINISTERED", label: "04 MINISTERED TO" },
  { id: "PRAYED", label: "05 PRAYER & CARE" },
  { id: "MENTORED", label: "06 MENTOR ASSIGNED" },
  { id: "FOUNDATION", label: "07 FOUNDATION CLASS" },
  { id: "HUB_JOINED", label: "08 FAMILY HUB" },
  { id: "MEMBERSHIP", label: "09 MEMBERSHIP" },
  { id: "SERVING", label: "10 SERVING" },
  { id: "DEPLOYED", label: "11 DEPLOYMENT" }
];
