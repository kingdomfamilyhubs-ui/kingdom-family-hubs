"use client";

import React, { useState, useEffect } from "react";
import { ChevronLeft, Loader2, Menu, ChevronDown, GraduationCap, Zap, Book, Download, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { LiveChat } from "@/components/live/LiveChat";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import SpiritLifeBible from "@/app/dashboard/bible/page";
import { getEmbedUrl } from "@/lib/live";
import { format } from "date-fns";

export default function LiveTrainingTerminal() {
  const router = useRouter();
  const firestore = useFirestore();
  const [activeTab, setActiveTab] = useState("pray");
  const [notes, setNotes] = useState("");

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

  const downloadNotes = () => {
    if (!notes.trim()) return;
    const element = document.createElement("a");
    const file = new Blob([notes], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `Academy_Notes_${format(new Date(), 'yyyy-MM-dd')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (isLoading) return <div className="p-32 text-center"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary opacity-20" /></div>;

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="fixed inset-0 top-16 md:top-20 z-10 flex flex-col bg-white">
      <div className="bg-[#0b0e14] text-white shrink-0">
        <div className="h-14 flex items-center justify-between px-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard/academy')} className="h-8 w-8 text-white/40">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <div className="bg-white/5 p-1.5 rounded-lg border border-white/10">
                <GraduationCap className="h-4 w-4 text-accent" />
              </div>
              <h2 className="text-sm font-black uppercase italic tracking-tighter text-accent">Live Training</h2>
            </div>
          </div>
          <Menu className="h-5 w-5 text-white/60" />
        </div>

        <div className="aspect-video bg-black relative border-b-4 border-primary">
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
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Academy Signal Offline</p>
            </div>
          )}
        </div>

        <TabsList className="h-14 bg-white w-full rounded-none p-0 flex border-b border-slate-100">
          {["Pray", "Schedule", "Notes", "Bible"].map((tab) => (
            <TabsTrigger 
              key={tab} 
              value={tab.toLowerCase()} 
              className="flex-1 rounded-none h-full data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-4 data-[state=active]:border-primary text-xs font-black uppercase text-slate-400 data-[state=active]:text-slate-900 transition-all"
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
                    <GraduationCap className="h-12 w-12 text-primary" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary">Classroom Chat Offline</p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="schedule" className="m-0 animate-fade-in space-y-10 pb-20">
              <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Instructional Roster</h4>
                   <ChevronDown className="h-4 w-4 text-slate-400" />
                </div>

                <div className="space-y-3">
                  {allRawSessions?.filter(s => s.targetNetwork === 'TRAINING').map((s) => (
                    <Card key={s.id} className="rounded-2xl border border-slate-100 p-6 flex flex-col gap-4 bg-white shadow-sm hover:border-primary transition-all">
                       <div className="flex flex-col gap-1">
                         <span className="text-[8px] font-black text-primary uppercase tracking-[0.2em]">ACADEMY SESSION</span>
                         <h5 className="text-lg font-black uppercase italic text-slate-900 leading-none truncate">{s.title}</h5>
                       </div>
                       <div className="bg-slate-50 p-4 rounded-xl flex items-center justify-between">
                         <span className="text-base font-black italic">{s.status === 'LIVE' ? 'IN SESSION' : 'READY'}</span>
                         <Zap className="h-4 w-4 text-primary fill-primary" />
                       </div>
                    </Card>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="notes" className="m-0 animate-fade-in space-y-8">
              <div className="space-y-4">
                 <div className="flex items-center justify-between px-2">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Classroom Briefings</h4>
                    <Button variant="ghost" onClick={downloadNotes} disabled={!notes.trim()} className="h-8 px-3 text-[8px] font-black uppercase tracking-widest gap-2 bg-slate-100 rounded-lg">
                       <Download className="h-3 w-3" /> Download Intel
                    </Button>
                 </div>
                 <div className="bg-white p-2 rounded-[2.5rem] border border-slate-100 shadow-xl">
                   <Textarea 
                     placeholder="Capture classroom briefings..." 
                     className="min-h-[400px] border-none shadow-none focus-visible:ring-0 p-8 text-base leading-relaxed italic text-slate-700 bg-transparent"
                     value={notes}
                     onChange={e => setNotes(e.target.value)}
                   />
                 </div>
                 <Button className="w-full h-14 bg-primary text-white rounded-full font-black uppercase text-[10px] shadow-2xl">
                   Archive Academy Intel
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
