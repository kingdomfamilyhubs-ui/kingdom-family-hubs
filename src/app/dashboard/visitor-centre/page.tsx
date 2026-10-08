"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, where, orderBy, limit, doc } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  UserPlus, 
  MapPin, 
  Heart, 
  Zap, 
  ChevronRight, 
  Users, 
  BookOpen, 
  History, 
  ShieldCheck, 
  MessageSquare,
  Flame,
  Globe,
  Waypoints,
  Sparkles,
  Loader2,
  Calendar,
  Home,
  ArrowRight,
  Crown,
  CheckCircle2,
  Shield,
  UserCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { JOURNEY_STAGES } from "@/lib/visitor-centre";
import { useResolvedMedia } from "@/lib/media-vault";

const QUICK_ACTIONS = [
  { id: "PRAYER", label: "Request Prayer", href: "/dashboard/prayer-wall", icon: Flame, color: "bg-red-500" },
  { id: "MINISTRY", label: "Request Ministry", href: "/dashboard/visitor-centre/ministry", icon: Heart, color: "bg-rose-500" },
  { id: "MENTOR", label: "My Mentor", href: "/dashboard/mentorship", icon: UserCheck, color: "bg-primary" },
  { id: "FOUNDATION", label: "Foundation Class", href: "/dashboard/visitor-centre/foundation", icon: BookOpen, color: "bg-indigo-600" },
  { id: "HUBS", label: "Find a Family Hub", href: "/dashboard/hubs", icon: MapPin, color: "bg-emerald-500" },
  { id: "FOLLOWUP", label: "Follow-Up", href: "/dashboard/visitor-centre/follow-up", icon: Zap, color: "bg-amber-500" }
];

function VisitorCoverSignal({ src, className }: { src?: string, className?: string }) {
  const resolved = useResolvedMedia(src || "visitor-centre-hero");
  return (
    <div className={cn("absolute inset-0 z-0", className)}>
      <img 
        src={resolved || "https://picsum.photos/seed/visitor_centre/1200/400"} 
        alt="Visitor Banner" 
        className="w-full h-full object-cover opacity-30" 
        data-ai-hint="church community"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b0e14]/60 to-[#0b0e14]" />
    </div>
  );
}

export default function VisitorCentreHome() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  
  const visitorQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "visitors"), where("userId", "==", user.uid), limit(1)) : null,
    [firestore, user]
  );
  const { data: visitors, isLoading } = useCollection(visitorQuery);
  const activeVisitor = visitors?.[0];

  const foundationRef = useMemoFirebase(() => 
    user ? doc(firestore, "foundationProgress", user.uid) : null,
    [firestore, user]
  );
  const { data: foundationProgress } = useDoc(foundationRef);

  const landingSettingsRef = useMemoFirebase(() => doc(firestore, "settings", "landing"), [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);

  if (isLoading) return <div className="p-40 text-center"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary opacity-20" /></div>;

  const displayName = activeVisitor?.firstName || user?.displayName?.split(' ')[0] || "Citizen";

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-6 px-2">
        <div className="relative rounded-[2.5rem] overflow-hidden bg-[#0b0e14] text-white p-8 md:p-12 shadow-2xl border-t-4 border-primary">
          <VisitorCoverSignal src={landingSettings?.visitorHeroImageUrl} />
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-4 min-w-0 flex-1">
              <div className="flex items-center gap-3">
                <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase tracking-[0.3em] px-4 py-1.5 rounded-full">Visitor Centre HQ</Badge>
                <div className="flex items-center gap-1 text-emerald-500 animate-pulse">
                  <ShieldCheck className="h-3 w-3" />
                  <span className="text-[8px] font-black uppercase">Care Protocol Active</span>
                </div>
              </div>
              <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-white tracking-tighter">
                Welcome, {displayName}
              </h2>
              <p className="text-slate-400 text-sm font-medium italic max-w-2xl leading-relaxed">
                "You are not just a visitor. You are welcome here, and we are excited to walk with you through your spiritual journey."
              </p>
            </div>

            {!activeVisitor && (
              <Button 
                onClick={() => router.push('/dashboard/visitor-centre/register')}
                className="h-16 px-10 bg-white text-black hover:bg-slate-100 rounded-2xl font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 shrink-0"
              >
                <UserPlus className="h-5 w-5 mr-3 text-primary" />
                Register Visit
              </Button>
            )}
          </div>
        </div>
      </header>

      <section className="px-1 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-8 md:p-12 relative overflow-hidden border border-slate-100 group">
             <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
               <Waypoints className="h-64 w-64 text-primary" />
             </div>
             
             <div className="relative z-10 space-y-10">
                <div className="flex items-center justify-between">
                   <h3 className="text-2xl font-black uppercase italic text-slate-900">Your Journey</h3>
                   <Button variant="ghost" onClick={() => router.push('/dashboard/visitor-centre/journey')} className="text-[9px] font-black uppercase tracking-widest text-primary gap-2">
                     Detailed Roadmap <ArrowRight className="h-3 w-3" />
                   </Button>
                </div>

                {!activeVisitor ? (
                  <div className="py-12 text-center space-y-6">
                    <p className="text-slate-400 font-medium italic leading-relaxed">"Initialize your journey by registering your first visit with our care team."</p>
                    <Button onClick={() => router.push('/dashboard/visitor-centre/register')} variant="outline" className="h-12 border-2 rounded-xl uppercase font-black text-[10px]">Start Journey Protocol</Button>
                  </div>
                ) : (
                  <div className="space-y-10">
                    <div className="flex justify-between gap-2 overflow-x-auto pb-4 scrollbar-hide">
                       {JOURNEY_STAGES.slice(0, 6).map((stage) => {
                         const currentStage = activeVisitor.journey?.find((s: any) => s.id === stage.id);
                         const isDone = currentStage?.status === "COMPLETED";
                         const isCurrent = activeVisitor.currentJourneyStage === stage.id;

                         return (
                           <div key={stage.id} className="flex flex-col items-center gap-3 min-w-[100px]">
                              <div className={cn(
                                "h-12 w-12 rounded-2xl flex items-center justify-center transition-all",
                                isDone ? "bg-emerald-50 text-white" : isCurrent ? "bg-primary text-white animate-pulse" : "bg-slate-100 text-slate-300"
                              )}>
                                {isDone ? <CheckCircle2 className="h-6 w-6" /> : <Shield className="h-6 w-6" />}
                              </div>
                              <span className={cn(
                                "text-[8px] font-black uppercase tracking-widest text-center",
                                isDone || isCurrent ? "text-slate-900" : "text-slate-300"
                              )}>{stage.label}</span>
                           </div>
                         );
                       })}
                    </div>

                    <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6 shadow-inner">
                       <div className="flex items-center gap-6">
                          <div className="h-14 w-14 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm"><Zap className="h-7 w-7" /></div>
                          <div className="space-y-1">
                             <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em]">Current Objective</span>
                             <p className="text-xl font-black italic text-slate-900 uppercase">
                               {activeVisitor.journey?.find((s: any) => s.status === "PENDING")?.label || "Mission Complete"}
                             </p>
                          </div>
                       </div>
                       <Button onClick={() => router.push('/dashboard/visitor-centre/journey')} className="h-12 px-8 bg-[#0b0e14] text-white rounded-xl font-black uppercase text-[10px] shadow-lg">Execute Next Step</Button>
                    </div>
                  </div>
                )}
             </div>
          </Card>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
             {QUICK_ACTIONS.map(action => (
               <Card 
                 key={action.id} 
                 className="rounded-[2.5rem] border-none bg-white shadow-md hover:shadow-2xl transition-all cursor-pointer group p-8 border border-slate-50 flex flex-col items-center text-center gap-4 h-full"
                 onClick={() => router.push(action.href)}
               >
                  <div className={cn("h-14 w-14 rounded-3xl flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-transform", action.color)}>
                     {action.id === 'FOUNDATION' && foundationProgress?.progress > 0 ? (
                       <div className="relative">
                          <action.icon className="h-7 w-7" />
                          <div className="absolute -top-1 -right-1 h-3 w-3 bg-white rounded-full flex items-center justify-center">
                            <div className="h-1.5 w-1.5 bg-emerald-500 rounded-full" />
                          </div>
                       </div>
                     ) : <action.icon className="h-7 w-7" />}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-[11px] font-black uppercase italic text-slate-900 leading-tight">{action.label}</h4>
                    {action.id === 'FOUNDATION' && foundationProgress?.progress > 0 && (
                      <p className="text-[7px] font-black text-emerald-600 uppercase tracking-widest">{foundationProgress.progress}% Complete</p>
                    )}
                  </div>
               </Card>
             ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
           <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 shadow-2xl relative overflow-hidden group border-t-4 border-accent">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform"><Crown className="h-32 w-32" /></div>
              <div className="relative z-10 space-y-8">
                <div className="space-y-2">
                   <span className="text-[9px] font-black uppercase text-accent tracking-[0.4em]">Global Connect</span>
                   <h3 className="text-2xl font-black uppercase italic">International Hub</h3>
                </div>
                <p className="text-xs font-medium text-slate-400 leading-relaxed italic">"Visiting from another nation? Establish your international signal for specialized coordination."</p>
                <Button onClick={() => router.push('/dashboard/visitor-centre/international')} variant="ghost" className="p-0 h-auto text-white font-black uppercase text-[10px] tracking-widest border-b border-white/20 rounded-none pb-1 hover:text-accent">
                   Register Global Visit <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
           </Card>

           <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-8 border border-slate-100">
              <div className="flex items-center justify-between">
                 <h4 className="text-xl font-black uppercase italic flex items-center gap-3"><History className="h-6 w-6 text-primary" /> Care Signal</h4>
                 <MessageSquare className="h-5 w-5 text-slate-100" />
              </div>
              
              <div className="space-y-4">
                 <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col items-center text-center gap-2">
                    <Users className="h-5 w-5 text-primary mb-1" />
                    <span className="text-xs font-black uppercase italic text-slate-900">Your Care Team</span>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Awaiting Assignment</p>
                 </div>
                 <Button onClick={() => router.push('/dashboard/visitor-centre/ministry')} className="w-full h-14 bg-primary text-white hover:bg-black rounded-2xl font-black uppercase text-[10px] shadow-lg">Contact Care Unit</Button>
              </div>
           </Card>

           <Card className="rounded-[3rem] border-none bg-accent/5 p-8 border-2 border-dashed border-accent/20">
             <div className="flex flex-col items-center text-center space-y-4">
               <ShieldCheck className="h-8 w-8 text-accent" />
               <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed">"Every visitor is a strategic seed for Kingdom expansion. We are committed to your total fruitfulness."</p>
               <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.4em]">HQ MANDATE 2026</span>
             </div>
           </Card>
        </div>
      </section>
    </div>
  );
}
