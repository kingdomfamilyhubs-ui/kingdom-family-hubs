
"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Shield, ChevronLeft, ShieldCheck, Lock, Eye } from "lucide-react";

export default function PrivacyProtocol() {
  return (
    <div className="min-h-screen bg-[#0b0e14] text-white font-body selection:bg-primary/20 pb-20">
      <nav className="flex items-center justify-between px-6 py-10 max-w-5xl mx-auto w-full">
        <Link href="/" className="flex items-center gap-3 group">
          <ChevronLeft className="h-5 w-5 text-primary group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em]">Home Grid</span>
        </Link>
        <div className="flex flex-col items-end leading-none">
          <span className="font-headline text-xl italic text-white uppercase">Privacy Protocol</span>
          <span className="text-[8px] font-black tracking-[0.4em] text-primary uppercase mt-1">GIFGC Grid</span>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 space-y-16 py-10">
        <header className="space-y-6">
          <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center border border-primary/20">
            <ShieldCheck className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-5xl md:text-7xl font-black uppercase italic leading-[0.8] tracking-tighter">
            Identity <br /> <span className="text-primary">Stewardship</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl font-medium italic leading-relaxed max-w-2xl">
            "We value the sanctity of your digital dossier. Our mission is to maintain a secure grid for all kingdom citizens."
          </p>
        </header>

        <div className="grid gap-12 text-slate-300">
          <section className="space-y-4">
            <div className="flex items-center gap-3 text-primary">
              <Lock className="h-5 w-5" />
              <h3 className="text-xl font-black uppercase italic tracking-tight">Signal Security</h3>
            </div>
            <p className="text-sm md:text-base leading-relaxed font-medium">
              Every transmission within the Kingdom Family Hub network is encrypted. We utilize industry-standard protocols to ensure that your tactical reports, spiritual information, and personal coordinates remain secure from external interference.
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3 text-primary">
              <Eye className="h-5 w-5" />
              <h3 className="text-xl font-black uppercase italic tracking-tight">Data Intelligence</h3>
            </div>
            <p className="text-sm md:text-base leading-relaxed font-medium">
              We collect information strictly for the purposes of mandate alignment, territorial oversight, and community coordination. This includes your name, tribe affiliation, and contact coordinates. We do not broadcast your dossier to external third-party agencies.
            </p>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-3 text-primary">
              <Shield className="h-5 w-5" />
              <h3 className="text-xl font-black uppercase italic tracking-tight">Citizen Rights</h3>
            </div>
            <p className="text-sm md:text-base leading-relaxed font-medium">
              As a citizen of the GIFGC grid, you maintain the right to access, correct, or terminate your identity dossier at any time through the Command Profile terminal.
            </p>
          </section>
        </div>

        <footer className="pt-10 border-t border-white/5">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 text-center">
            Last Signal Update: October 2024
          </p>
        </footer>
      </main>
    </div>
  );
}
