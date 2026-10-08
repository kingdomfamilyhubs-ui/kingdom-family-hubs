"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp, updateDoc, arrayUnion } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  Lock, 
  Zap, 
  ShieldCheck, 
  Loader2, 
  Target,
  Quote,
  Sparkles,
  ArrowRight,
  Shield,
  Clock,
  UserCheck,
  Crown
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FOUNDATION_CURRICULUM, type FoundationLesson } from "@/lib/foundation-content";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";

/**
 * Foundation Class Terminal
 * 6-Week spiritual onboarding protocol for GIFGC visitors.
 */
export default function FoundationClassHub() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const [selectedLesson, setSelectedLesson] = useState<FoundationLesson | null>(null);
  const [completing, setCompleting] = useState(false);

  const progressRef = useMemoFirebase(() => 
    user ? doc(firestore, "foundationProgress", user.uid) : null,
    [firestore, user]
  );
  const { data: progress, isLoading } = useDoc(progressRef);

  const handleSyncMastery = async (lessonId: string) => {
    if (!user || !progressRef) return;
    setCompleting(true);
    try {
      const completed = progress?.completedLessons || [];
      if (completed.includes(lessonId)) {
        setCompleting(false);
        return;
      }

      const nextCompleted = [...completed, lessonId];
      const isFinished = nextCompleted.length === FOUNDATION_CURRICULUM.length;

      await setDoc(progressRef, {
        userId: user.uid,
        userName: user.displayName || "Member",
        completedLessons: arrayUnion(lessonId),
        progress: Math.round((nextCompleted.length / FOUNDATION_CURRICULUM.length) * 100),
        status: isFinished ? "COMPLETED" : "ACTIVE",
        lastCompletedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });

      toast({ 
        title: "Mastery Recorded", 
        description: isFinished ? "Foundation Protocol 100% Mastered!" : "Lesson coordinate synchronized." 
      });
      setSelectedLesson(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    } finally {
      setCompleting(false);
    }
  };

  if (isLoading) return <div className="p-40 text-center"><Loader2 className="animate-spin h-10 w-10 mx-auto text-primary opacity-20" /></div>;

  const masteredCount = progress?.completedLessons?.length || 0;
  const totalPercent = Math.round((masteredCount / FOUNDATION_CURRICULUM.length) * 100);

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50" onClick={() => router.push('/dashboard/visitor-centre')}>
            <ChevronLeft className="h-4 w-4 mr-2" /> {t('back')}
          </Button>
          <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Instructional Protocol</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <BookOpen className="h-4 w-4" />
            Foundation Class
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Mantle Preparation</h2>
          <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
            "A mandatory 6-week curriculum designed to stabilize your spiritual coordinates and align you with the global mandate."
          </p>
        </div>
      </header>

      {/* Progress Card */}
      <section className="px-2">
        <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-8 md:p-16 relative overflow-hidden shadow-2xl group border-l-8 border-accent">
           <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
             <ShieldCheck className="h-64 w-64 text-primary" />
           </div>
           <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                 <div className="space-y-2">
                    <Badge className="bg-primary text-accent border-none px-5 py-2 font-black text-[10px] uppercase tracking-widest rounded-full">Course Readiness</Badge>
                    <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">{totalPercent}% <span className="text-xl md:text-2xl text-slate-500 not-italic">Synchronized</span></h3>
                 </div>
                 <div className="space-y-4 max-w-sm">
                    <Progress value={totalPercent} className="h-2 bg-white/5" />
                    <div className="flex justify-between text-[8px] font-black uppercase text-slate-500 tracking-widest">
                       <span>{masteredCount} Lessons Captured</span>
                       <span>6 Required for Certification</span>
                    </div>
                 </div>
              </div>
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] space-y-6">
                 <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-accent flex items-center justify-center text-primary shadow-lg"><Crown className="h-6 w-6" /></div>
                    <div className="space-y-0.5">
                       <span className="text-[10px] font-black uppercase text-slate-500">Target Achievement</span>
                       <h4 className="text-lg font-black uppercase italic">Certified Citizen</h4>
                    </div>
                 </div>
                 <p className="text-xs text-slate-400 font-medium italic leading-relaxed">
                   "Complete all 6 weekly briefings to unlock your Membership Induction coordinate."
                 </p>
              </div>
           </div>
        </Card>
      </section>

      {/* Curriculum Grid */}
      <section className="px-2 space-y-8">
        <div className="flex items-center gap-3 px-4">
           <div className="h-1 w-8 bg-primary rounded-full" />
           <h3 className="text-xl font-black uppercase italic text-slate-900">Weekly Briefings</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FOUNDATION_CURRICULUM.map((lesson) => {
            const isDone = progress?.completedLessons?.includes(lesson.id);
            const isUnlocked = isDone || masteredCount + 1 >= lesson.week;

            return (
              <Card 
                key={lesson.id} 
                className={cn(
                  "rounded-[3rem] border-none shadow-xl transition-all overflow-hidden flex flex-col group h-full border border-slate-100 relative",
                  !isUnlocked && "opacity-50 grayscale cursor-not-allowed",
                  isDone ? "bg-white" : "bg-white"
                )}
              >
                <div className={cn("p-8 md:p-10 shrink-0 relative overflow-hidden", isDone ? 'bg-emerald-500' : 'bg-slate-900')}>
                   <div className="absolute top-0 right-0 p-8 opacity-10"><Zap className="h-32 w-32" /></div>
                   <div className="relative z-10 flex justify-between items-start">
                      <div className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white shadow-xl font-black text-xl italic">
                         0{lesson.week}
                      </div>
                      {isDone ? (
                        <Badge className="bg-white text-emerald-600 border-none font-black text-[8px] uppercase tracking-widest px-3 py-1 rounded-full">MASTERED</Badge>
                      ) : !isUnlocked ? (
                        <Badge className="bg-white/10 text-white/40 border-none font-black text-[8px] uppercase tracking-widest px-3 py-1 rounded-full flex items-center gap-1.5"><Lock className="h-3 w-3" /> LOCKED</Badge>
                      ) : (
                        <Badge className="bg-primary text-white border-none font-black text-[8px] uppercase tracking-widest px-3 py-1 rounded-full">ACTIVE</Badge>
                      )}
                   </div>
                </div>

                <CardContent className="p-8 md:p-10 flex-1 flex flex-col justify-between space-y-6">
                   <div className="space-y-3">
                      <h4 className="text-2xl font-black uppercase italic text-slate-900 group-hover:text-primary transition-colors leading-none"><AutoTranslate>{lesson.title}</AutoTranslate></h4>
                      <p className="text-xs text-slate-500 font-medium italic leading-relaxed line-clamp-2">"<AutoTranslate>{lesson.description}</AutoTranslate>"</p>
                   </div>
                   
                   <Button 
                    onClick={() => isUnlocked && setSelectedLesson(lesson)}
                    disabled={!isUnlocked}
                    className={cn(
                      "w-full h-14 rounded-2xl font-black uppercase text-[10px] transition-all shadow-lg",
                      isDone ? "bg-slate-50 text-slate-400 border-2 border-slate-100 shadow-none hover:bg-slate-100" : "bg-primary text-white hover:bg-black"
                    )}
                   >
                      {isDone ? "Review Briefing" : "Open Briefing"} <ChevronRight className="ml-2 h-4 w-4" />
                   </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* LESSON TERMINAL */}
      <Dialog open={!!selectedLesson} onOpenChange={(v) => !v && setSelectedLesson(null)}>
        <DialogContent className="rounded-[3rem] bg-white border-none p-0 max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
          {selectedLesson && (
            <>
              <div className="p-8 md:p-12 bg-[#0b0e14] text-white shrink-0 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 opacity-5"><Zap className="h-48 w-48 text-primary" /></div>
                <div className="relative z-10 space-y-4">
                   <div className="flex items-center gap-3">
                      <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full">WEEK 0{selectedLesson.week}</Badge>
                      <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Institutional Protocol</span>
                   </div>
                   <DialogTitle className="text-3xl md:text-5xl font-black uppercase italic leading-none">{selectedLesson.title}</DialogTitle>
                   <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest pt-2">Foundation Class • Global Roster</p>
                </div>
              </div>

              <ScrollArea className="flex-1 p-8 md:p-16 bg-white">
                <div className="max-w-3xl mx-auto space-y-16 pb-20">
                  <section className="space-y-6">
                    <div className="flex items-center gap-3">
                       <Target className="h-6 w-6 text-primary" />
                       <h4 className="text-xl font-black uppercase italic">Mandatory Objective</h4>
                    </div>
                    <div className="p-8 rounded-[2.5rem] bg-slate-50 border-l-8 border-primary text-lg md:text-xl font-medium italic leading-relaxed text-slate-600">
                       "<AutoTranslate>{selectedLesson.objective}</AutoTranslate>"
                    </div>
                  </section>

                  <section className="space-y-8">
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                       <Quote className="h-6 w-6 text-primary rotate-180" />
                       <h4 className="text-xl font-black uppercase italic">Scriptural Anchor</h4>
                    </div>
                    <div className="space-y-6">
                       <p className="text-2xl md:text-3xl font-black italic text-slate-900 leading-tight">
                         "{selectedLesson.scripture}"
                       </p>
                       <Badge variant="outline" className="border-slate-200 text-slate-400 font-bold uppercase text-[10px] px-5 py-2 rounded-full">{selectedLesson.reference}</Badge>
                    </div>
                  </section>

                  <section className="space-y-8">
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                       <Sparkles className="h-6 w-6 text-primary" />
                       <h4 className="text-xl font-black uppercase italic">Intelligence Details</h4>
                    </div>
                    <div className="text-lg md:text-xl text-slate-700 font-medium leading-loose italic border-l-4 border-slate-50 pl-8 whitespace-pre-wrap">
                      <AutoTranslate>{selectedLesson.content}</AutoTranslate>
                    </div>
                  </section>

                  <div className="flex flex-col items-center gap-8 py-16 border-t border-slate-100">
                     <div className="text-center space-y-2">
                        <h5 className="text-xl font-black uppercase italic text-slate-900">Authorize Mastery</h5>
                        <p className="text-xs text-slate-400 font-medium italic">"Confirm completion of this coordinate to advance the journey."</p>
                     </div>
                     <Button 
                      onClick={() => handleSyncMastery(selectedLesson.id)}
                      disabled={completing}
                      className={cn(
                        "h-20 px-16 rounded-[2.5rem] font-black uppercase italic text-sm shadow-2xl transition-all hover:scale-105 active:scale-95",
                        progress?.completedLessons?.includes(selectedLesson.id) ? "bg-emerald-50 text-white" : "bg-[#0b0e14] text-white"
                      )}
                     >
                       {completing ? <Loader2 className="h-6 w-6 animate-spin mr-3" /> : progress?.completedLessons?.includes(selectedLesson.id) ? <CheckCircle2 className="h-6 w-6 mr-3" /> : <ShieldCheck className="h-6 w-6 mr-3 text-primary" />}
                       {progress?.completedLessons?.includes(selectedLesson.id) ? "Signal Mastered" : "Sync Mastery Signal"}
                     </Button>
                  </div>
                </div>
              </ScrollArea>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
