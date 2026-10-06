"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Target, 
  ShieldCheck, 
  BookOpen, 
  Users, 
  Crown, 
  Flame, 
  ChevronLeft, 
  ChevronRight,
  CheckCircle2,
  Lock,
  Zap,
  Award,
  Clock,
  Sparkles,
  Rocket
} from "lucide-react";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { getMaturityProgress } from "@/lib/bible-companion";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { AutoTranslate } from "@/components/auto-translate";

const STAGES = [
  {
    level: 1,
    id: "FOUNDATION",
    title: "Foundation",
    goal: "Establish a strong biblical foundation.",
    topics: ["Salvation", "Repentance", "Faith", "Grace", "New Creation", "Prayer", "Bible Study", "Holy Spirit", "Identity in Christ", "Christian Living"],
    color: "bg-blue-500",
    icon: ShieldCheck
  },
  {
    level: 2,
    id: "GROWTH",
    title: "Growth",
    goal: "Develop consistent Christian character and spiritual disciplines.",
    topics: ["Obedience", "Character", "Forgiveness", "Love", "Spiritual Disciplines", "Faith", "Fruit of the Spirit", "Wisdom", "Holiness", "Christian Relationships"],
    color: "bg-emerald-500",
    icon: Flame
  },
  {
    level: 3,
    id: "MATURITY",
    title: "Maturity",
    goal: "Develop biblical maturity and responsible Christian living.",
    topics: ["Discernment", "Wisdom", "Stewardship", "Spiritual Authority", "Spiritual Warfare", "Leadership", "Christian Character", "Kingdom Living", "Responsibility"],
    color: "bg-amber-500",
    icon: BookOpen
  },
  {
    level: 4,
    id: "PURPOSE",
    title: "Purpose",
    goal: "Help believers identify ways to serve God and others.",
    topics: ["Spiritual Gifts", "Calling", "Purpose", "Service", "Evangelism", "Leadership", "Ministry", "Kingdom Assignment", "Stewardship"],
    color: "bg-indigo-600",
    icon: Target
  },
  {
    level: 5,
    id: "MULTIPLICATION",
    title: "Multiplication",
    goal: "Help mature believers contribute to the spiritual development of others.",
    topics: ["Discipleship", "Mentoring", "Teaching", "Leadership Development", "Making Disciples", "Reproducing Spiritual Growth", "Equipping Others", "Kingdom Multiplication"],
    color: "bg-slate-900",
    icon: Crown
  }
];

export default function SpiritualGrowthPathway() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const [maturity, setMaturity] = useState<any>(null);

  useEffect(() => {
    if (user) {
      getMaturityProgress(firestore, user.uid).then(setMaturity);
    }
  }, [user, firestore]);

  const currentLevelIndex = STAGES.findIndex(s => s.id === maturity?.stage) || 0;

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full">Growth Pathway</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Award className="h-4 w-4" />
            Mantle Progress
          </div>
          <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Your Bible Journey</h2>
          <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
            "A structured roadmap toward maturity, purpose, and Kingdom multiplication."
          </p>
        </div>
      </header>

      <div className="space-y-12 px-2 relative">
        <div className="absolute left-10 top-20 bottom-20 w-0.5 bg-slate-100 hidden md:block" />

        {STAGES.map((stage, idx) => {
          const isCompleted = idx < currentLevelIndex;
          const isCurrent = idx === currentLevelIndex;
          const isLocked = idx > currentLevelIndex;

          return (
            <div key={stage.id} className={cn(
              "relative pl-0 md:pl-24 transition-all duration-700",
              isLocked && "opacity-40 grayscale"
            )}>
              <div className={cn(
                "absolute left-0 top-0 h-20 w-20 rounded-[2rem] hidden md:flex items-center justify-center shadow-2xl z-10 transition-all",
                isCompleted ? "bg-emerald-500 text-white" : isCurrent ? `${stage.color} text-white ring-8 ring-primary/5` : "bg-slate-100 text-slate-300"
              )}>
                {isCompleted ? <CheckCircle2 className="h-8 w-8" /> : isLocked ? <Lock className="h-8 w-8" /> : <stage.icon className="h-8 w-8" />}
              </div>

              <Card className={cn(
                "rounded-[3rem] border-none shadow-xl overflow-hidden group transition-all",
                isCurrent ? "ring-2 ring-primary bg-white scale-[1.02]" : "bg-white/50 border border-slate-100"
              )}>
                <div className="p-8 md:p-10 space-y-8">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2">
                       <Badge className={cn("text-white border-none font-black text-[8px] uppercase tracking-widest px-4 py-1 rounded-full", stage.color)}>Level {stage.level}</Badge>
                       <h3 className="text-2xl md:text-4xl font-black uppercase italic leading-none text-slate-900">{stage.title}</h3>
                    </div>
                    {isCurrent && (
                      <div className="bg-slate-50 px-6 py-3 rounded-2xl flex items-center gap-4 border border-slate-100">
                         <div className="flex flex-col items-end">
                            <span className="text-[7px] font-black text-slate-400 uppercase">Learning Progress</span>
                            <span className="text-xs font-black text-primary">{maturity?.progress || 0}%</span>
                         </div>
                         <Progress value={maturity?.progress || 0} className="w-24 h-1.5" />
                      </div>
                    )}
                  </div>

                  <p className="text-sm md:text-base text-slate-500 font-medium italic leading-relaxed border-l-4 border-slate-100 pl-6">
                    <AutoTranslate>"{stage.goal}"</AutoTranslate>
                  </p>

                  <div className="space-y-4">
                     <span className="text-[9px] font-black uppercase text-slate-400 tracking-[0.3em]">Core Briefing Units</span>
                     <div className="flex flex-wrap gap-2">
                        {stage.topics.map(topic => {
                          const isTopicDone = maturity?.completedTopics?.includes(topic.toLowerCase());
                          return (
                            <Badge 
                              key={topic} 
                              variant="ghost" 
                              className={cn(
                                "h-9 px-4 rounded-xl text-[9px] font-bold uppercase transition-all",
                                isTopicDone ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-white border border-slate-100 text-slate-400"
                              )}
                            >
                               {isTopicDone && <CheckCircle2 className="h-3 w-3 mr-1.5" />}
                               <AutoTranslate>{topic}</AutoTranslate>
                            </Badge>
                          );
                        })}
                     </div>
                  </div>

                  {isCurrent && (
                    <div className="pt-6 border-t border-slate-50">
                       <Button 
                        onClick={() => router.push(`/dashboard/bible-companion/chat/new?mode=GROWTH&stage=${stage.id}`)}
                        className="h-14 px-10 bg-primary text-white hover:bg-black rounded-2xl font-black uppercase text-[10px] shadow-xl"
                       >
                          Advance Stage Protocol <ChevronRight className="ml-2 h-4 w-4" />
                       </Button>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          );
        })}
      </div>

      <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-12 md:p-20 relative overflow-hidden shadow-2xl group mx-2">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <Rocket className="h-[500px] w-[500px] text-primary" />
        </div>
        <div className="max-w-2xl space-y-10 relative z-10 text-center md:text-left">
          <div className="space-y-4">
            <Badge className="bg-primary text-white border-none px-6 py-2 font-black text-[10px] uppercase tracking-[0.4em] rounded-full">Deployment Phase</Badge>
            <h3 className="text-4xl md:text-6xl font-black uppercase italic leading-none">Kingdom <br /> Multiplication</h3>
            <p className="text-slate-400 text-sm md:text-xl font-medium italic leading-relaxed">
              "True growth results in reproduction. The highest level of mastery is equipping others to walk their own mission path."
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
             <div className="flex items-center gap-3 bg-white/5 px-6 py-3 rounded-2xl border border-white/10">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Certified by High Command</span>
             </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
