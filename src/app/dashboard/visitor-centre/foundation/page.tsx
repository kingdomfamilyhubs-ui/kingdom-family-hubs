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
  Crown,
  Home,
  Waypoints,
  Heart,
  User,
  LayoutGrid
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
 * High-fidelity training terminal matching the institutional layout.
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

      toast({ title: isFinished ? "Protocol Mastered!" : "Segment Synchronized" });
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
  const isAllComplete = masteredCount === FOUNDATION_CURRICULUM.length;

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fade-in pb-32 px-4">
      <header className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
          <ChevronLeft className="h-6 w-6 text-slate-400" />
        </Button>
        <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center p-1">
               <Users className="h-full w-auto text-primary" />
            </div>
            <span className="font-headline text-sm font-black uppercase italic text-slate-900">Foundation Class</span>
        </div>
        <Button variant="ghost" size="icon" className="rounded-full opacity-0"><Home className="h-6 w-6" /></Button>
      </header>

      <div className="space-y-4">
        <div className="flex justify-between items-end">
           <h2 className="text-xl font-black uppercase italic text-slate-900 leading-none">{masteredCount} / 6 lessons completed</h2>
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
                  isDone ? "bg-white" : isNext ? "bg-blue-50/50 border border-blue-100" : "bg-white opacity-40"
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
                   <h5 className="text-xs font-black uppercase italic text-slate-900 truncate max-w-[220px]">
                      <AutoTranslate>{lesson.title}</AutoTranslate>
                   </h5>
                </div>
                {(isDone || isNext) && <ChevronRight className="h-4 w-4 text-slate-300" />}
              </Card>
            );
          })}
        </div>
      </div>

      <div className="pt-6">
         {isAllComplete ? (
           <div className="space-y-6">
              <div className="flex flex-col items-center text-center gap-3 py-6">
                 <div className="h-16 w-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 shadow-inner">
                    <CheckCircle2 className="h-8 w-8" />
                 </div>
                 <h4 className="text-lg font-black uppercase italic text-emerald-600">Foundation Class Completed</h4>
              </div>
              <Button className="w-full h-16 bg-[#0047ab] text-white rounded-2xl font-black uppercase italic text-xs shadow-xl">
                 Begin Membership Pathway
              </Button>
           </div>
         ) : (
           <Button onClick={() => setSelectedLesson(FOUNDATION_CURRICULUM[masteredCount])} className="w-full h-16 bg-[#0047ab] text-white rounded-2xl font-black uppercase italic text-xs shadow-xl">
             Continue Class
           </Button>
         )}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 h-20 flex items-center justify-around px-6">
         {[
           { icon: Home, label: "Home", href: "/dashboard/visitor-centre" },
           { icon: Waypoints, label: "Journey", href: "/dashboard/visitor-centre/journey" },
           { icon: Heart, label: "Prayer", href: "/dashboard/prayer-wall" },
           { icon: Users, label: "Family Hub", href: "/dashboard/hubs" },
           { icon: User, label: "Profile", href: "/dashboard/profile" }
         ].map((t) => (
           <button key={t.label} onClick={() => router.push(t.href)} className="flex flex-col items-center gap-1.5 text-slate-300">
              <t.icon className="h-5 w-5" />
              <span className="text-[8px] font-black uppercase tracking-widest">{t.label}</span>
           </button>
         ))}
      </nav>

      <Dialog open={!!selectedLesson} onOpenChange={(v) => !v && setSelectedLesson(null)}>
        <DialogContent className="rounded-[3rem] bg-white border-none p-0 max-w-2xl h-[85vh] flex flex-col overflow-hidden shadow-2xl">
          {selectedLesson && (
            <>
              <div className="p-8 md:p-10 bg-[#0b0e14] text-white shrink-0 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5"><Zap className="h-32 w-32 text-primary" /></div>
                <DialogTitle className="text-2xl md:text-3xl font-black uppercase italic leading-none">{selectedLesson.title}</DialogTitle>
                <Badge className="bg-primary/20 text-primary border-none text-[8px] font-black mt-4 uppercase">Module 0{selectedLesson.week}</Badge>
              </div>
              <ScrollArea className="flex-1 p-8 md:p-12">
                <div className="space-y-12 pb-20">
                  <div className="p-6 rounded-2xl bg-slate-50 border-l-4 border-primary italic text-slate-600 font-medium leading-relaxed">
                     "<AutoTranslate>{selectedLesson.objective}</AutoTranslate>"
                  </div>
                  <div className="space-y-4">
                     <span className="text-[10px] font-black uppercase text-slate-400">Scriptural Anchor</span>
                     <p className="text-xl font-black italic text-slate-900 leading-tight">"{selectedLesson.scripture}"</p>
                     <Badge variant="outline" className="text-[8px] font-black border-slate-200">{selectedLesson.reference}</Badge>
                  </div>
                  <div className="text-sm text-slate-700 leading-loose italic whitespace-pre-wrap">
                    <AutoTranslate>{selectedLesson.content}</AutoTranslate>
                  </div>
                  <Button 
                    onClick={() => handleSyncMastery(selectedLesson.id)}
                    disabled={completing}
                    className="w-full h-16 bg-[#0b0e14] text-white rounded-2xl font-black uppercase italic text-xs shadow-xl"
                  >
                    {completing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ShieldCheck className="h-4 w-4 mr-2 text-primary" />}
                    {progress?.completedLessons?.includes(selectedLesson.id) ? "Segment Mastered" : "Authorize Mastery Sync"}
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
