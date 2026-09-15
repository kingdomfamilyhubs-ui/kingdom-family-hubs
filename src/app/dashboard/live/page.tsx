
"use client";

import React, { useState, useEffect, useRef } from "react";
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
  BookOpen,
  ChevronLeft,
  Download,
  Maximize,
  FileText,
  Calendar
} from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { format, isAfter } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import SpiritLifeBible from "@/app/dashboard/bible/page";
import { AutoTranslate } from "@/components/auto-translate";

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
      <div className="bg-white rounded-2xl p-5 border border-slate-100 text-center flex-1 shadow-sm">
        <div className="text-4xl font-black text-slate-900 leading-none">{timeLeft.hours}</div>
        <div className="text-[9px] font-black uppercase text-slate-400 mt-2">Hours</div>
      </div>
      <div className="bg-white rounded-2xl p-5 border border-slate-100 text-center flex-1 shadow-sm">
        <div className="text-4xl font-black text-slate-900 leading-none">{timeLeft.minutes}</div>
        <div className="text-[9px] font-black uppercase text-slate-400 mt-2">Mins</div>
      </div>
      <div className="bg-white rounded-2xl p-5 border border-slate-100 text-center flex-1 shadow-sm">
        <div className="text-4xl font-black text-slate-900 leading-none">{timeLeft.seconds}</div>
        <div className="text-[9px] font-black uppercase text-slate-400 mt-2">Secs</div>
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
  const videoContainerRef = useRef<HTMLDivElement>(null);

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

  const toggleFullScreen = () => {
    if (!videoContainerRef.current) return;
    if (!document.fullscreenElement) {
      videoContainerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen();
    }
  };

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

  if (isLoading) return <div className="fixed inset-0 flex items-center justify-center bg-[#0b0e14]"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;

  return (
    <div className="fixed inset-0 top-16 md:top-20 z-40 flex flex-col lg:flex-row bg-white animate-fade-in overflow-hidden">
      {/* PRIMARY BROADCAST SECTOR */}
      <div className="flex-1 flex flex-col bg-[#0b0e14] text-white overflow-hidden relative">
        <div className="h-16 flex items-center justify-between px-6 border-b border-white/5 shrink-0 bg-black/20">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')} className="h-10 w-10 text-white/40 hover:text-white hover:bg-white/5 rounded-full">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2 rounded-xl border border-primary/20">
                <Radio className="h-5 w-5 text-primary animate-pulse" />
              </div>
              <div className="flex flex-col">
                <h2 className="text-base font-black uppercase italic tracking-tight text-primary leading-none">Global Live Hub</h2>
                <span className="text-[8px] font-black uppercase text-slate-500 tracking-[0.2em] mt-1">Live Impartation Signal</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={toggleFullScreen} variant="ghost" size="icon" className="h-10 w-10 text-white/40 hover:text-white hover:bg-white/5 rounded-full hidden md:flex">
              <Maximize className="h-4 w-4" />
            </Button>
            <Badge className="bg-red-600 text-white border-none text-[8px] font-black uppercase animate-pulse px-4 py-1 rounded-full shadow-lg">On Air</Badge>
          </div>
        </div>

        <div ref={videoContainerRef} className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
          {activeSession ? (
            <div className="w-full h-full max-h-full aspect-video shadow-2xl relative z-10">
              <iframe
                src={getEmbedUrl(activeSession.externalUrl)}
                className="w-full h-full border-none"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-12 space-y-4 bg-black/80 z-20 pointer-events-none">
              <Radio className="h-16 w-16 text-white/10 animate-pulse" />
              <p className="text-[10px] font-black uppercase tracking-[0.6em] text-slate-500 italic">Global Signal Syncing • Check Schedule Below</p>
            </div>
          )}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(30,108,49,0.05)_0%,transparent_70%)] pointer-events-none" />
        </div>
      </div>

      {/* INTERACTION SIDEBAR */}
      <div className="w-full lg:w-[420px] xl:w-[480px] flex flex-col bg-white border-l border-slate-100 shrink-0 h-1/2 lg:h-auto overflow-hidden shadow-2xl z-20">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <TabsList className="h-16 bg-slate-50 w-full rounded-none p-1 flex border-b border-slate-100 shrink-0">
            {[
              { id: "schedule", label: "Schedule", icon: Calendar },
              { id: "notes", label: "Notes", icon: FileText },
              { id: "bible", label: "Bible", icon: BookOpen }
            ].map((tab) => (
              <TabsTrigger 
                key={tab.id} 
                value={tab.id} 
                className="flex-1 rounded-xl h-full data-[state=active]:bg-white data-[state=active]:shadow-md data-[state=active]:text-primary text-[10px] font-black uppercase text-slate-400 transition-all gap-2"
              >
                <tab.icon className="h-3.5 w-3.5" />
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="flex-1 overflow-hidden relative">
            <ScrollArea className="h-full">
              <div className="p-6 md:p-8">
                <TabsContent value="schedule" className="m-0 animate-fade-in space-y-12">
                  {nextSession && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between px-2">
                         <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Next Activation</h4>
                         <ChevronDown className="h-4 w-4 text-slate-400" />
                      </div>
                      <Card className="rounded-[2.5rem] border border-slate-100 shadow-xl p-8 space-y-8 bg-white relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform"><Clock className="h-24 w-24 text-primary" /></div>
                        <div className="space-y-1 relative z-10">
                          <h3 className="text-3xl font-black text-slate-900 leading-none">
                            {format(new Date(nextSession.scheduledAt), "h:mm a")}
                          </h3>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">{nextSession.title}</p>
                        </div>
                        <CountdownTimer targetDate={new Date(nextSession.scheduledAt)} />
                      </Card>
                    </div>
                  )}

                  <div className="space-y-6">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 px-2">Signal Roster</h4>
                    <div className="space-y-4">
                      {allSessions.filter(s => s.status === "SCHEDULED").map((s) => (
                        <Card key={s.id} className="rounded-3xl border border-slate-100 p-6 flex flex-col gap-5 bg-white shadow-sm hover:border-primary transition-all group">
                           <div className="flex flex-col gap-1.5">
                             <span className="text-[8px] font-black text-primary uppercase tracking-[0.2em] opacity-40">
                               {s.scheduledAt ? format(new Date(s.scheduledAt), "EEEE, MMM d").toUpperCase() : "DATE PENDING"}
                             </span>
                             <h5 className="text-base font-black uppercase italic text-slate-900 leading-none group-hover:text-primary transition-colors"><AutoTranslate>{s.title}</AutoTranslate></h5>
                           </div>
                           <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between group-hover:bg-primary/5 transition-colors">
                             <span className="text-xs font-black italic">{s.scheduledAt ? format(new Date(s.scheduledAt), "h:mm a") : "TBA"}</span>
                             <ChevronRight className="h-4 w-4 text-slate-300" />
                           </div>
                        </Card>
                      ))}
                      {allSessions.filter(s => s.status === "SCHEDULED").length === 0 && (
                        <div className="text-center py-20 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-100">
                          <Radio className="h-8 w-8 mx-auto text-slate-200 mb-2" />
                          <p className="text-[10px] font-black uppercase text-slate-400">Roster Synchronizing</p>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="notes" className="m-0 animate-fade-in space-y-8">
                   <div className="flex items-center justify-between px-2">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Prophetic Briefing</h4>
                      <Button variant="ghost" onClick={downloadNotes} disabled={!notes.trim()} className="h-10 px-4 text-[9px] font-black uppercase tracking-widest gap-2 bg-slate-100 rounded-2xl hover:bg-primary hover:text-white transition-all">
                         <Download className="h-3.5 w-3.5" /> Export Intel
                      </Button>
                   </div>
                   <div className="bg-slate-50 p-3 rounded-[2.5rem] border border-slate-100 shadow-inner">
                     <Textarea 
                       placeholder="Capture the impartation signal here..." 
                       className="min-h-[450px] border-none shadow-none focus-visible:ring-0 p-8 text-base leading-relaxed italic text-slate-700 bg-transparent scrollbar-hide"
                       value={notes}
                       onChange={e => setNotes(e.target.value)}
                     />
                   </div>
                   <Button className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase text-[10px] shadow-2xl hover:brightness-110 transition-all">
                     Archive Briefing Intel
                   </Button>
                </TabsContent>

                <TabsContent value="bible" className="m-0 animate-fade-in -mx-6 md:-mx-8">
                   <div className="h-[calc(100vh-250px)] overflow-hidden">
                      <SpiritLifeBible />
                   </div>
                </TabsContent>
              </div>
            </ScrollArea>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
