
"use client";

import React, { useState, useRef } from "react";
import { ChevronLeft, Loader2, Menu, ChevronDown, Gamepad2, Star, Download, Radio, Maximize, BookOpen, FileText, Calendar } from "lucide-react";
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
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";

export default function RoyalKidsTV() {
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("schedule");
  const [notes, setNotes] = useState("");
  const videoContainerRef = useRef<HTMLDivElement>(null);

  const kidsTvQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), orderBy("createdAt", "desc"), limit(20)),
    [firestore]
  );
  const { data: allRawSessions, isLoading } = useCollection(kidsTvQuery);
  
  const now = new Date();

  const activeSession = (allRawSessions || []).find(s => 
    s.targetNetwork === "KIDS" && 
    s.status === "LIVE" && 
    (s.isPerpetual || !s.expiresAt || new Date(s.expiresAt) > now)
  );

  const toggleFullScreen = () => {
    if (!videoContainerRef.current) return;
    if (!document.fullscreenElement) {
      videoContainerRef.current.requestFullscreen().catch((err) => {
        toast({ variant: "destructive", title: "Theater Mode Blocked", description: "Browser prevented full-screen synchronization." });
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
    element.download = `RoyalKidsTV_Notes_${format(new Date(), 'yyyy-MM-dd')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast({ title: "Adventure Notes Exported" });
  };

  if (isLoading) return <div className="fixed inset-0 flex items-center justify-center bg-primary"><Loader2 className="h-12 w-12 animate-spin text-white" /></div>;

  const signalUrl = activeSession ? activeSession.externalUrl : "https://royallifetelevision.online.church/";

  return (
    <div className="fixed inset-0 top-16 md:top-20 z-40 flex flex-col lg:flex-row bg-white animate-fade-in overflow-hidden">
      {/* PRIMARY BROADCAST SECTOR */}
      <div className="flex-1 flex flex-col bg-primary text-white overflow-hidden relative">
        <div className="h-16 flex items-center justify-between px-6 border-b border-white/5 shrink-0 bg-black/10">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard/kids')} className="h-10 w-10 text-white/40 hover:text-white hover:bg-white/5 rounded-full">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="bg-white/10 p-2 rounded-xl border border-white/20">
                <Gamepad2 className="h-5 w-5 text-accent" />
              </div>
              <div className="flex flex-col">
                <h2 className="text-base font-black uppercase italic tracking-tight text-accent leading-none">Royal Kids TV</h2>
                <span className="text-[8px] font-black uppercase text-white/40 tracking-[0.2em] mt-1">Adventure Station</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={toggleFullScreen} variant="ghost" size="icon" className="h-10 w-10 text-white/40 hover:text-white hover:bg-white/5 rounded-full hidden md:flex">
              <Maximize className="h-4 w-4" />
            </Button>
            <Badge className="bg-accent text-primary border-none text-[8px] font-black uppercase animate-pulse px-4 py-1 rounded-full shadow-lg">Hero Mode</Badge>
          </div>
        </div>

        <div ref={videoContainerRef} className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
          <div className="w-full h-full max-h-full aspect-video shadow-2xl relative z-10">
            <iframe
              src={getEmbedUrl(signalUrl)}
              className="w-full h-full border-none"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
          
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(250,204,21,0.08)_0%,transparent_70%)] pointer-events-none" />

          {!activeSession && (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-12 space-y-4 bg-black/80 z-20 pointer-events-none">
                <Radio className="h-16 w-16 text-white/10 animate-pulse" />
                <p className="text-[10px] font-black uppercase tracking-[0.6em] text-white/40 italic">Adventure Signal Syncing • Standby...</p>
             </div>
          )}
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
                <TabsContent value="schedule" className="m-0 animate-fade-in space-y-8">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between px-2">
                       <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Mission Roster</h4>
                       <ChevronDown className="h-4 w-4 text-slate-400" />
                    </div>
                    <div className="space-y-4">
                      {allRawSessions?.filter(s => s.targetNetwork === 'KIDS').map((s) => (
                        <Card key={s.id} className="rounded-3xl border border-slate-100 p-6 flex flex-col gap-5 bg-white shadow-sm hover:border-accent transition-all group">
                           <div className="flex flex-col gap-1.5">
                             <span className="text-[8px] font-black text-primary uppercase tracking-[0.2em] opacity-40">HERO MISSION</span>
                             <h5 className="text-base font-black uppercase italic text-slate-900 leading-none group-hover:text-primary transition-colors"><AutoTranslate>{s.title}</AutoTranslate></h5>
                           </div>
                           <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between group-hover:bg-primary/5 transition-colors">
                             <span className="text-xs font-black italic">{s.status === 'LIVE' ? 'ACTIVE' : 'READY'}</span>
                             <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center shadow-inner", s.status === 'LIVE' ? 'bg-primary text-white animate-pulse' : 'bg-white text-slate-300')}>
                               <Star className="h-4 w-4 fill-current" />
                             </div>
                           </div>
                        </Card>
                      ))}
                      {(!allRawSessions || allRawSessions.filter(s => s.targetNetwork === 'KIDS').length === 0) && (
                        <div className="text-center py-20 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-100">
                          <Radio className="h-8 w-8 mx-auto text-slate-200 mb-2" />
                          <p className="text-[10px] font-black uppercase text-slate-400">Signal Continuous</p>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="notes" className="m-0 animate-fade-in space-y-8">
                   <div className="flex items-center justify-between px-2">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Hero Intel Briefing</h4>
                      <Button variant="ghost" onClick={downloadNotes} disabled={!notes.trim()} className="h-10 px-4 text-[9px] font-black uppercase tracking-widest gap-2 bg-slate-100 rounded-2xl hover:bg-primary hover:text-white transition-all">
                         <Download className="h-3.5 w-3.5" /> Export Intel
                      </Button>
                   </div>
                   <div className="bg-slate-50 p-3 rounded-[2.5rem] border border-slate-100 shadow-inner">
                     <Textarea 
                       placeholder="Write your hero mission notes here..." 
                       className="min-h-[450px] border-none shadow-none focus-visible:ring-0 p-8 text-base leading-relaxed italic text-slate-700 bg-transparent scrollbar-hide"
                       value={notes}
                       onChange={e => setNotes(e.target.value)}
                     />
                   </div>
                   <Button className="w-full h-14 bg-accent text-primary rounded-2xl font-black uppercase text-[10px] shadow-2xl hover:bg-yellow-400 transition-all">
                     Archive Hero Intel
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
