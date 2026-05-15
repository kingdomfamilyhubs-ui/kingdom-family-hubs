
"use client";

import React, { useEffect } from "react";
import { ChevronLeft, GraduationCap, Loader2, Wifi, MonitorPlay, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { getEmbedUrl } from "@/lib/live";
import { usePersistentSignal } from "@/lib/persistent-signal";
import { LiveChat } from "@/components/live/LiveChat";
import { ScrollArea } from "@/components/ui/scroll-area";

/**
 * Live Training Internal Terminal
 * Dedicated internal broadcast environment for real-time Academy instruction.
 * Professional Standard: Locked top video, scrollable engagement zones.
 */
export default function LiveTrainingTerminal() {
  const router = useRouter();
  const firestore = useFirestore();
  const { setActiveSignal } = usePersistentSignal();

  // Index-Free Protocol: Fetch recent signals and filter for TRAINING targetNetwork client-side
  const trainingQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), orderBy("createdAt", "desc"), limit(20)),
    [firestore]
  );
  const { data: allRawSessions, isLoading } = useCollection(trainingQuery);
  
  const now = new Date();

  // Find the most recent signal explicitly targeting the TRAINING network that hasn't expired
  const activeSession = (allRawSessions || []).find(s => 
    s.targetNetwork === "TRAINING" && 
    s.status === "LIVE" && 
    (s.isPerpetual || !s.expiresAt || new Date(s.expiresAt) > now)
  );

  // Persistent Signal Handover
  useEffect(() => {
    if (activeSession) {
      setActiveSignal({
        id: activeSession.id,
        url: activeSession.externalUrl,
        title: activeSession.title,
        type: 'EXTERNAL',
        targetNetwork: 'TRAINING',
        path: '/dashboard/academy/live'
      });
    }
  }, [activeSession?.id, activeSession?.status, setActiveSignal]);

  return (
    <div className="max-w-full h-[calc(100vh-140px)] flex flex-col gap-8 animate-fade-in pb-20 overflow-hidden">
      <header className="shrink-0 space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px]" onClick={() => router.push('/dashboard/academy')}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back to Academy
          </Button>
          <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">
            Live Instruction Grid
          </Badge>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-emerald-600 font-black uppercase tracking-[0.3em] text-[10px]">
            <GraduationCap className="h-4 w-4" />
            Academy Broadcast
          </div>
          <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 tracking-tighter truncate">Live Training</h2>
        </div>
      </header>

      <section className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-8 px-2 overflow-hidden">
        <div className="lg:col-span-8 flex flex-col h-full overflow-hidden">
          <div className="shrink-0 space-y-6">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3 px-4 py-1.5 bg-emerald-600 text-white rounded-full shadow-lg animate-pulse">
                <Wifi className="h-3.5 w-3.5 text-white shrink-0" />
                <span className="text-[9px] md:text-[11px] font-black uppercase tracking-[0.2em]">
                  {activeSession ? "TRAINING SIGNAL ACTIVE" : "AWAITING INSTRUCTION"}
                </span>
              </div>
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">FORMAT: 16:9 INSTRUCTIONAL</span>
            </div>

            {/* TACTICAL PERSISTENT PLAYER SLOT */}
            <div id="hero-signal-slot" className="rounded-none border-none bg-black shadow-2xl overflow-hidden relative aspect-video border-4 border-[#0b0e14]">
              {isLoading && (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-white">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  <p className="text-[10px] font-black uppercase tracking-[0.4em]">Establishing Link...</p>
                </div>
              )}
              {!isLoading && !activeSession && (
                <div className="w-full h-full flex flex-col items-center justify-center text-center p-12 space-y-8 bg-gradient-to-br from-[#0b0e14] via-[#111827] to-[#0b0e14]">
                   <div className="relative">
                     <div className="h-32 w-32 rounded-[2.5rem] bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                        <MonitorPlay className="h-16 w-16 text-emerald-500 animate-pulse" />
                     </div>
                   </div>
                   <div className="space-y-2">
                     <h3 className="text-2xl font-black uppercase italic text-white leading-none">Standby for Briefing</h3>
                     <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest italic">"No active training signal detected on the grid."</p>
                   </div>
                </div>
              )}
            </div>
          </div>

          <ScrollArea className="flex-1 mt-8">
            <div className="px-2 space-y-6 pb-10">
              {activeSession && (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-500">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-emerald-600 text-white border-none text-[8px] font-black uppercase tracking-widest px-3 py-1">LIVE SESSION</Badge>
                    {activeSession.isPerpetual && <Badge variant="outline" className="text-[8px] font-black border-slate-200 text-slate-400 uppercase">PERPETUAL TRAINING</Badge>}
                  </div>
                  <h4 className="text-xl md:text-2xl font-black uppercase italic leading-none text-slate-900">
                    {activeSession.title}
                  </h4>
                  <p className="text-muted-foreground text-xs font-medium leading-relaxed max-w-2xl italic">
                    "{activeSession.description || 'Instructional intelligence being broadcast live for all students.'}"
                  </p>
                </div>
              )}
              
              <div className="pt-6 border-t border-slate-100 flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Authorized Training Signal Verified</span>
              </div>
            </div>
          </ScrollArea>
        </div>

        <div className="lg:col-span-4 h-full overflow-hidden">
          {activeSession ? (
            <LiveChat sessionId={activeSession.id} />
          ) : (
            <Card className="h-full rounded-[2.5rem] bg-slate-100 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-12 text-center gap-6">
              <Loader2 className="h-8 w-8 text-slate-300 animate-spin" />
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Awaiting classroom comms sync.</p>
            </Card>
          )}
        </div>
      </section>
    </div>
  );
}
