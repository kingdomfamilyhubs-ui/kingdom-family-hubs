"use client";

import React, { useState, useEffect } from "react";
import { ChevronLeft, Swords, Loader2, Menu, ChevronDown, Book, ShieldAlert, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { useFirestore, useCollection, useMemoFirebase, useUser } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { joinLiveSession, leaveLiveSession } from "@/lib/live";
import { LiveChat } from "@/components/live/LiveChat";
import { usePersistentSignal } from "@/lib/persistent-signal";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import SpiritLifeBible from "@/app/dashboard/bible/page";

export default function WarfareLiveTerminal() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { setActiveSignal } = usePersistentSignal();
  const [activeTab, setActiveTab] = useState("schedule");
  const [notes, setNotes] = useState("");
  const [isJoined, setIsJoined] = useState(false);

  const trainingQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), orderBy("createdAt", "desc"), limit(20)),
    [firestore]
  );
  const { data: allRawSessions, isLoading } = useCollection(trainingQuery);
  
  const now = new Date();

  const activeSession = (allRawSessions || []).find(s => 
    s.targetNetwork === "TRAINING" && 
    s.status === "LIVE" && 
    (s.isPerpetual || !s.expiresAt || new Date(s.expiresAt) > now)
  );

  useEffect(() => {
    if (activeSession) {
      setActiveSignal({
        id: activeSession.id,
        url: activeSession.externalUrl,
        title: activeSession.title,
        type: 'EXTERNAL',
        targetNetwork: 'TRAINING',
        path: '/dashboard/warfare/live'
      });
    }
  }, [activeSession?.id, activeSession?.status, setActiveSignal]);

  useEffect(() => {
    if (activeSession?.status === "LIVE" && user && !isJoined) {
      joinLiveSession(firestore, activeSession.id, user.uid, user.displayName || "Citizen");
      setIsJoined(true);
    }
    return () => {
      if (activeSession?.id && user && isJoined) {
        leaveLiveSession(firestore, activeSession.id, user.uid);
      }
    };
  }, [activeSession?.id, activeSession?.status, user, firestore, isJoined]);

  if (isLoading) return <div className="p-32 text-center"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary opacity-20" /></div>;

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="fixed inset-0 top-16 md:top-20 z-10 flex flex-col bg-white">
      {/* BROADCASTER FIXED HEADER */}
      <div className="bg-red-950 text-white shrink-0">
        <div className="h-14 flex items-center justify-between px-6 border-b border-red-900/50">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard/warfare')} className="h-8 w-8 text-white/40">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <div className="bg-white/5 p-1.5 rounded-lg border border-white/10">
                <ShieldAlert className="h-4 w-4 text-accent" />
              </div>
              <h2 className="text-sm font-black uppercase italic tracking-tighter">Warfare Training</h2>
            </div>
          </div>
          <Menu className="h-5 w-5 text-white/60" />
        </div>

        {/* HERO PLAYER SLOT */}
        <div id="hero-signal-slot" className="aspect-video bg-black relative border-b-4 border-red-600 shadow-2xl" />

        {/* BROADCASTER TABS */}
        <TabsList className="h-14 bg-white w-full rounded-none p-0 flex border-b border-slate-100">
          {["Pray", "Schedule", "Notes", "Bible"].map((tab) => (
            <TabsTrigger 
              key={tab} 
              value={tab.toLowerCase()} 
              className="flex-1 rounded-none h-full data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 data-[state=active]:border-red-600 text-xs font-black uppercase text-slate-400 data-[state=active]:text-red-600 transition-all"
            >
              {tab}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {/* SCROLLABLE INTERACTION AREA */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="p-6 md:p-10 max-w-2xl mx-auto">
            <TabsContent value="pray" className="m-0 animate-fade-in h-[500px]">
              {activeSession ? (
                <LiveChat sessionId={activeSession.id} />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-30 gap-4">
                  <ShieldAlert className="h-12 w-12 text-red-600 animate-pulse" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-red-900">Intercession Channel Offline</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="schedule" className="m-0 animate-fade-in space-y-10 pb-20">
              <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Warfare Roster</h4>
                   <ChevronDown className="h-4 w-4 text-slate-400" />
                </div>

                <div className="space-y-3">
                  {allRawSessions?.filter(s => s.targetNetwork === 'TRAINING').map((s) => (
                    <Card key={s.id} className="rounded-2xl border border-red-100 p-6 flex flex-col gap-4 bg-red-50/10">
                       <div className="flex flex-col gap-1">
                         <span className="text-[8px] font-black text-red-600 uppercase tracking-[0.2em]">COMMAND BRIEFING</span>
                         <h5 className="text-lg font-black uppercase italic text-slate-900 leading-none">{s.title}</h5>
                       </div>
                       <div className="bg-white p-4 rounded-xl flex items-center justify-between border border-red-100">
                         <span className="text-base font-black italic text-red-600">{s.status === 'LIVE' ? 'ENGAGED' : 'STANDBY'}</span>
                         <Zap className="h-4 w-4 text-red-500 fill-red-500" />
                       </div>
                    </Card>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="notes" className="m-0 animate-fade-in space-y-8">
              <Textarea 
                placeholder="Capture tactical intel from the briefing..." 
                className="min-h-[400px] rounded-3xl border-red-100 shadow-inner p-8 text-base leading-relaxed italic"
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
              <Button className="w-full h-14 bg-red-600 text-white rounded-2xl font-black uppercase text-[10px] shadow-xl">
                Archive Tactical Intel
              </Button>
            </TabsContent>

            <TabsContent value="bible" className="m-0 animate-fade-in">
               <div className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-100">
                  <div className="h-[600px] overflow-hidden">
                    <SpiritLifeBible />
                  </div>
               </div>
            </TabsContent>
          </div>
        </ScrollArea>
      </div>
    </Tabs>
  );
}
