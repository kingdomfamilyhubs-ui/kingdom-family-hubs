
"use client";

import React from "react";
import { ChevronLeft, Tv, Shield, Radio, Share2, Maximize2, Loader2, Signal, Wifi, MonitorPlay } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { getEmbedUrl } from "@/lib/live";

/**
 * Royal Life TV Internal Terminal
 * Dedicated internal broadcast environment to ensure uninterrupted prophetic signal.
 * Now dynamic: detects LIVE signals dispatched to the 'ROYAL_TV' network.
 */
export default function RoyalLifeTV() {
  const router = useRouter();
  const firestore = useFirestore();

  // Index-Free Protocol: Fetch recent signals and filter for ROYAL_TV targetNetwork client-side
  const tvQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), orderBy("createdAt", "desc"), limit(10)),
    [firestore]
  );
  const { data: sessions, isLoading } = useCollection(tvQuery);
  
  // Find the most recent signal explicitly targeting the ROYAL_TV network
  const activeSession = (sessions || []).find(s => s.targetNetwork === "ROYAL_TV" && s.status === "LIVE");

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-20 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px]" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back to Dashboard
          </Button>
          <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">
            Global Satellite Feed
          </Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Tv className="h-4 w-4" />
            Live Broadcasting
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Royal Life TV</h2>
          <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
            "24/7 Kingdom intelligence and prophetic impartation. The sound of existence, broadcasting to the global hub network."
          </p>
        </div>
      </header>

      <section className="px-2">
        <Card className="rounded-none border-none bg-[#0b0e14] shadow-2xl overflow-hidden relative aspect-video group border-4 border-white/5">
          {isLoading ? (
            <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-white">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em]">Establishing Link...</p>
            </div>
          ) : activeSession ? (
            <div className="relative w-full h-full overflow-hidden">
              <iframe 
                src={getEmbedUrl(activeSession.externalUrl)} 
                className="w-full h-full border-none"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
              <div className="absolute inset-0 z-20 pointer-events-auto bg-transparent cursor-default" />
            </div>
          ) : (
            <div className="relative w-full h-full overflow-hidden">
              <iframe 
                src="https://royallifetelevision.online.church/" 
                className="w-full h-full border-none"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
              <div className="absolute inset-0 z-20 pointer-events-auto bg-transparent cursor-default" />
            </div>
          )}
          
          <div className="absolute top-6 left-6 md:top-10 md:left-10 flex items-center gap-3 px-6 py-2.5 bg-blue-600/90 backdrop-blur-xl text-white rounded-full z-30 shadow-2xl border border-blue-500/50 animate-pulse pointer-events-none">
            <Wifi className="h-4 w-4 text-white shrink-0" />
            <span className="text-[9px] md:text-[11px] font-black uppercase tracking-[0.2em]">
              {activeSession ? "DYNAMIC SIGNAL ACTIVE" : "SATELLITE SIGNAL ACTIVE"}
            </span>
          </div>

          {activeSession && (
             <div className="absolute bottom-6 left-6 md:bottom-10 md:left-10 z-30 max-w-sm animate-in slide-in-from-left-4 duration-700">
               <div className="bg-black/60 backdrop-blur-xl p-6 rounded-[2rem] border border-white/10 space-y-2">
                 <Badge className="bg-primary text-white border-none text-[8px] font-black uppercase">LIVE BRIEFING</Badge>
                 <h4 className="text-xl font-black uppercase italic leading-tight text-white">{activeSession.title}</h4>
               </div>
             </div>
          )}
        </Card>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 px-2">
        <Card className="rounded-[2.5rem] border-none bg-white p-8 shadow-xl border border-slate-50 group hover:shadow-2xl transition-all">
          <div className="space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
              <Radio className="h-6 w-6" />
            </div>
            <h4 className="text-xl font-black uppercase italic leading-none text-slate-900">24/7 Mandate</h4>
            <p className="text-xs text-slate-500 font-medium italic leading-relaxed">
              Uninterrupted access to apostolic governance, doctrinal teachings, and global church services.
            </p>
          </div>
        </Card>
        
        <Card className="rounded-[2.5rem] border-none bg-white p-8 shadow-xl border border-slate-50 group hover:shadow-2xl transition-all">
          <div className="space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-slate-900 text-accent flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
              <Shield className="h-6 w-6" />
            </div>
            <h4 className="text-xl font-black uppercase italic leading-none text-slate-900">Secure Protocol</h4>
            <p className="text-xs text-slate-500 font-medium italic leading-relaxed">
              Proprietary transmission coordinates ensuring high-fidelity delivery of Kingdom intelligence to your sector.
            </p>
          </div>
        </Card>

        <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-8 shadow-xl border border-white/5 relative overflow-hidden group hover:shadow-2xl transition-all">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-125 transition-transform duration-700">
            <Maximize2 className="h-24 w-24 text-accent" />
          </div>
          <div className="space-y-4 relative z-10">
            <div className="h-12 w-12 rounded-2xl bg-white/5 text-primary flex items-center justify-center">
              <Share2 className="h-6 w-6" />
            </div>
            <h4 className="text-xl font-black uppercase italic leading-none">Global Coverage</h4>
            <p className="text-slate-400 text-xs font-medium italic leading-relaxed">
              Broadcasting the Kingdom lifestyle and culture to every citizen in the network grid across the earth.
            </p>
          </div>
        </Card>
      </div>

      <footer className="text-center pt-10">
        <div className="inline-flex items-center gap-3 px-8 py-3 bg-slate-100 rounded-full border border-slate-200">
          <Signal className="h-5 w-5 text-primary" />
          <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">Unbroken Prophetic Sound</span>
        </div>
      </footer>
    </div>
  );
}
