"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Flame, 
  Search, 
  Plus, 
  Swords, 
  Shield, 
  Zap, 
  ChevronRight, 
  Target, 
  Sparkles,
  Loader2,
  Crown,
  Heart,
  Globe,
  Radio,
  Gavel
} from "lucide-react";
import { PRAYER_PROTOCOLS } from "@/lib/prayer-protocols";
import { cn } from "@/lib/utils";

export default function InteractivePrayersHub() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredProtocols = PRAYER_PROTOCOLS.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-6 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <Flame className="h-4 w-4 animate-pulse text-red-500" />
              Intercession Terminal
            </div>
            <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Interactive Prayers</h2>
            <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
              "Structured prophetic protocols designed to align your spirit with Kingdom mandates."
            </p>
          </div>
        </div>
        
        <div className="relative group pt-4">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan for prayer protocols (e.g. Dominion, Finance)..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm focus-visible:ring-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-2">
        {filteredProtocols.map((protocol, idx) => (
          <Card 
            key={protocol.id} 
            className="group rounded-[3rem] border-none bg-white shadow-xl hover:shadow-2xl transition-all cursor-pointer overflow-hidden border border-slate-100 flex flex-col h-full"
            onClick={() => router.push(`/dashboard/interactive-prayers/${protocol.id}`)}
          >
            <div className={cn("p-8 md:p-10 text-white shrink-0 relative overflow-hidden", protocol.color)}>
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-700">
                <Zap className="h-32 w-32" />
              </div>
              <div className="relative z-10 flex justify-between items-start">
                <div className="h-16 w-16 rounded-[1.5rem] bg-white/20 backdrop-blur-xl border border-white/20 flex items-center justify-center text-4xl shadow-xl">
                  {protocol.icon}
                </div>
                <Badge className="bg-white/20 text-white border-none font-black text-[8px] uppercase tracking-widest px-4 py-1 rounded-full">
                  LEVEL {idx + 1}
                </Badge>
              </div>
            </div>

            <CardContent className="p-8 md:p-10 flex-1 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">{protocol.subtitle}</span>
                <h3 className="text-2xl md:text-3xl font-black uppercase italic leading-none text-slate-900 group-hover:text-primary transition-colors">{protocol.title}</h3>
                <p className="text-xs text-slate-500 font-medium italic leading-relaxed">"{protocol.description}"</p>
              </div>

              <div className="pt-8 border-t border-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                     {[...Array(3)].map((_, i) => <div key={i} className="h-5 w-5 rounded-full border-2 border-white bg-slate-100" />)}
                  </div>
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Active Intercessors</span>
                </div>
                <Button variant="ghost" className="p-0 text-primary font-black uppercase text-[10px] tracking-widest group-hover:translate-x-2 transition-transform">
                  Enter War Room <ChevronRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-[4rem] border-none bg-primary text-white p-12 overflow-hidden relative mx-2 shadow-2xl group border-l-8 border-accent">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <Gavel className="h-[500px] w-[500px] text-accent" />
        </div>
        <div className="max-w-2xl space-y-8 relative z-10 text-center md:text-left">
          <div className="space-y-4">
            <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full">Global Mandate</Badge>
            <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-[0.9] tracking-tighter">Raising a Force <br /> of Fire</h3>
            <p className="text-white/70 text-sm md:text-lg font-medium italic leading-relaxed">
              "The grid is sustained by the sound of corporate intercession. Choose your protocol and begin the synchronization cycle."
            </p>
          </div>
          <Button 
            className="h-16 px-12 bg-white text-primary hover:bg-accent hover:text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Review Protocols <ChevronRight className="ml-3 h-5 w-5" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
