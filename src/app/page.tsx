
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
  Activity
} from "lucide-react";
import { useUser } from "@/firebase";
import { cn } from "@/lib/utils";

/**
 * Professional Institutional Landing Interface
 * Refined with Sovereign Navy and Metallic Gold palette.
 * Wording aligned exactly with user-provided Mandate.
 */
export default function LandingPage() {
  const { user, isLoading } = useUser();

  return (
    <div className="min-h-screen bg-white flex flex-col font-body selection:bg-accent/20 text-slate-900 overflow-x-hidden">
      {/* GLOBAL NAVIGATION TERMINAL */}
      <nav className="fixed top-0 left-0 right-0 z-[100] bg-white/80 backdrop-blur-xl border-b border-slate-100 h-16 md:h-20 flex items-center">
        <div className="max-w-7xl mx-auto w-full px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/20 shrink-0">
              <Users className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-headline text-lg md:text-xl italic tracking-tighter text-slate-900 uppercase">Family Hubs</span>
              <span className="text-[7px] font-black tracking-[0.4em] text-accent uppercase mt-1">Global Mandate Network</span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <Link href="/support" className="hidden md:block text-[9px] font-black uppercase text-slate-400 hover:text-primary tracking-widest transition-colors">Support Signal</Link>
            <Button asChild className="h-10 px-8 bg-primary text-white hover:bg-accent hover:text-white rounded-full font-black uppercase italic text-[10px] shadow-xl transition-all">
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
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
        <section className="relative min-h-[90vh] flex flex-col items-center justify-center px-6 text-center overflow-hidden bg-[#020617]">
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

          <div className="max-w-6xl mx-auto space-y-12 relative z-10 animate-fade-in">
            <div className="space-y-8">
              <Badge className="bg-accent/10 text-accent border border-accent/20 px-6 py-1.5 font-black text-[10px] uppercase tracking-[0.4em] rounded-full">
                Growing In Faith Global Church
              </Badge>

              <div className="space-y-1">
                <h1 className="text-5xl sm:text-7xl md:text-9xl font-headline font-black uppercase tracking-tighter text-white leading-none">
                  Transforming
                </h1>
                <h1 className="text-5xl sm:text-7xl md:text-9xl font-headline font-black italic uppercase tracking-tighter text-accent leading-none">
                  Non Extinct
                </h1>
                <h1 className="text-5xl sm:text-7xl md:text-9xl font-headline font-black uppercase tracking-tighter text-slate-600 leading-none">
                  Into Existence
                </h1>
              </div>

              <p className="text-slate-400 text-base md:text-lg max-w-3xl mx-auto leading-relaxed font-medium italic px-4">
                "We help believers or Christians to discover who and what they are in Christ Jesus, and to help people to discover their <span className="text-accent font-bold not-italic">God-given purpose</span> and assignment here on earth."
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md mx-auto">
              <Button asChild size="lg" className="w-full sm:flex-1 h-14 bg-white text-primary hover:bg-accent hover:text-white rounded-2xl font-black uppercase italic text-xs shadow-2xl transition-all group">
                <Link href="/login" className="flex items-center justify-center gap-3">
                  Initialize Citizenship
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto h-14 px-10 rounded-2xl border-white/10 text-white hover:bg-white/5 font-black uppercase text-[10px] tracking-widest transition-all">
                <Link href="/login">Commander Login</Link>
              </Button>
            </div>
          </div>

          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce opacity-20">
            <ChevronRight className="h-6 w-6 rotate-90 text-white" />
          </div>
        </section>

        {/* MISSION & VISION SECTOR */}
        <section className="py-24 px-6 max-w-7xl mx-auto space-y-24">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {/* VISION CARD */}
            <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 space-y-8 shadow-2xl relative overflow-hidden group border-t-4 border-accent">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <Globe className="h-32 w-32" />
              </div>
              <Badge className="bg-accent/10 text-accent border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full w-fit">The Vision</Badge>
              <h3 className="text-3xl font-black uppercase italic leading-[0.9] tracking-tight">Transforming <br /> Non Extinct <br /> Into Existence</h3>
              <p className="text-slate-400 text-xs font-medium italic leading-relaxed">"Manifesting the realities of God's Kingdom in every territory, restoring life and purpose to every community."</p>
            </Card>

            {/* PURPOSE CARD */}
            <Card className="rounded-[3rem] border-none bg-primary text-white p-10 space-y-8 shadow-2xl relative overflow-hidden group border-t-4 border-accent">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                <Sparkles className="h-32 w-32 text-accent" />
              </div>
              <Badge className="bg-white/10 text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full w-fit">Our Purpose</Badge>
              <h3 className="text-3xl font-black uppercase italic leading-[0.9] tracking-tight">Identity & <br /> Purpose</h3>
              <p className="text-white/60 text-xs font-medium italic leading-relaxed">"To help believers or Christians to discover who and what they are in Christ Jesus, and to help people to discover their God-given purpose and assignment here on earth."</p>
            </Card>

            {/* ASSIGNMENT CARD */}
            <Card className="rounded-[3rem] border-none bg-white text-slate-900 p-10 space-y-8 shadow-2xl relative overflow-hidden group border-t-4 border-accent ring-1 ring-slate-100">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <Target className="h-32 w-32" />
              </div>
              <Badge className="bg-primary text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full w-fit">The Assignment</Badge>
              <div className="space-y-4">
                <h3 className="text-3xl font-black uppercase italic leading-[0.9] tracking-tight">Transform <br /> Generations <br /> Into Leaders</h3>
                <div className="pt-4 space-y-3">
                  {["Recruit", "Identify", "Equip", "Deploy"].map((step, i) => (
                    <div key={step} className="flex items-center gap-3">
                      <div className="h-5 w-5 rounded-lg bg-primary text-white flex items-center justify-center font-black text-[9px]">0{i+1}</div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {/* HUB ESTABLISHMENT CALL */}
          <div className="relative rounded-[4rem] overflow-hidden shadow-2xl border border-slate-100 group">
            <div className="absolute inset-0">
              <img 
                src="https://picsum.photos/seed/hub88/1200/800" 
                className="w-full h-full object-cover opacity-5 grayscale group-hover:grayscale-0 group-hover:opacity-10 transition-all duration-1000" 
                alt="Leadership" 
                data-ai-hint="community oversight"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-white via-white/95 to-slate-50" />
            </div>
            
            <div className="relative z-10 p-10 md:p-20 flex flex-col items-center text-center space-y-10">
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-3 text-primary font-black uppercase tracking-[0.4em] text-[10px]">
                  <ShieldCheck className="h-5 w-5" />
                  Territorial Expansion
                </div>
                <h2 className="text-4xl md:text-7xl font-black uppercase italic text-slate-900 tracking-tighter leading-none">
                  Establish <br /> <span className="text-accent">Your Hub</span>
                </h2>
                <p className="text-slate-500 text-lg md:text-xl font-medium max-w-2xl mx-auto italic">
                  "Raising a force that will lead and influence the earth with Kingdom principles, lifestyle, and culture."
                </p>
              </div>

              <Button asChild className="h-16 px-16 bg-[#020617] text-white hover:bg-accent rounded-2xl font-black uppercase text-xs shadow-2xl transition-all hover:scale-105 active:scale-95">
                <Link href="/login">Establish First Signal</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* INSTITUTIONAL FOOTER */}
      <footer className="bg-[#0b0e14] text-white py-20 px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col gap-16">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
            <div className="flex items-center gap-4">
              <div className="bg-accent p-3 rounded-2xl">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-headline text-2xl tracking-tighter text-white uppercase italic">Family Hubs</span>
                <span className="text-[9px] font-black tracking-[0.3em] uppercase text-accent mt-1.5">The Global Mandate</span>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-8 md:gap-12">
              <Link href="/privacy" className="text-[10px] font-black uppercase text-slate-500 hover:text-white tracking-widest transition-colors">Privacy</Link>
              <Link href="/terms" className="text-[10px] font-black uppercase text-slate-500 hover:text-white tracking-widest transition-colors">Terms</Link>
              <Link href="/support" className="text-[10px] font-black uppercase text-slate-500 hover:text-white tracking-widest transition-colors">Support</Link>
            </div>
          </div>

          <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <Flame className="h-4 w-4 text-primary" />
              <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-600">Growing In Faith Global Church © 2026</p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="border-white/10 text-slate-500 font-black text-[8px] uppercase tracking-widest px-4">Sector: Global HQ</Badge>
              <Badge variant="outline" className="border-white/10 text-slate-500 font-black text-[8px] uppercase tracking-widest px-4">Signal: Verified</Badge>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
