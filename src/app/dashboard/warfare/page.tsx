"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Swords, 
  Shield, 
  Zap, 
  ChevronRight, 
  Flame, 
  Target, 
  Radar, 
  Activity,
  Bird,
  Crown,
  Anchor,
  AlertTriangle,
  Radio
} from "lucide-react";
import { cn } from "@/lib/utils";
import { WARFARE_DATA } from "@/lib/warfare-content";

export default function WarfareTrainingHub() {
  const router = useRouter();

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Swords className="h-4 w-4" />
            Strategic Training
          </div>
          <Badge className="bg-red-600 text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full animate-pulse shadow-lg">
            Threat Level: ACTIVE
          </Badge>
        </div>
        <div className="space-y-2">
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Warfare Grounds</h2>
          <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
            "Training the three-fold force to detect, engage, and neutralize every dark coordinate in the spiritual and physical grid."
          </p>
        </div>
      </header>

      {/* TACTICAL STATUS BAR */}
      <section className="px-2">
        <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-8 overflow-hidden relative shadow-2xl">
          <div className="absolute top-0 right-0 p-8 opacity-5"><Radar className="h-32 w-32 animate-spin-slow" /></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-red-600/20 flex items-center justify-center text-red-500 border border-red-500/20">
                <Flame className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Signal Strength</span>
                <p className="text-sm font-black italic text-white uppercase">High Altitude: CLEAR</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-amber-600/20 flex items-center justify-center text-amber-500 border border-amber-500/20">
                <Target className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Territorial Ops</span>
                <p className="text-sm font-black italic text-white uppercase">Ground Sector: ALIGNED</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-blue-600/20 flex items-center justify-center text-blue-500 border border-blue-500/20">
                <Activity className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Deep Grid Scan</span>
                <p className="text-sm font-black italic text-white uppercase">Marine Sector: SECURE</p>
              </div>
            </div>
          </div>
        </Card>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 px-2">
        {Object.values(WARFARE_DATA).map((force) => (
          <Card 
            key={force.id} 
            className="rounded-[3rem] border-none bg-white shadow-xl hover:shadow-2xl transition-all overflow-hidden flex flex-col group h-full border border-slate-100 relative cursor-pointer"
            onClick={() => router.push(`/dashboard/warfare/${force.id}`)}
          >
            <div className={cn("h-2 w-full", force.color)} />
            <CardHeader className="p-8 pb-4">
              <div className="flex justify-between items-start mb-6">
                <div className={cn("h-16 w-16 rounded-[1.8rem] flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform", force.color)}>
                  <force.icon className="h-8 w-8" />
                </div>
                <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-slate-100 text-slate-400">{force.force} UNIT</Badge>
              </div>
              <CardTitle className="text-2xl font-black uppercase italic leading-none group-hover:text-primary transition-colors">{force.title}</CardTitle>
            </CardHeader>
            <CardContent className="px-8 flex-1 space-y-6">
              <p className="text-xs text-slate-500 font-medium italic leading-relaxed">
                "{force.description}"
              </p>
              <div className="space-y-3 pt-4 border-t border-slate-50">
                <div className="flex items-center gap-2 text-[9px] font-black uppercase text-slate-400 tracking-widest">
                  <Target className="h-3.5 w-3.5 text-primary" />
                  Primary Target
                </div>
                <p className="text-[10px] font-bold text-slate-900 uppercase italic truncate">{force.target}</p>
              </div>
            </CardContent>
            <CardFooter className="p-8 pt-0">
              <Button className="w-full h-12 bg-[#0b0e14] text-white hover:bg-black rounded-2xl font-black uppercase text-[10px] shadow-xl group/btn">
                Enter Sector Training
                <ChevronRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </section>

      <Card className="rounded-[4rem] border-none bg-primary text-white p-12 overflow-hidden relative mx-2 shadow-2xl group text-center md:text-left">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <Shield className="h-96 w-96" />
        </div>
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10 relative z-10">
          <div className="space-y-4 flex-1">
            <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full">Global Command</Badge>
            <h3 className="text-4xl font-black uppercase italic leading-tight">Armor of the <br /> New Creation</h3>
            <p className="text-white/60 text-lg font-medium italic leading-relaxed">
              "We wrestle not against flesh and blood, but against principalities, powers, and spiritual wickedness in high places. Stay aligned, stay armored."
            </p>
          </div>
          <Button 
            className="h-16 px-12 bg-white text-primary hover:bg-accent hover:text-white rounded-2xl font-black uppercase text-xs shadow-2xl transition-all"
            onClick={() => router.push('/dashboard/mandate')}
          >
            Review Mandate
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
