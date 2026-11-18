"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDoc, useFirestore, useCollection, useUser } from "@/firebase";
import { doc, query, collection, setDoc, serverTimestamp, where, updateDoc, orderBy } from "firebase/firestore";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft,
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
  Clock,
  Banknote,
  Crown
} from "lucide-react";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { sendNotification } from "@/lib/notifications";
import { useResolvedMedia } from "@/lib/media-vault";
import { useTranslation } from "@/context/LanguageContext";
import { AutoTranslate } from "@/components/auto-translate";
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
import { PaymentForm } from "@/components/payments/PaymentForm";

function MediaBanner({ src, alt, className }: { src?: string, alt: string, className?: string }) {
  const resolved = useResolvedMedia(src);
  return <img src={resolved || `https://picsum.photos/seed/module/1200/800`} alt={alt} className={className} />;
}

export default function CourseOverview() {
  const { courseId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [enrolling, setEnrolling] = useState(false);
  const [isEnrollDialogOpen, setIsEnrollDialogOpen] = useState(false);
  const [hasCommitted, setHasCommitted] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const courseRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "courses", courseId as string) : null, 
    [firestore, courseId]
  );
  const { data: course, isLoading: courseLoading } = useDoc(courseRef);

  const sectionsQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "courses", courseId as string, "sections"), orderBy("order", "asc")) : null, 
    [firestore, courseId]
  );
  const { data: rawSections } = useCollection(sectionsQuery);

  const lessonsQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "courses", courseId as string, "lessons"), orderBy("order", "asc")) : null, 
    [firestore, courseId]
  );
  const { data: rawLessons } = useCollection(lessonsQuery);

  const progressRef = useMemoFirebase(() => 
    (user && firestore) ? doc(firestore, "progress", `${user.uid}_${courseId}`) : null, 
    [firestore, user, courseId]
  );
  const { data: progress, isLoading: progressLoading } = useDoc(progressRef);

  const allUserProgressQuery = useMemoFirebase(() => 
    (user && firestore) ? query(collection(firestore, "progress"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: allUserProgress } = useCollection(allUserProgressQuery);

  const txQuery = useMemoFirebase(() => 
    (user && firestore) ? query(collection(firestore, "transactions"), where("userId", "==", user.uid), where("status", "==", "VERIFIED")) : null,
    [firestore, user]
  );
  const { data: userTransactions } = useCollection(txQuery);

  const isPartner = React.useMemo(() => {
    return userTransactions?.some(tx => ["GOLD", "PLATINUM", "SILVER", "BRONZE"].includes(tx.type));
  }, [userTransactions]);

  if (!isMounted || courseLoading || progressLoading) return (
    <div className="flex flex-col items-center justify-center py-32">
      <Loader2 className="h-12 w-12 animate-spin text-accent" />
      <p className="text-[10px] font-black uppercase text-white mt-4 tracking-widest">Scanning Signal...</p>
    </div>
  );

  if (!course) return <div className="p-20 text-center uppercase font-black text-white">Module Not Found</div>;

  const isEnrolled = !!progress;
  
  // UNBOUND PROTOCOL: All courses are paid and unlocked
  const isPaid = true;

  const handleEnroll = () => {
    if (!user || !courseId || !hasCommitted || !firestore) return;

    const pRef = doc(firestore, "progress", `${user.uid}_${courseId}`);
    setDocumentNonBlocking(pRef, {
      userId: user.uid,
      courseId: courseId as string,
      courseTitle: course.title,
      completedLessons: [],
      isCompleted: false,
      status: "ACTIVE",
      isPaid: true,
      dailyCount: 0,
      lastCompletionDate: "",
      enrolledAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true });

    sendNotification(firestore, user.uid, {
      title: "Course Alignment Verified",
      body: `You have successfully enrolled in: ${course.title}. Protocol established.`,
      type: "course",
      destination: "course",
      destinationId: courseId as string
    });
    
    toast({ title: "Enrollment Verified", description: "You are now strategically aligned with this protocol." });
    setIsEnrollDialogOpen(false);
  };

  if (progress?.status === "BLOCKED") {
    return (
      <div className="max-w-5xl mx-auto p-4 md:p-8 flex flex-col items-center justify-center min-h-[60vh] space-y-8 animate-fade-in text-center">
        <div className="h-24 w-24 rounded-[2rem] bg-red-600/10 border border-red-600/20 flex items-center justify-center">
          <ShieldAlert className="h-12 w-12 text-red-600" />
        </div>
        <div className="space-y-4 max-w-md mx-auto">
          <h2 className="text-3xl font-black uppercase italic text-red-600 leading-none">Protocol Access Blocked</h2>
          <p className="text-slate-500 font-medium italic">"Your access coordinate for this Bible Institute module has been rescinded."</p>
        </div>
        <Button variant="outline" className="rounded-full h-12 px-10 border-2 uppercase font-black text-[10px] text-white" onClick={() => router.push('/dashboard/academy')}>
          Return to Hub
        </Button>
      </div>
    );
  }

  const sections = (rawSections || []);
  const lessons = (rawLessons || []);

  // UNBOUND PROTOCOL: All lessons are always unlocked
  const isLessonUnlocked = (lessonIdx: number) => true;

  const completedCount = progress?.completedLessons?.length || 0;
  const totalCount = lessons?.length || 0;
  const percent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
  const isFullyMastered = percent === 100 && totalCount > 0;

  const nextLesson = lessons.find(l => !(progress?.completedLessons || []).includes(l.id));

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20">
      <header className="flex items-center justify-between">
        <Button variant="ghost" className="rounded-full h-10 px-4 text-[10px] text-white hover:text-primary" onClick={() => router.push(`/dashboard/academy`)}>
          <ChevronLeft className="h-4 w-4 mr-2" /> {t('back')}
        </Button>
        <div className="flex gap-2">
          {isPartner && (
            <Badge className="bg-accent text-white uppercase font-black px-4 py-1.5 rounded-full text-[8px] tracking-widest flex items-center gap-1.5">
              <Crown className="h-3 w-3" /> Priority Access
            </Badge>
          )}
          <Badge className="bg-primary text-white border-none font-black text-[10px] tracking-widest">
            {t('academy')}
          </Badge>
        </div>
      </header>

      <div className="relative rounded-[2.5rem] overflow-hidden bg-[#0b0e14] text-white p-10 shadow-2xl min-h-[350px] flex flex-col justify-end">
        <div className="absolute inset-0 z-0">
          <MediaBanner 
            src={course.thumbnailUrl} 
            alt={course.title}
            className="w-full h-full object-cover opacity-30 transition-opacity duration-700" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/60 to-transparent" />
        </div>
        
        <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none none">
          <Shield className="h-48 w-48" />
        </div>

        <div className="relative z-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-[10px]">
              <GraduationCap className="h-5 w-5" />
              Bible Institute Module
            </div>
            <div className="flex gap-2">
              {course.mentorName && (
                <div className="flex items-center gap-2 text-slate-400 font-black uppercase tracking-widest text-[9px]">
                  <UserCheck className="h-4 w-4 text-primary" />
                  Mentor: {course.mentorName}
                </div>
              )}
            </div>
          </div>
          <h1 className="text-3xl md:text-5xl font-black italic uppercase leading-none break-words text-white">
            <AutoTranslate>{course.title}</AutoTranslate>
          </h1>
          <p className="text-slate-400 text-sm md:text-base font-medium max-w-2xl leading-relaxed">
            <AutoTranslate>{course.description}</AutoTranslate>
          </p>
          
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
                    <PlayCircle className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h4 className="text-white font-black uppercase italic text-sm">Resume Protocol</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                      <AutoTranslate>{`Continue from: ${nextLesson.title}`}</AutoTranslate>
                    </p>
                  </div>
                </div>
                <Button 
                  className="h-12 px-8 bg-white text-black font-black uppercase text-[10px] rounded-xl shadow-xl hover:bg-slate-100"
                  onClick={() => router.push(`/dashboard/academy/${courseId}/lesson/${nextLesson.id}`)}
                >
                  {t('continue')}
                </Button>
              </Card>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-12">
        <Accordion type="single" collapsible className="space-y-4">
          {sections.map((section) => {
            const sectionLessons = lessons.filter(l => l.sectionId === section.id);
            if (sectionLessons.length === 0) return null;

            return (
              <AccordionItem 
                key={section.id} 
                value={section.id} 
                className="border-none"
              >
                <AccordionTrigger className="hover:no-underline p-6 bg-white rounded-[2rem] shadow-sm border border-slate-100 group transition-all [&[data-state=open]]:rounded-b-none [&[data-state=open]]:border-b-0">
                  <div className="flex items-center gap-4 text-left">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <Layers className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-lg font-black uppercase italic text-black leading-none truncate pr-8">
                        <AutoTranslate>{section.title}</AutoTranslate>
                      </h3>
                      <p className="text-[9px] font-bold text-slate-500 uppercase mt-1.5">{sectionLessons.length} Protocol Briefings</p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="bg-white/50 px-6 pb-6 pt-2 rounded-b-[2rem] border border-t-0 border-slate-100">
                  <div className="grid gap-3 pt-4">
                    {sectionLessons.map((lesson) => {
                      const lessonIdx = lessons.findIndex(l => l.id === lesson.id);
                      const isCompleted = (progress?.completedLessons || []).includes(lesson.id);
                      
                      return (
                        <Card 
                          key={lesson.id} 
                          className="rounded-[1.5rem] border-none shadow-sm transition-all overflow-hidden border border-slate-100 hover:bg-slate-50 cursor-pointer"
                          onClick={() => router.push(`/dashboard/academy/${courseId}/lesson/${lesson.id}`)}
                        >
                          <CardContent className="p-5 flex items-center justify-between">
                            <div className="flex items-center gap-4 min-w-0">
                              <div className={cn(
                                "h-10 w-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0",
                                isCompleted ? 'bg-emerald-500 text-white' : 'bg-[#0b0e14] text-white'
                              )}>
                                {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : lessonIdx + 1}
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-sm font-black uppercase italic leading-none truncate max-w-[200px] md:max-w-none text-black">
                                    <AutoTranslate>{lesson.title}</AutoTranslate>
                                </h4>
                                <p className="text-slate-500 text-[8px] font-bold uppercase mt-1">
                                  {`${lesson.duration || "15 mins"} • ${lesson.hasQuiz ? "Quiz Protocol" : "Intel Brief"}`}
                                </p>
                              </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-primary shrink-0" />
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </div>
    </div>
  );
}