
"use client";

import React from "react";
import Link from "next/link";
import { Scale, ChevronLeft, ShieldCheck, Target, Users, Zap, Gavel, AlertTriangle, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

/**
 * TERMS OF ALIGNMENT
 * The legal and spiritual contract for every GIFGC citizen and visitor.
 */
export default function TermsOfAlignment() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-body selection:bg-primary/20 pb-20 animate-fade-in">
      {/* Navigation Terminal */}
      <nav className="h-20 px-6 md:px-12 flex items-center justify-between border-b border-slate-100 bg-white/80 backdrop-blur-xl sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-3 group">
          <ChevronLeft className="h-5 w-5 text-primary group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em]">Home Grid</span>
        </Link>
        <div className="flex flex-col items-end leading-none">
          <span className="font-headline text-xl italic text-slate-900 uppercase">Terms of Alignment</span>
          <span className="text-[8px] font-black tracking-[0.4em] text-primary uppercase mt-1">Mandate Version 2026</span>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 space-y-16 py-12 md:py-20">
        <header className="space-y-6">
          <div className="h-20 w-20 bg-primary/10 rounded-[2rem] flex items-center justify-center border border-primary/20 shadow-xl shadow-primary/5">
            <Scale className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-5xl md:text-8xl font-black uppercase italic leading-[0.8] tracking-tighter text-slate-900">
            Mandate <br /> <span className="text-primary">Protocols</span>
          </h1>
          <p className="text-slate-500 text-lg md:text-2xl font-medium italic leading-relaxed max-w-2xl border-l-4 border-primary/20 pl-8">
            "Alignment requires order. These protocols ensure the integrity of the Kingdom grid and the success of every citizen."
          </p>
        </header>

        <div className="grid gap-16">
          <section className="space-y-6">
            <div className="flex items-center gap-4 text-primary">
              <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center"><Target className="h-5 w-5" /></div>
              <h3 className="text-2xl font-black uppercase italic tracking-tight text-slate-900">01. Acceptance of Vision</h3>
            </div>
            <p className="text-base md:text-lg leading-relaxed text-slate-600 font-medium">
              By accessing the Kingdom Family Hub, you explicitly agree to align with the mandate of Growing In Faith Global Church: "Transforming Non-Extinct into Existence." This includes upholding institutional standards of holiness, righteousness, and corporate unity.
            </p>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-4 text-primary">
              <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center"><Gavel className="h-5 w-5" /></div>
              <h3 className="text-2xl font-black uppercase italic tracking-tight text-slate-900">02. Citizen Conduct</h3>
            </div>
            <p className="text-base md:text-lg leading-relaxed text-slate-600 font-medium">
              Citizens are bound by the Tribe of Enoch code of conduct. Unauthorized solicitation of funds, disruption of prophetic signals, or harassment of other members will result in immediate signal termination and revocation of grid coordinates.
            </p>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-4 text-primary">
              <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center"><Zap className="h-5 w-5" /></div>
              <h3 className="text-2xl font-black uppercase italic tracking-tight text-slate-900">03. Stewardship & Giving</h3>
            </div>
            <p className="text-base md:text-lg leading-relaxed text-slate-600 font-medium">
              All financial stewardship dispatches (Tithes, Seeds, Partnerships) are voluntary but essential for grid maintenance and territorial expansion. Once a signal is dispatched via the secure gateway, it is archived as an institutional impartation and is non-refundable.
            </p>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-4 text-primary">
              <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center"><ShieldCheck className="h-5 w-5" /></div>
              <h3 className="text-2xl font-black uppercase italic tracking-tight text-slate-900">04. Content Ownership</h3>
            </div>
            <p className="text-base md:text-lg leading-relaxed text-slate-600 font-medium">
              All instructional briefings, prophetic teachings, and Academy materials are the intellectual and spiritual property of Growing In Faith Global Church. Redistribution of these signals outside the authorized grid is strictly prohibited.
            </p>
          </section>

          <section className="p-8 md:p-12 rounded-[3rem] bg-red-50 border border-red-100 space-y-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-1000"><AlertTriangle className="h-32 w-32 text-red-600" /></div>
            <div className="relative z-10 space-y-4">
              <Badge className="bg-red-600 text-white border-none font-black text-[10px] px-4 py-1">Command Warning</Badge>
              <h4 className="text-2xl font-black uppercase italic leading-none text-red-900">Signal Termination</h4>
              <p className="text-red-700 text-sm md:text-base font-medium italic leading-relaxed">
                "High Command reserves the absolute right to terminate any citizen signal or restrict access to any grid sector to preserve the spiritual atmosphere and organizational security."
              </p>
            </div>
          </section>
        </div>

        <footer className="pt-20 border-t border-slate-100 flex flex-col items-center gap-6">
          <div className="flex items-center gap-4">
             <Shield className="h-5 w-5 text-primary" />
             <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">
               Last Protocol Update: October 2026 Cycle
             </p>
          </div>
          <Button asChild variant="ghost" className="text-[9px] font-black uppercase tracking-widest hover:text-primary">
            <Link href="/privacy">Access Privacy Protocol</Link>
          </Button>
        </footer>
      </main>
    </div>
  );
}
