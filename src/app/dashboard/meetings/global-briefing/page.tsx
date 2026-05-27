"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  ExternalLink, 
  ShieldCheck, 
  MonitorPlay, 
  Globe,
  Users,
  Wifi,
  Signal
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUser } from "@/firebase";

/**
 * Global Briefing Room Terminal
 * Authoritative entry point for all guests, members, and leaders to join corporate meetings.
 * Accessible to all citizens of the GIFGC grid.
 */
export default function GlobalBriefingRoom() {
  const { user } = useUser();
  const router = useRouter();

  if (!user) return null;

  const handleJoinBriefing = () => {
    // AUTHORIZED COORDINATE: Restream Studio Guest/Member Entry
    window.open("https://studio.restream.io/ebw-tobw-ncf", "_blank");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fade-in pb-24">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 border border-slate-100" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Badge className="bg-emerald-600 text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg animate-pulse">
            Briefing Signal Active
          </Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <MonitorPlay className="h-4 w-4" />
            Global Briefing Room
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Briefing Room</h2>
          <p className="text-muted-foreground text-sm md:text-lg font-medium leading-relaxed max-w-2xl italic">
            "Authorized entry point for meetings, strategic alignments, and high-fidelity corporate sessions for all members."
          </p>
        </div>
      </header>

      <section className="px-2">
        <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-10 md:p-20 relative overflow-hidden shadow-2xl group border-t-4 border-primary">
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity duration-1000">
            <Globe className="h-64 w-64 text-primary" />
          </div>
          
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-black uppercase text-emerald-500 tracking-[0.4em]">Connection Ready</span>
                </div>
                <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Enter <br /> <span className="text-primary">Briefing</span></h3>
                <p className="text-slate-400 text-sm md:text-lg font-medium italic leading-relaxed">
                  "Initialize the global meeting signal. Join our church leadership and community in the virtual boardroom."
                </p>
              </div>

              <Button 
                onClick={handleJoinBriefing}
                className="h-20 px-12 bg-white text-black hover:bg-primary hover:text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95 border-none group/btn"
              >
                <Users className="h-6 w-6 mr-3 text-primary group-hover/btn:text-white" />
                Join Global Meeting
                <ExternalLink className="ml-3 h-4 w-4 opacity-30" />
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 space-y-4 text-center">
                <Wifi className="h-8 w-8 text-primary mx-auto" />
                <div className="space-y-1">
                  <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Network Status</span>
                  <p className="text-xs font-bold uppercase text-emerald-500">OPTIMAL</p>
                </div>
              </div>
              <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 space-y-4 text-center">
                <ShieldCheck className="h-8 w-8 text-primary mx-auto" />
                <div className="space-y-1">
                  <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Security</span>
                  <p className="text-xs font-bold uppercase text-white">ENCRYPTED</p>
                </div>
              </div>
              <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 space-y-4 text-center">
                <Signal className="h-8 w-8 text-primary mx-auto" />
                <div className="space-y-1">
                  <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Type</span>
                  <p className="text-xs font-bold uppercase text-white">CORPORATE</p>
                </div>
              </div>
              <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 space-y-4 text-center">
                <Users className="h-8 w-8 text-primary mx-auto" />
                <div className="space-y-1">
                  <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Access</span>
                  <p className="text-xs font-bold uppercase text-white">UNIVERSAL</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </section>

      <footer className="text-center pt-10">
        <div className="inline-flex flex-col items-center gap-4 px-10 py-6 bg-slate-100 rounded-[2.5rem] border border-slate-200">
          <div className="flex items-center gap-4">
            <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
            <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">Authorized Briefing Protocol</span>
          </div>
          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Growing In Faith Global Church • High Command</p>
        </div>
      </footer>
    </div>
  );
}