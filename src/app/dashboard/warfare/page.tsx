
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Swords, 
  Shield, 
  Zap, 
  ChevronRight, 
  Flame, 
  Target, 
  Radar, 
  Activity,
  Network,
  Cpu,
  ShieldCheck,
  Signal,
  ArrowUpRight,
  TrendingUp,
  AlertCircle,
  Wifi,
  Loader2,
  ArrowRight,
  Megaphone,
  History,
  FileText,
  Lock,
  Globe,
  Settings,
  Edit3
} from "lucide-react";
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from "@/firebase";
import { collection, query, where, limit, orderBy, doc } from "firebase/firestore";
import { cn } from "@/lib/utils";
import { WARFARE_DATA } from "@/lib/warfare-content";
import { motion } from "framer-motion";
import { AutoTranslate } from "@/components/auto-translate";
import { ScrollArea } from "@/components/ui/scroll-area";

/**
 * Tactical Signal Detection Banner
 */
function LiveWarfareAlerter() {
  const firestore = useFirestore();
  const router = useRouter();
  
  const liveSessionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), where("targetNetwork", "==", "TRAINING"), where("status", "==", "LIVE"), limit(1)),
    [firestore]
  );
  const { data: liveSessions } = useCollection(liveSessionsQuery);

  if (!liveSessions || liveSessions.length === 0) return null;

  const session = liveSessions[0];

  return (
    <motion.div 
      initial={{ scale: 0.95, opacity: 0, y: -20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      className="w-full max-w-2xl mb-12"
    >
      <Card className="bg-red-600/5 border-2 border-red-600/20 rounded-[2.5rem] overflow-hidden backdrop-blur-xl relative group transition-all hover:border-red-600/40 shadow-[0_20px_50px_-10px_rgba(220,38,38,0.1)]">
        <div className="absolute inset-0 bg-gradient-to-r from-red-600/10 via-transparent to-transparent pointer-events-none" />
        
        <CardContent className="p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-8 relative z-10">
          <div className="flex items-center gap-6 w-full sm:w-auto">
            <div className="relative shrink-0">
              <div className="h-16 w-16 rounded-[1.8rem] bg-red-600 flex items-center justify-center shadow-[0_0_30px_rgba(220,38,38,0.4)] animate-pulse">
                <Wifi className="h-8 w-8 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 h-5 w-5 bg-white rounded-full flex items-center justify-center border-2 border-red-600">
                <div className="h-2 w-2 bg-red-600 rounded-full animate-ping" />
              </div>
            </div>
            
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase text-red-500 tracking-[0.4em]">Signal Detected</span>
              </div>
              <h4 className="text-xl md:text-2xl font-black uppercase italic text-slate-900 leading-none truncate w-full">
                <AutoTranslate>{session.title}</AutoTranslate>
              </h4>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Authorized Command Briefing in Progress</p>
            </div>
          </div>

          <Button 
            onClick={() => router.push('/dashboard/warfare/live')}
            className="w-full sm:w-auto h-16 px-10 bg-[#0b0e14] text-white hover:bg-black rounded-2xl font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95 border-none group/btn"
          >
            Enter Briefing <ArrowRight className="ml-2 h-4 w-4 text-primary transition-transform group-hover/btn:translate-x-1" />
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/**
 * Spiritual Warfare Command Hub - Elite Grade
 */
export default function WarfareTrainingHub() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const globalBriefingsQuery = useMemoFirebase(() => 
    query(
      collection(firestore, "warfare_briefings"), 
      where("sectorId", "==", "GLOBAL"),
      orderBy("createdAt", "desc"),
      limit(5)
    ),
    [firestore]
  );
  const { data: globalBriefings } = useCollection(globalBriefingsQuery);

  const isAdmin = ["High Command", "Coordinator", "Admin"].includes(profile?.roleId || "");

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-8 px-2 relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-[0_0_20px_rgba(30,41,59,0.5)]">
                <Swords className="h-5 w-5" />
              </div>
              <Badge className="bg-red-600 text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full animate-pulse shadow-xl shadow-red-600/20">
                Threat Status: CRITICAL
              </Badge>
            </div>
            <h2 className="text-4xl md:text-8xl font-black italic uppercase leading-[0.85] text-slate-900 tracking-tighter">
              Warfare <br /> <span className="text-primary">Grounds</span>
            </h2>
            <p className="text-muted-foreground text-sm md:text-lg font-medium leading-relaxed max-w-xl italic">
              "Raising a force to dominate the grid and neutralize dark spiritual coordinates."
            </p>
          </div>

          <div className="flex flex-col items-center gap-4">
            {isAdmin && (
              <Button 
                onClick={() => router.push('/dashboard/admin/warfare')}
                className="h-14 px-8 bg-[#0b0e14] text-white hover:bg-black rounded-2xl font-black uppercase text-[10px] shadow-2xl flex items-center gap-3 transition-all"
              >
                <Edit3 className="h-4 w-4 text-primary" />
                Dispatch Article
              </Button>
            )}
            {/* ADVANCED RADAR WIDGET */}
            <div className="hidden lg:flex flex-col items-center justify-center p-8 bg-[#0b0e14] rounded-[3rem] shadow-2xl relative overflow-hidden group border border-white/5 w-64 h-64">
               <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(30,108,49,0.1)_0%,transparent_70%)]" />
               <div className="relative w-full h-full flex items-center justify-center">
                  <div className="absolute inset-0 border-2 border-primary/20 rounded-full animate-ping" />
                  <div className="absolute inset-4 border border-primary/10 rounded-full" />
                  <div className="absolute inset-10 border border-primary/5 rounded-full" />
                  <svg viewBox="0 0 100 100" className="w-full h-full absolute rotate-0 animate-spin-slow opacity-20">
                     <line x1="50" x2="50" y2="0" stroke="hsl(var(--primary))" strokeWidth="1" />
                     <path d="M50 0 A50 50 0 0 1 100 50" fill="hsl(var(--primary))" opacity="0.2" />
                  </svg>
                  <div className="relative z-10 flex flex-col items-center gap-2">
                     <Radar className="h-8 w-8 text-primary animate-pulse" />
                     <span className="text-[7px] font-black uppercase text-primary tracking-[0.4em]">Grid Scan</span>
                     <span className="text-[6px] font-bold text-slate-500 uppercase tracking-widest">Sector: 260</span>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </header>

      <div className="px-2 flex justify-center">
        <LiveWarfareAlerter />
      </div>

      <section className="px-2">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 space-y-6 relative overflow-hidden group border border-slate-50">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><TrendingUp className="h-20 w-20 text-blue-500" /></div>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-600">
                <Signal className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Eagle Force</h4>
                <p className="text-xl font-black italic text-slate-900">92% READINESS</p>
              </div>
            </div>
            <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
               <div className="h-full bg-blue-500 w-[92%] shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
            </div>
          </Card>
          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 space-y-6 relative overflow-hidden group border border-slate-50">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><Activity className="h-20 w-20 text-amber-500" /></div>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-600">
                <Target className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Lion Force</h4>
                <p className="text-xl font-black italic text-slate-900">98% READINESS</p>
              </div>
            </div>
            <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
               <div className="h-full bg-amber-500 w-[98%] shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
            </div>
          </Card>
          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 space-y-6 relative overflow-hidden group border border-slate-50">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><ShieldCheck className="h-20 w-20 text-cyan-600" /></div>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-600">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Marine Force</h4>
                <p className="text-xl font-black italic text-slate-900">85% READINESS</p>
              </div>
            </div>
            <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
               <div className="h-full bg-cyan-600 w-[85%] shadow-[0_0_10px_rgba(8,145,178,0.5)]" />
            </div>
          </Card>
        </div>
      </section>

      {/* COMMAND INTELLIGENCE FEED */}
      {globalBriefings && globalBriefings.length > 0 && (
        <section className="px-2 space-y-8">
           <div className="flex items-center gap-3 px-4">
             <Megaphone className="h-6 w-6 text-red-500 animate-pulse" />
             <h3 className="text-xl font-black uppercase italic text-slate-900">Command Intelligence</h3>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {globalBriefings.map((brief) => (
                <Card key={brief.id} className="rounded-[3rem] border-none bg-white shadow-xl overflow-hidden group border-t-4 border-primary">
                  <CardContent className="p-8 space-y-4">
                    <div className="flex justify-between items-start">
                      <Badge className="bg-primary text-white font-black text-[8px] uppercase tracking-widest">GLOBAL BRIEFING</Badge>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{brief.createdAt?.toDate?.()?.toLocaleDateString()}</span>
                    </div>
                    <h5 className="text-xl font-black uppercase italic text-slate-900 truncate">
                      <AutoTranslate>{brief.title}</AutoTranslate>
                    </h5>
                    <p className="text-sm text-slate-500 leading-relaxed font-medium italic line-clamp-3">
                      "<AutoTranslate>{brief.content}</AutoTranslate>"
                    </p>
                    <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                       <span className="text-[8px] font-black uppercase text-slate-400">Classification: {brief.classification}</span>
                       <Button variant="ghost" className="p-0 h-auto text-primary font-black uppercase text-[9px]">Open Detail <ChevronRight className="h-3 w-3 ml-1" /></Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
           </div>
        </section>
      )}

      {/* SECTOR MOBILIZATION GRID */}
      <section className="px-2 space-y-8">
        <div className="flex items-center justify-between px-2">
           <div className="flex items-center gap-3">
             <Network className="h-6 w-6 text-primary" />
             <h3 className="text-2xl font-black uppercase italic text-slate-900">Active Sectors</h3>
           </div>
           <Badge variant="ghost" className="text-[8px] font-black uppercase tracking-widest text-slate-400">Sector Status: DISPATCHING</Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {Object.values(WARFARE_DATA).map((force, idx) => (
            <motion.div
              key={force.id}
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.6 }}
              whileHover={{ y: -10 }}
            >
              <Card 
                className="rounded-[4rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden flex flex-col group h-full relative cursor-pointer border-t-2 border-white/5"
                onClick={() => router.push(`/dashboard/warfare/${force.id}`)}
              >
                <div className={cn("absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity", force.color)} />
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-transparent via-white/20 to-transparent" />

                <CardHeader className="p-10 pb-6 relative z-10">
                  <div className="flex justify-between items-start mb-8">
                    <div className={cn("h-20 w-20 rounded-[2.2rem] flex items-center justify-center text-white shadow-2xl group-hover:scale-110 transition-transform duration-500", force.color, force.glowColor)}>
                      <force.icon className="h-10 w-10" />
                    </div>
                    <div className="flex flex-col items-end gap-2">
                       <Badge className="bg-white text-black border-none font-black text-[8px] uppercase tracking-widest px-4 py-1.5 rounded-full">{force.force} SIGNAL</Badge>
                       <div className="flex gap-1">
                          {[...Array(3)].map((_, i) => <div key={i} className={cn("h-1 w-4 rounded-full", i < (idx + 1) ? 'bg-primary' : 'bg-white/10')} />)}
                       </div>
                    </div>
                  </div>
                  <CardTitle className="text-3xl font-black uppercase italic leading-none group-hover:text-primary transition-colors tracking-tighter">
                    <AutoTranslate>{force.title}</AutoTranslate>
                  </CardTitle>
                </CardHeader>

                <CardContent className="px-10 flex-1 space-y-8 relative z-10">
                  <p className="text-sm text-slate-400 font-medium italic leading-relaxed line-clamp-2">
                    "<AutoTranslate>{force.description}</AutoTranslate>"
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/5">
                    <div className="space-y-1">
                       <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest">Primary Objective</span>
                       <p className="text-[9px] font-bold text-white uppercase truncate"><AutoTranslate>{force.target.split(' (')[0]}</AutoTranslate></p>
                    </div>
                    <div className="space-y-1 text-right">
                       <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest">Force Index</span>
                       <p className="text-[9px] font-bold text-primary uppercase">{force.specs.forceStrength}/100</p>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="p-10 pt-0 relative z-10">
                  <Button className="w-full h-16 bg-white text-black hover:bg-primary hover:text-white rounded-[1.8rem] font-black uppercase italic text-[11px] shadow-2xl group/btn transition-all duration-500">
                    Synchronize Mantle
                    <ArrowUpRight className="ml-2 h-5 w-5 transition-transform group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1" />
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <Card className="rounded-[4rem] border-none bg-primary text-white p-12 md:p-24 overflow-hidden relative mx-2 shadow-2xl group border-l-8 border-accent">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <Shield className="h-[600px] w-[600px] text-accent" />
        </div>
        
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-16 relative z-10">
          <div className="space-y-10 flex-1">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-3 bg-white/10 px-6 py-2 rounded-full border border-white/20">
                 <ShieldCheck className="h-5 w-5 text-accent" />
                 <span className="text-[10px] font-black uppercase tracking-[0.4em]">Global Command Protocol</span>
              </div>
              <h3 className="text-4xl md:text-7xl font-black uppercase italic leading-[0.9] tracking-tighter">The Unshakeable <br /> Armor</h3>
              <p className="text-white/70 text-lg md:text-xl font-medium leading-relaxed italic border-l-4 border-accent/20 pl-8">
                <AutoTranslate>"We wrestle not against flesh and blood, but against principalities, powers, and spiritual wickedness in high places. This training ground is your furnace of preparation."</AutoTranslate>
              </p>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
               <div className="space-y-2">
                  <Cpu className="h-5 w-5 text-accent" />
                  <span className="text-[9px] font-black uppercase text-white/40 block tracking-widest">Hardware</span>
                  <p className="text-xs font-bold uppercase italic">Full Armor Set</p>
               </div>
               <div className="space-y-2">
                  <Zap className="h-5 w-5 text-accent" />
                  <span className="text-[9px] font-black uppercase text-white/40 block tracking-widest">Power Source</span>
                  <p className="text-xs font-bold uppercase italic">Holy Spirit</p>
               </div>
               <div className="space-y-2 hidden sm:block">
                  <AlertCircle className="h-5 w-5 text-accent" />
                  <span className="text-[9px] font-black uppercase text-white/40 block tracking-widest">Alert Level</span>
                  <p className="text-xs font-bold uppercase italic">Condition Red</p>
               </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 w-full md:w-auto shrink-0">
            <Button 
              className="h-20 px-16 bg-white text-primary hover:bg-accent hover:text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95 border-none"
              onClick={() => router.push('/dashboard/mandate')}
            >
              Review Global Mandate
              <ChevronRight className="ml-3 h-5 w-5" />
            </Button>
            <p className="text-[8px] font-black text-white/20 text-center uppercase tracking-[0.5em]">Verified Authorization Req.</p>
          </div>
        </div>
      </Card>

      <style jsx global>{`
        @keyframes dash {
          to { stroke-dashoffset: -1000; }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 12s linear infinite;
        }
      `}</style>
    </div>
  );
}
