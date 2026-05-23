"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Book, 
  BookOpen,
  ChevronLeft, 
  ShieldCheck, 
  Shield,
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
 * Operations Manual
 * The authoritative handbook for GIFGC Members and Leaders.
 */
export default function OperationsManual() {
  const router = useRouter();

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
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
                <Printer className="h-3.5 w-3.5" /> Print Manual
             </Button>
             <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">
               Official Handbook
             </Badge>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Book className="h-4 w-4" />
            Church Information
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Operations Manual</h2>
          <p className="text-muted-foreground text-sm md:text-lg font-medium leading-relaxed italic max-w-2xl">
            "Official definitions, procedures, and guides for the Growing In Faith Global Church community."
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
                 <h3 className="text-2xl md:text-4xl font-black uppercase italic leading-none">Church Alignment</h3>
              </div>
              <p className="text-slate-400 text-sm md:text-lg font-medium leading-relaxed italic border-l-4 border-accent/20 pl-8 max-w-3xl">
                "This manual is designed to help every member understand our global vision. From spiritual life to local organization, these protocols help maintain our unity and mission readiness."
              </p>
              <div className="flex items-center gap-3 text-emerald-500">
                 <CheckCircle2 className="h-5 w-5" />
                 <span className="text-[10px] font-black uppercase tracking-[0.2em]">Verified Version 1.0</span>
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
                    <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">01. Our Vision</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Purpose and Leadership Structure</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-8 pb-10 pt-0">
                <div className="pl-20 space-y-10 max-w-3xl">
                  <div className="space-y-4">
                    <h4 className="text-lg font-black uppercase italic text-primary">Core Definition</h4>
                    <p className="text-sm text-slate-600 leading-relaxed font-medium italic border-l-2 border-slate-100 pl-6">
                      "Transforming non-extinct into existence" — Our primary goal is to bring hope and life to areas of spiritual need.
                    </p>
                  </div>
                  <div className="space-y-6">
                    <h4 className="text-lg font-black uppercase italic text-primary">Leadership Roles</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { r: "Admin (High Command)", d: "Oversees the global vision and app management." },
                        { r: "Coordinator", d: "Provides local leadership and mission guidance." },
                        { r: "Secretary", d: "Handles church administration and communication." },
                        { r: "Treasurer", d: "Responsible for financial management and reporting." }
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

          {/* CHAPTER 2: SPIRITUAL LIFE */}
          <AccordionItem value="frequency" className="border-none">
            <Card className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden border border-slate-50 group">
              <AccordionTrigger className="px-8 py-8 hover:no-underline text-left group">
                <div className="flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-accent flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                    <Zap className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">02. Spiritual Life</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Daily Prayer & Bible Study</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-8 pb-10 pt-0">
                <div className="pl-20 space-y-10 max-w-3xl">
                  <div className="grid gap-8">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Zap className="h-4 w-4 text-accent" />
                        <h4 className="text-sm font-black uppercase italic">Daily Devotional</h4>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Members are encouraged to pray three times a day: Morning, Afternoon, and Evening. This helps keep our community focused and spiritually strong.
                      </p>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <BookOpen className="h-4 w-4 text-primary" />
                        <h4 className="text-sm font-black uppercase italic">Spirit Life Bible</h4>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Our main Bible resource, featuring multiple translations and local study guides for key books.
                      </p>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Sparkles className="h-4 w-4 text-accent" />
                        <h4 className="text-sm font-black uppercase italic">Prophetic Decrees</h4>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Declarations to strengthen your faith. Use the audio feature in the app to hear these read aloud.
                      </p>
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </Card>
          </AccordionItem>

          {/* CHAPTER 3: LOCAL HUBS */}
          <AccordionItem value="sectors" className="border-none">
            <Card className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden border border-slate-50 group">
              <AccordionTrigger className="px-8 py-8 hover:no-underline text-left group">
                <div className="flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                    <Globe className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">03. Local Hubs</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Community Hubs & Communication</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-8 pb-10 pt-0">
                <div className="pl-20 space-y-10 max-w-3xl">
                  <div className="space-y-6">
                    <h4 className="text-sm font-black uppercase italic text-blue-600 border-l-4 border-blue-600 pl-4">Local Family Hubs</h4>
                    <p className="text-sm text-slate-600 leading-relaxed italic">
                      "Your first ministry is to your home." Hubs are local spots where families meet for prayer and fellowship. Joining a hub is key to staying connected.
                    </p>
                  </div>
                  <div className="space-y-6">
                    <h4 className="text-sm font-black uppercase italic text-blue-600 border-l-4 border-blue-600 pl-4">Messaging & Chat</h4>
                    <div className="space-y-3">
                       <p className="text-xs font-bold text-slate-900">1. Private Messaging:</p>
                       <p className="text-xs text-slate-500">All direct messages and group chats are secure. We do not share your private data with third parties.</p>
                       <p className="text-xs font-bold text-slate-900 mt-2">2. Sharing Media:</p>
                       <p className="text-xs text-slate-500">You can share photos, videos, and voice notes easily through our secure storage system.</p>
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </Card>
          </AccordionItem>

          {/* CHAPTER 4: LEARNING & GROWTH */}
          <AccordionItem value="mastery" className="border-none">
            <Card className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden border border-slate-50 group">
              <AccordionTrigger className="px-8 py-8 hover:no-underline text-left group">
                <div className="flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                    <GraduationCap className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">04. Learning & Growth</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Academy, Library, and Store</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-8 pb-10 pt-0">
                <div className="pl-20 space-y-10 max-w-3xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4 p-6 rounded-[2rem] bg-emerald-50 border border-emerald-100">
                       <h5 className="text-sm font-black uppercase italic text-emerald-700">The Academy</h5>
                       <p className="text-xs text-emerald-800/70 leading-relaxed font-medium">Offers structured courses with quizzes to help you learn. Standard accounts can complete up to 6 lessons per day.</p>
                    </div>
                    <div className="space-y-4 p-6 rounded-[2rem] bg-slate-900 text-white">
                       <h5 className="text-sm font-black uppercase italic text-primary">The Library</h5>
                       <p className="text-xs text-slate-400 leading-relaxed font-medium">A collection of free resources. Some premium materials are reserved for our church partners.</p>
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </Card>
          </AccordionItem>
        </Accordion>
      </section>

      <footer className="text-center pt-20 space-y-10">
        <div className="inline-flex flex-col items-center gap-6 px-12 py-8 bg-slate-100 rounded-[3rem] border border-slate-200 shadow-inner relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,0,0,0.02)_0%,transparent_70%)]" />
          <div className="flex items-center gap-4 relative z-10">
            <Shield className="h-8 w-8 text-primary" />
            <span className="text-lg font-black uppercase italic tracking-[0.4em] text-slate-900">Official Seal</span>
          </div>
          <p className="text-[9px] font-black uppercase tracking-[0.6em] text-slate-400">Version 2026.01</p>
        </div>
        
        <div className="max-w-2xl mx-auto space-y-4">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            This document is the official manual of Growing In Faith Global Church.
          </p>
        </div>
      </footer>
    </div>
  );
}
