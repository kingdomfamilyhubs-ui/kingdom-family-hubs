"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Users, Shield, Loader2, Target, Zap, Rocket, Globe, Sparkles, Crown } from "lucide-react";
import { useUser } from "@/firebase";

export default function LandingPage() {
  const { user, isLoading } = useUser();

  return (
    <div className="min-h-screen bg-[#020617] flex flex-col font-body selection:bg-accent/20 text-white">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-10 max-w-7xl mx-auto w-full relative z-50">
        <div className="flex items-center gap-4">
          <div className="bg-accent p-3 rounded-2xl shadow-xl shadow-accent/20">
            <Users className="h-6 w-6 text-primary" />
          </div>
          <div className="flex flex-col leading-[0.85]">
            <span className="font-headline text-2xl italic tracking-tighter text-white uppercase">Family Hubs</span>
            <span className="text-[10px] font-black tracking-[0.3em] text-accent uppercase mt-1.5">Global Mandate Network</span>
          </div>
        </div>
        <div className="flex items-center gap-10">
          <Button asChild size="lg" className="rounded-full bg-white text-primary hover:bg-accent hover:text-primary shadow-2xl h-14 sm:h-16 px-8 sm:px-12 font-black uppercase italic tracking-tighter transition-all">
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : user ? (
              <Link href="/dashboard">Access Terminal</Link>
            ) : (
              <Link href="/login">Join Network</Link>
            )}
          </Button>
        </div>
      </nav>

      {/* Hero Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-7xl mx-auto space-y-16 sm:space-y-24 py-16 sm:py-24 relative overflow-hidden">
        {/* Advanced Background Elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-6xl mx-auto space-y-12 sm:space-y-16 relative z-10">
          <div className="animate-fade-in space-y-10">
            {/* Badge */}
            <div className="inline-block bg-white/5 px-8 py-2.5 rounded-full border border-white/10 backdrop-blur-md">
              <span className="text-[8px] sm:text-[9px] font-black tracking-[0.4em] text-accent uppercase">
                GROWING IN FAITH GLOBAL CHURCH
              </span>
            </div>

            {/* Headline */}
            <div className="space-y-0 flex flex-col items-center">
              <h1 className="text-5xl sm:text-7xl md:text-9xl leading-[0.8] font-headline font-black uppercase tracking-tighter text-white">
                Transforming
              </h1>
              <h1 className="text-5xl sm:text-7xl md:text-9xl leading-[0.8] font-headline font-black italic uppercase tracking-tighter text-accent">
                Non Extinct
              </h1>
              <h1 className="text-5xl sm:text-7xl md:text-9xl leading-[0.8] font-headline font-black uppercase tracking-tighter text-slate-500">
                Into Existence
              </h1>
            </div>

            {/* Subheadline */}
            <p className="text-slate-400 text-lg sm:text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed font-medium italic px-4 mt-8">
              "We help believers discover who they are in Christ Jesus and help people discover their <span className="text-accent font-bold not-italic">God-given purpose</span> and assignment on earth."
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col w-full max-w-md mx-auto gap-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            {isLoading ? (
              <Button disabled className="w-full h-14 sm:h-16 rounded-full bg-accent/20 text-accent font-black uppercase italic tracking-widest text-xs">
                <Loader2 className="h-4 w-4 animate-spin mr-2" /> Authenticating...
              </Button>
            ) : user ? (
              <Button asChild size="lg" className="w-full h-14 sm:h-16 rounded-full bg-accent hover:bg-white text-primary font-black uppercase italic tracking-widest text-xs shadow-2xl shadow-accent/20">
                <Link href="/dashboard" className="flex items-center justify-center gap-3">
                  Resume My Mission
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild size="lg" className="w-full h-14 sm:h-16 rounded-full bg-accent hover:bg-white text-primary font-black uppercase italic tracking-widest text-xs shadow-2xl shadow-accent/20">
                  <Link href="/login" className="flex items-center justify-center gap-3">
                    Initialize Citizenship
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                
                <Button asChild size="lg" className="w-full h-14 sm:h-16 rounded-full bg-white/5 hover:bg-white/10 text-white font-black uppercase tracking-widest text-xs transition-colors border border-white/10 backdrop-blur-sm">
                  <Link href="/login">
                    Commander Login
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>

        {/* VISION & MISSION SECTION */}
        <section className="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4 animate-fade-in relative z-10" style={{ animationDelay: '0.3s' }}>
          <Card className="rounded-[3rem] border-none bg-white/[0.03] backdrop-blur-xl text-white p-10 space-y-8 shadow-2xl relative overflow-hidden text-left border border-white/10">
            <div className="absolute top-0 right-0 p-8 opacity-10"><Target className="h-32 w-32" /></div>
            <Badge className="bg-accent text-primary border-none px-4 py-1 font-black text-[10px] uppercase tracking-widest rounded-full w-fit">The Vision</Badge>
            <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-[0.9]">Transforming <br /> Non Extinct <br /> Into Existence</h3>
            <p className="text-slate-400 text-sm font-medium italic">"Manifesting the realities of God's Kingdom in every territory, restoring life and purpose to every community."</p>
          </Card>

          <Card className="rounded-[3rem] border-none bg-accent text-primary p-10 space-y-8 shadow-2xl relative overflow-hidden text-left">
            <div className="absolute top-0 right-0 p-8 opacity-20"><Sparkles className="h-32 w-32" /></div>
            <Badge className="bg-primary text-white border-none px-4 py-1 font-black text-[10px] uppercase tracking-widest rounded-full w-fit">Our Purpose</Badge>
            <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-[0.9]">Identity & <br /> Assignment</h3>
            <p className="text-primary/80 text-sm font-black italic">"To help believers discover who and what they are in Christ Jesus, and to help people to discover their God-given purpose and assignment here on earth."</p>
          </Card>

          <Card className="rounded-[3rem] border-none bg-white text-primary p-10 space-y-8 shadow-2xl relative overflow-hidden text-left">
            <div className="absolute top-0 right-0 p-8 opacity-5"><Crown className="h-32 w-32" /></div>
            <Badge className="bg-primary text-white border-none px-4 py-1 font-black text-[10px] uppercase tracking-widest rounded-full w-fit">The Mission</Badge>
            <div className="space-y-4">
              <div className="flex gap-4 items-center">
                <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center font-black text-xs">01</div>
                <span className="font-black uppercase italic text-xl">Save</span>
              </div>
              <div className="flex gap-4 items-center">
                <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center font-black text-xs">02</div>
                <span className="font-black uppercase italic text-xl">Equip</span>
              </div>
              <div className="flex gap-4 items-center">
                <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center font-black text-xs">03</div>
                <span className="font-black uppercase italic text-xl">Deploy</span>
              </div>
            </div>
          </Card>
        </section>

        {/* Establish Your Hub Card */}
        <section className="w-full max-w-4xl mx-auto animate-fade-in px-4" style={{ animationDelay: '0.4s' }}>
          <div className="bg-white rounded-[4rem] p-12 sm:p-20 relative overflow-hidden border border-white/10 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)]">
            {/* Shield Watermark */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none">
              <Shield className="w-[300px] h-[300px] sm:w-[500px] sm:h-[500px]" color="#0b0e14" strokeWidth={1} />
            </div>

            <div className="relative z-10 space-y-10">
              <div className="space-y-2">
                <h2 className="text-primary font-headline italic text-4xl sm:text-6xl md:text-7xl leading-[0.8] font-black uppercase tracking-tighter">
                  Establish
                </h2>
                <h2 className="text-accent font-headline italic text-4xl sm:text-6xl md:text-7xl leading-[0.8] font-black uppercase tracking-tighter drop-shadow-sm">
                  Your Hub
                </h2>
              </div>
              
              <p className="text-slate-600 text-lg sm:text-xl font-medium leading-relaxed max-xl mx-auto italic px-4">
                Raising a decentralized network of kingdom families. 
                Start the first gathering in your neighborhood.
              </p>

              <div className="pt-6">
                <Button asChild size="lg" className="bg-primary text-white hover:bg-accent hover:text-primary h-14 sm:h-16 px-12 sm:px-20 text-xs font-black uppercase rounded-full shadow-2xl transition-all">
                  <Link href={user ? "/dashboard/hubs" : "/login"}>
                    {user ? "Enter Hub Network" : "Establish First Signal"}
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-16 sm:py-24 px-6 border-t border-white/5 mt-16 sm:mt-24 bg-black/40">
        <div className="max-w-7xl auto flex flex-col md:flex-row justify-between items-center gap-12 sm:gap-16 mx-auto">
          <div className="flex items-center gap-4 grayscale opacity-40">
            <div className="bg-accent p-2.5 rounded-xl">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-headline text-xl tracking-tighter text-white">Family Hubs</span>
              <span className="text-[9px] font-black tracking-widest uppercase text-accent">The Mandate</span>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-8 sm:gap-12 text-[10px] sm:text-[11px] font-black tracking-[0.3em] uppercase text-slate-500">
            <Link href="/privacy" className="hover:text-accent transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-accent transition-colors">Terms</Link>
            <Link href="/support" className="hover:text-accent transition-colors">Support</Link>
          </div>
          <p className="text-[10px] font-black text-slate-700 uppercase tracking-[0.4em] text-center">
            © 2026 GROWING IN FAITH GLOBAL CHURCH
          </p>
        </div>
      </footer>
    </div>
  );
}