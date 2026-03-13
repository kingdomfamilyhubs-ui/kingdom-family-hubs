"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDoc, useFirestore, useCollection, useUser } from "@/firebase";
import { doc, query, collection, setDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle2, 
  ChevronRight, 
  GraduationCap, 
  Shield, 
  Layers, 
  Award, 
  FileText, 
  Loader2, 
  ShieldAlert, 
  Lock, 
  Zap,
  ArrowRight,
  Target,
  ShieldCheck,
  UserCheck,
  PlayCircle,
  AlertCircle,
  Clock
} from "lucide-react";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

function getThematicBanner(title: string, id: string) {
  const t = title.toLowerCase();
  if (t.includes("leadership") || t.includes("oversight") || t.includes("governance")) 
    return `https://picsum.photos/seed/lead_${id}/1200/800`;
  if (t.includes("prayer") || t.includes("intercession") || t.includes("warfare")) 
    return `https://picsum.photos/seed/prayer_${id}/1200/800`;
  if (t.includes("foundation") || t.includes("protocol") || t.includes("basic")) 
    return `https://picsum.photos/seed/training_${id}/1200/800`;
  if (t.includes("deploy") || t.includes("mission") || t.includes("global")) 
    return `https://picsum.photos/seed/deploy_${id}/1200/800`;
  if (t.includes("maturity") || t.includes("spiritual") || t.includes("growth")) 
    return `https://picsum.photos/seed/maturity_${id}/1200/800`;
  return `https://picsum.photos/seed/${id}/1200/800`;
}

export default function CourseOverview() {
  const { courseId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [enrolling, setEnrolling] = useState(false);
  const [isEnrollDialogOpen, setIsEnrollDialogOpen] = useState(false);
  const [hasCommitted, setHasCommitted] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const courseRef = useMemoFirebase(() => doc(firestore, "courses", courseId as string), [firestore, courseId]);
  const { data: course, isLoading: courseLoading } = useDoc(courseRef);

  const sectionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "courses", courseId as string, "sections")), 
    [firestore, courseId]
  );
  const { data: rawSections } = useCollection(sectionsQuery);

  const lessonsQuery = useMemoFirebase(() => 
    query(collection(firestore, "courses", courseId as string, "lessons")), 
    [firestore, courseId]
  );
  const { data: rawLessons } = useCollection(lessonsQuery);

  const progressRef = useMemoFirebase(() => 
    user ? doc(firestore, "users", user.uid, "progress", courseId as string) : null, 
    [firestore, user, courseId]
  );
  const { data: progress, isLoading: progressLoading } = useDoc(progressRef);

  const allProgressQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "users", user.uid, "progress")) : null,
    [firestore, user]
  );
  const { data: allUserProgress } = useCollection(allProgressQuery);

  if (!isMounted || courseLoading || progressLoading) return (
    <div className="flex flex-col items-center justify-center py-32">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase text-slate-400 mt-4 tracking-widest">Scanning Signal...</p>
    </div>
  );

  if (!course) return <div className="p-20 text-center uppercase font-black">Module Not Found</div>;

  const isEnrolled = !!progress;
  const activeEnrollment = (allUserProgress || []).find(p => !p.isCompleted && p.courseId !== courseId);
  const isBlockedByOther = !!activeEnrollment;

  const handleEnroll = async () => {
    if (!user || !courseId || !hasCommitted) return;
    if (isBlockedByOther) {
      toast({ 
        variant: "destructive", 
        title: "Protocol Conflict", 
        description: `Complete your current mandate (${activeEnrollment.courseTitle}) before aligning with a new one.` 
      });
      return;
    }

    setEnrolling(true);
    try {
      const pRef = doc(firestore, "users", user.uid, "progress", courseId as string);
      await setDoc(pRef, {
        userId: user.uid,
        courseId: courseId as string,
        courseTitle: course.title,
        completedLessons: [],
        isCompleted: false,
        status: "ACTIVE",
        enrolledAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      toast({ title: "Enrollment Verified", description: "You are now strategically aligned with this protocol." });
      setIsEnrollDialogOpen(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Enrollment Failed" });
    } finally {
      setEnrolling(false);
    }
  };

  if (progress?.status === "BLOCKED") {
    return (
      <div className="max-w-5xl mx-auto p-4 md:p-8 flex flex-col items-center justify-center min-h-[60vh] space-y-8 animate-fade-in">
        <div className="h-24 w-24 rounded-[2rem] bg-red-600/10 border border-red-600/20 flex items-center justify-center">
          <ShieldAlert className="h-12 w-12 text-red-600" />
        </div>
        <div className="text-center space-y-4 max-w-md">
          <h2 className="text-4xl font-black uppercase italic text-red-600 leading-none">Protocol Access Blocked</h2>
          <p className="text-slate-500 font-medium italic">"Your access coordinate for this Bible Institute module has been rescinded."</p>
        </div>
        <Button variant="outline" className="rounded-full h-12 px-10 border-2 uppercase font-black text-[10px]" onClick={() => router.push('/dashboard/academy')}>
          Return to Hub
        </Button>
      </div>
    );
  }

  const sections = (rawSections || []).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  const lessons = (rawLessons || []).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

  const isLessonUnlocked = (lessonIdx: number) => {
    if (lessonIdx === 0) return true;
    
    const currentLesson = lessons[lessonIdx];
    if (!currentLesson) return false;

    const completedArray = progress?.completedLessons || [];
    const isThisCompleted = completedArray.includes(currentLesson.id);
    
    if (isThisCompleted) return true;

    const previousLessons = lessons.slice(0, lessonIdx);
    const allPrevDone = previousLessons.every(l => completedArray.includes(l.id));
    if (!allPrevDone) return false;

    // Daily Mastery Guard: Check if anything was completed TODAY
    if (progress?.updatedAt) {
      const lastUpdate = (() => {
        const val = progress.updatedAt;
        if (!val) return new Date(0);
        if (val.toDate) return val.toDate();
        if (val.seconds) return new Date(val.seconds * 1000);
        const d = new Date(val);
        return isNaN(d.getTime()) ? new Date(0) : d;
      })();

      const now = new Date();
      const isSameDay = lastUpdate.getDate() === now.getDate() &&
                        lastUpdate.getMonth() === now.getMonth() &&
                        lastUpdate.getFullYear() === now.getFullYear();
      
      // If we updated the progress document today and have completed lessons, block next
      if (isSameDay && completedArray.length > 0) {
        return false;
      }
    }

    return true;
  };

  const completedCount = progress?.completedLessons?.length || 0;
  const totalCount = lessons?.length || 0;
  const percent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
  const isFullyMastered = percent === 100 && totalCount > 0;

  const nextLesson = lessons.find(l => !(progress?.completedLessons || []).includes(l.id));
  const nextLessonIdx = lessons.findIndex(l => l.id === nextLesson?.id);
  const isNextUnlocked = nextLessonIdx !== -1 ? isLessonUnlocked(nextLessonIdx) : false;

  const sectionIds = sections.map(s => s.id);
  const orphanLessons = lessons.filter(l => !l.sectionId || !sectionIds.includes(l.sectionId));

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20">
      <header className="flex items-center justify-between">
        <Button variant="ghost" className="rounded-full h-10 px-4 text-[10px]" onClick={() => router.push(`/dashboard/academy`)}>
          <ChevronLeft className="h-4 w-4 mr-2" /> Back
        </Button>
        <Badge className="bg-primary text-white uppercase font-black px-4 py-1.5 rounded-full text-[10px] tracking-widest">
          Course Overview
        </Badge>
      </header>

      <div className="relative rounded-[2.5rem] overflow-hidden bg-[#0b0e14] text-white p-10 shadow-2xl min-h-[400px] flex flex-col justify-end">
        <div className="absolute inset-0 z-0">
          <img 
            src={course.thumbnailUrl || getThematicBanner(course.title, course.id as string)} 
            className="w-full h-full object-cover opacity-30 group-hover:opacity-40 transition-opacity duration-700" 
            alt={course.title}
            data-ai-hint="thematic bible institute banner"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/60 to-transparent" />
        </div>
        
        <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
          <Shield className="h-48 w-48" />
        </div>

        <div className="relative z-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-[10px]">
              <GraduationCap className="h-5 w-5" />
              Bible Institute Module
            </div>
            {course.mentorName && (
              <div className="flex items-center gap-2 text-slate-400 font-black uppercase tracking-widest text-[9px]">
                <UserCheck className="h-4 w-4 text-primary" />
                Mentor: {course.mentorName}
              </div>
            )}
          </div>
          <h1 className="text-4xl md:text-6xl font-black italic uppercase leading-none break-words">{course.title}</h1>
          <p className="text-slate-400 text-sm md:text-base font-medium max-w-2xl leading-relaxed">{course.description}</p>
          
          {isEnrolled ? (
            <div className="space-y-6">
              <div className="space-y-4 max-w-md">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                  <span className="text-slate-500">Mastery Progress</span>
                  <span className="text-primary">{Math.round(percent)}%</span>
                </div>
                <Progress value={percent} className="h-2 bg-white/5" />
              </div>

              {!isFullyMastered && nextLesson && (
                <Card className="bg-primary/10 border-primary/20 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-6 max-w-2xl animate-in slide-in-from-left duration-500">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center shrink-0">
                      {isNextUnlocked ? <PlayCircle className="h-6 w-6 text-white" /> : <Clock className="h-6 w-6 text-white" />}
                    </div>
                    <div>
                      <h4 className="text-white font-black uppercase italic text-sm">
                        {isNextUnlocked ? "Resume Protocol" : "Daily Limit Met"}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                        {isNextUnlocked ? `Continue from: ${nextLesson.title}` : "One briefing per day authorized."}
                      </p>
                    </div>
                  </div>
                  <Button 
                    className="h-12 px-8 bg-white text-black font-black uppercase text-[10px] rounded-xl shadow-xl hover:bg-slate-100"
                    disabled={!isNextUnlocked}
                    onClick={() => router.push(`/dashboard/academy/${courseId}/lesson/${nextLesson.id}`)}
                  >
                    {isNextUnlocked ? "Continue Briefing" : "Return Tomorrow"}
                  </Button>
                </Card>
              )}
            </div>
          ) : (
            <Dialog open={isEnrollDialogOpen} onOpenChange={setIsEnrollDialogOpen}>
              <DialogTrigger asChild>
                <Button className="h-16 px-12 bg-primary text-white rounded-2xl font-black uppercase italic text-xs shadow-2xl group">
                  Enroll in Protocol
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
                <DialogHeader className="space-y-4">
                  <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px]">
                    <ShieldCheck className="h-4 w-4" />
                    Strategic Alignment
                  </div>
                  <DialogTitle className="text-3xl font-black uppercase italic leading-none">Module Commitment</DialogTitle>
                  <DialogDescription className="text-slate-400 font-medium pt-2">
                    Review the institutional standards for the <strong>{course.title}</strong> protocol before finalizing alignment.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-8 pt-6">
                  {isBlockedByOther ? (
                    <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 space-y-4 text-center">
                      <AlertCircle className="h-8 w-8 text-red-500 mx-auto" />
                      <div className="space-y-1">
                        <h4 className="text-sm font-black uppercase italic text-red-500">Protocol Conflict</h4>
                        <p className="text-[10px] text-slate-400 font-medium leading-relaxed italic">
                          "You are already aligned with an active mandate: <span className="text-white not-italic font-black">{activeEnrollment.courseTitle}</span>. You must complete that protocol before starting a new one."
                        </p>
                      </div>
                      <Button variant="outline" className="w-full h-10 border-red-500/20 text-red-500 font-black uppercase text-[9px]" onClick={() => router.push(`/dashboard/academy/${activeEnrollment.courseId}`)}>
                        Go to Current Mandate
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-4">
                        <div className="flex gap-4">
                          <div className="h-8 w-8 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                            <Target className="h-4 w-4 text-primary" />
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] font-black uppercase text-white">Mastery Objective</span>
                            <p className="text-xs text-slate-500 leading-relaxed italic">"Commitment to completing every briefing and tactical quiz within this mandate."</p>
                          </div>
                        </div>
                        {course.mentorName && (
                          <div className="flex gap-4">
                            <div className="h-8 w-8 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                              <UserCheck className="h-4 w-4 text-primary" />
                            </div>
                            <div className="space-y-1">
                              <span className="text-[10px] font-black uppercase text-white">Leadership Oversight</span>
                              <p className="text-xs text-slate-500 leading-relaxed italic">"This module is under the direct mentorship of {course.mentorName}."</p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="p-6 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                        <div className="flex items-center space-x-3">
                          <Checkbox 
                            id="commit" 
                            checked={hasCommitted} 
                            onCheckedChange={(v) => setHasCommitted(!!v)} 
                            className="border-white data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                          />
                          <Label htmlFor="commit" className="text-[10px] font-black uppercase tracking-widest cursor-pointer leading-tight">
                            I commit to the rigorous mastery of this institutional protocol.
                          </Label>
                        </div>
                      </div>

                      <Button 
                        onClick={handleEnroll}
                        disabled={!hasCommitted || enrolling}
                        className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl"
                      >
                        {enrolling ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2" />}
                        Finalize Strategic Alignment
                      </Button>
                    </>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          )}

          {isFullyMastered && (
            <Card className="bg-primary/10 border-primary/20 p-6 rounded-[1.5rem] flex items-center gap-4">
              <Award className="h-10 w-10 text-primary shrink-0" />
              <div>
                <h4 className="text-white font-black uppercase italic text-sm">Certificate Granted</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase">You have mastered this protocol.</p>
              </div>
            </Card>
          )}
        </div>
      </div>

      <div className="space-y-12">
        {!isEnrolled && (
          <div className="p-8 rounded-[2rem] bg-slate-50 border-2 border-dashed border-slate-200 text-center space-y-4">
            <Lock className="h-8 w-8 mx-auto text-slate-300" />
            <div className="space-y-1">
              <h4 className="text-lg font-black uppercase italic text-slate-400">Briefing Shield Active</h4>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Enroll above to unlock protocol briefings.</p>
            </div>
          </div>
        )}

        <Accordion type="single" collapsible className="space-y-4">
          {sections.map((section) => {
            const sectionLessons = lessons.filter(l => l.sectionId === section.id);
            if (sectionLessons.length === 0) return null;

            return (
              <AccordionItem 
                key={section.id} 
                value={section.id} 
                className={cn("border-none", !isEnrolled && "opacity-40 grayscale pointer-events-none")}
              >
                <AccordionTrigger className="hover:no-underline p-6 bg-white rounded-[2rem] shadow-sm border border-slate-100 group transition-all [&[data-state=open]]:rounded-b-none [&[data-state=open]]:border-b-0">
                  <div className="flex items-center gap-4 text-left">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <Layers className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black uppercase italic text-slate-900 leading-none">{section.title}</h3>
                      <p className="text-[9px] font-bold text-slate-400 uppercase mt-1.5">{sectionLessons.length} Protocol Briefings</p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="bg-white/50 px-6 pb-6 pt-2 rounded-b-[2rem] border border-t-0 border-slate-100">
                  <div className="grid gap-3 pt-4">
                    {sectionLessons.map((lesson) => {
                      const lessonIdx = lessons.findIndex(l => l.id === lesson.id);
                      const isUnlocked = isLessonUnlocked(lessonIdx);
                      const isCompleted = (progress?.completedLessons || []).includes(lesson.id);
                      
                      const previousLessons = lessons.slice(0, lessonIdx);
                      const allPrevDone = previousLessons.every(l => (progress?.completedLessons || []).includes(l.id));

                      return (
                        <Card 
                          key={lesson.id} 
                          className={cn(
                            "rounded-[1.5rem] border-none shadow-sm transition-all overflow-hidden border border-slate-100",
                            isUnlocked ? "hover:bg-slate-50 cursor-pointer" : "opacity-50 grayscale cursor-not-allowed"
                          )}
                          onClick={() => {
                            if (isUnlocked) {
                              router.push(`/dashboard/academy/${courseId}/lesson/${lesson.id}`);
                            } else {
                              if (!allPrevDone) {
                                toast({ 
                                  variant: "destructive", 
                                  title: "Prerequisite Required", 
                                  description: "Complete previous protocol briefings to unlock this coordinate." 
                                });
                              } else {
                                toast({ 
                                  variant: "destructive", 
                                  title: "Daily Limit Active", 
                                  description: "Institutional protocol permits one new briefing per day. Return tomorrow for the next signal." 
                                });
                              }
                            }
                          }}
                        >
                          <CardContent className="p-5 flex items-center justify-between">
                            <div className="flex items-center gap-4 min-w-0">
                              <div className={cn(
                                "h-10 w-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0",
                                isCompleted ? 'bg-emerald-500 text-white' : isUnlocked ? 'bg-[#0b0e14] text-white' : 'bg-slate-200 text-slate-400'
                              )}>
                                {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : !isUnlocked ? <Lock className="h-4 w-4" /> : lessonIdx + 1}
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-sm font-black uppercase italic leading-none truncate max-w-[200px] md:max-w-none">{lesson.title}</h4>
                                <p className="text-slate-500 text-[8px] font-bold uppercase mt-1">
                                  {isUnlocked ? `${lesson.duration || "15 mins"} • ${lesson.hasQuiz ? "Quiz Protocol" : "Intel Brief"}` : 
                                   allPrevDone ? "Locked: Return Tomorrow" : "Protocol Signal Encrypted"}
                                </p>
                              </div>
                            </div>
                            {isUnlocked ? (
                              <ChevronRight className="h-4 w-4 text-primary shrink-0" />
                            ) : (
                              <Lock className="h-3 w-3 text-slate-300 shrink-0" />
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}

          {orphanLessons.length > 0 && (
            <AccordionItem 
              value="additional" 
              className={cn("border-none pt-6", !isEnrolled && "opacity-40 grayscale pointer-events-none")}
            >
              <AccordionTrigger className="hover:no-underline p-6 bg-slate-50 rounded-[2rem] shadow-sm border border-slate-200 group transition-all [&[data-state=open]]:rounded-b-none [&[data-state=open]]:border-b-0">
                <div className="flex items-center gap-4 text-left">
                  <div className="h-10 w-10 rounded-xl bg-slate-200 flex items-center justify-center text-slate-500 shrink-0">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black uppercase italic text-slate-500 leading-none">Additional Briefings</h3>
                    <p className="text-[9px] font-bold text-slate-400 uppercase mt-1.5">{orphanLessons.length} Direct Module Entries</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="bg-slate-50/50 px-6 pb-6 pt-2 rounded-b-[2rem] border border-t-0 border-slate-200">
                <div className="grid gap-3 pt-4">
                  {orphanLessons.map((lesson) => {
                    const lessonIdx = lessons.findIndex(l => l.id === lesson.id);
                    const isUnlocked = isLessonUnlocked(lessonIdx);
                    const isCompleted = (progress?.completedLessons || []).includes(lesson.id);

                    const previousLessons = lessons.slice(0, lessonIdx);
                    const allPrevDone = previousLessons.every(l => (progress?.completedLessons || []).includes(l.id));

                    return (
                      <Card 
                        key={lesson.id} 
                        className={cn(
                          "rounded-[1.5rem] border-none shadow-sm transition-all overflow-hidden border border-slate-100",
                          isUnlocked ? "hover:bg-white cursor-pointer" : "opacity-50 grayscale cursor-not-allowed"
                        )}
                        onClick={() => {
                          if (isUnlocked) {
                            router.push(`/dashboard/academy/${courseId}/lesson/${lesson.id}`);
                          } else {
                            if (!allPrevDone) {
                              toast({ 
                                variant: "destructive", 
                                title: "Prerequisite Required", 
                                description: "Complete previous protocol briefings to unlock this coordinate." 
                              });
                            } else {
                              toast({ 
                                variant: "destructive", 
                                title: "Daily Limit Active", 
                                description: "Institutional protocol permits one new briefing per day. Return tomorrow for the next signal." 
                              });
                            }
                          }
                        }}
                      >
                        <CardContent className="p-5 flex items-center justify-between">
                          <div className="flex items-center gap-4 min-w-0">
                            <div className={cn(
                              "h-10 w-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0",
                              isCompleted ? 'bg-emerald-500 text-white' : isUnlocked ? 'bg-slate-900 text-white' : 'bg-slate-300 text-slate-400'
                            )}>
                              {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : !isUnlocked ? <Lock className="h-4 w-4" /> : lessonIdx + 1}
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-sm font-black uppercase italic leading-none truncate max-w-[200px] md:max-w-none">{lesson.title}</h4>
                              <p className="text-slate-500 text-[8px] font-bold uppercase mt-1">
                                {isUnlocked ? "Direct Module Entry" : allPrevDone ? "Locked: Return Tomorrow" : "Coordinate Locked"}
                              </p>
                            </div>
                          </div>
                          {isUnlocked ? (
                            <ChevronRight className="h-4 w-4 text-primary shrink-0" />
                          ) : (
                            <Lock className="h-3 w-3 text-slate-300 shrink-0" />
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </AccordionContent>
            </AccordionItem>
          )}
        </Accordion>
      </div>
    </div>
  );
}
