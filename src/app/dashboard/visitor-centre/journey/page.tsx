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
  Zap, 
  ShieldCheck, 
  ArrowRight,
  Waypoints,
  Loader2,
  BookOpen,
  Trophy,
  Rocket,
  Target,
  Heart,
  Activity,
  Menu,
  Crown,
  Users,
  Home,
  ChevronDown,
  Lock,
  Flame,
  Globe,
  UserCheck,
  User
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";

/**
 * SCREEN 8: MY JOURNEY
 * 11-Stage vertical timeline matching the institutional blueprint.
 * Optimized for high-fidelity visual and tactical engagement.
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

  const [expandedStage, setExpandedStage] = useState<string | null>(null);

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center py-40 gap-4 opacity-20">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase tracking-[0.4em]">Syncing Roadmap...</p>
    </div>
  );

  const currentStageId = visitor?.currentJourneyStage || "REGISTERED";
  const stages = JOURNEY_STAGES.map(s => {
    const visitorStage = visitor?.journey?.find((vs: any) => vs.id === s.id);
    return {
      ...s,
      status: visitorStage?.status || "PENDING",
      completedAt: visitorStage?.completedAt,
      responsiblePerson: visitorStage?.responsiblePerson
    };
  });

  const currentStageIdx = stages.findIndex((s: any) => s.id === currentStageId);
  const completedCount = stages.filter((s: any) => s.status === "COMPLETED").length;
  const progressPercent = Math.round((completedCount / stages.length) * 100);

  const handleExecuteAction = (id: string) => {
    const href = getStageAction(id);
    router.push(href);
  };

  const currentPath = (href: string) => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname === href;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-10 animate-fade-in pb-32 px-1">
      <header className="space-y-6 px-1">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-slate-50">
            <ChevronLeft className="h-5 w-5 text-slate-400" />
          </Button>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center p-1">
               <Users className="h-full w-auto text-primary" />
            </div>
            <span className="font-headline text-sm font-black uppercase italic text-slate-900">My Journey</span>
          </div>
          <div className="w-8" />
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Waypoints className="h-4 w-4 text-accent" />
            Strategic Roadmap
          </div>
          <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Citizen Path</h2>
          <p className="text-muted-foreground text-xs font-medium italic max-w-xl leading-relaxed">
            "Your 11-stage path from initial registration to Kingdom deployment. Maintain your signal to master every coordinate."
          </p>
        </div>
      </header>

      {/* ACTIVE OBJECTIVE HERO */}
      <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-8 md:p-10 shadow-2xl relative overflow-hidden group border-t-8 border-accent">
         <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-1000">
           <Zap className="h-48 w-48 text-accent" />
         </div>
         <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
               <div className="space-y-2">
                  <span className="text-[9px] font-black uppercase text-accent tracking-[0.4em]">Current Objective</span>
                  <h3 className="text-2xl md:text-3xl font-black uppercase italic leading-none truncate">
                    {stages[currentStageIdx]?.label.split(' ').slice(1).join(' ') || "Alignment"}
                  </h3>
               </div>
               <div className="space-y-3">
                  <div className="flex justify-between items-center text-[8px] font-black uppercase text-slate-500">
                     <span>Mastery Progress</span>
                     <span className="text-primary">{progressPercent}%</span>
                  </div>
                  <Progress value={progressPercent} className="h-1.5 bg-white/5" />
               </div>
            </div>
            <div className="flex justify-center md:justify-end">
               <Button 
                onClick={() => handleExecuteAction(currentStageId)}
                className="h-16 px-10 bg-white text-black hover:bg-accent hover:text-white rounded-[1.8rem] font-black uppercase italic text-[11px] shadow-2xl transition-all hover:scale-105"
               >
                  Execute Action <ArrowRight className="ml-2 h-4 w-4 text-primary" />
               </Button>
            </div>
         </div>
      </Card>

      {/* VERTICAL TIMELINE GRID */}
      <div className="space-y-4 relative px-2">
        <div className="absolute left-[31px] top-10 bottom-10 w-0.5 bg-slate-100 hidden md:block" />
        
        {stages.map((stage: any, idx: number) => {
          const isDone = stage.status === "COMPLETED";
          const isCurrent = stage.id === currentStageId;
          const isFuture = !isDone && !isCurrent;
          const isExpanded = expandedStage === stage.id;

          return (
            <div key={stage.id} className={cn(
              "relative pl-0 md:pl-20 transition-all duration-500",
              isFuture && "opacity-40 grayscale"
            )}>
              {/* NODE ICON */}
              <div className={cn(
                "absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-2xl hidden md:flex items-center justify-center shadow-xl z-20 transition-all duration-500",
                isDone ? "bg-emerald-500 text-white" : isCurrent ? "bg-[#ff8c00] text-white scale-125 ring-8 ring-[#ff8c00]/10" : "bg-slate-100 text-slate-300"
              )}>
                {isDone ? <CheckCircle2 className="h-5 w-5" /> : <span className="text-[10px] font-black">0{idx + 1}</span>}
              </div>

              <Card 
                className={cn(
                  "rounded-[2.5rem] border-none shadow-sm transition-all duration-300 overflow-hidden cursor-pointer",
                  isCurrent ? "bg-white ring-2 ring-primary shadow-xl" : "bg-white/50 border border-slate-50 hover:bg-white"
                )}
                onClick={() => setExpandedStage(isExpanded ? null : stage.id)}
              >
                <CardContent className="p-6 flex items-center justify-between gap-6">
                   <div className="flex items-center gap-6 min-w-0 flex-1">
                      <div className={cn(
                        "h-12 w-12 rounded-2xl md:hidden flex items-center justify-center shrink-0",
                        isDone ? "bg-emerald-50 text-emerald-500" : isCurrent ? "bg-orange-50 text-[#ff8c00]" : "bg-slate-50 text-slate-300"
                      )}>
                        {isDone ? <CheckCircle2 className="h-6 w-6" /> : <span className="text-xs font-black">0{idx + 1}</span>}
                      </div>
                      <div className="min-w-0 flex-1">
                         <h4 className={cn(
                           "text-base font-black uppercase italic leading-none truncate",
                           isDone ? "text-emerald-700" : isCurrent ? "text-[#0047ab]" : "text-slate-400"
                         )}>
                           {stage.label}
                         </h4>
                         <div className="flex items-center gap-3 mt-2">
                            <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">
                               {isDone ? "Verified Coordinate" : isCurrent ? "Active Mandate" : "Encrypted Signal"}
                            </span>
                         </div>
                      </div>
                   </div>
                   
                   <div className="flex items-center gap-3">
                      {isDone && <Badge className="bg-emerald-500/10 text-emerald-600 border-none font-black text-[7px] hidden sm:flex">MASTERED</Badge>}
                      {isCurrent && <Badge className="bg-orange-500/10 text-orange-600 border-none font-black text-[7px] animate-pulse">CURRENT</Badge>}
                      <ChevronDown className={cn("h-4 w-4 text-slate-300 transition-transform", isExpanded && "rotate-180")} />
                   </div>
                </CardContent>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden bg-slate-50/50"
                    >
                      <div className="p-8 border-t border-slate-100 space-y-6">
                         <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                               <span className="text-[7px] font-black uppercase text-slate-400">Verification Date</span>
                               <p className="text-[10px] font-bold text-slate-700">{isDone ? formatDate(stage.completedAt) : 'Awaiting Sync'}</p>
                            </div>
                            <div className="space-y-1">
                               <span className="text-[7px] font-black uppercase text-slate-400">Assigned Oversight</span>
                               <p className="text-[10px] font-bold text-slate-700">{stage.responsiblePerson || 'Visitor Care Team'}</p>
                            </div>
                         </div>
                         <div className="space-y-1">
                            <span className="text-[7px] font-black uppercase text-slate-400">Instructional Brief</span>
                            <p className="text-xs text-slate-500 italic leading-relaxed">
                               <AutoTranslate>{STAGE_DETAILS[stage.id]?.description || "Follow the guidance of your care worker to complete this coordinate."}</AutoTranslate>
                            </p>
                         </div>
                         {isCurrent && (
                           <Button 
                            onClick={() => handleExecuteAction(stage.id)}
                            className="w-full h-11 bg-primary text-white font-black uppercase text-[9px] rounded-xl shadow-lg"
                           >
                              Engage Terminal <ArrowRight className="ml-2 h-3.5 w-3.5" />
                           </Button>
                         )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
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
           <button key={t.label} onClick={() => router.push(t.href)} className={cn("flex flex-col items-center gap-1.5 transition-colors", currentPath(t.href) ? "text-[#0047ab]" : "text-slate-300")}>
              <t.icon className="h-5 w-5" />
              <span className="text-[8px] font-black uppercase tracking-widest">{t.label}</span>
           </button>
         ))}
      </nav>
    </div>
  );
}

const formatDate = (date: any) => {
  if (!date) return "...";
  try {
    const d = date?.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  } catch (e) { return "..."; }
};

const getStageAction = (id: string) => {
  switch (id) {
    case "REGISTERED": return "/dashboard/visitor-centre";
    case "WELCOMED": return "/dashboard/visitor-centre/care-team";
    case "CONNECTED": return "/dashboard/visitor-centre/ministry";
    case "MINISTERED": return "/dashboard/prayer-wall";
    case "PRAYED": return "/dashboard/mentorship";
    case "MENTORED": return "/dashboard/visitor-centre/foundation";
    case "FOUNDATION": return "/dashboard/hubs";
    case "HUB_JOINED": return "/dashboard/giving";
    case "MEMBERSHIP": return "/dashboard/leadership";
    case "SERVING": return "/dashboard/growth";
    case "DEPLOYED": return "/dashboard/growth";
    default: return "/dashboard";
  }
};

const STAGE_DETAILS: Record<string, { description: string }> = {
  "REGISTERED": { description: "You have successfully established your identity dossier in the global grid." },
  "WELCOMED": { description: "HQ has dispatched an official welcome signal. Check your communications terminal." },
  "CONNECTED": { description: "Initial contact has been established with your assigned Care Worker." },
  "MINISTERED": { description: "Receive a specialized ministry signal for your specific need or inquiry." },
  "PRAYED": { description: "Participate in a focused intercessory session with our prayer team." },
  "MENTORED": { description: "Align with an authorized mentor for specialized discipleship and growth." },
  "FOUNDATION": { description: "Enroll in and master the 6-week foundational curriculum of the Kingdom." },
  "HUB_JOINED": { description: "Synchronize with a local Family Hub in your neighborhood sector." },
  "MEMBERSHIP": { description: "Complete the membership protocol to be recognized as a full citizen." },
  "SERVING": { description: "Identify your specialization and serve within a church ministry department." },
  "DEPLOYED": { description: "Operate as a deployed representative of the mandate in your assigned territory." }
};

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
