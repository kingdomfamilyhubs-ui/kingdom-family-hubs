"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  Calendar, 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft,
  Shield, 
  Zap, 
  Loader2, 
  Star,
  Clock,
  Layout,
  Target
} from "lucide-react";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { doc, serverTimestamp, arrayUnion, arrayRemove } from "firebase/firestore";
import { setDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

const MONTHS = [
  { id: "jan", name: "January", focus: "Foundations", range: "Genesis - Exodus" },
  { id: "feb", name: "February", focus: "Deliverance", range: "Exodus - Leviticus" },
  { id: "mar", name: "March", focus: "Governance", range: "Numbers - Deuteronomy" },
  { id: "apr", name: "April", focus: "Territory", range: "Joshua - 1 Samuel" },
  { id: "may", name: "May", focus: "Kingdoms", range: "2 Samuel - 2 Kings" },
  { id: "jun", name: "June", focus: "Legacy", range: "1 Chronicles - 2 Chronicles" },
  { id: "jul", name: "July", focus: "Restoration", range: "Ezra - Psalms" },
  { id: "aug", name: "August", focus: "Wisdom", range: "Proverbs - Isaiah" },
  { id: "sep", name: "September", focus: "Prophecy", range: "Jeremiah - Ezekiel" },
  { id: "oct", name: "October", focus: "Minor Prophets", range: "Daniel - Malachi" },
  { id: "nov", name: "November", focus: "New Mandate", range: "Gospels - Acts" },
  { id: "dec", name: "December", focus: "Mantle Transfer", range: "Epistles - Revelation" }
];

// Simplified daily readings for prototype scale
const getDailyReadings = (monthId: string) => {
  const readings: { day: number, passages: string }[] = [];
  for (let i = 1; i <= 31; i++) {
    readings.push({ day: i, passages: `${MONTHS.find(m => m.id === monthId)?.range.split(' - ')[0]} Chapter ${i}` });
  }
  return readings;
};

export default function BibleReadingPlan() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [activeMonth, setActiveMonth] = useState("jan");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const currentMonth = new Date().toLocaleString('en-US', { month: 'short' }).toLowerCase();
    if (MONTHS.some(m => m.id === currentMonth)) setActiveMonth(currentMonth);
  }, []);

  const progressRef = useMemoFirebase(() => 
    user ? doc(firestore!, "reading_progress", user.uid) : null,
    [firestore, user]
  );
  const { data: progress, isLoading } = useDoc(progressRef);

  const handleToggleReading = (monthId: string, day: number) => {
    if (!user || !progressRef) return;

    const readingKey = `${monthId}_${day}`;
    const completedReadings = progress?.completedReadings || [];
    const isCompleted = completedReadings.includes(readingKey);

    if (isCompleted) {
      updateDocumentNonBlocking(progressRef, {
        completedReadings: arrayRemove(readingKey),
        updatedAt: serverTimestamp()
      });
      toast({ title: "Signal Rescinded", description: "Reading point removed." });
    } else {
      setDocumentNonBlocking(progressRef, {
        userId: user.uid,
        completedReadings: arrayUnion(readingKey),
        updatedAt: serverTimestamp()
      }, { merge: true });
      
      toast({ title: "Mastery Recorded", description: "Reading archived in the grid." });
      
      // Milestone Notification (Mock logic for every 10 readings)
      if ((completedReadings.length + 1) % 10 === 0) {
        toast({ title: "Spiritual Milestone", description: "You are consistent in the Word. Signal strength increasing." });
      }
    }
  };

  if (!isMounted || isLoading) return (
    <div className="flex flex-col items-center justify-center py-32 gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase text-slate-400">Accessing Daily Bread...</p>
    </div>
  );

  const completedCount = progress?.completedReadings?.length || 0;
  const totalReadings = 365;
  const percent = Math.round((completedCount / totalReadings) * 100);

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px]" onClick={() => router.push('/dashboard/academy')}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back to Academy
          </Button>
          <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full">
            Institutional Protocol
          </Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <BookOpen className="h-4 w-4" />
            Strategic Reading
          </div>
          <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900">Yearly Bible Plan</h2>
          <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
            "A structured mandate to conquer the entire Word of God in one cycle of synchronization."
          </p>
        </div>
      </header>

      <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-8 md:p-12 shadow-2xl relative overflow-hidden mx-2 border border-accent/10">
        <div className="absolute top-0 right-0 p-10 opacity-5">
          <Shield className="h-48 w-48 text-accent" />
        </div>
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8 space-y-8">
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase text-accent tracking-[0.4em]">Mastery Progress</span>
              <h3 className="text-4xl md:text-7xl font-black uppercase italic leading-none">{percent}% <span className="text-xl md:text-3xl text-slate-500 not-italic">Complete</span></h3>
            </div>
            <div className="space-y-4 max-w-xl">
              <Progress value={percent} className="h-2 bg-white/5" />
              <div className="flex justify-between text-[8px] font-black uppercase text-slate-500 tracking-widest">
                <span>0 Readings Captured</span>
                <span>365 Required for Certification</span>
              </div>
            </div>
          </div>
          <div className="lg:col-span-4 flex justify-center lg:justify-end">
            <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 text-center space-y-4 shadow-xl">
               <Star className="h-10 w-10 text-accent mx-auto animate-pulse" />
               <div className="space-y-1">
                 <p className="text-xl font-black italic uppercase">{completedCount}</p>
                 <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Verified Days</p>
               </div>
            </div>
          </div>
        </div>
      </Card>

      <Tabs value={activeMonth} onValueChange={setActiveMonth} className="w-full px-2 space-y-8">
        <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-20 w-full flex overflow-x-auto scrollbar-hide shadow-inner">
          {MONTHS.map((month) => (
            <TabsTrigger 
              key={month.id} 
              value={month.id} 
              className="flex-1 min-w-[80px] rounded-xl font-black uppercase italic text-[9px] data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white transition-all"
            >
              {month.name.substring(0, 3)}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border border-slate-50 sticky top-24">
              <div className="space-y-6">
                <div className="h-16 w-16 rounded-[1.8rem] bg-primary flex items-center justify-center text-white shadow-lg">
                  <Target className="h-8 w-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">
                    {MONTHS.find(m => m.id === activeMonth)?.name} Mandate
                  </h3>
                  <p className="text-[10px] font-black uppercase text-accent tracking-widest">
                    Focus: {MONTHS.find(m => m.id === activeMonth)?.focus}
                  </p>
                </div>
                <p className="text-xs text-slate-500 font-medium leading-relaxed italic border-l-4 border-primary/10 pl-4">
                  "Alignment this month focuses on the {MONTHS.find(m => m.id === activeMonth)?.focus} coordinates within the grid."
                </p>
                <div className="pt-6 border-t border-slate-50 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Current Range</span>
                    <Badge variant="outline" className="text-[8px] font-black border-slate-200">{MONTHS.find(m => m.id === activeMonth)?.range}</Badge>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {getDailyReadings(activeMonth).map((reading) => {
                const readingKey = `${activeMonth}_${reading.day}`;
                const isCompleted = progress?.completedReadings?.includes(readingKey);

                return (
                  <Card 
                    key={reading.day} 
                    className={cn(
                      "rounded-2xl border-none shadow-sm transition-all duration-300 group cursor-pointer",
                      isCompleted ? "bg-emerald-50 border-emerald-100" : "bg-white hover:bg-slate-50 border border-slate-50"
                    )}
                    onClick={() => handleToggleReading(activeMonth, reading.day)}
                  >
                    <CardContent className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className={cn(
                          "h-10 w-10 rounded-xl flex items-center justify-center font-black text-xs shrink-0 transition-colors",
                          isCompleted ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400 group-hover:bg-primary group-hover:text-white"
                        )}>
                          {reading.day}
                        </div>
                        <div className="min-w-0">
                          <h4 className={cn(
                            "text-[11px] font-black uppercase italic leading-none truncate",
                            isCompleted ? "text-emerald-700" : "text-slate-900"
                          )}>
                            {reading.passages}
                          </h4>
                          <p className="text-[7px] font-bold text-slate-400 uppercase tracking-widest mt-1">Daily Briefing Coordinate</p>
                        </div>
                      </div>
                      <Checkbox 
                        checked={isCompleted} 
                        className={cn(
                          "h-5 w-5 rounded-lg border-2 transition-all",
                          isCompleted ? "bg-emerald-500 border-emerald-500" : "border-slate-200"
                        )}
                        onCheckedChange={() => handleToggleReading(activeMonth, reading.day)}
                      />
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </Tabs>

      <Card className="rounded-[3rem] border-none bg-primary text-white p-12 overflow-hidden relative mx-2 shadow-2xl group text-center md:text-left">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <Zap className="h-96 w-96" />
        </div>
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10 relative z-10">
          <div className="space-y-4 flex-1">
            <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full">Global Mandate</Badge>
            <h3 className="text-4xl font-black uppercase italic leading-tight">The Unbroken <br /> Signal</h3>
            <p className="text-white/60 text-lg font-medium italic leading-relaxed">
              "Thy word is a lamp unto my feet, and a light unto my path. Maintaining a daily signal ensures territorial dominance."
            </p>
          </div>
          <Button 
            className="h-16 px-12 bg-white text-primary hover:bg-accent hover:text-white rounded-2xl font-black uppercase text-xs shadow-2xl transition-all"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Review Status
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
