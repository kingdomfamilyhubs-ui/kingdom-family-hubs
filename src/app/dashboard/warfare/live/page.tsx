"use client";

import React from "react";
import { ChevronLeft, Swords, Loader2, Wifi, MonitorPlay, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { getEmbedUrl } from "@/lib/live";

/**
 * Warfare Live Briefing Terminal
 * Dedicated internal broadcast environment for real-time Spiritual Warfare instruction.
 * Professional Standard: 16:9, non-clickable, non-scrollable, auto-playing.
 */
export default function WarfareLiveTerminal() {
  const router = useRouter();
  const firestore = useFirestore();

  // Index-Free Protocol: Fetch recent signals and filter for TRAINING targetNetwork client-side
  const trainingQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), orderBy("createdAt", "desc"), limit(20)),
    [firestore]
  );
  const { data: allRawSessions, isLoading } = useCollection(trainingQuery);
  
  const now = new Date();

  // Find the most recent signal explicitly targeting the TRAINING (Warfare) network that hasn't expired
  const activeSession = (allRawSessions || []).find(s => 
    s.targetNetwork === "TRAINING" && 
    s.status === "LIVE" && 
    (s.isPerpetual || !s.expiresAt || new Date(s.expiresAt) > now)
  );

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px]" onClick={() => router.push('/dashboard/warfare')}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back to Warfare Grounds
          </Button>
          <Badge className="bg-red-600 text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">
            Warfare Satellite Feed
          </Badge>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Swords className="h-4 w-4" />
            Live Command Briefing
          </div>
          <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Warfare Training</h2>
        </div>
      </header>

      <section className="space-y-6 px-2">
        {/* Status briefing on top */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3 px-4 py-1.5 bg-red-600 text-white rounded-full shadow-lg animate-pulse">
            <Wifi className="h-3.5 w-3.5 text-white shrink-0" />
            <span className="text-[9px] md:text-[11px] font-black uppercase tracking-[0.2em]">
              {activeSession ? "WARFARE SIGNAL ACTIVE" : "COMMAND HUB STANDBY"}
            </span>
          </div>
          <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">FORMAT: 16:9 TACTICAL</span>
        </div>

        {/* Cinematic Video Player - Non-Clickable & Non-Scrollable */}
        <Card className="rounded-none border-none bg-black shadow-2xl overflow-hidden relative aspect-video border-4 border-[#0b0e14]">
          {isLoading ? (
            <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-white">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em]">Establishing Link...</p>
            </div>
          ) : activeSession ? (
            <div className="relative w-full h-full overflow-hidden">
              <iframe 
                key={activeSession.id + activeSession.externalUrl}
                src={getEmbedUrl(activeSession.externalUrl)} 
                className="w-full h-full border-none pointer-events-none"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                scrolling="no"
              />
              {/* Institutional Shield Overlay: Prevents all interaction */}
              <div className="absolute inset-0 z-50 bg-transparent cursor-default" />
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-center p-12 space-y-8 bg-gradient-to-br from-[#0b0e14] via-[#111827] to-[#0b0e14]">
               <div className="relative">
                 <div className="h-32 w-32 rounded-[2.5rem] bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                    <MonitorPlay className="h-16 w-16 text-red-500 animate-pulse" />
                 </div>
               </div>
               <div className="space-y-2">
                 <h3 className="text-2xl font-black uppercase italic text-white leading-none">Awaiting Tactical Signal</h3>
                 <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest italic">"No active warfare training detected on the grid."</p>
               </div>
            </div>
          )}
        </Card>

        {/* Intelligence Briefing Area */}
        <div className="px-2 space-y-4">
          {activeSession && (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-500">
              <div className="flex items-center gap-2">
                <Badge className="bg-red-600 text-white border-none text-[8px] font-black uppercase tracking-widest px-3 py-1">LIVE MISSION</Badge>
                {activeSession.isPerpetual && <Badge variant="outline" className="text-[8px] font-black border-slate-200 text-slate-400 uppercase">PERPETUAL SIGNAL</Badge>}
              </div>
              <h4 className="text-xl md:text-2xl font-black uppercase italic leading-none text-slate-900">
                {activeSession.title}
              </h4>
              <p className="text-muted-foreground text-xs font-medium leading-relaxed max-w-2xl italic">
                "{activeSession.description || 'Live warfare training signal active. Synchronize your mantle and standby for instructions.'}"
              </p>
            </div>
          )}
          
          <div className="pt-6 border-t border-slate-100 flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Authorized Command Signal Verified</span>
          </div>
        </div>
      </section>
    </div>
  );
}
