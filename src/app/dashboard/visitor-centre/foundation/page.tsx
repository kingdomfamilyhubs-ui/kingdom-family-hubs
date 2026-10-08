"use client";

import React, { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp, arrayUnion } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  Zap, 
  ShieldCheck, 
  Loader2, 
  BookOpen, 
  Users,
  Home,
  Waypoints,
  Heart,
  User,
  Crown,
  Circle,
  Menu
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
 * SCREEN 12: FOUNDATION CLASS
 */
export default function FoundationClassHub() {
  const router = useRouter();
  const pathname = usePathname();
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

      toast({ title: isFinished ? "Protocol Mastered!" : "Segment Synchronized" });
      setSelectedLesson(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    } finally {
      setCompleting(false);
    }
  };

  if (isLoading) return <div className="p-40 text-center"><Loader2 className="animate-spin h-10 w-10 text-primary opacity-20" /></div>;

  const masteredCount = progress?.completedLessons?.length || 0;
  const totalPercent = Math.round((masteredCount / FOUNDATION_CURRICULUM.length) * 100);
  const isAllComplete = masteredCount === FOUNDATION_CURRICULUM.length;
  const currentPath = (href: string) => pathname === href;

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fade-in pb-32 px-4 pt-6">
      <header className="flex items-center justify-between">
        <div className="h-10 w-10 bg-slate-50 rounded-full flex items-center justify-center">
           <ChevronLeft className="h-6 w-6 text-slate-400" />
        </div>
        <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center p-1.5">
               <Users className="h-full w-auto text-primary" />
            </div>
            <span className="font-headline text-sm font-black uppercase italic text-slate-900">Foundation Class</span>
        </div>
        <div className="h-10 w-10 bg-slate-50 rounded-full flex items-center justify-center">
           <Menu className="h-6 w-6 text-slate-400" />
        </div>
      </header>

      <div className="space-y-6">
        <div className="flex justify-between items-end">
           <h2 className="text-xl font-black uppercase italic text-slate-900 leading-none">{masteredCount} / {FOUNDATION_CURRICULUM.length} lessons completed</h2>
           <span className="text-xl font-black text-[#0047ab]">{totalPercent}%</span>
        </div>
        <Progress value={totalPercent} className="h-2.5 bg-slate-100" />
      </div>

      <div className="space-y-6">
        <h3 className="text-sm font-black uppercase tracking-widest text-[#0047ab] ml-1">Modules</h3>
        <div className="space-y-3">
          {FOUNDATION_CURRICULUM.map((lesson, idx) => {
            const isDone = progress?.completedLessons?.includes(lesson.id);
            const isNext = masteredCount === idx;

            return (
              <Card 
                key={lesson.id} 
                className={cn(
                  "rounded-2xl border-none shadow-sm transition-all p-5 flex items-center justify-between cursor-pointer",
                  isDone ? "bg-white" : isNext ? "bg-blue-50/50 border border-blue-100 shadow-md" : "bg-white opacity-40"
                )}
                onClick={() => (isDone || isNext) && setSelectedLesson(lesson)}
              >
                <div className="flex items-center gap-4">
                   <div className={cn(
                     "h-8 w-8 rounded-lg flex items-center justify-center transition-all",
                     isDone ? "text-emerald-500" : "text-slate-300"
                   )}>
                      {isDone ? <CheckCircle2 className="h-5 w-5 fill-current" /> : <Circle className="h-5 w-5" />}
                   </div>
                   <h5 className={cn(
                     "text-xs font-black uppercase italic truncate max-w-[220px]",
                     isDone ? "text-slate-900" : isNext ? "text-[#0047ab]" : "text-slate-400"
                   )}>
                      <AutoTranslate>{lesson.title}</AutoTranslate>
                   </h5>
                </div>
                {(isDone || isNext) && <ChevronRight className="h-4 w-4 text-slate-300" />}
              </Card>
            );
          })}
        </div>
      </div>

      <div className="pt-8 space-y-4">
        {!isAllComplete ? (
          <Button className="w-full h-16 bg-[#0047ab] text-white rounded-[2rem] font-black uppercase italic text-xs shadow-xl active:scale-95 transition-all">
             CONTINUE CLASS
          </Button>
        ) : (
          <div className="space-y-6">
            <div className="bg-emerald-50 border-2 border-dashed border-emerald-200 p-8 rounded-[3rem] text-center space-y-4">
               <div className="h-16 w-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-lg">
                  <Check className="h-8 w-8 text-white" />
               </div>
               <h4 className="text-xl font-black uppercase italic text-emerald-700 leading-none">FOUNDATION CLASS COMPLETED</h4>
            </div>
            <Button className="w-full h-16 bg-[#ff8c00] text-white rounded-[2rem] font-black uppercase italic text-xs shadow-xl active:scale-95 transition-all">
               BEGIN MEMBERSHIP PATHWAY
            </Button>
          </div>
        )}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 h-24 flex items-center justify-around px-8 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] rounded-t-[2.5rem]">
         {[
           { icon: Home, label: "Home", href: "/dashboard/visitor-centre" },
           { icon: Waypoints, label: "Journey", href: "/dashboard/visitor-centre/journey" },
           { icon: Heart, label: "Prayer", href: "/dashboard/prayer-wall" },
           { icon: Users, label: "Family Hub", href: "/dashboard/hubs" },
           { icon: User, label: "Profile", href: "/dashboard/profile" }
         ].map((t) => (
           <button key={t.label} onClick={() => router.push(t.href)} className={cn("flex flex-col items-center gap-1.5 transition-all duration-300", currentPath(t.href) ? "text-[#0047ab] scale-110" : "text-slate-300")}>
              <t.icon className={cn("h-6 w-6", currentPath(t.href) && "fill-[#0047ab]")} />
              <span className="text-[8px] font-black uppercase tracking-widest">{t.label}</span>
           </button>
         ))}
      </nav>

      {/* LESSON TERMINAL */}
      <Dialog open={!!selectedLesson} onOpenChange={(v) => !v && setSelectedLesson(null)}>
        <DialogContent className="rounded-[3rem] bg-white border-none p-0 max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
          {selectedLesson && (
            <>
              <div className="p-8 md:p-12 bg-[#0b0e14] text-white shrink-0 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5"><Zap className="h-32 w-32 text-primary" /></div>
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-3">
                    <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase px-4 py-1.5 rounded-full">Module 0{selectedLesson.week}</Badge>
                    <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Foundation Protocol</span>
                  </div>
                  <DialogTitle className="text-2xl md:text-5xl font-black uppercase italic leading-none">{selectedLesson.title}</DialogTitle>
                </div>
              </div>
              <ScrollArea className="flex-1 p-8 md:p-16 bg-white">
                <div className="max-w-3xl mx-auto space-y-16 pb-20">
                  <section className="space-y-6">
                    <div className="flex items-center gap-3">
                      <Target className="h-7 w-7 text-primary" />
                      <h4 className="text-2xl font-black uppercase italic">Lesson Objective</h4>
                    </div>
                    <div className="p-8 rounded-[2.5rem] bg-slate-50 border-l-8 border-primary shadow-sm italic text-slate-600 font-medium leading-relaxed">
                       "<AutoTranslate>{selectedLesson.objective}</AutoTranslate>"
                    </div>
                  </section>

                  <section className="space-y-6">
                    <div className="flex items-center gap-4">
                      <BookOpen className="h-7 w-7 text-primary" />
                      <h4 className="text-2xl font-black uppercase italic">Scriptural Anchor</h4>
                    </div>
                    <div className="space-y-4">
                       <p className="text-xl md:text-3xl font-black italic text-slate-900 leading-tight">"{selectedLesson.scripture}"</p>
                       <Badge variant="outline" className="text-xs font-black border-slate-200 px-4 py-2 rounded-full">{selectedLesson.reference}</Badge>
                    </div>
                  </section>

                  <section className="space-y-6">
                    <div className="flex items-center gap-4">
                      <FileText className="h-7 w-7 text-primary" />
                      <h4 className="text-2xl font-black uppercase italic">Teaching Context</h4>
                    </div>
                    <div className="text-base md:text-xl text-slate-700 leading-loose italic whitespace-pre-wrap">
                      <AutoTranslate>{selectedLesson.content}</AutoTranslate>
                    </div>
                  </section>

                  <Button 
                    onClick={() => handleSyncMastery(selectedLesson.id)}
                    disabled={completing}
                    className="w-full h-20 bg-[#0b0e14] text-white rounded-[2.5rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-[1.02]"
                  >
                    {completing ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <ShieldCheck className="h-5 w-5 mr-2 text-primary" />}
                    {progress?.completedLessons?.includes(selectedLesson.id) ? "SEGMENT MASTERED" : "AUTHORIZE MASTERY SYNC"}
                  </Button>
                </div>
              </ScrollArea>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

