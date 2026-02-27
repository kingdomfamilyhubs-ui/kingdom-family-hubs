
"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Search, 
  GraduationCap, 
  Rocket, 
  ShieldCheck, 
  Calendar, 
  LayoutGrid, 
  ChevronRight,
  Flame,
  ArrowUpRight,
  Shield,
  Target
} from "lucide-react";
import { useRouter } from "next/navigation";

const PRINCIPLES = [
  {
    id: 1,
    title: "Recruit",
    description: "Mobilizing citizens into the GIFGC Global Grid.",
    icon: Users,
    color: "bg-blue-500"
  },
  {
    id: 2,
    title: "Identify",
    description: "Discerning spiritual giftings and tribe alignment.",
    icon: Search,
    color: "bg-amber-500"
  },
  {
    id: 3,
    title: "Equip",
    description: "Training through Academy protocols and mentorship.",
    icon: GraduationCap,
    color: "bg-emerald-500"
  },
  {
    id: 4,
    title: "Deploy",
    description: "Dispatching into territorial purpose and assignment.",
    icon: Rocket,
    color: "bg-primary"
  }
];

const SECTORS = [
  {
    title: "Mantle Alignment",
    description: "Five-Fold mentorship and spiritual oversight.",
    href: "/dashboard/mentorship",
    icon: Flame,
    status: "ACTIVE"
  },
  {
    title: "Command Calendar",
    description: "Yearly programs, meetings, and briefings.",
    href: "/dashboard/meetings",
    icon: Calendar,
    status: "ACTIVE"
  },
  {
    title: "Accountability",
    description: "Oversight reports and coordination logs.",
    href: "/dashboard/leadership/accountability",
    icon: ShieldCheck,
    status: "SECURE"
  },
  {
    title: "Global Programs",
    description: "Church-wide initiatives and territorial growth.",
    href: "/dashboard/leadership/programs",
    icon: LayoutGrid,
    status: "SYNCED"
  }
];

export default function LeadershipHub() {
  const router = useRouter();

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <Shield className="h-4 w-4" />
          GIFGC High Command
        </div>
        <h2 className="text-5xl md:text-7xl font-black italic uppercase leading-none text-slate-900">Leadership Hub</h2>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">
          Growing In Faith Global Church - Identifying, equipping, and deploying people into their God-given purpose and earthly assignment.
        </p>
      </header>

      {/* CORE PRINCIPLES GRID */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {PRINCIPLES.map((p) => (
          <Card key={p.id} className="rounded-[2rem] border-none bg-[#0b0e14] text-white p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <p.icon className="h-16 w-16" />
            </div>
            <div className="relative z-10 space-y-3">
              <div className={`h-10 w-10 rounded-xl ${p.color} flex items-center justify-center`}>
                <p.icon className="h-5 w-5 text-white" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black uppercase italic italic leading-none">{p.id}. {p.title}</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight leading-relaxed">{p.description}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-8">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
              <Target className="h-5 w-5 text-primary" />
              Tactical Sectors
            </h3>
          </div>
          
          <div className="grid gap-4">
            {SECTORS.map((sector) => (
              <Card 
                key={sector.title} 
                className="rounded-[2rem] border-none shadow-xl bg-white hover:bg-slate-50 transition-all cursor-pointer group"
                onClick={() => router.push(sector.href)}
              >
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <div className="h-14 w-14 rounded-2xl bg-slate-900 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                      <sector.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-black uppercase italic text-slate-900 leading-none">{sector.title}</h4>
                        <Badge className="bg-primary/10 text-primary border-none text-[7px] font-black">{sector.status}</Badge>
                      </div>
                      <p className="text-slate-400 text-[10px] font-bold uppercase mt-1.5">{sector.description}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-200 group-hover:text-primary transition-colors" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <Card className="rounded-[3rem] border-none bg-primary text-white p-10 relative overflow-hidden shadow-2xl">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10">
            <Shield className="h-96 w-96" />
          </div>
          <div className="relative z-10 space-y-8">
            <div className="space-y-4">
              <Badge className="bg-white/20 text-white border-none px-4 py-1.5 font-black text-[9px] uppercase tracking-widest">Global Mandate</pk-badge>
              <h3 className="text-4xl font-black uppercase italic leading-[0.9]">Territorial Oversight</h3>
              <p className="text-white/70 text-base font-medium leading-relaxed italic">
                "Our mission is to establish the Kingdom grid through localized oversight, peer-to-peer accountability, and tactical spiritual training."
              </p>
            </div>
            <div className="pt-4">
              <Button 
                className="w-full h-16 bg-white text-black hover:bg-slate-100 rounded-2xl font-black uppercase text-xs shadow-2xl"
                onClick={() => router.push('/dashboard/leadership/programs')}
              >
                View Yearly Programs
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
