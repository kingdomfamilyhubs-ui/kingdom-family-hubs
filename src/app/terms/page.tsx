
"use client";

import React from "react";
import Link from "next/link";
import { ChevronLeft, Scale, Target, Users, Zap } from "lucide-react";

export default function TermsOfAlignment() {
  return (
    <div className="min-h-screen bg-[#0b0e14] text-white font-body selection:bg-primary/20 pb-20">
      <nav className="flex items-center justify-between px-6 py-10 max-w-5xl mx-auto w-full">
        <Link href="/" className="flex items-center gap-3 group">
          <ChevronLeft className="h-5 w-5 text-primary group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em]">Home Grid</span>
        </Link>
        <div className="flex flex-col items-end leading-none">
          <span className="font-headline text-xl italic text-white uppercase">Terms of Alignment</span>
          <span className="text-[8px] font-black tracking-[0.4em] text-primary uppercase mt-1">GIFGC Grid</span>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 space-y-16 py-10">
        <header className="space-y-6">
          <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center border border-primary/20">
            <Scale className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-5xl md:text-7xl font-black uppercase italic leading-[0.8] tracking-tighter">
            Mandate <br /> <span className="text-primary">Protocols</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl font-medium italic leading-relaxed max-w-2xl">
            "Alignment requires order. These protocols ensure the integrity of the Kingdom grid and the success of every citizen."
          </p>
        </header>

        <div className="grid gap-12 text-slate-300">
          <section className="space-y-4">
            <div className="flex items-center gap-3 text-primary">
              <Target className="h-5 w-5" />
              <h3 className="text-xl font-black uppercase italic tracking-tight">Citizen Conduct</h3>
            </div>
            <p className="text-sm md:text-base leading-relaxed font-medium">
              Citizens of the Kingdom Family Hub grid agree to operate with integrity, respect, and strategic purpose. Disruption of community signals, unauthorized data harvesting, or conduct contrary to the GIFGC mandate may result in temporary or permanent signal termination.
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3 text-primary">
              <Users className="h-5 w-5" />
              <h3 className="text-xl font-black uppercase italic tracking-tight">Stewardship Responsibility</h3>
            </div>
            <p className="text-sm md:text-base leading-relaxed font-medium">
              You are the primary steward of your local Hub. By establishing coordinates, you agree to provide oversight and maintain the standards of excellence defined by High Command.
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3 text-primary">
              <Zap className="h-5 w-5" />
              <h3 className="text-xl font-black uppercase italic tracking-tight">Platform Utilization</h3>
            </div>
            <p className="text-sm md:text-base leading-relaxed font-medium">
              The Academy, Signal Hub, and Treasury tools are provided for your equipment and deployment. Unauthorized attempts to bypass security grids or modify underlying protocols are strictly prohibited.
            </p>
          </section>
        </div>

        <footer className="pt-10 border-t border-white/5">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 text-center">
            GIFGC Global Mandate © 2026
          </p>
        </footer>
      </main>
    </div>
  );
}
