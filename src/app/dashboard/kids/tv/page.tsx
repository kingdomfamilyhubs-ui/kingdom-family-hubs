
"use client";

import React from "react";
import { ChevronLeft, Loader2, Wifi, MonitorPlay } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { getEmbedUrl } from "@/lib/live";

/**
 * Royal Kids TV Internal Terminal
 * Dedicated internal broadcast environment for Kingdom Hero curriculum content.
 * Professional Standard: 16:9, non-clickable, non-scrollable, auto-playing.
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
  const activeSession = (sessions || []).find(s => s.targetNetwork === "KIDS" && s.status === "LIVE");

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
                key={activeSession.id}
                src={getEmbedUrl(activeSession.externalUrl)} 
                className="w-full h-full border-none"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                scrolling="no"
              />
              <div className="absolute inset-0 z-20 bg-transparent pointer-events-none" />
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-center p-12 space-y-8 bg-gradient-to-br from-[#0b0e14] via-[#1e1e1e] to-[#0b0e14]">
               <div className="relative">
                 <div className="h-32 w-32 rounded-[2.5rem] bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <MonitorPlay className="h-16 w-16 text-primary animate-pulse" />
                 </div>
               </div>
               <h3 className="text-3xl font-black uppercase italic text-white leading-none">Hero Hub Standby</h3>
            </div>
          )}
          
          {activeSession && (
            <div className="absolute top-6 left-6 md:top-10 md:left-10 flex items-center gap-3 px-6 py-2.5 bg-accent/90 backdrop-blur-xl text-primary rounded-full z-30 shadow-2xl border border-accent/50 animate-pulse pointer-events-none">
              <Wifi className="h-4 w-4 text-primary shrink-0" />
              <span className="text-[9px] md:text-[11px] font-black uppercase tracking-[0.2em]">KIDS HERO SIGNAL ACTIVE</span>
            </div>
          )}
        </Card>
      </section>
    </div>
  );
}
