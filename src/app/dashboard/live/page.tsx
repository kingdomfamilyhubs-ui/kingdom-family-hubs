"use client";

import React, { useState, useEffect } from "react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { joinLiveSession, leaveLiveSession, getEmbedUrl } from "@/lib/live";
import { LiveChat } from "@/components/live/LiveChat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Radio, 
  Loader2, 
  ChevronRight, 
  Clock,
  Zap,
  Menu,
  ChevronDown,
  Book,
  ChevronLeft,
  Download
} from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { format, isAfter } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import SpiritLifeBible from "@/app/dashboard/bible/page";

function CountdownTimer({ targetDate }: { targetDate: Date }) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();
      if (diff <= 0) {
        clearInterval(timer);
        return;
      }
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft({ hours, minutes, seconds });
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div className="flex gap-4">
      <div className="bg-white rounded-xl p-4 border border-slate-100 text-center flex-1 shadow-sm">
        <div className="text-3xl font-black text-slate-900 leading-none">{timeLeft.hours}</div>
        <div className="text-[8px] font-black uppercase text-slate-400 mt-1">Hours</div>
      </div>
      <div className="bg-white rounded-xl p-4 border border-slate-100 text-center flex-1 shadow-sm">
        <div className="text-3xl font-black text-slate-900 leading-none">{timeLeft.minutes}</div>
        <div className="text-[8px] font-black uppercase text-slate-400 mt-1">Minute</div>
      </div>
      <div className="bg-white rounded-xl p-4 border border-slate-100 text-center flex-1 shadow-sm">
        <div className="text-3xl font-black text-slate-900 leading-none">{timeLeft.seconds}</div>
        <div className="text-[8px] font-black uppercase text-slate-400 mt-1">Seconds</div>
      </div>
    </div>
  );
}

export default function GlobalLiveHub() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState("schedule");
  const [notes, setNotes] = useState("");
  const [isJoined, setIsJoined] = useState(false);

  const sessionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), orderBy("createdAt", "desc"), limit(20)),
    [firestore]
  );
  const { data: allRawSessions, isLoading } = useCollection(sessionsQuery);

  const now = new Date();
  
  const allSessions = (allRawSessions || [])
    .filter(s => s.targetNetwork === "GLOBAL" || !s.targetNetwork);

  const activeSession = allSessions.find(s => s.status === "LIVE");
  const nextSession = allSessions
    .filter(s => s.status === "SCHEDULED" && s.scheduledAt && isAfter(new Date(s.scheduledAt), now))
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())[0];

  useEffect(() => {
    if (activeSession && user && !isJoined) {
      joinLiveSession(firestore, activeSession.id, user.uid, user.displayName || "Citizen");
      setIsJoined(true);
    }
    return () => {
      if (activeSession?.id && user && isJoined) {
        leaveLiveSession(firestore, activeSession.id, user.uid);
      }
    };
  }, [activeSession?.id, user, firestore, isJoined]);

  const downloadNotes = () => {
    if (!notes.trim()) return;
    const element = document.createElement("a");
    const file = new Blob([notes], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${activeSession?.title || 'Live'}_Notes_${format(new Date(), 'yyyy-MM-dd')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[70vh]">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase text-slate-400 mt-4 tracking-widest">Scanning Grid...</p>
    </div>
  );

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="fixed inset-0 top-16 md:top-20 z-10 flex flex-col bg-white">
      <div className="bg-[#0b0e14] text-white shrink-0">
        <div className="h-14 flex items-center justify-between px-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')} className="h-8 w-8 text-white/40">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <div className="bg-white/5 p-1.5 rounded-lg border border-white/10">
                <Radio className="h-4 w-4 text-accent animate-pulse" />
              </div>
              <h2 className="text-sm font-black uppercase italic tracking-tighter text-accent">Global Live Hub</h2>
            </div>
          </div>
          <Menu className="h-5 w-5 text-white/60" />
        </div>

        <div className="aspect-video bg-black relative overflow-hidden group">
          {activeSession ? (
            <iframe
              src={getEmbedUrl(activeSession.externalUrl)}
              className="w-full h-full border-none"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-12 space-y-4">
              <Radio className="h-12 w-12 text-white/10 animate-pulse" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Signal Offline • Check Schedule</p>
            </div>
          )}
        </div>

        <TabsList className="h-14 bg-white w-full rounded-none p-0 flex border-b border-slate-100">
          {["Pray", "Schedule", "Notes", "Bible"].map((tab) => (
            <TabsTrigger 
              key={tab} 
              value={tab.toLowerCase()} 
              className="flex-1 rounded-none h-full data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 data-[state=active]:border-slate-900 text-xs font-black uppercase text-slate-400 data-[state=active]:text-slate-900 transition-all"
            >
              {tab}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      <div className="flex-1 overflow-hidden bg-slate-50/30">
        <ScrollArea className="h-full">
          <div className="p-4 md:p-8 max-w-2xl mx-auto w-full">
            <TabsContent value="pray" className="m-0 animate-fade-in">
              <div className="h-[600px]">
                {activeSession ? (
                  <LiveChat sessionId={activeSession.id} />
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-6 opacity-30 bg-white rounded-[2rem] border border-slate-100">
                    <Radio className="h-12 w-12 mx-auto" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Connect Hub Off-line</p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="schedule" className="m-0 animate-fade-in space-y-10 pb-20">
              <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Next Service</h4>
                   <ChevronDown className="h-4 w-4 text-slate-400" />
                </div>

                <Card className="rounded-[2rem] border border-slate-100 shadow-xl p-8 space-y-8 bg-white">
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black text-slate-900 leading-none">
                      {nextSession ? format(new Date(nextSession.scheduledAt), "h:mm a") : "TBA"}
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{nextSession ? nextSession.title : "No upcoming service scheduled"}</p>
                  </div>
                  {nextSession?.scheduledAt && (
                    <CountdownTimer targetDate={new Date(nextSession.scheduledAt)} />
                  )}
                </Card>
              </div>

              <div className="space-y-6">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 px-2">Upcoming Signal</h4>
                <div className="space-y-3">
                  {allSessions.filter(s => s.status === "SCHEDULED").map((s) => (
                    <Card key={s.id} className="rounded-2xl border border-slate-100 p-6 flex flex-col gap-4 group hover:border-primary transition-all bg-white">
                       <div className="flex flex-col gap-1">
                         <span className="text-[8px] font-black text-primary uppercase tracking-[0.2em]">
                           {s.scheduledAt ? format(new Date(s.scheduledAt), "EEEE, MMM d").toUpperCase() : "DATE PENDING"}
                         </span>
                         <h5 className="text-lg font-black uppercase italic text-slate-900 leading-none truncate">{s.title}</h5>
                       </div>
                       <div className="bg-slate-50 p-4 rounded-xl flex items-center justify-between">
                         <span className="text-base font-black italic">{s.scheduledAt ? format(new Date(s.scheduledAt), "h:mm a") : "TBA"}</span>
                         <ChevronRight className="h-4 w-4 text-slate-300" />
                       </div>
                    </Card>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="notes" className="m-0 animate-fade-in space-y-8">
              <div className="space-y-4">
                 <div className="flex items-center justify-between px-2">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Prophetic Briefing Notes</h4>
                    <Button variant="ghost" onClick={downloadNotes} disabled={!notes.trim()} className="h-8 px-3 text-[8px] font-black uppercase tracking-widest gap-2 bg-slate-100 rounded-lg">
                       <Download className="h-3 w-3" /> Download Intel
                    </Button>
                 </div>
                 <div className="bg-white p-2 rounded-[2.5rem] border border-slate-100 shadow-xl">
                   <Textarea 
                     placeholder="Capture your insights from the signal..." 
                     className="min-h-[400px] border-none shadow-none focus-visible:ring-0 p-8 text-base leading-relaxed italic text-slate-700 bg-transparent"
                     value={notes}
                     onChange={e => setNotes(e.target.value)}
                   />
                 </div>
                 <Button className="w-full h-14 bg-[#0b0e14] text-white rounded-full font-black uppercase text-[10px] shadow-2xl">
                   Archive Notes
                 </Button>
              </div>
            </TabsContent>

            <TabsContent value="bible" className="m-0 animate-fade-in">
               <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-100">
                  <div className="h-[700px] overflow-y-auto p-0">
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
