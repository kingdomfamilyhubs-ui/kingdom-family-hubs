"use client";

import React from "react";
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
  FileText, 
  Printer, 
  Flame, 
  MonitorPlay, 
  Sparkles,
  Library,
  GraduationCap,
  Download,
  CheckCircle2,
  Clock,
  Mic,
  Activity,
  UserCheck,
  Scale,
  Key,
  Database
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
                <Printer className="h-3.5 w-3.5" /> Print Handbook
             </Button>
             <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">
               Official Handbook
             </Badge>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Book className="h-4 w-4" />
            Governance Library
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Operations Manual</h2>
          <p className="text-muted-foreground text-sm md:text-lg font-medium leading-relaxed italic max-w-2xl">
            "Official definitions, procedures, and institutional guides for the Growing In Faith Global Church network."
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
                 <h3 className="text-2xl md:text-4xl font-black uppercase italic leading-none">Organizational Alignment</h3>
              </div>
              <p className="text-slate-400 text-sm md:text-lg font-medium italic leading-relaxed border-l-4 border-accent/20 pl-8 max-w-3xl">
                "This manual is designed to ensure every member understands our global vision. From spiritual life to local coordination, these protocols maintain our unity and mission readiness."
              </p>
              <div className="flex items-center gap-3 text-emerald-500">
                 <CheckCircle2 className="h-5 w-5" />
                 <span className="text-[10px] font-black uppercase tracking-[0.2em]">Verified Version 2026.01</span>
              </div>
           </div>
        </Card>
      </section>

      <section className="px-2 space-y-12">
        <Accordion type="single" collapsible className="space-y-6 w-full">
          {/* CHAPTER 1: VISION & STRUCTURE */}
          <AccordionItem value="vision" className="border-none">
            <Card className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden border border-slate-50 group">
              <AccordionTrigger className="px-8 py-8 hover:no-underline text-left group">
                <div className="flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                    <Target className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">01. Vision & Structure</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Mandate and Leadership Framework</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-8 pb-10 pt-0">
                <div className="pl-20 space-y-10 max-w-3xl">
                  <div className="space-y-4">
                    <h4 className="text-lg font-black uppercase italic text-primary">The Mandate</h4>
                    <p className="text-sm text-slate-600 leading-relaxed font-medium italic border-l-2 border-slate-100 pl-6">
                      "Transforming non-extinct into existence" — Our mission is to restore life and purpose to communities through the manifestation of Kingdom realities.
                    </p>
                  </div>
                  <div className="space-y-6">
                    <h4 className="text-lg font-black uppercase italic text-primary">Leadership Framework</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { r: "Admin (High Command)", d: "Directs global vision and network administration." },
                        { r: "Coordinator", d: "Manages regional hubs and local mission projects." },
                        { r: "Secretary", d: "Oversees communication and institutional records." },
                        { r: "Treasurer", d: "Responsible for financial stewardship and membership tracking." }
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

          {/* CHAPTER 6: CLOUD INFRASTRUCTURE (R2) */}
          <AccordionItem value="infrastructure" className="border-none">
            <Card className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden border border-slate-50 group">
              <AccordionTrigger className="px-8 py-8 hover:no-underline text-left group">
                <div className="flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                    <Database className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">06. Cloud Storage (R2)</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Configuring the Media Vault</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-8 pb-10 pt-0">
                <div className="pl-20 space-y-10 max-w-3xl">
                  <div className="space-y-6">
                    <h4 className="text-sm font-black uppercase italic text-indigo-600 border-l-4 border-indigo-600 pl-4">R2 API Token Deployment</h4>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      To enable high-fidelity media uploads (Photos, Audio, Video), you must establish a secure link with Cloudflare R2 using an **API Token**.
                    </p>
                    <div className="space-y-4 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                       <h5 className="text-[10px] font-black uppercase text-indigo-900">Step-by-Step Authorization:</h5>
                       <ul className="space-y-4">
                         {[
                           "Go to Cloudflare Dashboard > R2 > Manage R2 API Tokens.",
                           "Select 'Create API Token' and choose 'Object Read & Write' permission.",
                           "Specify access to the 'familyhubs-media' bucket.",
                           "Copy the generated 'Access Key ID' and 'Secret Access Key'.",
                           "Paste these values into the application's environment variables (R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY)."
                         ].map((step, i) => (
                           <li key={i} className="flex gap-3 text-xs text-slate-600 italic">
                             <div className="h-5 w-5 rounded-full bg-white flex items-center justify-center text-[10px] font-black border border-indigo-100 shrink-0">{i+1}</div>
                             <span className={cn(i === 3 && "font-black text-indigo-600")}>{step}</span>
                           </li>
                         ))}
                       </ul>
                    </div>
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-100 flex gap-3">
                       <Shield className="h-5 w-5 text-amber-600 shrink-0" />
                       <p className="text-[10px] text-amber-700 font-medium">
                         <strong>CRITICAL:</strong> Do NOT use your Account ID or Endpoint URL as the Access Keys. These will result in an 'Unauthorized' signal rejection.
                       </p>
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </Card>
          </AccordionItem>

          {/* CHAPTER 5: LEADERSHIP PROTOCOLS */}
          <AccordionItem value="leadership" className="border-none">
            <Card className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden border border-slate-50 group">
              <AccordionTrigger className="px-8 py-8 hover:no-underline text-left group">
                <div className="flex items-center gap-6">
                  <div className="h-14 w-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0">
                    <UserCheck className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">05. Leadership Protocols</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Managing Inquiries & Information</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-8 pb-10 pt-0">
                <div className="pl-20 space-y-10 max-w-3xl">
                  <div className="space-y-6">
                    <h4 className="text-sm font-black uppercase italic text-indigo-600 border-l-4 border-indigo-600 pl-4">Answering Member Inquiries</h4>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Authorized leaders have the responsibility to provide official answers to questions asked in the Bible Study, Leadership, and Mentorship Hubs.
                    </p>
                    <div className="space-y-4 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                       <h5 className="text-[10px] font-black uppercase text-indigo-900">Official Response Guide:</h5>
                       <ul className="space-y-3">
                         {[
                           "Navigate to the Q&A tab within the relevant Hub portal.",
                           "Identify member questions marked as PENDING.",
                           "Engage the 'Provide Answer' button to launch the secure dialog.",
                           "Enter the official response and click 'Submit Answer'."
                         ].map((step, i) => (
                           <li key={i} className="flex gap-3 text-xs text-slate-600 italic">
                             <div className="h-5 w-5 rounded-full bg-white flex items-center justify-center text-[10px] font-black border border-indigo-100 shrink-0">{i+1}</div>
                             <span>{step}</span>
                           </li>
                         ))}
                       </ul>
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
          <p className="text-[9px] font-black uppercase tracking-[0.6em] text-slate-400">Authorized Version 2026</p>
        </div>
      </footer>
    </div>
  );
}
