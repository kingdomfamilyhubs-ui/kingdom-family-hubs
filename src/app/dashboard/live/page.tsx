
"use client";

import React, { useState } from "react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, where, limit } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Radio, 
  Loader2, 
  ChevronRight, 
  Clock, 
  Zap, 
  MonitorPlay, 
  Globe, 
  Mic2, 
  Flame, 
  Target, 
  ChevronLeft,
  Users,
  Search,
  Wifi,
  Play
} from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { Input } from "@/components/ui/input";

/**
 * Global Live Hub Discovery
 * Professional feed of active Kingdom signals.
 */
export default function GlobalLiveHub() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");

  const sessionsQuery = useMemoFirebase(() => 
    query(
      collection(firestore, "liveSessions"), 
      where("status", "==", "LIVE"),
      orderBy("createdAt", "desc"), 
      limit(20)
    ),
    [firestore]
  );
  const { data: activeSessions, isLoading } = useCollection(sessionsQuery);

  const filteredSessions = (activeSessions || []).filter(s => 
    s.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-6 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <Radio className="h-4 w-4 text-accent animate-pulse" />
              Real-Time Impartation
            </div>
            <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Live Grid</h2>
            <p className="text-muted-foreground text-sm font-medium italic max-w-2xl leading-relaxed">
              "Access authoritative corporate briefings, prophetic sessions, and institutional training live from our global sectors."
            </p>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="bg-primary/5 px-6 py-2 rounded-full border border-primary/10 flex items-center gap-2 shadow-sm">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Grid Status: ENGAGED</span>
             </div>
          </div>
        </div>
        
        <div className="relative group pt-4">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan active signals (e.g. Teaching, Prayer)..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm focus-visible:ring-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <section className="px-1">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase tracking-[0.4em]">Searching Frequencies...</p>
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
            <Wifi className="h-12 w-12 mx-auto text-slate-200 mb-4" />
            <h3 className="text-lg font-black uppercase italic text-slate-300">All channels quiet.</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Check the mission schedule for upcoming briefings.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-1">
            {filteredSessions.map((session) => (
              <Card key={session.id} className="rounded-[3rem] border-none shadow-xl hover:shadow-2xl transition-all overflow-hidden flex flex-col group h-full border border-slate-100 relative">
                <div className="aspect-video relative overflow-hidden bg-[#0b0e14]">
                  <img src={`https://picsum.photos/seed/live_${session.id}/800/450`} className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700" alt="" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-red-600 text-white border-none text-[7px] font-black uppercase tracking-widest px-3 py-1 rounded-full animate-pulse shadow-lg">LIVE</Badge>
                  </div>
                  <div className="absolute bottom-4 left-6 right-6">
                     <h4 className="text-white font-black uppercase italic text-xl leading-none truncate drop-shadow-xl">
                       <AutoTranslate>{session.title}</AutoTranslate>
                     </h4>
                  </div>
                </div>

                <CardContent className="p-8 space-y-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-4">
                     <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary"><MonitorPlay className="h-4 w-4" /></div>
                        <div className="flex flex-col">
                           <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Commanding Host</span>
                           <span className="text-[10px] font-bold text-slate-900 uppercase">{session.hostName}</span>
                        </div>
                     </div>
                     <p className="text-xs text-slate-500 italic leading-relaxed line-clamp-2">
                       "<AutoTranslate>{session.description || 'Instructional dispatch from the global grid command.'}</AutoTranslate>"
                     </p>
                  </div>
                  
                  <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                     <div className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-primary" />
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{session.viewerCount || 0} Citizens Watching</span>
                     </div>
                     <Button 
                      onClick={() => router.push(`/dashboard/live/watch/${session.id}`)}
                      className="h-11 px-6 bg-[#0b0e14] text-white rounded-xl font-black uppercase text-[9px] hover:bg-black transition-all shadow-xl"
                     >
                       Enter Hub <ChevronRight className="ml-2 h-3.5 w-3.5 text-primary" />
                     </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <Card className="rounded-[4rem] border-none bg-primary text-white p-12 md:p-24 overflow-hidden relative mx-2 shadow-2xl group border-l-8 border-accent">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <Zap className="h-[600px] w-[600px] text-accent" />
        </div>
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12 relative z-10 text-center md:text-left">
          <div className="space-y-6 flex-1">
            <Badge className="bg-white/20 text-white border-none px-6 py-2 font-black text-[10px] uppercase tracking-[0.4em] rounded-full">HQ COMMAND</Badge>
            <h3 className="text-4xl md:text-7xl font-black uppercase italic leading-[0.9] tracking-tighter">Satellite <br /> Synchronization</h3>
            <p className="text-white/70 text-base md:text-xl font-medium italic leading-relaxed border-l-4 border-accent/20 pl-8">
              "Maintaining an unbroken corporate sound. Our live grid connects every sector to the primary signal of High Command for total alignment."
            </p>
          </div>
          <Button 
            className="h-20 px-16 bg-white text-primary hover:bg-accent hover:text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95 border-none"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Review Signals <ChevronRight className="ml-3 h-5 w-5" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
