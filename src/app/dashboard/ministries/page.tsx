
"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  ArrowRight, 
  ShieldCheck, 
  Smile, 
  BabyIcon,
  ChevronRight,
  Sparkles,
  LayoutGrid
} from "lucide-react";
import { useResolvedMedia } from "@/lib/media-vault";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";

/**
 * MINISTRY COMMAND HUB
 * Features the proposed ministry management modules for high-fidelity grid oversight.
 */
export default function MinistryCommandHub() {
  const router = useRouter();
  const ministryImg = useResolvedMedia("ministry-management");

  const MODULES = [
    {
      id: "adult",
      num: "1",
      title: "Adult Ministry",
      badge: "Leadership & Discipleship",
      description: "Manage adult members, discipleship, fellowship, Bible studies, leadership development and pastoral care.",
      href: "/dashboard/ministries/adult",
      image: ministryImg || "https://picsum.photos/seed/adult-min/600/600",
      color: "bg-emerald-50 text-emerald-600",
      icon: Users
    },
    {
      id: "youth",
      num: "2",
      title: "Youth Ministry",
      badge: "Generation Activation",
      description: "Activating the next generation of Kingdom intercessors and world-changing influencers through targeted mentorship.",
      href: "/dashboard/ministries/youth",
      image: "https://picsum.photos/seed/youth-min/600/600",
      color: "bg-purple-50 text-purple-600",
      icon: Smile
    },
    {
      id: "kids",
      num: "3",
      title: "Kids Ministry",
      badge: "Kingdom Heroes",
      description: "Raising Kingdom Heroes in a secure environment built on the Word, focusing on foundational biblical mastery.",
      href: "/dashboard/ministries/kids",
      image: "https://picsum.photos/seed/kids-min/600/600",
      color: "bg-blue-50 text-blue-600",
      icon: BabyIcon
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-fade-in pb-24">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.4em] text-[10px]">
          <LayoutGrid className="h-4 w-4" />
          Mission Infrastructure
        </div>
        <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">
          Proposed ministry <br /> management module
        </h2>
      </header>

      <div className="grid grid-cols-1 gap-12 px-2">
        {MODULES.map((module) => (
          <Card 
            key={module.id} 
            className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden group hover:shadow-2xl transition-all cursor-pointer border border-slate-50"
            onClick={() => router.push(module.href)}
          >
            <CardContent className="p-0 flex flex-col md:flex-row items-center">
              <div className="w-full md:w-1/3 aspect-square overflow-hidden shrink-0">
                <img 
                  src={module.image} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                  alt={module.title}
                  data-ai-hint="leadership meeting"
                />
              </div>
              <div className="flex-1 p-8 md:p-12 space-y-6">
                <div className="space-y-4">
                  <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none text-slate-900 tracking-tighter">
                    {module.num}. <AutoTranslate>{module.title}</AutoTranslate>
                  </h3>
                  <Badge className={cn("border-none font-black text-[10px] uppercase tracking-widest px-4 py-1.5 rounded-full", module.color)}>
                    <AutoTranslate>{module.badge}</AutoTranslate>
                  </Badge>
                  <p className="text-slate-500 text-lg md:text-2xl font-medium italic leading-relaxed max-w-2xl">
                    <AutoTranslate>{module.description}</AutoTranslate>
                  </p>
                </div>
                
                <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-300">
                      <module.icon className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em]">Sector Active</span>
                  </div>
                  <Button variant="ghost" className="text-primary font-black uppercase italic text-xs gap-2 group-hover:translate-x-2 transition-transform">
                    Enter Sector <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <footer className="text-center pt-20">
        <div className="inline-flex flex-col items-center gap-4 px-10 py-6 bg-slate-100 rounded-[2.5rem] border border-slate-200">
          <div className="flex items-center gap-4">
            <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
            <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">Mantle Authorization Active</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
