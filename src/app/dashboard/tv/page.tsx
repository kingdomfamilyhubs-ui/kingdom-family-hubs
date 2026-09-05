
"use client";

import React, { useState, useRef } from "react";
import { ChevronLeft, Radio, Loader2, Menu, ChevronDown, Book, Zap, ChevronRight, Tv, Download, Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { getEmbedUrl } from "@/lib/live";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import SpiritLifeBible from "@/app/dashboard/bible/page";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function RoyalLifeTV() {
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("schedule");
  const [notes, setNotes] = useState("");
  const videoContainerRef = useRef<HTMLDivElement>(null);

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

  const toggleFullScreen = () => {
    if (!videoContainerRef.current) return;
    if (!document.fullscreenElement) {
      videoContainerRef.current.requestFullscreen().catch((err) => {
        toast({ variant: "destructive", title: "Full Screen Blocked", description: "Your browser refused the theater signal." });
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
    element.download = `RoyalLifeTV_Notes_${format(new Date(), 'yyyy-MM-dd')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (isLoading) return <div className="p-32 text-center"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary opacity-20" /></div>;

  const signalUrl = activeSession ? activeSession.externalUrl : "https://royallifetelevision.online.church/";

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="fixed inset-0 top-16 md:top-20 z-40 flex flex-col lg:flex-row bg-white">
      {/* PRIMARY BROADCAST SECTOR */}
      <div className="flex-1 flex flex-col bg-[#0b0e14] text-white overflow-hidden">
        <div className="h-14 flex items-center justify-between px-6 border-b border-white/5 shrink-0">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')} className="h-8 w-8 text-white/40 hover:text-white hover:bg-white/5">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <div className="bg-accent/10 p-1.5 rounded-lg border border-accent/20">
                <Tv className="h-4 w-4 text-accent" />
              </div>
              <h2 className="text-sm font-black uppercase italic tracking-tighter text-accent">Royal Life TV</h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={toggleFullScreen} variant="ghost" size="icon" className="h-8 w-8 text-white/40 hover:text-white hover:bg-white/5 hidden md:flex">
              <Maximize className="h-4 w-4" />
            </Button>
            <Badge className="bg-red-600 text-white border-none text-[8px] font-black uppercase animate-pulse">Live Signal</Badge>
            <Menu className="h-5 w-5 text-white/60" />
          </div>
        </div>

        <div ref={videoContainerRef} className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
          <div className="w-full h-full max-h-full aspect-video shadow-2xl">
            <iframe
              src={getEmbedUrl(signalUrl)}
              className="w-full h-full border-none"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
          {!activeSession && (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-12 space-y-4 bg-black/60 pointer-events-none">
                <Radio className="h-12 w-12 text-white/10 animate-pulse" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Satellite Signal Continuous</p>
             </div>
          )}
        </div>
      </div>

      {/* INTERACTION & INTELLIGENCE SIDEBAR */}
      <div className="w-full lg:w-[400px] xl:w-[450px] flex flex-col bg-white border-l border-slate-100 shrink-0 h-full lg:h-auto overflow-hidden">
        <TabsList className="h-14 bg-slate-50 w-full rounded-none p-0 flex border-b border-slate-200 shrink-0">
          {["Schedule", "Notes", "Bible"].map((tab) => (
            <TabsTrigger 
              key={tab} 
              value={tab.toLowerCase()} 
              className="flex-1 rounded-none h-full data-[state=active]:bg-white data-[state=active]:shadow-none data-[state=active]:border-b-4 data-[state=active]:border-primary text-[10px] font-black uppercase text-slate-400 data-[state=active]:text-slate-900 transition-all"
            >
              {tab}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="p-6">
              <TabsContent value="schedule" className="m-0 animate-fade-in space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-1">
                     <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Satellite Grid</h4>
                     <ChevronDown className="h-4 w-4 text-slate-400" />
                  </div>
                  <div className="space-y-3">
                    {allRawSessions?.filter(s => s.targetNetwork === 'ROYAL_TV').map((s) => (
                      <Card key={s.id} className="rounded-2xl border border-slate-100 p-5 flex flex-col gap-4 bg-white shadow-sm hover:border-primary transition-all">
                         <div className="flex flex-col gap-1">
                           <span className="text-[8px] font-black text-primary uppercase tracking-[0.2em]">BROADCAST</span>
                           <h5 className="text-sm font-black uppercase italic text-slate-900 leading-none truncate">{s.title}</h5>
                         </div>
                         <div className="bg-slate-50 p-3 rounded-xl flex items-center justify-between">
                           <span className="text-xs font-black italic">{s.status === 'LIVE' ? 'ACTIVE' : 'SCHEDULED'}</span>
                           <ChevronRight className="h-4 w-4 text-slate-300" />
                         </div>
                      </Card>
                    ))}
                    {(!allRawSessions || allRawSessions.filter(s => s.targetNetwork === 'ROYAL_TV').length === 0) && (
                      <Card className="p-10 rounded-[2rem] border-2 border-dashed border-slate-200 bg-slate-50/50 text-center space-y-2">
                        <Radio className="h-6 w-6 mx-auto text-slate-300" />
                        <p className="text-[9px] font-black uppercase text-slate-400">Signal Continuous</p>
                      </Card>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="notes" className="m-0 animate-fade-in space-y-6">
                 <div className="flex items-center justify-between">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Mission Notes</h4>
                    <Button variant="ghost" onClick={downloadNotes} disabled={!notes.trim()} className="h-8 px-3 text-[8px] font-black uppercase tracking-widest gap-2 bg-slate-100 rounded-lg">
                       <Download className="h-3 w-3" /> Export
                    </Button>
                 </div>
                 <div className="bg-slate-50 p-2 rounded-[2rem] border border-slate-100 shadow-inner">
                   <Textarea 
                     placeholder="Capture prophetic insights..." 
                     className="min-h-[400px] border-none shadow-none focus-visible:ring-0 p-6 text-base leading-relaxed italic text-slate-700 bg-transparent"
                     value={notes}
                     onChange={e => setNotes(e.target.value)}
                   />
                 </div>
                 <Button className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase text-[10px] shadow-lg">
                   Sync to Archive
                 </Button>
              </TabsContent>

              <TabsContent value="bible" className="m-0 animate-fade-in -mx-6">
                <div className="h-[calc(100vh-220px)] overflow-y-auto">
                   <SpiritLifeBible />
                </div>
              </TabsContent>
            </div>
          </ScrollArea>
        </div>
      </div>
    </Tabs>
  );
}
