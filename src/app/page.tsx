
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

export default function LandingPage() {
  const { user, isLoading } = useUser();

  return (
    <div className="min-h-screen bg-white flex flex-col font-body selection:bg-accent/20 text-slate-900 overflow-x-hidden">
      <nav className="fixed top-0 left-0 right-0 z-[100] bg-white/90 backdrop-blur-xl border-b border-slate-100 h-16 md:h-20 flex items-center">
        <div className="max-w-7xl mx-auto w-full px-4 md:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/20">
              <Users className="h-4 w-4 md:h-5 md:w-5 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-headline text-sm md:text-xl italic tracking-tighter text-slate-900 uppercase">Family Hubs</span>
              <span className="text-[6px] md:text-[8px] font-black tracking-widest text-accent uppercase mt-1">Global Network</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4 md:gap-8">
            <Link href="/support" className="hidden lg:block text-[9px] font-black uppercase text-slate-400 hover:text-primary tracking-widest transition-colors">Support</Link>
            <Button asChild className="h-9 md:h-11 px-4 md:px-8 bg-primary text-white hover:bg-accent hover:text-white rounded-full font-black uppercase italic text-[9px] md:text-[10px] shadow-xl transition-all">
              {isLoading ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : user ? (
                <Link href="/dashboard">Access Dashboard</Link>
              ) : (
                <Link href="/login">Connect Now</Link>
              )}
            </Button>
          </div>
        </div>
      </nav>

      <main className="flex-1 pt-16 md:pt-20">
        <section className="relative min-h-[90vh] flex flex-col items-center justify-center px-6 text-center overflow-hidden bg-[#020617]">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,hsl(var(--accent))_0%,transparent_50%)] opacity-20" />
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid-landing" width="50" height="50" patternUnits="userSpaceOnUse">
                  <path d="M 50 0 L 0 0 0 50" fill="none" stroke="white" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid-landing)" />
            </svg>
          </div>

          <div className="max-w-6xl mx-auto space-y-12 relative z-10 animate-fade-in py-12 md:py-20">
            <div className="space-y-8">
              <div className="flex justify-center">
                <Badge className="bg-accent/10 text-accent border border-accent/20 px-6 py-2 font-black text-[8px] md:text-[10px] uppercase tracking-[0.4em] rounded-full">
                  Growing In Faith Global Church
                </Badge>
              </div>

              <div className="flex flex-col space-y-0 md:-space-y-6">
                <h1 className="text-5xl sm:text-7xl md:text-9xl font-headline font-black uppercase tracking-tighter text-white leading-none">
                  Transforming
                </h1>
                <h1 className="text-5xl sm:text-7xl md:text-9xl font-headline font-black italic uppercase tracking-tighter text-accent leading-none">
                  Non Extinct
                </h1>
                <h1 className="text-5xl sm:text-7xl md:text-9xl font-headline font-black uppercase tracking-tighter text-slate-700/40 leading-none">
                  Into Existence
                </h1>
              </div>

              <p className="text-slate-400 text-sm md:text-xl max-w-2xl mx-auto leading-relaxed font-medium italic px-4 pt-4">
                "Restoring life and purpose to every community through the manifestation of Kingdom realities."
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 w-full max-w-md mx-auto px-4 pt-6">
              <Button asChild size="lg" className="w-full sm:flex-1 h-16 bg-white text-primary hover:bg-accent hover:text-white rounded-[1.5rem] font-black uppercase italic text-xs shadow-2xl transition-all group border-none">
                <Link href="/login" className="flex items-center justify-center gap-3">
                  Join Our Community
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1 shrink-0" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="py-24 px-4 md:px-8 max-w-7xl mx-auto space-y-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 space-y-6 shadow-xl relative overflow-hidden border-t-4 border-accent h-full flex flex-col">
              <div className="absolute top-0 right-0 p-6 opacity-5"><Globe className="h-24 w-24" /></div>
              <Badge className="bg-accent/10 text-accent border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full w-fit">Our Vision</Badge>
              <h3 className="text-xl md:text-2xl font-black uppercase italic leading-none tracking-tight">Transforming <br /> Non Extinct <br /> Into Existence</h3>
              <p className="text-slate-400 text-sm font-medium italic leading-relaxed flex-1">"Manifesting the realities of God's Kingdom in every territory, restoring life and purpose where hope has grown faint."</p>
            </Card>

            <Card className="rounded-[3rem] border-none bg-primary text-white p-10 space-y-6 shadow-xl relative overflow-hidden border-t-4 border-accent h-full flex flex-col">
              <div className="absolute top-0 right-0 p-6 opacity-10"><Sparkles className="h-24 w-24 text-accent" /></div>
              <Badge className="bg-white/10 text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full w-fit">Our Purpose</Badge>
              <h3 className="text-xl md:text-2xl font-black uppercase italic leading-none tracking-tight">Identity & <br /> Purpose</h3>
              <p className="text-white/60 text-sm font-medium italic leading-relaxed flex-1">"To help believers discover who and what they are in Christ Jesus, and to help people find their God-given purpose and assignment on earth."</p>
            </Card>

            <Card className="rounded-[3rem] border-none bg-white text-slate-900 p-10 space-y-6 shadow-xl relative overflow-hidden border-t-4 border-accent ring-1 ring-slate-100 h-full flex flex-col">
              <div className="absolute top-0 right-0 p-6 opacity-5"><Target className="h-24 w-24" /></div>
              <Badge className="bg-primary text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full w-fit">The Goal</Badge>
              <div className="space-y-4 flex-1 flex flex-col">
                <h3 className="text-xl md:text-2xl font-black uppercase italic leading-none tracking-tight">Raising Leaders</h3>
                <p className="text-slate-500 text-sm font-medium italic leading-relaxed mb-6">"Raising a force that will lead and influence the earth with Kingdom principles, lifestyle, and culture."</p>
                <div className="grid grid-cols-2 gap-4 mt-auto">
                  {["Connect", "Identify", "Equip", "Deploy"].map((step, i) => (
                    <div key={step} className="flex items-center gap-3">
                      <div className="h-6 w-6 rounded-lg bg-primary text-white flex items-center justify-center font-black text-[10px]">0{i+1}</div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-10">
              <div className="space-y-6">
                <Badge className="bg-primary/5 text-primary border-none px-6 py-2 font-black text-[10px] uppercase tracking-widest rounded-full">Our Mission</Badge>
                <h2 className="text-3xl md:text-5xl font-black uppercase italic leading-none tracking-tighter">Community <br /> <span className="text-primary">Engagement</span></h2>
              </div>
              
              <div className="space-y-8">
                {[
                  { title: "Save", desc: "Helping people find hope and purpose through faith in Christ Jesus.", icon: Flame },
                  { title: "Equip", desc: "Training and empowering members through Bible Institute courses.", icon: BookOpen },
                  { title: "Deploy", desc: "Supporting members as they fulfill their God-given assignments.", icon: Rocket }
                ].map((item, idx) => (
                  <div key={item.title} className="flex gap-8 items-start group">
                    <div className="h-14 w-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-sm shrink-0 font-black text-lg">
                      0{idx + 1}
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-xl md:text-2xl font-black uppercase italic text-slate-900 leading-none">{item.title}</h4>
                      <p className="text-sm text-slate-500 font-medium italic leading-relaxed">"{item.desc}"</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative rounded-[4rem] overflow-hidden shadow-2xl h-[500px] md:h-[600px] border-8 border-slate-50">
              <img 
                src="https://picsum.photos/seed/deploy22/800/1200" 
                className="w-full h-full object-cover grayscale opacity-20" 
                alt="Mission" 
                data-ai-hint="global mission"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-transparent" />
              <div className="absolute bottom-10 left-10 right-10 space-y-4">
                <Badge className="bg-accent text-white border-none px-4 py-1.5 font-black text-[10px] uppercase tracking-widest">Global Reach</Badge>
                <h4 className="text-2xl md:text-3xl font-black text-white uppercase italic leading-none">Establishing Territories</h4>
                <p className="text-white/60 text-sm italic leading-relaxed">Raising a dedicated team to lead and influence the earth with Kingdom principles and culture.</p>
              </div>
            </div>
          </div>

          <Card className="relative rounded-[4rem] overflow-hidden bg-primary text-white border-none p-12 md:p-24 shadow-2xl group text-center">
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <Zap className="h-[500px] w-[500px] absolute -top-20 -right-20 rotate-12" />
            </div>
            
            <div className="relative z-10 max-w-3xl mx-auto space-y-12">
              <div className="space-y-6">
                <div className="flex items-center justify-center gap-3 text-accent font-black uppercase tracking-[0.4em] text-[10px]">
                  <ShieldCheck className="h-5 w-5" />
                  Expansion
                </div>
                <h2 className="text-3xl md:text-6xl font-black uppercase italic text-white tracking-tighter leading-none">
                  Join a <br /> Local Hub
                </h2>
                <p className="text-white/60 text-sm md:text-lg max-w-xl mx-auto italic leading-relaxed">
                  "Connect with the network leading and influencing the earth with Kingdom principles and culture."
                </p>
              </div>

              <Button asChild className="h-16 px-16 bg-white text-primary hover:bg-accent hover:text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95">
                <Link href="/login">Get Started Now</Link>
              </Button>
            </div>
          </Card>
        </section>
      </main>

      <footer className="bg-[#0b0e14] text-white py-20 px-8 mt-auto">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="flex flex-col lg:flex-row justify-between items-start gap-12">
            <div className="flex items-center gap-5">
              <div className="bg-accent p-4 rounded-2xl shadow-lg shadow-accent/10">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-headline text-2xl md:text-3xl tracking-tighter text-white uppercase italic">Family Hubs</span>
                <span className="text-[10px] font-black tracking-[0.4em] uppercase text-accent mt-2">The Global Network</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-12 w-full lg:w-auto">
              <div className="space-y-6">
                <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Navigation</h5>
                <div className="flex flex-col gap-4">
                  <Link href="/login" className="text-[11px] font-black uppercase text-slate-400 hover:text-white transition-colors">Connect</Link>
                  <Link href="/support" className="text-[11px] font-black uppercase text-slate-400 hover:text-white transition-colors">Support</Link>
                </div>
              </div>
              <div className="space-y-6">
                <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Links</h5>
                <div className="flex flex-col gap-4">
                  <Link href="/privacy" className="text-[11px] font-black uppercase text-slate-400 hover:text-white transition-colors">Privacy Policy</Link>
                  <Link href="/terms" className="text-[11px] font-black uppercase text-slate-400 hover:text-white transition-colors">Terms of Use</Link>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-4">
              <Flame className="h-5 w-5 text-primary" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-700">Growing In Faith Global Church © 2026</p>
            </div>
            <div className="flex items-center gap-4 flex-wrap justify-center">
              <Badge variant="outline" className="border-white/10 text-slate-600 font-black text-[9px] uppercase tracking-widest px-6 py-2 rounded-full">Global Headquarters</Badge>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
