
"use client";

import React from "react";
import { ChevronLeft, Tv, Shield, Radio, Share2, Maximize2, Signal, Wifi, Zap, Star, Loader2, MonitorPlay } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { getEmbedUrl } from "@/lib/live";

/**
 * Royal Kids TV Internal Terminal
 * Dedicated internal broadcast environment for Kingdom Hero curriculum content.
 * Now synchronized with the LiveSessions grid for dynamic updates.
 */
export default function RoyalKidsTV() {
  const router = useRouter();
  const firestore = useFirestore();

  // Index-Free Protocol: Fetch recent signals and filter for KIDS targetNetwork client-side
  const kidsTvQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), orderBy("createdAt", "desc"), limit(10)),
    [firestore]
  );
  const { data: sessions, isLoading } = useCollection(kidsTvQuery);
  
  // Find the most recent signal explicitly targeting the KIDS network
  const activeSession = (sessions || []).find(s => s.targetNetwork === "KIDS");

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-20 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px]" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back to HQ
          </Button>
          <Badge className="bg-accent text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">
            Kids Network Satellite
          </Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Tv className="h-4 w-4" />
            Kingdom Adventures
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Royal Kids TV</h2>
          <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
            "24/7 Spiritual equipment and Kingdom stories for young heroes. Training the next generation of Kingdom leaders."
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
          ) : activeSession && activeSession.status === "LIVE" ? (
            <div className="relative w-full h-full overflow-hidden">
              <iframe 
                src={getEmbedUrl(activeSession.externalUrl)} 
                className="w-full h-full border-none"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
              {/* Broadcast Shield Overlay */}
              <div className="absolute inset-0 z-20 pointer-events-auto bg-transparent cursor-default" />
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-center p-12 space-y-8 bg-gradient-to-br from-[#0b0e14] via-[#1e1e1e] to-[#0b0e14]">
               <div className="relative">
                 <div className="h-32 w-32 rounded-[2.5rem] bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <MonitorPlay className="h-16 w-16 text-primary animate-pulse" />
                 </div>
                 <div className="absolute -top-2 -right-2 h-10 w-10 bg-red-600 rounded-full flex items-center justify-center text-white font-black text-[10px] border-4 border-[#0b0e14]">OFF</div>
               </div>
               <div className="space-y-3">
                 <h3 className="text-3xl font-black uppercase italic text-white leading-none">Hero Hub Standby</h3>
                 <p className="text-slate-500 text-sm font-medium italic max-w-sm mx-auto">"The satellite is scanning for the next Kingdom Adventure signal. Check back shortly for a live transmission."</p>
               </div>
               <div className="flex items-center gap-3 px-6 py-2 bg-white/5 rounded-full border border-white/5">
                  <Wifi className="h-4 w-4 text-slate-600" />
                  <span className="text-[9px] font-black uppercase text-slate-600 tracking-[0.2em]">Signal Search Active</span>
               </div>
            </div>
          )}
          
          {activeSession?.status === "LIVE" && (
            <div className="absolute top-6 left-6 md:top-10 md:left-10 flex items-center gap-3 px-6 py-2.5 bg-accent/90 backdrop-blur-xl text-primary rounded-full z-30 shadow-2xl border border-accent/50 animate-pulse pointer-events-none">
              <Wifi className="h-4 w-4 text-primary shrink-0" />
              <span className="text-[9px] md:text-[11px] font-black uppercase tracking-[0.2em]">KIDS HERO SIGNAL ACTIVE</span>
            </div>
          )}
        </Card>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 px-2">
        <Card className="rounded-[2.5rem] border-none bg-white p-8 shadow-xl border border-slate-50 group hover:shadow-2xl transition-all">
          <div className="space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
              <Zap className="h-6 w-6" />
            </div>
            <h4 className="text-xl font-black uppercase italic leading-none text-slate-900">Hero Training</h4>
            <p className="text-xs text-slate-500 font-medium italic leading-relaxed">
              Equipping young hearts with wisdom, courage, and faith through animated Kingdom protocols.
            </p>
          </div>
        </Card>
        
        <Card className="rounded-[2.5rem] border-none bg-white p-8 shadow-xl border border-slate-50 group hover:shadow-2xl transition-all">
          <div className="space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-slate-900 text-accent flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
              <Shield className="h-6 w-6" />
            </div>
            <h4 className="text-xl font-black uppercase italic leading-none text-slate-900">Secure Content</h4>
            <p className="text-xs text-slate-500 font-medium italic leading-relaxed">
              Safe, high-fidelity biblical entertainment designed to establish Kingdom culture in the home.
            </p>
          </div>
        </Card>

        <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-8 shadow-xl border border-white/5 relative overflow-hidden group hover:shadow-2xl transition-all">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-125 transition-transform duration-700">
            <Star className="h-24 w-24 text-accent" />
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
          <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">Unbroken Hero Signal</span>
        </div>
      </footer>
    </div>
  );
}
