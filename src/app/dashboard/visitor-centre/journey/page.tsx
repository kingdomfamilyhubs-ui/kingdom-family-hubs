"use client";

import React, { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, limit } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  CheckCircle2, 
  Zap, 
  ArrowRight,
  Waypoints,
  Loader2,
  Users,
  Home,
  ChevronDown,
  Flame,
  Heart,
  User,
  Circle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";

/**
 * SCREEN 8: MY JOURNEY
 * 11-Stage vertical timeline matching the institutional blueprint.
 */
export default function VisitorJourneyRoadmap() {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useUser();
  const firestore = useFirestore();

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
    </div>
  );

  const currentStageId = visitor?.currentJourneyStage || "REGISTERED";
  const stages = JOURNEY_STAGES.map(s => {
    const visitorStage = visitor?.journey?.find((vs: any) => vs.id === s.id);
    return {
      ...s,
      status: visitorStage?.status || "PENDING",
      completedAt: visitorStage?.completedAt
    };
  });

  const currentStageIdx = stages.findIndex((s: any) => s.id === currentStageId);
  const completedCount = stages.filter((s: any) => s.status === "COMPLETED").length;
  const progressPercent = Math.round((completedCount / stages.length) * 100);

  const handleExecuteAction = (id: string) => {
    const href = getStageAction(id);
    router.push(href);
  };

  const currentPath = (href: string) => pathname === href;

  return (
    <div className="max-w-xl mx-auto space-y-10 animate-fade-in pb-32 px-4 pt-6">
      <header className="flex items-center justify-between">
        <div className="h-10 w-10 bg-slate-50 rounded-full flex items-center justify-center">
           <ChevronLeft className="h-6 w-6 text-slate-400" />
        </div>
        <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center p-1.5">
               <Users className="h-full w-auto text-primary" />
            </div>
            <span className="font-headline text-sm font-black uppercase italic text-slate-900">My Journey</span>
        </div>
        <div className="w-10" />
      </header>

      <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 shadow-2xl relative overflow-hidden group border-t-8 border-accent">
         <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-1000">
           <Zap className="h-48 w-48 text-accent" />
         </div>
         <div className="relative z-10 space-y-10">
            <div className="space-y-6">
               <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-accent tracking-[0.4em]">Current Objective</span>
                  <h3 className="text-3xl font-black uppercase italic leading-none truncate">
                    {stages[currentStageIdx]?.label || "Alignment"}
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
            <Button 
              onClick={() => handleExecuteAction(currentStageId)}
              className="h-16 px-10 bg-[#ff8c00] hover:bg-[#e67e00] text-white rounded-full font-black uppercase italic text-[11px] shadow-2xl transition-all w-full flex items-center justify-center gap-3"
            >
              CONTINUE JOURNEY <ArrowRight className="h-5 w-5" />
            </Button>
         </div>
      </Card>

      {/* VERTICAL TIMELINE GRID */}
      <div className="space-y-2 relative">
        <div className="absolute left-[20px] top-10 bottom-10 w-0.5 bg-slate-100" />
        
        {stages.map((stage: any, idx: number) => {
          const isDone = stage.status === "COMPLETED";
          const isCurrent = stage.id === currentStageId;
          const isExpanded = expandedStage === stage.id;

          return (
            <div key={stage.id} className="relative pl-12 transition-all duration-500">
              {/* NODE ICON */}
              <div className={cn(
                "absolute left-2.5 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full flex items-center justify-center z-20 transition-all duration-500",
                isDone ? "bg-emerald-500 text-white" : isCurrent ? "bg-[#ff8c00] ring-4 ring-[#ff8c00]/10" : "bg-white border-4 border-slate-100"
              )}>
                {isDone && <CheckCircle2 className="h-3 w-3" />}
              </div>

              <div 
                className={cn(
                  "p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all",
                  isCurrent ? "bg-blue-50/50" : "bg-transparent hover:bg-slate-50"
                )}
                onClick={() => setExpandedStage(isExpanded ? null : stage.id)}
              >
                <div className="flex flex-col min-w-0 flex-1">
                   <h4 className={cn(
                     "text-sm font-black uppercase italic leading-none truncate",
                     isDone ? "text-emerald-700" : isCurrent ? "text-[#0047ab]" : "text-slate-400"
                   )}>
                     {idx + 1 < 10 ? `0${idx + 1}` : idx + 1} {stage.label.toUpperCase()}
                   </h4>
                   {isDone && (
                      <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest mt-1">Completed</span>
                   )}
                </div>
                <ChevronDown className={cn("h-4 w-4 text-slate-300 transition-transform", isExpanded && "rotate-180")} />
              </div>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pb-6 pt-2 pl-4 space-y-4">
                       <p className="text-[10px] text-slate-500 italic leading-relaxed">
                          <AutoTranslate>{STAGE_DETAILS[stage.id]?.description || "Coordinate with your care team to complete this segment."}</AutoTranslate>
                       </p>
                       {isCurrent && (
                          <Button onClick={() => handleExecuteAction(stage.id)} size="sm" className="h-8 rounded-lg bg-[#0047ab] text-white font-black uppercase text-[8px]">
                             Execute Action
                          </Button>
                       )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 h-24 flex items-center justify-around px-8 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] rounded-t-[2.5rem]">
         {[
           { icon: Home, label: "Home", href: "/dashboard/visitor-centre" },
           { icon: Waypoints, label: "Journey", href: "/dashboard/visitor-centre/journey" },
           { icon: Heart, label: "Prayer", href: "/dashboard/prayer-wall" },
           { icon: Users, label: "Family Hub", href: "/dashboard/hubs" },
           { icon: User, label: "Profile", href: "/dashboard/profile" }
         ].map((t) => (
           <button key={t.label} onClick={() => router.push(t.href)} className={cn("flex flex-col items-center gap-1.5 transition-all duration-300", currentPath(t.href) ? "text-[#0047ab] scale-110" : "text-slate-300")}>
              <t.icon className={cn("h-6 w-6", currentPath(t.href) && "fill-[#0047ab]")} />
              <span className="text-[8px] font-black uppercase tracking-widest">{t.label}</span>
           </button>
         ))}
      </nav>
    </div>
  );
}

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
  "REGISTERED": { description: "Your digital identity is archived in the grid. Welcome to the family." },
  "WELCOMED": { description: "You have received the institutional welcome signal. Check your communications." },
  "CONNECTED": { description: "A Care Worker has been assigned to your sector." },
  "MINISTERED": { description: "Specialized ministry has been authorized and dispatched to you." },
  "PRAYED": { description: "Joint intercessory session completed with the prayer force." },
  "MENTORED": { description: "Aligned with an authorized mentor for mantle transfer." },
  "FOUNDATION": { description: "Enroll in and master the foundations curriculum." },
  "HUB_JOINED": { description: "Locate and join a Family Hub in your territory." },
  "MEMBERSHIP": { description: "Finalize your membership induction at HQ." },
  "SERVING": { description: "Deploy your giftings within a church department." },
  "DEPLOYED": { description: "Operate as a fully deployed Kingdom Representative." }
};

const JOURNEY_STAGES = [
  { id: "REGISTERED", label: "Registered" },
  { id: "WELCOMED", label: "Welcomed" },
  { id: "CONNECTED", label: "Connected" },
  { id: "MINISTERED", label: "Ministered To" },
  { id: "PRAYED", label: "Prayer & Care" },
  { id: "MENTORED", label: "Mentor Assigned" },
  { id: "FOUNDATION", label: "Foundation Class" },
  { id: "HUB_JOINED", label: "Family Hub" },
  { id: "MEMBERSHIP", label: "Membership" },
  { id: "SERVING", label: "Serving" },
  { id: "DEPLOYED", label: "Deployment" }
];

