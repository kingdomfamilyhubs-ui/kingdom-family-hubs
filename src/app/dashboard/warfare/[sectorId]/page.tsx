"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { WARFARE_DATA } from "@/lib/warfare-content";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck, 
  Zap, 
  Swords, 
  Target, 
  Loader2, 
  Clock, 
  BookOpen, 
  ArrowRight,
  Sparkles,
  Flame,
  Globe,
  Radio,
  FileText,
  Activity
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";

export default function WarfareSectorTraining() {
  const { sectorId } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("intelligence");
  const [isAligning, setIsAligning] = useState(false);

  const sector = WARFARE_DATA[sectorId as string];

  if (!sector) return <div className="p-20 text-center uppercase font-black">Sector Coordinate Lost</div>;

  const handleMantleAlignment = () => {
    setIsAligning(true);
    setTimeout(() => {
      setIsAligning(false);
      toast({ 
        title: "Mantle Synchronized", 
        description: `Your identity has been established within the ${sector.title} grid.` 
      });
    }, 1500);
  };

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-24 overflow-x-hidden">
      <header className="flex items-center justify-between px-2">
        <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px]" onClick={() => router.push('/dashboard/warfare')}>
          <ChevronLeft className="h-4 w-4 mr-2" /> Back to Grounds
        </Button>
        <Badge className={cn("text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg", sector.color)}>
          Sector {sector.force} Signal Active
        </Badge>
      </header>

      <div className="relative rounded-[2.5rem] overflow-hidden bg-slate-900 text-white p-8 md:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <sector.icon className="h-48 w-48" />
        </div>
        <div className="relative z-10 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-[0.2em]">
              <Target className="h-4 w-4" /> Tactical Briefing
            </div>
            <h1 className="text-4xl md:text-6xl font-black italic uppercase leading-none break-words">{sector.title}</h1>
            <div className="flex flex-wrap gap-3 text-slate-400 font-bold uppercase text-[9px] tracking-widest">
              <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full min-w-0"><Globe className="h-3.5 w-3.5 text-primary shrink-0" /> <span className="truncate">{sector.target}</span></span>
              <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full min-w-0"><Activity className="h-3.5 w-3.5 text-primary shrink-0" /> <span className="truncate">Unit Mastery Required</span></span>
            </div>
          </div>
          
          <Button 
            onClick={handleMantleAlignment}
            disabled={isAligning}
            className={cn("h-16 px-12 rounded-2xl text-white font-black uppercase text-xs shadow-xl transition-all group", sector.color)}
          >
            {isAligning ? <Loader2 className="h-5 w-5 animate-spin mr-3" /> : <Zap className="h-5 w-5 mr-3 group-hover:animate-pulse" />}
            Align My Mantle
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8 px-2">
        <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-16 w-full flex">
          <TabsTrigger value="intelligence" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2">
            <FileText className="h-3.5 w-3.5" /> Intelligence
          </TabsTrigger>
          <TabsTrigger value="weaponry" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2">
            <Swords className="h-3.5 w-3.5" /> Weaponry
          </TabsTrigger>
          <TabsTrigger value="mission" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2">
            <Target className="h-3.5 w-3.5" /> Mission Path
          </TabsTrigger>
        </TabsList>

        <TabsContent value="intelligence" className="animate-fade-in space-y-6">
          <div className="grid grid-cols-1 gap-4">
            {sector.briefings.map((brief, idx) => (
              <Card key={idx} className="rounded-3xl border-none shadow-sm bg-white overflow-hidden group hover:shadow-md transition-all">
                <CardContent className="p-8 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center text-white font-black text-xs shrink-0", sector.color)}>
                      {idx + 1}
                    </div>
                    <h4 className="text-xl font-black uppercase italic leading-none">{brief.title}</h4>
                  </div>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed italic border-l-4 border-slate-100 pl-6">
                    "{brief.content}"
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="weaponry" className="animate-fade-in space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sector.weaponry.map((weapon, idx) => (
              <Card key={idx} className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-8 space-y-6 shadow-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Zap className="h-20 w-20" />
                </div>
                <div className="space-y-4 relative z-10">
                  <div className="space-y-1">
                    <Badge className={cn("text-white border-none font-black text-[7px] uppercase", sector.color)}>{weapon.scripture}</Badge>
                    <h4 className="text-lg font-black uppercase italic leading-none">{weapon.name}</h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed font-medium italic">"{weapon.description}"</p>
                </div>
                <Button variant="ghost" className="p-0 text-primary font-black uppercase text-[9px] tracking-widest relative z-10" onClick={() => toast({ title: "Weaponry Activated", description: weapon.scripture })}>
                  Authorize Use <ChevronRight className="ml-1 h-3 w-3" />
                </Button>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="mission" className="animate-fade-in space-y-8">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 md:p-16 border border-slate-50 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform">
              <Globe className="h-64 w-64 text-primary" />
            </div>
            <div className="max-w-2xl space-y-8 relative z-10">
              <div className="space-y-4">
                <div className="h-16 w-16 rounded-[1.5rem] bg-slate-50 flex items-center justify-center text-primary border border-slate-100 group-hover:scale-110 transition-transform">
                  <Target className="h-8 w-8" />
                </div>
                <h4 className="text-3xl md:text-4xl font-black uppercase italic text-slate-900 leading-none">Sector Objective</h4>
                <p className="text-slate-500 text-lg md:text-xl font-medium leading-relaxed italic border-l-4 border-primary pl-8">
                  "{sector.objective}"
                </p>
              </div>
              <div className="pt-8 border-t border-slate-50 flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Assignment Verified</span>
                <ShieldCheck className="h-6 w-6 text-emerald-500" />
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white p-8 flex items-center gap-6 shadow-xl">
               <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                  <Radio className="h-6 w-6 text-primary animate-pulse" />
               </div>
               <div className="space-y-1">
                 <h5 className="font-black uppercase italic text-sm">Join Global Sync</h5>
                 <p className="text-[9px] font-bold text-slate-500 uppercase">Connect with fellow unit members</p>
               </div>
               <Button onClick={() => router.push('/dashboard/communications')} variant="ghost" size="icon" className="ml-auto rounded-full hover:bg-white/5"><ArrowRight className="h-5 w-5" /></Button>
             </Card>
             <Card className="rounded-[2rem] border-none bg-white p-8 flex items-center gap-6 shadow-xl border border-slate-100">
               <div className="h-12 w-12 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">
                  <BookOpen className="h-6 w-6 text-primary" />
               </div>
               <div className="space-y-1">
                 <h5 className="font-black uppercase italic text-sm text-slate-900">Study Archives</h5>
                 <p className="text-[9px] font-bold text-slate-400 uppercase">Deeper doctrinal equipment</p>
               </div>
               <Button onClick={() => router.push('/dashboard/academy')} variant="ghost" size="icon" className="ml-auto rounded-full hover:bg-slate-50"><ArrowRight className="h-5 w-5 text-primary" /></Button>
             </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
