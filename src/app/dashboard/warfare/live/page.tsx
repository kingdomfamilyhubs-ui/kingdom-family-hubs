"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChevronLeft, Swords, Loader2, Menu, ChevronDown, Book, ShieldAlert, Zap, Download, Radio, ChevronRight, Maximize, Calendar, FileText, BookOpen, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { joinLiveSession, leaveLiveSession, getEmbedUrl } from "@/lib/live";
import { LiveChat } from "@/components/live/LiveChat";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import SpiritLifeBible from "@/app/dashboard/bible/page";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";

/**
 * Warfare Live Terminal
 * Optimized for professional 16:9 combat impartation and engagement.
 */
export default function WarfareLiveTerminal() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("chat");
  const [notes, setNotes] = useState("");
  const [isJoined, setIsJoined] = useState(false);
  const videoContainerRef = useRef<HTMLDivElement>(null);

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

  const toggleFullScreen = () => {
    if (!videoContainerRef.current) return;
    if (!document.fullscreenElement) {
      videoContainerRef.current.requestFullscreen().catch((err) => {
        toast({ variant: "destructive", title: "Theater Protocol Blocked", description: "Hardware prevented theater synchronization." });
      });
    } else {
      document.exitFullscreen();
    }
  };

  const downloadNotes = () => {
    if (!notes.trim()) return;
    const element = document.createElement("a");
    const file = new Blob([notes], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `Warfare_Notes_${format(new Date(), 'yyyy-MM-dd')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast({ title: "Tactical Intel Exported" });
  };

  if (isLoading) return <div className="h-full flex items-center justify-center py-40"><Loader2 className="h-12 w-12 animate-spin text-red-500 opacity-20" /></div>;

  const signalUrl = activeSession ? activeSession.externalUrl : "https://royallifetelevision.online.church/";

  return (
    <div className="flex flex-col lg:flex-row bg-white -m-6 md:-m-12 lg:-m-16 h-[calc(100vh-64px)] md:h-[calc(94vh-80px)] animate-fade-in overflow-hidden relative z-10">
      {/* PRIMARY BROADCAST SECTOR */}
      <div className="flex-1 flex flex-col bg-red-950 text-white overflow-hidden relative border-r border-red-900/30">
        <div className="h-14 md:h-16 flex items-center justify-between px-4 md:px-6 border-b border-red-900/30 shrink-0 bg-black/20">
          <div className="flex items-center gap-3 md:gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard/warfare')} className="h-9 w-9 text-white/40 hover:text-white hover:bg-white/5 rounded-full">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="bg-white/10 p-1.5 md:p-2 rounded-xl border border-white/20">
                <ShieldAlert className="h-4 w-4 md:h-5 md:w-5 text-accent" />
              </div>
              <div className="flex flex-col leading-none">
                <h2 className="text-xs md:text-sm font-black uppercase italic tracking-tight text-accent leading-none">Warfare Live</h2>
                <span className="text-[7px] md:text-[8px] font-black uppercase text-red-500/40 tracking-[0.2em] mt-1">Combat Impartation</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-3">
            <Button onClick={toggleFullScreen} variant="ghost" size="icon" className="h-9 w-9 text-white/40 hover:text-white hover:bg-white/5 rounded-full hidden sm:flex">
              <Maximize className="h-4 w-4" />
            </Button>
            <Badge className="bg-red-600 text-white border-none text-[7px] md:text-[8px] font-black uppercase animate-pulse px-3 py-1 rounded-full shadow-lg">Engaged Signal</Badge>
          </div>
        </div>

        <div ref={videoContainerRef} className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
          <div className="w-full aspect-video relative z-10 max-h-full">
            <div className="absolute inset-0 z-30 bg-transparent cursor-default" />
            <iframe
              src={getEmbedUrl(signalUrl)}
              className="w-full h-full border-none pointer-events-none"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
          
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(220,38,38,0.05)_0%,transparent_70%)] pointer-events-none" />

          {!activeSession && (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 space-y-4 bg-black/80 z-20 pointer-events-none backdrop-blur-[2px]">
                <Radio className="h-14 w-14 text-white/10 animate-pulse" />
                <p className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.6em] text-red-500/40 italic">Warfare Signal Syncing • Ready for Battle...</p>
             </div>
          )}
        </div>
      </div>

      {/* TACTICAL SIDEBAR */}
      <div className="w-full lg:w-[380px] xl:w-[440px] flex flex-col bg-white shrink-0 h-1/2 lg:h-auto overflow-hidden shadow-2xl relative z-30">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <TabsList className="h-14 md:h-16 bg-slate-50 w-full rounded-none p-1 flex border-b border-slate-100 shrink-0">
            {[
              { id: "chat", label: "Chat", icon: MessageSquare },
              { id: "schedule", label: "Schedule", icon: Calendar },
              { id: "notes", label: "Notes", icon: FileText },
              { id: "bible", label: "Bible", icon: BookOpen }
            ].map((tab) => (
              <TabsTrigger 
                key={tab.id} 
                value={tab.id} 
                className="flex-1 rounded-xl h-full data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-red-600 text-[9px] font-black uppercase text-slate-400 transition-all gap-2"
              >
                <tab.icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="flex-1 overflow-hidden relative">
            <TabsContent value="chat" className="absolute inset-0 m-0 h-full animate-fade-in border-none p-0">
               {activeSession ? (
                 <LiveChat sessionId={activeSession.id} />
               ) : (
                 <div className="h-full bg-red-950 flex flex-col items-center justify-center p-10 text-center gap-6">
                    <Radio className="h-12 w-12 text-white/5 animate-pulse" />
                    <div className="space-y-2">
                       <h4 className="text-white font-black uppercase italic text-sm">Warfare Standby</h4>
                       <p className="text-[10px] font-bold text-red-900/40 uppercase tracking-widest">Connect during a live broadcast to join the discussion.</p>
                    </div>
                 </div>
               )}
            </TabsContent>

            <ScrollArea className="h-full">
              <div className="p-4 md:p-6 lg:p-8">
                <TabsContent value="schedule" className="m-0 animate-fade-in space-y-8">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between px-2">
                       <h4 className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">Warfare Roster</h4>
                       <ChevronDown className="h-4 w-4 text-slate-400" />
                    </div>
                    <div className="space-y-4">
                      {allRawSessions?.filter(s => s.targetNetwork === 'TRAINING').map((s) => (
                        <Card key={s.id} className="rounded-2xl border border-red-100 p-5 flex flex-col gap-4 bg-white shadow-sm hover:border-red-600 transition-all group">
                           <div className="flex flex-col gap-1.5">
                             <span className="text-[7px] font-black text-red-600 uppercase tracking-[0.2em] opacity-40">COMMAND BRIEFING</span>
                             <h5 className="text-xs md:text-sm font-black uppercase italic text-slate-900 leading-none group-hover:text-red-600 transition-colors"><AutoTranslate>{s.title}</AutoTranslate></h5>
                           </div>
                           <div className="bg-red-50 p-3 rounded-xl flex items-center justify-between group-hover:bg-red-100 transition-colors">
                             <span className="text-[10px] font-black italic text-red-700">{s.status === 'LIVE' ? 'ENGAGED' : 'READY'}</span>
                             <div className={cn("h-7 w-7 rounded-lg flex items-center justify-center shadow-inner", s.status === 'LIVE' ? 'bg-red-500 text-white animate-pulse' : 'bg-white text-slate-300')}>
                               <Zap className="h-3.5 w-3.5 fill-current" />
                             </div>
                           </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="notes" className="m-0 animate-fade-in space-y-6 md:space-y-8">
                   <div className="flex items-center justify-between px-2">
                      <h4 className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">Tactical Intel</h4>
                      <Button variant="ghost" onClick={downloadNotes} disabled={!notes.trim()} className="h-9 px-3 text-[8px] font-black uppercase tracking-widest gap-2 bg-slate-100 rounded-xl hover:bg-red-600 hover:text-white transition-all">
                         <Download className="h-3.5 w-3.5" /> Export
                      </Button>
                   </div>
                   <div className="bg-slate-50 p-2 rounded-[2rem] border border-slate-100 shadow-inner">
                     <Textarea 
                       placeholder="Capture tactical intel from the briefing..." 
                       className="min-h-[300px] md:min-h-[450px] border-none shadow-none focus-visible:ring-0 p-6 md:p-8 text-sm md:text-base leading-relaxed italic text-slate-700 bg-transparent scrollbar-hide"
                       value={notes}
                       onChange={e => setNotes(e.target.value)}
                     />
                   </div>
                   <Button className="w-full h-12 md:h-14 bg-red-600 text-white rounded-2xl font-black uppercase text-[9px] md:text-[10px] shadow-xl hover:bg-red-700 transition-all">
                     Archive Tactical Intel
                   </Button>
                </TabsContent>

                <TabsContent value="bible" className="m-0 animate-fade-in -mx-4 md:-mx-8">
                   <div className="relative">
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
