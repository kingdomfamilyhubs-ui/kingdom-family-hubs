
"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  LayoutGrid, 
  Target, 
  Users, 
  Rocket, 
  ChevronRight, 
  Shield, 
  Sparkles,
  ArrowRight,
  Globe
} from "lucide-react";
import { useRouter } from "next/navigation";

const PROGRAMS = [
  {
    title: "Global Mandate Conference",
    phase: "DEPLOY",
    frequency: "Annual",
    focus: "Strategic Impartation",
    description: "The primary coordinate for yearly church-wide alignment and apostolic activation.",
    image: "https://picsum.photos/seed/gifgc1/800/600"
  },
  {
    title: "The Identify Project",
    phase: "IDENTIFY",
    frequency: "Continuous",
    focus: "Gifting Discernment",
    description: "Systematic screening of every citizen to ensure alignment with their native tribe.",
    image: "https://picsum.photos/seed/gifgc2/800/600"
  },
  {
    title: "Hub Expansion Initiative",
    phase: "RECRUIT",
    frequency: "Quarterly",
    focus: "Grid Growth",
    description: "Establishing new neighborhood sectors in unmapped territories.",
    image: "https://picsum.photos/seed/gifgc3/800/600"
  }
];

export default function ChurchPrograms() {
  const router = useRouter();

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <LayoutGrid className="h-4 w-4" />
          GIFGC Network
        </div>
        <h2 className="text-5xl md:text-7xl font-black italic uppercase leading-none text-slate-900">Church Programs</h2>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">
          Core church-wide initiatives designed to mobilize and sustain the Global Mandate grid.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {PROGRAMS.map((program) => (
          <Card key={program.title} className="group rounded-[3rem] border-none shadow-2xl bg-[#0b0e14] text-white overflow-hidden flex flex-col transition-all hover:scale-[1.02]">
            <div className="aspect-[4/3] relative overflow-hidden">
              <img 
                src={program.image} 
                alt={program.title} 
                className="object-cover w-full h-full opacity-60 group-hover:opacity-100 transition-opacity" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-transparent to-transparent" />
              <div className="absolute top-6 right-6">
                <Badge className="bg-primary text-white border-none font-black text-[8px] px-3 py-1 uppercase">{program.phase}</Badge>
              </div>
            </div>
            
            <CardContent className="p-8 space-y-6 relative z-10 flex-1 flex flex-col">
              <div className="space-y-2">
                <h4 className="text-2xl font-black uppercase italic group-hover:text-primary transition-colors leading-none truncate">{program.title}</h4>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{program.focus} • {program.frequency}</p>
              </div>
              
              <p className="text-slate-400 text-xs font-medium leading-relaxed italic line-clamp-3">"{program.description}"</p>
              
              <div className="mt-auto pt-6 border-t border-white/5">
                <Button className="w-full h-12 bg-white text-black hover:bg-slate-100 rounded-xl font-black uppercase text-[10px] transition-all">
                  Align with Program
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* FOOTER CALL TO ACTION */}
      <Card className="rounded-[3rem] border-none bg-white shadow-xl p-12 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Globe className="h-48 w-48" />
        </div>
        <div className="max-w-2xl space-y-8 relative z-10">
          <div className="space-y-4">
            <h3 className="text-4xl font-black uppercase italic text-slate-900 leading-none">Propose Global Initiative</h3>
            <p className="text-slate-500 text-lg font-medium italic">
              "Encountered a territorial need that requires a new global coordinate? Dispatch your proposal to High Command."
            </p>
          </div>
          <Button 
            className="h-16 px-12 bg-primary text-white rounded-2xl font-black uppercase text-xs shadow-2xl"
            onClick={() => router.push('/dashboard/communications')}
          >
            Dispatch Proposal
          </Button>
        </div>
      </Card>
    </div>
  );
}
