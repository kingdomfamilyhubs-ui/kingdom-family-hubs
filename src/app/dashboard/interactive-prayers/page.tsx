"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Flame, 
  Search, 
  ChevronRight, 
  Target, 
  Zap,
  Clock,
  ShieldCheck,
  Activity,
  Gavel,
  Sun,
  CloudSun,
  Moon
} from "lucide-react";
import { PRAYER_PROTOCOLS, getDailyMandate } from "@/lib/prayer-protocols";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";

export default function InteractivePrayersHub() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [dailyMandate, setDailyMandate] = useState<any>(null);

  useEffect(() => {
    setDailyMandate(getDailyMandate(new Date()));
  }, []);

  const filteredProtocols = PRAYER_PROTOCOLS.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleReviewCycle = () => {
    const section = document.getElementById('daily-cycle-section');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-6 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <Flame className="h-4 w-4 animate-pulse text-red-500" />
              Intercession Terminal
            </div>
            <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Prophetic Decrees</h2>
            <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
              "10,000 structured prophetic protocols designed to synchronize your spirit with the 2026 Kingdom mandate."
            </p>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="bg-primary/5 px-6 py-2 rounded-full border border-primary/10 flex items-center gap-2 shadow-sm">
                <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Grid Fire: ACTIVE</span>
             </div>
          </div>
        </div>
        
        <div className="relative group pt-4">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan for specific protocols (e.g. Dominion, Finance, Health)..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm focus-visible:ring-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {/* DAILY MANDATE CYCLE */}
      {dailyMandate && (
        <section id="daily-cycle-section" className="px-2 space-y-8 scroll-mt-24">
           <div className="flex items-center gap-3 px-4">
             <Clock className="h-5 w-5 text-primary" />
             <h3 className="text-xl font-black uppercase italic text-slate-900">Today's Command Cycle</h3>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { data: dailyMandate.morning, icon: Sun, color: "text-amber-500", bg: "bg-amber-50" },
                { data: dailyMandate.day, icon: CloudSun, color: "text-blue-500", bg: "bg-blue-50" },
                { data: dailyMandate.night, icon: Moon, color: "text-indigo-500", bg: "bg-indigo-50" }
              ].map((slot, i) => (
                <Card key={i} className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden group hover:scale-[1.02] transition-all border border-slate-50">
                  <CardContent className="p-8 space-y-6">
                    <div className="flex justify-between items-start">
                      <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center shadow-lg", slot.bg)}>
                        <slot.icon className={cn("h-6 w-6", slot.color)} />
                      </div>
                      <Badge variant="ghost" className="text-[8px] font-black uppercase text-slate-400 tracking-widest">{slot.data.time}</Badge>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-lg font-black uppercase italic text-slate-900">{slot.data.title}</h4>
                      <p className="text-xs text-slate-500 font-medium italic leading-relaxed line-clamp-2">"<AutoTranslate>{slot.data.decree}</AutoTranslate>"</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      className="p-0 text-primary font-black uppercase text-[9px] tracking-widest group-hover:translate-x-2 transition-transform"
                      onClick={() => router.push(`/dashboard/interactive-prayers/${slot.data.id}`)}
                    >
                      Engage Signal <ChevronRight className="ml-1 h-3 w-3" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
           </div>
        </section>
      )}

      {/* CORE PROTOCOL GRID */}
      <section className="px-2 space-y-8 pt-6">
        <div className="flex items-center justify-between px-4">
           <div className="flex items-center gap-3">
             <ShieldCheck className="h-6 w-6 text-primary" />
             <h3 className="text-xl font-black uppercase italic text-slate-900">Protocol Library</h3>
           </div>
           <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase px-4 py-1 rounded-full">{PRAYER_PROTOCOLS.length} Established Units</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
                    UNIT {idx + 1}
                  </Badge>
                </div>
              </div>

              <CardContent className="p-8 md:p-10 flex-1 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">{protocol.subtitle}</span>
                  <h3 className="text-2xl md:text-3xl font-black uppercase italic leading-none text-slate-900 group-hover:text-primary transition-colors">
                    <AutoTranslate>{protocol.title}</AutoTranslate>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium italic leading-relaxed">
                    "<AutoTranslate>{protocol.description}</AutoTranslate>"
                  </p>
                </div>

                <div className="pt-8 border-t border-slate-50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="h-3.5 w-3.5 text-emerald-500" />
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Active Frequency</span>
                  </div>
                  <Button variant="ghost" className="p-0 text-primary font-black uppercase text-[10px] tracking-widest group-hover:translate-x-2 transition-transform">
                    Enter War Room <ChevronRight className="ml-1 h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Card className="rounded-[4rem] border-none bg-primary text-white p-12 md:p-24 overflow-hidden relative mx-2 shadow-2xl group border-l-8 border-accent">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <Gavel className="h-[500px] w-[500px] text-accent" />
        </div>
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-16 relative z-10">
          <div className="space-y-10 flex-1 text-center md:text-left">
            <div className="space-y-6">
              <Badge className="bg-white/20 text-white border-none px-6 py-2 font-black text-[10px] uppercase tracking-[0.4em] rounded-full">Global Mandate</Badge>
              <h3 className="text-4xl md:text-7xl font-black uppercase italic leading-[0.9] tracking-tighter">The 10,000 <br /> Decree Grid</h3>
              <p className="text-white/70 text-sm md:text-xl font-medium leading-relaxed italic border-l-4 border-accent/20 pl-8">
                "Maintaining a continuous sound of dominion. Our 10,000-prayer initiative ensures every citizen is equipped with specific prophetic intelligence for every moment of the year."
              </p>
            </div>
            
            <div className="flex items-center justify-center md:justify-start gap-8 pt-4">
               <div className="flex flex-col gap-1">
                  <span className="text-3xl font-black italic">365</span>
                  <span className="text-[8px] font-black uppercase text-slate-400">Days of Fire</span>
               </div>
               <div className="flex flex-col gap-1">
                  <span className="text-3xl font-black italic">10K</span>
                  <span className="text-[8px] font-black uppercase text-slate-400">Active Decrees</span>
               </div>
               <div className="flex flex-col gap-1">
                  <span className="text-3xl font-black italic">24/7</span>
                  <span className="text-[8px] font-black uppercase text-slate-400">Signal Uptime</span>
               </div>
            </div>
          </div>
          <Button 
            className="h-20 px-16 bg-white text-primary hover:bg-accent hover:text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95 border-none"
            onClick={handleReviewCycle}
          >
            Review Daily Cycle <ChevronRight className="ml-3 h-5 w-5" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
