
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, limit, Timestamp } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  CheckCircle2, 
  Zap, 
  ArrowRight,
  Loader2,
  ChevronDown,
  Heart,
  Home,
  User,
  ShieldCheck,
  Target,
  Sparkles,
  Flame,
  Globe,
  Link as LinkIcon,
  Crown,
  Clock
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { usePerspective } from "@/context/PerspectiveContext";

const JOURNEY_STAGES = [
  { id: "REGISTERED", label: "Registered", icon: User },
  { id: "WELCOMED", label: "Welcomed", icon: Sparkles },
  { id: "CONNECTED", label: "Connected", icon: LinkIcon },
  { id: "MINISTERED", label: "Ministered To", icon: Heart },
  { id: "PRAYED", label: "Prayer & Care", icon: Flame },
  { id: "MENTORED", label: "Mentor Assigned", icon: ShieldCheck },
  { id: "FOUNDATION", label: "Foundation Class", icon: Target },
  { id: "HUB_JOINED", label: "Family Hub", icon: Home },
  { id: "MEMBERSHIP", label: "Membership", icon: Crown },
  { id: "SERVING", label: "Serving", icon: Zap },
  { id: "DEPLOYED", label: "Deployment", icon: Globe }
];

const STAGE_DETAILS: Record<string, { description: string }> = {
  "REGISTERED": { description: "Your digital identity is archived in the grid. Welcome to the family." },
  "WELCOMED": { description: "You have received the institutional welcome signal. Check your communications." },
  "CONNECTED": { description: "A Care Worker has been assigned to your sector." },
  "MINISTERED": { description: "Specialized ministry has been authorized and dispatched to you." },
  "PRAYED": { description: "Joint intercessory session completed with the prayer force." },
  "MENTORED": { description: "Aligned with an authorized mentor for mantle transfer." },
  "FOUNDATION": { description: "Enroll in and master the foundations curriculum." },
  "HUB_JOINED": { description: "Locate and join a Family Hub in your territory." },
  "MEMBERSHIP": { description: "Authorize your permanent alignment with the Kingdom mandate." },
  "SERVING": { description: "Deploy your giftings within a church department." },
  "DEPLOYED": { description: "Operate as a fully deployed Kingdom Representative." }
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
    case "HUB_JOINED": return "/dashboard/visitor-centre/apply";
    case "MEMBERSHIP": return "/dashboard/visitor-centre/apply";
    case "SERVING": return "/dashboard/growth";
    case "DEPLOYED": return "/dashboard/growth";
    default: return "/dashboard";
  }
};

export default function VisitorJourneyRoadmap() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { isEligible } = usePerspective();
  const [expandedStage, setExpandedStage] = useState<string | null>(null);

  const visitorQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "visitors"), where("userId", "==", user.uid), limit(1)) : null,
    [firestore, user]
  );
  const { data: visitors, isLoading } = useCollection(visitorQuery);
  const visitor = visitors?.[0];

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center py-40 gap-4 opacity-20">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </div>
  );

  const currentStageId = visitor?.currentJourneyStage || "REGISTERED";
  const stages = JOURNEY_STAGES.map(s => {
    const visitorStage = visitor?.journey?.find((vs: any) => vs.id === s.id);
    let status = visitorStage?.status || "PENDING";
    
    // Force specific logic for Membership Stage
    if (s.id === "MEMBERSHIP" && isEligible && status === "PENDING") {
      status = "ACTIVE";
    }

    return {
      ...s,
      status,
      completedAt: visitorStage?.completedAt
    };
  });

  const currentStageIdx = stages.findIndex((s: any) => s.id === currentStageId);
  const completedCount = stages.filter((s: any) => s.status === "COMPLETED").length;
  const progressPercent = Math.round((completedCount / stages.length) * 100);

  // Commitment Tracking Logic
  const journeyStart = visitor?.journeyStartedAt instanceof Timestamp 
    ? visitor.journeyStartedAt.toDate() 
    : visitor?.journeyStartedAt ? new Date(visitor.journeyStartedAt) : null;
    
  const diffDays = journeyStart 
    ? Math.floor((new Date().getTime() - journeyStart.getTime()) / (1000 * 60 * 60 * 24)) 
    : 0;
  const commitmentProgress = Math.min(Math.max(0, (diffDays / 30) * 100), 100);

  const handleExecuteAction = (id: string) => {
    const href = getStageAction(id);
    router.push(href);
  };

  return (
    <div className="max-w-xl mx-auto space-y-12 animate-fade-in pb-40 pt-6 px-4">
      <div className="space-y-6">
        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-8 md:p-10 shadow-2xl relative overflow-hidden group border-t-8 border-[#ff8c00]">
           <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform duration-1000">
             <Zap className="h-64 w-64 text-[#ff8c00]" />
           </div>
           <div className="relative z-10 space-y-8">
              <div className="space-y-6">
                 <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase text-[#ff8c00] tracking-[0.6em]">ACTIVE OBJECTIVE</span>
                    <h3 className="text-3xl font-black uppercase italic leading-none tracking-tighter truncate">
                      {isEligible && visitor?.accountType === 'VISITOR' ? 'Membership Dispatch' : (stages[currentStageIdx]?.label || "Alignment")}
                    </h3>
                 </div>
                 <div className="space-y-3">
                    <div className="flex justify-between items-center text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                       <span>Grid Mastery</span>
                       <span className="text-primary">{progressPercent}%</span>
                    </div>
                    <Progress value={progressPercent} className="h-2 bg-white/5" />
                 </div>
              </div>
              <Button 
                onClick={() => handleExecuteAction(isEligible ? 'MEMBERSHIP' : currentStageId)}
                className="h-20 px-12 bg-[#ff8c00] hover:bg-[#e67e00] text-white rounded-full font-black uppercase italic text-xs shadow-2xl transition-all w-full flex items-center justify-center gap-4 group"
              >
                {isEligible ? 'AUTHORIZE MEMBERSHIP' : 'EXECUTE ACTION'} <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-2" />
              </Button>
           </div>
        </Card>

        {/* 30-DAY COMMITMENT TRACKER */}
        {!isEligible && (
          <Card className="rounded-[2rem] border-none bg-amber-500/5 border border-amber-500/10 p-6 space-y-4">
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                   <Clock className="h-4 w-4 text-amber-500" />
                   <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Orientation Mandate</span>
                </div>
                <span className="text-[10px] font-black text-amber-600">{diffDays} / 30 DAYS</span>
             </div>
             <Progress value={commitmentProgress} className="h-1.5 bg-white shadow-inner text-amber-500" />
             <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest text-center">Maintain signal for {30 - diffDays} more days to unlock full citizenship.</p>
          </Card>
        )}
      </div>

      <div className="space-y-4 relative px-4">
        <div className="absolute left-[34px] top-10 bottom-10 w-0.5 bg-slate-100" />
        
        {stages.map((stage: any, idx: number) => {
          const isDone = stage.status === "COMPLETED";
          const isCurrent = stage.id === currentStageId || (stage.id === "MEMBERSHIP" && isEligible);
          const isExpanded = expandedStage === stage.id;
          const Icon = stage.icon;

          return (
            <div key={stage.id} className="relative pl-20 transition-all duration-500">
              <div className={cn(
                "absolute left-0 top-1/2 -translate-y-1/2 h-16 w-16 rounded-[2rem] flex items-center justify-center z-20 transition-all duration-700 shadow-xl",
                isDone ? "bg-emerald-500 text-white" : isCurrent ? "bg-[#ff8c00] ring-8 ring-[#ff8c00]/5 text-white scale-110" : "bg-white border-4 border-slate-50 text-slate-200"
              )}>
                {isDone ? <CheckCircle2 className="h-8 w-8" /> : <Icon className="h-8 w-8" />}
              </div>

              <div 
                className={cn(
                  "p-6 rounded-[2.5rem] flex items-center justify-between cursor-pointer transition-all border",
                  isCurrent ? "bg-blue-50/30 border-[#0047ab]/10" : "bg-transparent border-transparent hover:bg-slate-50"
                )}
                onClick={() => setExpandedStage(isExpanded ? null : stage.id)}
              >
                <div className="flex flex-col min-w-0 flex-1">
                   <h4 className={cn(
                     "text-lg font-black uppercase italic leading-none truncate",
                     isDone ? "text-emerald-700" : isCurrent ? "text-[#0047ab]" : "text-slate-400"
                   )}>
                     {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}. {stage.label}
                   </h4>
                   {isDone && (
                      <span className="text-[8px] font-black text-emerald-500/50 uppercase tracking-widest mt-1.5 flex items-center gap-1.5">
                        <ShieldCheck className="h-3 w-3" /> Mastered
                      </span>
                   )}
                   {stage.id === "MEMBERSHIP" && isEligible && !isDone && (
                     <span className="text-[8px] font-black text-amber-500 uppercase tracking-widest mt-1.5 flex items-center gap-1.5 animate-pulse">
                        <Zap className="h-3 w-3" /> Invitation Active
                     </span>
                   )}
                </div>
                <ChevronDown className={cn("h-5 w-5 text-slate-300 transition-transform duration-500", isExpanded && "rotate-180")} />
              </div>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pb-8 pt-2 pl-6 space-y-6">
                       <p className="text-xs text-slate-500 italic leading-relaxed font-medium">
                          <AutoTranslate>{STAGE_DETAILS[stage.id]?.description || "Coordinate with your care team to complete this segment."}</AutoTranslate>
                       </p>
                       {(isCurrent || (stage.id === "MEMBERSHIP" && isEligible)) && (
                          <Button onClick={() => handleExecuteAction(stage.id)} className="h-11 px-8 rounded-xl bg-[#0047ab] text-white font-black uppercase italic text-[10px] shadow-lg">
                             Process Coordinate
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
    </div>
  );
}
