"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Book, 
  ChevronLeft, 
  ShieldCheck, 
  Zap, 
  Globe, 
  Users, 
  Target, 
  Search, 
  FileText, 
  Printer, 
  Flame, 
  Swords, 
  Scale, 
  MonitorPlay, 
  Layout, 
  Sparkles,
  Lock,
  Wifi,
  Library,
  GraduationCap,
  Download,
  CheckCircle2,
  Clock,
  Mic,
  Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

/**
 * Sovereign Grid Operations Manual
 * The authoritative handbook for GIFGC Citizens and Leaders.
 */
export default function OperationsManual() {
  const router = useRouter();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-6 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 border border-slate-100" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <div className="flex gap-3">
             <Button onClick={handlePrint} variant="outline" size="sm" className="hidden md:flex rounded-full h-10 px-4 text-[10px] font-black uppercase border-2 gap-2">
                <Printer className="h-3.5 w-3.5" /> Print Protocol
             </Button>
             <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">
               Official Handbook
             </Badge>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Book className="h-4 w-4" />
            Grid Intelligence
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Operations Manual</h2>
          <p className="text-muted-foreground text-sm md:text-lg font-medium leading-relaxed italic max-w-2xl">
            "Authoritative definitions, procedural mandates, and tactical guides for the Growing In Faith Global Church grid."
          </p>
        </div>
      </header>

      <section className="px-2">
        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 md:p-16 relative overflow-hidden shadow-2xl group border-l-8 border-accent">
           <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
             <ShieldCheck className="h-64 w-64 text-primary" />
           </div>
           <div className="relative z-10 space-y-8">
              <div className="space-y-4">
                 <Badge className="bg-primary text-accent border-none px-5 py-2 font-black text-[10px] uppercase tracking-widest rounded-full">Executive Summary</Badge>
                 <h3 className="text-2xl md:text-4xl font-black uppercase italic leading-none">Institutional Alignment</h3>
              </div>
              <p className="text-slate-400 text-sm md:text-lg font-medium leading-relaxed italic border-l-4 border-accent/20 pl-8 max-w-3xl">
                "This manual is designed to synchronize every citizen with the global mandate. From spiritual frequency to territorial logistics, these protocols maintain the integrity of our collective sound and ensure 100% mission readiness."
              </p>
              <div className="flex items-center gap-3 text-emerald-500">
                 <CheckCircle2 className="h-5 w-5" />
                 <span className="text-[10px] font-black uppercase tracking-[0.3em]">Command Authorization: ACTIVE</span>
              </div>
           </div>
        </Card>
      </section>

      <section className="px-2 space-y-12">
        <Accordion type="single" collapsible className="space-y-6 w-full">
          {/* CHAPTER 1: THE MANDATE */}
          <AccordionItem value="mandate" className="border-none">
            <Card className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden border border-slate-50 group">
              <AccordionTrigger className="px-8 py-8 hover:no-underline text-left group">
                <div className="flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                    <Target className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">01. The Mandate</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Vision, Identity, and Structure</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-8 pb-10 pt-0">
                <div className="pl-20 space-y-10 max-w-3xl">
                  <div className="space-y-4">
                    <h4 className="text-lg font-black uppercase italic text-primary">Core Definition</h4>
                    <p className="text-sm text-slate-600 leading-relaxed font-medium italic border-l-2 border-slate-100 pl-6">
                      "Transforming non-extinct into existence" — This is not merely a slogan, but an authoritative mandate to manifest Kingdom reality in areas of spiritual and social dormancy.
                    </p>
                  </div>
                  <div className="space-y-6">
                    <h4 className="text-lg font-black uppercase italic text-primary">High Command Hierarchy</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { r: "Admin (High Command)", d: "Strategic vision and global grid oversight." },
                        { r: "Coordinator", d: "Regional sector leadership and mission pathing." },
                        { r: "Secretary", d: "Institutional record keeping and grid comms." },
                        { r: "Treasurer", d: "Financial stewardship and resource transparency." }
                      ].map(role => (
                        <div key={role.r} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                          <span className="text-[9px] font-black uppercase text-primary block mb-2">{role.r}</span>
                          <p className="text-xs text-slate-500 italic">{role.d}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </Card>
          </AccordionItem>

          {/* CHAPTER 2: PROPHETIC FREQUENCY */}
          <AccordionItem value="frequency" className="border-none">
            <Card className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden border border-slate-50 group">
              <AccordionTrigger className="px-8 py-8 hover:no-underline text-left group">
                <div className="flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-accent flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                    <Zap className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">02. Prophetic Frequency</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Acoustic Alignment & Daily Signal</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-8 pb-10 pt-0">
                <div className="pl-20 space-y-10 max-w-3xl">
                  <div className="grid gap-8">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Zap className="h-4 w-4 text-accent" />
                        <h4 className="text-sm font-black uppercase italic">Daily Manna Protocol</h4>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Citizens must synchronize three times daily: Morning (Mantle Activation), Afternoon (Mid-Cycle Shift), and Evening (Shield Security). This maintains the unbroken signal of the church.
                      </p>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <BookOpen className="h-4 w-4 text-primary" />
                        <h4 className="text-sm font-black uppercase italic">Spirit Life Bible (SLT)</h4>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        The primary scriptural anchor. Features multi-translation study tools and a local high-fidelity repository for core doctrinal books.
                      </p>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Sparkles className="h-4 w-4 text-accent" />
                        <h4 className="text-sm font-black uppercase italic">Prophetic Decrees</h4>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Identity synchronization through 66 biblically extracted decrees. Citizens should utilize the Acoustic Engine (TTS) to speak these signals into their atmosphere.
                      </p>
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </Card>
          </AccordionItem>

          {/* CHAPTER 3: TERRITORIAL SECTORS */}
          <AccordionItem value="sectors" className="border-none">
            <Card className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden border border-slate-50 group">
              <AccordionTrigger className="px-8 py-8 hover:no-underline text-left group">
                <div className="flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                    <Globe className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">03. Territorial Sectors</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Hub Networks & Community Comms</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-8 pb-10 pt-0">
                <div className="pl-20 space-y-10 max-w-3xl">
                  <div className="space-y-6">
                    <h4 className="text-sm font-black uppercase italic text-blue-600 border-l-4 border-blue-600 pl-4">Local Family Hubs</h4>
                    <p className="text-sm text-slate-600 leading-relaxed italic">
                      "The first ministry before another." Hubs are localized coordinates where families gather for worship and mutual support. Membership in a Hub is mandatory for grid synchronization.
                    </p>
                  </div>
                  <div className="space-y-6">
                    <h4 className="text-sm font-black uppercase italic text-blue-600 border-l-4 border-blue-600 pl-4">Connect Signals (Chat & Voice)</h4>
                    <div className="space-y-3">
                       <p className="text-xs font-bold text-slate-900">1. Signal Security:</p>
                       <p className="text-xs text-slate-500">All direct messages and group signals are encrypted. No external data harvesting occurs within the grid.</p>
                       <p className="text-xs font-bold text-slate-900 mt-2">2. Media Dispatches:</p>
                       <p className="text-xs text-slate-500">Citizens can dispatch photos, videos, and acoustic voice notes up to 3000MB via the Cloudflare R2 Vault.</p>
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </Card>
          </AccordionItem>

          {/* CHAPTER 4: MASTERY & ALIGNMENT */}
          <AccordionItem value="mastery" className="border-none">
            <Card className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden border border-slate-50 group">
              <AccordionTrigger className="px-8 py-8 hover:no-underline text-left group">
                <div className="flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                    <GraduationCap className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">04. Mastery & Alignment</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Academy, Vault, and Marketplace</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-8 pb-10 pt-0">
                <div className="pl-20 space-y-10 max-w-3xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4 p-6 rounded-[2rem] bg-emerald-50 border border-emerald-100">
                       <h5 className="text-sm font-black uppercase italic text-emerald-700">The Academy</h5>
                       <p className="text-xs text-emerald-800/70 leading-relaxed font-medium">Structured institutional protocols (courses) with tactical assessments. Daily progress is capped at 6 briefings for standard citizens.</p>
                    </div>
                    <div className="space-y-4 p-6 rounded-[2rem] bg-slate-900 text-white">
                       <h5 className="text-sm font-black uppercase italic text-primary">The Vault</h5>
                       <p className="text-xs text-slate-400 leading-relaxed font-medium">A global repository of free intelligence. Restricted coordinates are reserved for authenticated institutional partners.</p>
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </Card>
          </AccordionItem>

          {/* CHAPTER 5: GRID ARCHITECTURE */}
          <AccordionItem value="architecture" className="border-none">
            <Card className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden border border-slate-50 group">
              <AccordionTrigger className="px-8 py-8 hover:no-underline text-left group">
                <div className="flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-red-600 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                    <Lock className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">05. Grid Architecture</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Technical Intelligence & Signal Vault</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-8 pb-10 pt-0">
                <div className="pl-20 space-y-10 max-w-3xl">
                  <div className="space-y-4">
                    <h4 className="text-sm font-black uppercase italic">Binary Archive Protocol</h4>
                    <p className="text-sm text-slate-600">
                      The application utilizes a **Hybrid Transmission System**. Large briefings (up to 3GB) are dispatched via Presigned Authorization directly to the Cloudflare R2 Grid, bypassing proxy limitations.
                    </p>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-sm font-black uppercase italic">Real-Time Handshake</h4>
                    <p className="text-sm text-slate-600">
                      Presence and typing signals are synchronized with millisecond latency to ensure the "living sound" of the community is maintained.
                    </p>
                  </div>
                </div>
              </AccordionContent>
            </Card>
          </AccordionItem>
        </Accordion>
      </section>

      {/* FOOTER: SEAL OF AUTHORITY */}
      <footer className="text-center pt-20 space-y-10">
        <div className="inline-flex flex-col items-center gap-6 px-12 py-8 bg-slate-100 rounded-[3rem] border border-slate-200 shadow-inner relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,0,0,0.02)_0%,transparent_70%)]" />
          <div className="flex items-center gap-4 relative z-10">
            <Shield className="h-8 w-8 text-primary" />
            <span className="text-lg font-black uppercase italic tracking-[0.4em] text-slate-900">Institutional Seal</span>
          </div>
          <p className="text-[9px] font-black uppercase tracking-[0.6em] text-slate-400">Ver. 2026.01.GIFGC</p>
        </div>
        
        <div className="max-w-2xl mx-auto space-y-4">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            This document is a tactical coordinate of the Growing In Faith Global Church. 
            Unauthorized alteration of protocols is a breach of grid integrity.
          </p>
        </div>
      </footer>
    </div>
  );
}
