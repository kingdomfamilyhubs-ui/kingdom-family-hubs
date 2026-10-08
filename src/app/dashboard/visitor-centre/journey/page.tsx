"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, where, limit, doc } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  UserPlus,
  Wifi,
  Activity,
  Home,
  Crown,
  Heart,
  Shield
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { Progress } from "@/components/ui/progress";

const STAGE_DETAILS: Record<string, { desc: string, next: string, icon: any, color: string, href: string }> = {
  REGISTERED: { 
    desc: "Your initial contact with the grid has been established and archived.", 
    next: "Await a welcoming signal from our care team.",
    icon: Zap,
    color: "text-blue-500",
    href: "/dashboard/visitor-centre"
  },
  WELCOMED: { 
    desc: "Official institutional welcome message has been dispatched.", 
    next: "Participate in a personal connection briefing.",
    icon: MessageSquare,
    color: "text-amber-500",
    href: "/dashboard/communications"
  },
  CONTACTED: { 
    desc: "A member of the Care Team has initiated a direct link with you.", 
    next: "Establish a deeper community connection.",
    icon: Wifi,
    color: "text-indigo-500",
    href: "/dashboard/communities"
  },
  CONNECTED: { 
    desc: "You are now synchronized with a local or digital church community.", 
    next: "Engage in a specific ministry impartation.",
    icon: Globe,
    color: "text-emerald-500",
    href: "/dashboard/visitor-centre/ministry"
  },
  MINISTERED: { 
    desc: "You have received specialized ministry addressing your current coordinates.", 
    next: "Participate in a corporate prayer and care session.",
    icon: Heart,
    color: "text-rose-500",
    href: "/dashboard/prayer-wall"
  },
  PRAYED: { 
    desc: "Intercessory fire has been released over your personal requests.", 
    next: "Begin alignment with a dedicated mentor.",
    icon: Flame,
    color: "text-red-500",
    href: "/dashboard/mentorship"
  },
  MENTORED: { 
    desc: "An authorized mentor has been assigned to your mission path.", 
    next: "Enroll in the 6-week Foundation Class protocol.",
    icon: UserPlus,
    color: "text-primary",
    href: "/dashboard/visitor-centre/foundation"
  },
  FOUNDATION: { 
    desc: "Mastery of the primary Kingdom foundations is in progress.", 
    next: "Align with a local Family Hub sector.",
    icon: BookOpen,
    color: "text-indigo-600",
    href: "/dashboard/hubs"
  },
  HUB_JOINED: { 
    desc: "You are now a verified member of a specific Family Hub community.", 
    next: "Prepare for your official Membership Induction.",
    icon: Home,
    color: "text-emerald-600",
    href: "/dashboard/profile"
  },
  MEMBERSHIP: { 
    desc: "You have completed all prerequisites for full citizenship.", 
    next: "Identify your area of service in the grid.",
    icon: ShieldCheck,
    color: "text-primary",
    href: "/dashboard/leadership"
  },
  SERVING: { 
    desc: "You are actively contributing to a specific ministry department.", 
    next: "Deploy into your global Kingdom assignment.",
    icon: Activity,
    color: "text-amber-600",
    href: "/dashboard/mandate"
  },
  DEPLOYED: { 
    desc: "Full territorial dominance achieved. You are a leader in your sphere.", 
    next: "Multiply the mandate in others.",
    icon: Rocket,
    color: "text-primary",
    href: "/dashboard/feed"
  }
};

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

  const formatDate = (date: any) => {
    if (!date) return "Syncing...";
    try {
      const d = date?.toDate ? date.toDate() : new Date(date);
      if (isNaN(d.getTime())) return "Recently";
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    } catch (e) { return "Recently"; }
  };

  if (isLoading) return <div className="p-40 text-center"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary opacity-20" /></div>;

  if (!visitor) return (
    <div className="flex flex-col items-center justify-center py-40 gap-6 text-center px-6">
       <div className="h-24 w-24 rounded-[3.5rem] bg-slate-50 flex items-center justify-center border-2 border-dashed border-slate-200">
         <Waypoints className="h-10 w-10 text-slate-200" />
       </div>
       <h3 className="text-2xl font-black uppercase italic text-slate-900">Journey Not Initiated</h3>
       <p className="text-slate-500 italic max-w-sm">"Complete the visitor registration protocol to establish your Kingdom mission path."</p>
       <Button onClick={() => router.push('/dashboard/visitor-centre/register')} className="h-14 px-10 rounded-2xl bg-[#0b0e14] text-white uppercase font-black text-xs shadow-xl">
         Register Visit
       </Button>
    </div>
  );

  const completedCount = visitor.journey?.filter((s: any) => s.status === "COMPLETED").length || 0;
  const progressPercent = Math.round((completedCount / (visitor.journey?.length || 1)) * 100);
  const currentStageId = visitor.currentJourneyStage;
  const currentStageData = STAGE_DETAILS[currentStageId] || STAGE_DETAILS.REGISTERED;

  const handleExecuteAction = () => {
    if (currentStageData.href) {
      router.push(currentStageData.href);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-32 px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 border border-slate-100" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Roadmap Active</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Waypoints className="h-4 w-4" />
            Kingdom Mission Path
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">My Journey</h2>
          <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
            "Your strategic roadmap from visitor to citizen leader. Track your alignment and master each coordinate of growth."
          </p>
        </div>
      </header>

      {/* OVERVIEW HERO */}
      <section className="px-2">
        <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-10 md:p-16 relative overflow-hidden shadow-2xl group border-l-8 border-accent">
           <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
             <Target className="h-64 w-64 text-primary" />
           </div>
           
           <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
              <div className="md:col-span-8 space-y-8">
                 <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase text-accent tracking-[0.4em]">Mantle Progress</span>
                    <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">{progressPercent}% <span className="text-xl md:text-2xl text-slate-500 not-italic">Synchronized</span></h3>
                 </div>
                 <div className="space-y-4 max-w-sm">
                    <Progress value={progressPercent} className="h-2 bg-white/5" />
                    <div className="flex justify-between text-[8px] font-black uppercase text-slate-500 tracking-widest">
                       <span>{completedCount} Stages Mastered</span>
                       <span>12 Total Coordinates</span>
                    </div>
                 </div>
              </div>
              <div className="md:col-span-4 flex justify-center md:justify-end">
                 <div className="h-32 w-32 rounded-[2.5rem] bg-white/5 border border-white/10 flex flex-col items-center justify-center text-center gap-2 shadow-xl">
                    <Trophy className="h-8 w-8 text-accent animate-bounce" />
                    <span className="text-[8px] font-black uppercase text-slate-400">Current Tier</span>
                    <span className="text-xs font-black uppercase text-white italic">Ambassador</span>
                 </div>
              </div>
           </div>
        </Card>
      </section>

      {/* CURRENT MISSION SECTION */}
      <section className="px-2 space-y-6">
        <div className="flex items-center gap-3 px-4">
           <div className="h-1 w-8 bg-primary rounded-full" />
           <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Active Objective</h3>
        </div>
        <Card className="rounded-[3rem] border-none bg-white shadow-xl p-8 md:p-12 border border-slate-50 overflow-hidden relative">
           <div className="absolute top-0 right-0 p-8 opacity-5"><Zap className="h-32 w-32 text-primary" /></div>
           <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
              <div className="flex items-center gap-8 flex-1 min-w-0">
                 <div className={cn("h-20 w-20 rounded-[2.2rem] flex items-center justify-center text-white shadow-2xl shrink-0 animate-pulse", currentStageData.color.replace('text-', 'bg-'))}>
                    {React.createElement(currentStageData.icon, { className: "h-10 w-10" })}
                 </div>
                 <div className="space-y-2 min-w-0">
                    <h4 className="text-2xl md:text-3xl font-black uppercase italic text-slate-900 leading-none truncate">
                      <AutoTranslate>{currentStageId.replace('_', ' ')}</AutoTranslate>
                    </h4>
                    <p className="text-sm text-slate-500 font-medium italic leading-relaxed">
                      "<AutoTranslate>{currentStageData.desc}</AutoTranslate>"
                    </p>
                 </div>
              </div>
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 min-w-[240px] flex flex-col gap-2">
                 <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Next Command</span>
                 <p className="text-xs font-bold text-slate-900 leading-tight italic">
                    <AutoTranslate>{currentStageData.next}</AutoTranslate>
                 </p>
                 <Button 
                  onClick={handleExecuteAction}
                  variant="ghost" 
                  className="p-0 h-auto text-primary font-black uppercase text-[9px] tracking-widest mt-2 hover:bg-transparent"
                 >
                   Execute Action <ArrowRight className="h-3 w-3 ml-1" />
                 </Button>
              </div>
           </div>
        </Card>
      </section>

      {/* FULL TIMELINE SECTION */}
      <section className="px-2 space-y-12">
        <div className="flex items-center gap-3 px-4">
           <div className="h-1 w-8 bg-slate-200 rounded-full" />
           <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Roadmap Registry</h3>
        </div>

        <div className="space-y-6 relative">
          <div className="absolute left-10 top-10 bottom-10 w-0.5 bg-slate-100 hidden md:block" />
          
          {(visitor.journey || []).map((stage: any, idx: number) => {
            const isDone = stage.status === "COMPLETED";
            const isCurrent = visitor.currentJourneyStage === stage.id;
            const details = STAGE_DETAILS[stage.id] || STAGE_DETAILS.REGISTERED;

            return (
              <div key={stage.id} className={cn(
                "relative md:pl-24 transition-all duration-500",
                !isDone && !isCurrent && "opacity-40 grayscale"
              )}>
                <div className={cn(
                  "absolute left-0 top-1/2 -translate-y-1/2 h-20 w-20 rounded-[2.2rem] hidden md:flex items-center justify-center shadow-xl z-10 transition-all",
                  isDone ? "bg-emerald-50 text-white" : isCurrent ? "bg-[#0b0e14] text-white ring-8 ring-primary/5" : "bg-white border-2 border-slate-100 text-slate-200"
                )}>
                  {isDone ? <CheckCircle2 className="h-8 w-8" /> : React.createElement(details.icon, { className: "h-8 w-8" })}
                </div>

                <Card className={cn(
                  "rounded-[2.5rem] border-none shadow-md overflow-hidden bg-white transition-all border border-slate-50",
                  isCurrent && "ring-2 ring-primary shadow-2xl scale-[1.02]"
                )}>
                  <CardContent className="p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-6 min-w-0 flex-1">
                      <div className="flex flex-col gap-1 shrink-0">
                         <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Stage 0{idx + 1}</span>
                         <h4 className="text-xl font-black uppercase italic text-slate-900 leading-none">
                            <AutoTranslate>{stage.label}</AutoTranslate>
                         </h4>
                      </div>
                      <div className="h-px w-8 bg-slate-100 hidden lg:block" />
                      <p className="text-xs text-slate-400 italic font-medium leading-relaxed truncate hidden lg:block max-w-sm">
                        "<AutoTranslate>{details.desc}</AutoTranslate>"
                      </p>
                    </div>

                    <div className="flex items-center gap-6">
                       <div className="flex flex-col items-end text-right">
                          <span className="text-[7px] font-black text-slate-400 uppercase">Synchronized</span>
                          <span className="text-[10px] font-bold text-slate-900 uppercase">
                            {isDone ? formatDate(stage.completedAt) : "Awaiting..."}
                          </span>
                       </div>
                       <div className={cn(
                         "h-10 px-4 rounded-xl flex items-center justify-center font-black text-[8px] uppercase tracking-widest min-w-[100px]",
                         isDone ? "bg-emerald-50 text-emerald-600" : isCurrent ? "bg-primary/5 text-primary" : "bg-slate-50 text-slate-300"
                       )}>
                         {stage.status}
                       </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="text-center pt-10">
        <div className="inline-flex flex-col items-center gap-4 px-10 py-6 bg-slate-100 rounded-[2.5rem] border border-slate-200">
          <div className="flex items-center gap-4">
            <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
            <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">Authorized Roadmap Protocol</span>
          </div>
          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Growing In Faith Global Church • 2026</p>
        </div>
      </footer>
    </div>
  );
}