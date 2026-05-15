
"use client";

import React, { useEffect } from "react";
import { ChevronLeft, Tv, Loader2, Wifi, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { usePersistentSignal } from "@/lib/persistent-signal";
import { LiveChat } from "@/components/live/LiveChat";
import { ScrollArea } from "@/components/ui/scroll-area";

/**
 * Royal Life TV Internal Terminal
 * Dedicated internal broadcast environment to ensure uninterrupted prophetic signal.
 * Optimized with fixed video and scrollable engagement.
 */
export default function RoyalLifeTV() {
  const router = useRouter();
  const firestore = useFirestore();
  const { setActiveSignal } = usePersistentSignal();

  const tvQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), orderBy("createdAt", "desc"), limit(20)),
    [firestore]
  );
  const { data: allRawSessions, isLoading } = useCollection(tvQuery);
  
  const now = new Date();

  const activeSession = (allRawSessions || []).find(s => 
    s.targetNetwork === "ROYAL_TV" && 
    s.status === "LIVE" && 
    (s.isPerpetual || !s.expiresAt || new Date(s.expiresAt) > now)
  );

  // Persistent Signal Handover
  useEffect(() => {
    const signalUrl = activeSession ? activeSession.externalUrl : "https://royallifetelevision.online.church/";
    const signalTitle = activeSession ? activeSession.title : "Continuous Global Feed";
    
    setActiveSignal({
      id: activeSession?.id || 'satellite',
      url: signalUrl,
      title: signalTitle,
      type: 'EXTERNAL',
      targetNetwork: 'ROYAL_TV',
      path: '/dashboard/tv'
    });
  }, [activeSession?.id, activeSession?.status, setActiveSignal]);

  return (
    <div className="max-w-full h-[calc(100vh-140px)] flex flex-col gap-8 animate-fade-in pb-20 overflow-hidden">
      <header className="shrink-0 space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px]" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back to Dashboard
          </Button>
          <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">
            Global Satellite Feed
          </Badge>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Tv className="h-4 w-4" />
            Live Broadcasting
          </div>
          <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 tracking-tighter truncate">Royal Life TV</h2>
        </div>
      </header>

      <section className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-8 px-2 overflow-hidden">
        <div className="lg:col-span-8 flex flex-col h-full overflow-hidden">
          <div className="shrink-0 space-y-6">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3 px-4 py-1.5 bg-blue-600 text-white rounded-full shadow-lg animate-pulse">
                <Wifi className="h-3.5 w-3.5 text-white shrink-0" />
                <span className="text-[9px] md:text-[11px] font-black uppercase tracking-[0.2em]">
                  {activeSession ? "DYNAMIC SIGNAL ACTIVE" : "SATELLITE SIGNAL ACTIVE"}
                </span>
              </div>
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">TRANSMISSION: 16:9 CINEMATIC</span>
            </div>

            {/* TACTICAL PERSISTENT PLAYER SLOT */}
            <div id="hero-signal-slot" className="rounded-none border-none bg-black shadow-2xl overflow-hidden relative aspect-video border-4 border-[#0b0e14]">
              {isLoading && (
                <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-white">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  <p className="text-[10px] font-black uppercase tracking-[0.4em]">Establishing Link...</p>
                </div>
              )}
            </div>
          </div>

          <ScrollArea className="flex-1 mt-8">
            <div className="px-2 space-y-6 pb-10">
              {activeSession ? (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-500">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-primary text-white border-none text-[8px] font-black uppercase tracking-widest px-3 py-1">LIVE BRIEFING</Badge>
                    {activeSession.isPerpetual && <Badge variant="outline" className="text-[8px] font-black border-amber-500/20 text-amber-500 uppercase">24/7 PERPETUAL</Badge>}
                  </div>
                  <h4 className="text-xl md:text-2xl font-black uppercase italic leading-none text-slate-900">
                    {activeSession.title}
                  </h4>
                  <p className="text-muted-foreground text-xs font-medium leading-relaxed max-w-2xl italic">
                    "{activeSession.description || 'Instructional intelligence being broadcast live across the grid.'}"
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-slate-900 text-white border-none text-[8px] font-black uppercase tracking-widest px-3 py-1">24/7 SATELLITE</Badge>
                  </div>
                  <h4 className="text-xl md:text-2xl font-black uppercase italic leading-none text-slate-900">
                    Continuous Global Feed
                  </h4>
                  <p className="text-muted-foreground text-xs font-medium leading-relaxed max-w-2xl italic">
                    "24/7 Kingdom intelligence and prophetic impartation. The sound of existence, broadcasting to the global hub network."
                  </p>
                </div>
              )}
              
              <div className="pt-6 border-t border-slate-100 flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Authoritative Satellite Signal Verified</span>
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
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Awaiting prophetic comms sync.</p>
            </Card>
          )}
        </div>
      </section>
    </div>
  );
}
