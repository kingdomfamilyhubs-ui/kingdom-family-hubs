
"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowRight, 
  Users, 
  Shield, 
  Loader2, 
  Target, 
  Zap, 
  Rocket, 
  Globe, 
  Sparkles, 
  Crown,
  ChevronRight,
  ShieldCheck,
  Flame,
  Activity,
  Anchor,
  BookOpen
} from "lucide-react";
import { useUser } from "@/firebase";
import { cn } from "@/lib/utils";

/**
 * Professional Institutional Landing Interface
 * Refined with Sovereign Navy and Metallic Gold palette.
 * Re-arranged for maximum neatness and clarity.
 */
export default function LandingPage() {
  const { user, isLoading } = useUser();

  return (
    <div className="min-h-screen bg-white flex flex-col font-body selection:bg-accent/20 text-slate-900 overflow-x-hidden">
      {/* GLOBAL NAVIGATION TERMINAL */}
      <nav className="fixed top-0 left-0 right-0 z-[100] bg-white/80 backdrop-blur-xl border-b border-slate-100 h-16 md:h-20 flex items-center">
        <div className="max-w-7xl mx-auto w-full px-4 md:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/20 shrink-0">
              <Users className="h-4 w-4 md:h-5 md:w-5 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-headline text-base md:text-xl italic tracking-tighter text-slate-900 uppercase">Family Hubs</span>
              <span className="text-[6px] md:text-[7px] font-black tracking-[0.2em] md:tracking-[0.4em] text-accent uppercase mt-1">Global Mandate</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3 md:gap-6">
            <Link href="/support" className="hidden md:block text-[9px] font-black uppercase text-slate-400 hover:text-primary tracking-widest transition-colors">Support Signal</Link>
            <Button asChild className="h-9 md:h-10 px-4 md:px-8 bg-primary text-white hover:bg-accent hover:text-white rounded-full font-black uppercase italic text-[9px] md:text-[10px] shadow-xl transition-all">
              {isLoading ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : user ? (
                <Link href="/dashboard">Access Terminal</Link>
              ) : (
                <Link href="/login">Connect</Link>
              )}
            </Button>
          </div>
        </div>
      </nav>

      {/* HERO SECTOR: THE PRIMARY SIGNAL */}
      <main className="flex-1 pt-16 md:pt-20">
        <section className="relative min-h-[85vh] flex flex-col items-center justify-center px-6 text-center overflow-hidden bg-[#020617]">
          {/* Advanced Visual Grid Background */}
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,hsl(var(--accent))_0%,transparent_50%)] opacity-20" />
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>

          <div className="max-w-5xl mx-auto space-y-12 relative z-10 animate-fade-in">
            <div className="space-y-6">
              <div className="flex justify-center">
                <Badge className="bg-accent/10 text-accent border border-accent/20 px-4 md:px-6 py-1.5 font-black text-[8px] md:text-[10px] uppercase tracking-[0.3em] md:tracking-[0.4em] rounded-full">
                  Growing In Faith Global Church
                </Badge>
              </div>

              <div className="space-y-1">
                <h1 className="text-4xl sm:text-7xl md:text-8xl font-headline font-black uppercase tracking-tighter text-white leading-[0.9] break-words">
                  Transforming
                </h1>
                <h1 className="text-4xl sm:text-7xl md:text-8xl font-headline font-black italic uppercase tracking-tighter text-accent leading-[0.9] break-words">
                  Non Extinct
                </h1>
                <h1 className="text-4xl sm:text-7xl md:text-8xl font-headline font-black uppercase tracking-tighter text-slate-600 leading-[0.9] break-words">
                  Into Existence
                </h1>
              </div>

              <p className="text-slate-400 text-xs md:text-base max-w-2xl mx-auto leading-relaxed font-medium italic px-4">
                "Restoring life and purpose to every community through the manifestation of Kingdom realities."
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md mx-auto">
              <Button asChild size="lg" className="w-full sm:flex-1 h-12 bg-white text-primary hover:bg-accent hover:text-white rounded-xl font-black uppercase italic text-[10px] shadow-2xl transition-all group px-4">
                <Link href="/login" className="flex items-center justify-center gap-3">
                  <span className="truncate">Initialize Citizenship</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 shrink-0" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto h-12 px-8 rounded-xl border-white/10 text-white hover:bg-white/5 font-black uppercase text-[9px] tracking-widest transition-all">
                <Link href="/login">Commander Login</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* CORE MANDATE GRID: VISION, PURPOSE, ASSIGNMENT */}
        <section className="py-24 px-4 md:px-6 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
            {/* VISION SECTOR */}
            <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-8 space-y-6 shadow-xl relative overflow-hidden border-t-4 border-accent h-full flex flex-col">
              <div className="absolute top-0 right-0 p-6 opacity-5"><Globe className="h-24 w-24" /></div>
              <Badge className="bg-accent/10 text-accent border-none px-4 py-1 font-black text-[8px] uppercase tracking-widest rounded-full w-fit">The Vision</Badge>
              <h3 className="text-xl md:text-2xl font-black uppercase italic leading-none tracking-tight">Transforming <br /> Non Extinct <br /> Into Existence</h3>
              <p className="text-slate-400 text-xs font-medium italic leading-relaxed flex-1">"Manifesting the realities of God's Kingdom in every territory, restoring life and purpose where hope has grown faint."</p>
            </Card>

            {/* PURPOSE SECTOR */}
            <Card className="rounded-[2.5rem] border-none bg-primary text-white p-8 space-y-6 shadow-xl relative overflow-hidden border-t-4 border-accent h-full flex flex-col">
              <div className="absolute top-0 right-0 p-6 opacity-10"><Sparkles className="h-24 w-24 text-accent" /></div>
              <Badge className="bg-white/10 text-white border-none px-4 py-1 font-black text-[8px] uppercase tracking-widest rounded-full w-fit">Our Purpose</Badge>
              <h3 className="text-xl md:text-2xl font-black uppercase italic leading-none tracking-tight">Identity & <br /> Purpose</h3>
              <p className="text-white/60 text-xs font-medium italic leading-relaxed flex-1">"To help believers or Christians to discover who and what they are in Christ Jesus, and to help people to discover their God-given purpose and assignment here on earth."</p>
            </Card>

            {/* ASSIGNMENT SECTOR */}
            <Card className="rounded-[2.5rem] border-none bg-white text-slate-900 p-8 space-y-6 shadow-xl relative overflow-hidden border-t-4 border-accent ring-1 ring-slate-100 h-full flex flex-col">
              <div className="absolute top-0 right-0 p-6 opacity-5"><Target className="h-24 w-24" /></div>
              <Badge className="bg-primary text-white border-none px-4 py-1 font-black text-[8px] uppercase tracking-widest rounded-full w-fit">The Assignment</Badge>
              <div className="space-y-4 flex-1 flex flex-col">
                <h3 className="text-xl md:text-2xl font-black uppercase italic leading-none tracking-tight">Raise A Force</h3>
                <p className="text-slate-500 text-xs font-medium italic leading-relaxed">"Raising a force that will lead and influence the earth with Kingdom principles, lifestyle, and culture."</p>
                <div className="pt-4 grid grid-cols-2 gap-2 mt-auto">
                  {["Recruit", "Identify", "Equip", "Deploy"].map((step, i) => (
                    <div key={step} className="flex items-center gap-2">
                      <div className="h-4 w-4 rounded-md bg-primary text-white flex items-center justify-center font-black text-[8px]">0{i+1}</div>
                      <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {/* MISSION SECTOR: SAVE, EQUIP, DEPLOY */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-24">
            <div className="space-y-8 px-2 md:px-4">
              <div className="space-y-4">
                <Badge className="bg-primary/5 text-primary border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full">Our Mission</Badge>
                <h2 className="text-3xl md:text-6xl font-black uppercase italic leading-none tracking-tighter">Strategic <br /> <span className="text-primary">Mobilization</span></h2>
              </div>
              
              <div className="space-y-6">
                {[
                  { title: "Save", desc: "Helping people find hope and purpose through faith in Christ Jesus.", icon: Flame },
                  { title: "Equip", desc: "Training and empowering members through Bible Institute protocols.", icon: BookOpen },
                  { title: "Deploy", desc: "Dispatching citizens to fulfill their God-given assignments.", icon: Rocket }
                ].map((item, idx) => (
                  <div key={item.title} className="flex gap-6 items-start group">
                    <div className="h-10 w-10 md:h-12 md:w-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-sm shrink-0 font-black">
                      0{idx + 1}
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-lg font-black uppercase italic text-slate-900 leading-none">{item.title}</h4>
                      <p className="text-xs text-slate-500 font-medium italic leading-relaxed">"{item.desc}"</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative rounded-[3rem] overflow-hidden shadow-2xl h-[400px] md:h-[500px]">
              <img 
                src="https://picsum.photos/seed/deploy22/800/1000" 
                className="w-full h-full object-cover grayscale opacity-20" 
                alt="Mission" 
                data-ai-hint="global mission"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-transparent" />
              <div className="absolute bottom-6 md:bottom-10 left-6 md:left-10 right-6 md:right-10 space-y-4">
                <Badge className="bg-accent text-white border-none px-3 py-1 font-black text-[8px] uppercase tracking-widest">Global Reach</Badge>
                <h4 className="text-xl md:text-2xl font-black text-white uppercase italic leading-none">Establishing Territories</h4>
                <p className="text-white/60 text-xs italic">A force that leads with Kingdom lifestyle and culture.</p>
              </div>
            </div>
          </div>

          {/* HUB ESTABLISHMENT CALL */}
          <Card className="relative rounded-[3.5rem] overflow-hidden bg-primary text-white border-none p-8 md:p-20 shadow-2xl group text-center">
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <Zap className="h-[400px] w-[400px] absolute -top-20 -right-20 rotate-12" />
            </div>
            
            <div className="relative z-10 max-w-3xl mx-auto space-y-10">
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-3 text-accent font-black uppercase tracking-[0.3em] text-[8px] md:text-[9px]">
                  <ShieldCheck className="h-4 w-4" />
                  Territorial Expansion
                </div>
                <h2 className="text-3xl md:text-7xl font-black uppercase italic text-white tracking-tighter leading-none">
                  Establish <br /> Your Hub
                </h2>
                <p className="text-white/60 text-sm md:text-lg font-medium max-w-xl mx-auto italic">
                  "Join the force leading and influencing the earth with Kingdom principles."
                </p>
              </div>

              <Button asChild className="h-14 px-12 bg-white text-primary hover:bg-accent hover:text-white rounded-2xl font-black uppercase text-[10px] shadow-2xl transition-all">
                <Link href="/login">Establish First Signal</Link>
              </Button>
            </div>
          </Card>
        </section>
      </main>

      {/* INSTITUTIONAL FOOTER */}
      <footer className="bg-[#0b0e14] text-white py-16 px-6 mt-auto">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
            <div className="flex items-center gap-4">
              <div className="bg-accent p-3 rounded-2xl shadow-lg shadow-accent/10">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-headline text-xl md:text-2xl tracking-tighter text-white uppercase italic">Family Hubs</span>
                <span className="text-[8px] md:text-[9px] font-black tracking-[0.2em] md:tracking-[0.3em] uppercase text-accent mt-1.5">The Global Mandate Network</span>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-6 md:gap-8">
              <Link href="/privacy" className="text-[9px] font-black uppercase text-slate-500 hover:text-white tracking-widest transition-colors">Privacy Protocol</Link>
              <Link href="/terms" className="text-[9px] font-black uppercase text-slate-500 hover:text-white tracking-widest transition-colors">Terms of Alignment</Link>
              <Link href="/support" className="text-[9px] font-black uppercase text-slate-500 hover:text-white tracking-widest transition-colors">Support Terminal</Link>
            </div>
          </div>

          <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <Flame className="h-4 w-4 text-primary" />
              <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-600">Growing In Faith Global Church © 2026</p>
            </div>
            <div className="flex items-center gap-4 flex-wrap justify-center">
              <Badge variant="outline" className="border-white/10 text-slate-500 font-black text-[7px] md:text-[8px] uppercase tracking-widest px-4 py-1">Authorized Hub: Global HQ</Badge>
              <Badge variant="outline" className="border-white/10 text-slate-500 font-black text-[7px] md:text-[8px] uppercase tracking-widest px-4 py-1">Signal: Verified</Badge>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
