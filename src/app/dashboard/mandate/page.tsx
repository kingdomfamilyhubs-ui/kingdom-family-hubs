
"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  Target, 
  Zap, 
  Flame, 
  Globe, 
  Users, 
  Rocket, 
  Anchor, 
  Crown,
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  Milestone,
  Clock,
  Calendar,
  Radio,
  BookOpen,
  Sword,
  Home
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const DAILY_PROGRAMS = [
  { time: "05:00 AM", title: "Strategic Prayer Signal", type: "PRAYER", icon: Flame, description: "Global intercession to saturate the grid." },
  { time: "08:00 AM", title: "Intelligence Briefing", type: "TRAINING", icon: BookOpen, description: "Daily Bible Institute protocols and word impartation." },
  { time: "12:00 PM", title: "Mid-Day Decree", type: "MANDATE", icon: Zap, description: "Prophetic declarations for territorial dominance." },
  { time: "07:00 PM", title: "Family Altar Protocol", type: "HUB", icon: Home, description: "Localized hub prayer and family oversight." }
];

const WEEKLY_PROGRAMS = [
  { day: "Monday", title: "Leadership Briefing", focus: "Strategy", icon: Target },
  { day: "Wednesday", title: "Mid-Week Impartation", focus: "Equipment", icon: Zap },
  { day: "Friday", title: "Strategic Warfare", focus: "Intercession", icon: Sword },
  { day: "Sunday", title: "Global Grid Gathering", focus: "Deployment", icon: Globe }
];

export default function ChurchMandatePage() {
  const router = useRouter();

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      {/* HEADER: INSTITUTIONAL BRANDING */}
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <Shield className="h-4 w-4" />
          Growing In Faith Global Church
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 min-w-0">
            <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 break-words">
              The Mandate
            </h2>
            <div className="flex items-center gap-3 flex-wrap">
              <Badge className="bg-primary text-white border-none px-4 py-1 font-black text-[10px] uppercase tracking-widest rounded-full">
                Prophetic Ministry
              </Badge>
              <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Signal Verified • 2026 Cycle</span>
            </div>
          </div>
        </div>
      </header>

      {/* VISION: THE PRIMARY COORDINATE */}
      <section className="px-2">
        <Card className="rounded-[4rem] border-none bg-primary text-white p-10 md:p-20 relative overflow-hidden shadow-2xl group transition-transform hover:scale-[1.01]">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
            <Zap className="h-[500px] w-[500px]" />
          </div>
          <div className="relative z-10 space-y-8">
            <div className="space-y-4">
              <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[10px] uppercase tracking-widest">Global Vision</Badge>
              <h3 className="text-3xl md:text-6xl font-black uppercase italic leading-[0.85] tracking-tighter break-words">
                Transforming <br /> <span className="text-accent">Non-Extinct</span> <br /> Into Existence
              </h3>
            </div>
            <p className="text-white/70 text-lg md:text-xl font-medium leading-relaxed italic max-w-2xl break-words">
              "We are called to manifest the realities of the Kingdom in territories where the spiritual signal has grown faint, restoring life and purpose to every dead coordinate."
            </p>
          </div>
        </Card>
      </section>

      {/* TACTICAL PROGRAMS: DAILY & WEEKLY */}
      <section className="px-2 space-y-8">
        <div className="flex items-center gap-3 px-2">
          <Calendar className="h-6 w-6 text-primary" />
          <h3 className="text-2xl font-black uppercase italic text-slate-900">Program Protocols</h3>
        </div>

        <Tabs defaultValue="daily" className="w-full">
          <TabsList className="bg-slate-100 p-1.5 rounded-[2rem] h-16 w-full md:w-fit flex mb-8">
            <TabsTrigger value="daily" className="flex-1 md:w-48 rounded-[1.5rem] font-black uppercase italic text-xs data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
              Daily Pulse
            </TabsTrigger>
            <TabsTrigger value="weekly" className="flex-1 md:w-48 rounded-[1.5rem] font-black uppercase italic text-xs data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
              Weekly Cycle
            </TabsTrigger>
          </TabsList>

          <TabsContent value="daily" className="animate-fade-in space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {DAILY_PROGRAMS.map((prog, idx) => (
                <Card key={idx} className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 group hover:bg-[#0b0e14] hover:text-white transition-all duration-500">
                  <div className="flex justify-between items-start mb-6">
                    <div className="h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                      <prog.icon className="h-7 w-7 text-primary" />
                    </div>
                    <Badge className="bg-primary/10 text-primary border-none font-black text-[8px] uppercase px-3 py-1 group-hover:bg-primary group-hover:text-white">{prog.type}</Badge>
                  </div>
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 group-hover:text-primary transition-colors">{prog.time}</span>
                    <h4 className="text-xl font-black uppercase italic leading-none group-hover:text-white truncate">{prog.title}</h4>
                    <p className="text-xs text-slate-500 font-medium italic leading-relaxed group-hover:text-slate-400 break-words">"{prog.description}"</p>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="weekly" className="animate-fade-in space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {WEEKLY_PROGRAMS.map((prog, idx) => (
                <Card key={idx} className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-8 shadow-2xl relative overflow-hidden group hover:scale-[1.02] transition-all">
                  <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <prog.icon className="h-32 w-32" />
                  </div>
                  <div className="relative z-10 space-y-6">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase text-primary tracking-widest">{prog.day}</span>
                      <h4 className="text-lg font-black uppercase italic leading-none truncate">{prog.title}</h4>
                    </div>
                    <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                      <span className="text-[8px] font-black uppercase text-slate-500">Target Focus</span>
                      <Badge className="bg-white/5 text-white border-none font-black text-[7px] uppercase">{prog.focus}</Badge>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {/* MISSION & PURPOSE GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-2">
        {/* MISSION SECTOR */}
        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 space-y-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Target className="h-32 w-32" />
          </div>
          <div className="space-y-2 relative z-10">
            <h4 className="text-2xl font-black uppercase italic text-primary leading-none break-words">Mission Protocol</h4>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Save • Equip • Deploy</p>
          </div>
          
          <div className="space-y-6 relative z-10">
            <div className="flex gap-6 items-start">
              <div className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 font-black text-primary">01</div>
              <div className="space-y-1 min-w-0">
                <span className="text-base font-black uppercase italic break-words">Save</span>
                <p className="text-xs text-slate-400 font-medium break-words">Rescuing citizens from the kingdom of darkness into light.</p>
              </div>
            </div>
            <div className="flex gap-6 items-start">
              <div className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 font-black text-primary">02</div>
              <div className="space-y-1 min-w-0">
                <span className="text-base font-black uppercase italic break-words">Equip</span>
                <p className="text-xs text-slate-400 font-medium break-words">Training and arming the body through Bible Institute protocols.</p>
              </div>
            </div>
            <div className="flex gap-6 items-start">
              <div className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 font-black text-primary">03</div>
              <div className="space-y-1 min-w-0">
                <span className="text-base font-black uppercase italic break-words">Deploy</span>
                <p className="text-xs text-slate-400 font-medium break-words">Dispatching into God-given purpose here on earth.</p>
              </div>
            </div>
          </div>
        </Card>

        {/* PURPOSE SECTOR */}
        <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-10 flex flex-col justify-between group">
          <div className="space-y-6">
            <div className="h-16 w-16 rounded-[1.5rem] bg-slate-50 flex items-center justify-center text-primary border border-slate-100 group-hover:scale-110 transition-transform">
              <Users className="h-8 w-8" />
            </div>
            <div className="space-y-4">
              <h4 className="text-3xl font-black uppercase italic text-slate-900 leading-none break-words">The Purpose</h4>
              <p className="text-slate-500 text-lg font-medium leading-relaxed italic border-l-4 border-primary pl-6 break-words">
                "To help believers and Christians discover exactly <span className="text-primary font-bold not-italic">who and what</span> they are in Christ Jesus."
              </p>
            </div>
          </div>
          <div className="pt-6">
            <Button 
              className="w-full h-14 bg-slate-900 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest"
              onClick={() => router.push('/dashboard/academy')}
            >
              Enter Training Ground
              <ArrowUpRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </Card>
      </div>

      {/* THE ASSIGNMENT: COLONIZATION PROTOCOL */}
      <section className="px-2">
        <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-10 md:p-20 relative overflow-hidden shadow-2xl">
          <div className="absolute bottom-0 right-0 p-12 opacity-5">
            <Crown className="h-[400px] w-[400px]" />
          </div>
          <div className="max-w-4xl space-y-12 relative z-10">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Globe className="h-6 w-6 text-primary animate-pulse" />
                <Badge className="bg-primary/20 text-primary border-none px-4 py-1 font-black text-[10px] uppercase tracking-widest">Primary Assignment</Badge>
              </div>
              <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-[0.9] tracking-tighter break-words">
                Transform Generations <br /> Into <span className="text-primary">Leaders</span>
              </h3>
            </div>

            <p className="text-slate-400 text-lg md:text-xl font-medium leading-relaxed italic break-words">
              "Our objective is to raise a force that will <span className="text-white font-black not-italic">DOMINATE, GOVERN, AND COLONIZE</span> the earth with Kingdom principles, values, leadership, lifestyle, and culture."
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 border-t border-white/5">
              {[
                { label: "Principles", icon: Anchor },
                { label: "Values", icon: Shield },
                { label: "Leadership", icon: Crown },
                { label: "Culture", icon: Sparkles }
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-3 p-6 rounded-[2rem] bg-white/5 border border-white/5 min-w-0">
                  <item.icon className="h-6 w-6 text-primary shrink-0" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 truncate w-full text-center">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </section>

      {/* FOOTER: THE PROPHETIC SEAL */}
      <footer className="text-center space-y-6 pt-10">
        <div className="inline-flex items-center gap-4 px-8 py-3 bg-slate-100 rounded-full border border-slate-200 max-w-full overflow-hidden">
          <Flame className="h-5 w-5 text-primary shrink-0" />
          <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500 truncate">Prophetic Mandate Authenticated</span>
        </div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-4">
          Growing In Faith Global Church © 2026 • All Rights Reserved
        </p>
      </footer>
    </div>
  );
}
