
"use client";

import React from "react";
import Link from "next/link";
import { Shield, ChevronLeft, ShieldCheck, Lock, Eye, FileText, Activity, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

/**
 * INSTITUTIONAL PRIVACY PROTOCOL
 * The authoritative guide to identity stewardship within the GIFGC grid.
 */
export default function PrivacyProtocol() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-body selection:bg-primary/20 pb-20 animate-fade-in">
      {/* Navigation Terminal */}
      <nav className="h-20 px-6 md:px-12 flex items-center justify-between border-b border-slate-100 bg-white/80 backdrop-blur-xl sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-3 group">
          <ChevronLeft className="h-5 w-5 text-primary group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em]">Home Grid</span>
        </Link>
        <div className="flex flex-col items-end leading-none">
          <span className="font-headline text-xl italic text-slate-900 uppercase">Privacy Protocol</span>
          <span className="text-[8px] font-black tracking-[0.4em] text-primary uppercase mt-1">Authorized 2026</span>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 space-y-16 py-12 md:py-20">
        <header className="space-y-6">
          <div className="h-20 w-20 bg-primary/10 rounded-[2rem] flex items-center justify-center border border-primary/20 shadow-xl shadow-primary/5">
            <ShieldCheck className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-5xl md:text-8xl font-black uppercase italic leading-[0.8] tracking-tighter text-slate-900">
            Identity <br /> <span className="text-primary">Stewardship</span>
          </h1>
          <p className="text-slate-500 text-lg md:text-2xl font-medium italic leading-relaxed max-w-2xl border-l-4 border-primary/20 pl-8">
            "We value the sanctity of your digital dossier. Our mission is to maintain a secure grid for all Kingdom citizens while navigating the mandate."
          </p>
        </header>

        <div className="grid gap-16">
          <section className="space-y-6">
            <div className="flex items-center gap-4 text-primary">
              <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center"><Lock className="h-5 w-5" /></div>
              <h3 className="text-2xl font-black uppercase italic tracking-tight text-slate-900">01. Signal Security</h3>
            </div>
            <p className="text-base md:text-lg leading-relaxed text-slate-600 font-medium">
              Every transmission within the Kingdom Family Hub network is end-to-end encrypted. We utilize advanced R2 cloud protocols to ensure that your tactical reports, spiritual information, and personal coordinates remain secure from external grid interference.
            </p>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-4 text-primary">
              <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center"><Eye className="h-5 w-5" /></div>
              <h3 className="text-2xl font-black uppercase italic tracking-tight text-slate-900">02. Data Intelligence</h3>
            </div>
            <p className="text-base md:text-lg leading-relaxed text-slate-600 font-medium">
              Identity data is collected strictly for mandate alignment and territorial oversight. This includes:
            </p>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {[
                 { t: "Coordinate Access", d: "Your IP and device terminal for grid security." },
                 { t: "Citizen Identity", d: "Name, Tribe, and professional giftings." },
                 { t: "Spiritual Intel", d: "Course progress and intercessory logs." },
                 { t: "Media Vault", d: "Acoustic and visual dispatches archived in R2." }
               ].map(item => (
                 <div key={item.t} className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-[9px] font-black uppercase text-primary block mb-2">{item.t}</span>
                    <p className="text-xs text-slate-500 italic">{item.d}</p>
                 </div>
               ))}
            </ul>
          </section>

          <section className="space-y-6">
            <div className="flex items-center gap-4 text-primary">
              <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center"><Shield className="h-5 w-5" /></div>
              <h3 className="text-2xl font-black uppercase italic tracking-tight text-slate-900">03. Citizen Sovereignty</h3>
            </div>
            <p className="text-base md:text-lg leading-relaxed text-slate-600 font-medium">
              As a citizen of the GIFGC grid, you maintain absolute sovereignty over your dossier. You may access, correct, or terminate your identity coordinates at any time via the Command Profile terminal.
            </p>
          </section>

          <section className="p-8 md:p-12 rounded-[3rem] bg-[#0b0e14] text-white space-y-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-1000"><Zap className="h-32 w-32 text-primary" /></div>
            <div className="relative z-10 space-y-4">
              <Badge className="bg-primary text-white border-none font-black text-[10px] px-4 py-1">Mission Critical</Badge>
              <h4 className="text-2xl font-black uppercase italic leading-none">Security Disclosures</h4>
              <p className="text-slate-400 text-sm md:text-base font-medium italic leading-relaxed">
                "We do not sell, trade, or broadcast your identity signals to external secular agencies. Your information is a sacred trust, utilized only to amplify the Kingdom signal."
              </p>
            </div>
          </section>
        </div>

        <footer className="pt-20 border-t border-slate-100 flex flex-col items-center gap-6">
          <div className="flex items-center gap-4">
             <Activity className="h-5 w-5 text-primary animate-pulse" />
             <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">
               Signal Update: October 2026 Cycle
             </p>
          </div>
          <Button asChild variant="ghost" className="text-[9px] font-black uppercase tracking-widest hover:text-primary">
            <Link href="/terms">Review Terms of Alignment</Link>
          </Button>
        </footer>
      </main>
    </div>
  );
}
