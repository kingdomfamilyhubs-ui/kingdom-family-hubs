"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDoc, useFirestore, useUser, useCollection } from "@/firebase";
import { doc, arrayUnion, setDoc, serverTimestamp, collection, query, orderBy } from "firebase/firestore";
import { updateDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  HelpCircle, 
  ShieldAlert, 
  Lock, 
  Zap, 
  ShieldCheck, 
  FileText, 
  MessageCircle, 
  Send,
  Eye,
  EyeOff
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMemoFirebase } from "@/firebase/provider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Input as ShadInput } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { sendNotification } from "@/lib/notifications";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

export default function LessonPlayer() {
  const { courseId, lessonId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [hasCommitted, setHasCommitted] = useState(false);
  const [isQuizCollapsed, setIsQuizCollapsed] = useState(false);

  const lessonRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "courses", courseId as string, "lessons", lessonId as string) : null, 
    [firestore, courseId, lessonId]
  );
  const { data: lesson, isLoading } = useDoc(lessonRef);

  const allLessonsQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "courses", courseId as string, "lessons"), orderBy("order", "asc")) : null,
    [firestore, courseId]
  );
  const { data: allLessons } = useCollection(allLessonsQuery);

  const progressRef = useMemoFirebase(() => 
    (user && firestore) ? doc(firestore, "progress", `${user.uid}_${courseId}`) : null,
    [firestore, user, courseId]
  );
  const { data: progress, isLoading: progressLoading } = useDoc(progressRef);

  const submissionRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, "submissions", `${user.uid}_${lessonId}`);
  }, [firestore, user, lessonId]);
  const { data: submission } = useDoc(submissionRef);

  if (isLoading || progressLoading) return <div className="p-20 text-center uppercase font-black tracking-[0.2em] opacity-20">Loading Protocol...</div>;
  if (!lesson) return <div className="p-20 text-center uppercase font-black">Lesson Not Found</div>;

  if (!progress) {
    return (
      <div className="max-w-5xl mx-auto p-4 md:p-8 flex flex-col items-center justify-center min-h-[60vh] space-y-8 animate-fade-in">
        <div className="h-24 w-24 rounded-[2rem] bg-primary/10 border border-primary/20 flex items-center justify-center">
          <Lock className="h-12 w-12 text-primary" />
        </div>
        <div className="text-center space-y-4 max-w-md">
          <h2 className="text-3xl font-black uppercase italic text-primary leading-none">Enrollment Required</h2>
          <p className="text-slate-500 font-medium italic">"You must be enrolled in this course to access this lesson."</p>
        </div>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button className="rounded-full h-16 px-12 bg-primary text-white uppercase font-black text-xs shadow-2xl">
              Enroll in Course
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-6 md:p-10 max-w-lg w-[95vw] sm:w-full">
            <DialogHeader className="space-y-4">
              <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px]">
                <ShieldCheck className="h-4 w-4" />
                Course Alignment
              </div>
              <DialogTitle className="text-2xl md:text-3xl font-black uppercase italic leading-tight break-words">Member Commitment</DialogTitle>
              <DialogDescription className="text-slate-400 line-clamp-3">
                Review the commitment for this learning module.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-8 pt-6">
              <div className="p-6 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                <div className="flex items-center space-x-3">
                  <Checkbox 
                    id="commit-player" 
                    checked={hasCommitted} 
                    onCheckedChange={(v) => setHasCommitted(!!v)} 
                    className="border-white shrink-0"
                  />
                  <Label htmlFor="commit-player" className="text-[10px] font-black uppercase tracking-widest cursor-pointer leading-tight flex-1">
                    I commit to the study and application of this course material.
                  </Label>
                </div>
              </div>
              <Button 
                className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl text-[10px] md:text-xs px-4" 
                disabled={!hasCommitted || enrolling}
                onClick={async () => {
                  if (!user || !firestore) return;
                  setEnrolling(true);
                  try {
                    await setDoc(doc(firestore, "progress", `${user.uid}_${courseId}`), {
                      userId: user.uid,
                      courseId,
                      completedLessons: [],
                      isCompleted: false,
                      status: "ACTIVE",
                      enrolledAt: serverTimestamp(),
                      dailyCount: 0,
                      lastCompletionDate: ""
                    });
                    toast({ title: "Enrollment Confirmed" });
                  } catch (e) {
                    toast({ variant: "destructive", title: "Enrollment Failed" });
                  } finally {
                    setEnrolling(false);
                  }
                }}
              >
                {enrolling ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Zap className="h-4 w-4 mr-2" />}
                Finalize Enrollment
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  if (progress?.status === "BLOCKED") {
    return (
      <div className="max-w-5xl mx-auto p-4 md:p-8 flex flex-col items-center justify-center min-h-[60vh] space-y-8 animate-fade-in">
        <div className="h-24 w-24 rounded-[2rem] bg-red-600/10 border border-red-600/20 flex items-center justify-center">
          <ShieldAlert className="h-12 w-12 text-red-600" />
        </div>
        <div className="text-center space-y-4 max-w-md">
          <h2 className="text-3xl font-black uppercase italic text-red-600 leading-none">Access Restricted</h2>
          <p className="text-slate-500 font-medium italic">"Your access to this course has been restricted by an administrator."</p>
        </div>
        <Button variant="outline" className="rounded-full h-12 px-10 border-2 uppercase font-black text-[10px]" onClick={() => router.push(`/dashboard/academy/${courseId}`)}>
          Back to Course
        </Button>
      </div>
    );
  }

  const handleCompleteLesson = () => {
    if (!user || !progressRef || !firestore) return;
    
    const isNewCompletion = !progress?.completedLessons?.includes(lessonId);
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    
    const nextCompletedLessons = isNewCompletion 
      ? [...(progress?.completedLessons || []), lessonId]
      : progress?.completedLessons || [];

    const allLessonIds = (allLessons || []).map(l => l.id);
    const isNowCompleted = allLessonIds.length > 0 && allLessonIds.every(id => nextCompletedLessons.includes(id));
    
    let updatePayload: any = {
      completedLessons: arrayUnion(lessonId),
      isCompleted: isNowCompleted,
      updatedAt: serverTimestamp()
    };

    if (isNewCompletion) {
      let newDailyCount = 1;
      if (progress?.lastCompletionDate === todayStr) {
        newDailyCount = (progress?.dailyCount || 0) + 1;
      }
      updatePayload.lastCompletionDate = todayStr;
      updatePayload.dailyCount = newDailyCount;
    }
    
    // DISPATCH NON-BLOCKING SIGNAL
    updateDocumentNonBlocking(progressRef, updatePayload);
    
    if (isNowCompleted && !progress.isCompleted) {
      toast({ title: "Course Completed!", description: "You have finished the entire course." });
      sendNotification(firestore, user.uid, {
        title: "Course Completed",
        message: `Congratulations! You have completed: ${progress.courseTitle || 'this course'}.`,
        type: "SUCCESS"
      });
    } else {
      toast({ 
        title: "Lesson Finished", 
        description: isNewCompletion ? `Progress updated (${updatePayload.dailyCount}/6 for today).` : "Progress recorded." 
      });
    }
    
    router.push(`/dashboard/academy/${courseId}`);
  };

  const handleSubmitQuiz = () => {
    if (!user || !lesson.quizQuestions || !firestore) return;
    setSubmitting(true);
    
    const quizResults = lesson.quizQuestions.map((q: any, idx: number) => {
      const choice = answers[idx];
      let isCorrect = false;
      let finalAnswerDisplay = choice;

      if (q.type === "MULTIPLE_CHOICE") {
        isCorrect = parseInt(choice) === q.correctAnswer;
        finalAnswerDisplay = q.options[parseInt(choice)];
      }

      return {
        questionIdx: idx,
        question: q.question,
        type: q.type || "MULTIPLE_CHOICE",
        chosenAnswer: finalAnswerDisplay || "No answer provided",
        isCorrect: isCorrect
      };
    });

    const score = quizResults.filter((r: any) => r.type === "MULTIPLE_CHOICE" ? r.isCorrect : true).length;
    const total = lesson.quizQuestions.length;

    const subId = `${user.uid}_${lessonId}`;
    setDocumentNonBlocking(doc(firestore, "submissions", subId), {
      id: subId,
      userId: user.uid,
      courseId,
      lessonId,
      lessonTitle: lesson.title,
      quizResults,
      score,
      total,
      status: "PENDING",
      createdAt: serverTimestamp()
    }, { merge: true });

    toast({ title: "Quiz Submitted", description: "Your answers have been dispatched for review." });
    handleCompleteLesson();
  };

  const isQuizComplete = lesson.quizQuestions?.every((q: any, idx: number) => {
    const ans = answers[idx];
    return ans !== undefined && ans !== "" && ans !== null;
  }) || !lesson.hasQuiz;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20">
      <header className="flex items-center justify-between">
        <Button variant="ghost" className="rounded-full h-10 px-4 text-[10px]" onClick={() => router.push(`/dashboard/academy/${courseId}`)}>
          <ChevronLeft className="h-4 w-4 mr-2" /> {t('back')}
        </Button>
        <Badge className="bg-primary text-white uppercase font-black px-4 py-1.5 rounded-full text-[10px] tracking-widest">
          {t('academy')} {lesson.order}
        </Badge>
      </header>

      <div className="space-y-8">
        <div className="space-y-4 min-w-0">
          <h1 className="text-3xl md:text-5xl font-black italic uppercase leading-none break-words">
            <AutoTranslate>{lesson.title}</AutoTranslate>
          </h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">{lesson.duration || "15 mins"} Lesson</p>
        </div>

        <Card className="rounded-[2.5rem] border-none shadow-xl bg-white p-8 md:p-12 border border-slate-100">
          <CardContent className="p-0 prose prose-slate max-w-none text-base leading-relaxed font-medium text-slate-700 whitespace-pre-wrap break-words">
            <AutoTranslate>{lesson.content}</AutoTranslate>
          </CardContent>
        </Card>

        {lesson.hasQuiz && lesson.quizQuestions?.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between px-4">
              <div className="flex items-center gap-3">
                <HelpCircle className="h-5 w-5 text-primary" />
                <h3 className="text-xl font-black uppercase italic text-slate-900">Assessment Terminal</h3>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setIsQuizCollapsed(!isQuizCollapsed)}
                className="rounded-full h-10 px-4 text-[9px] font-black uppercase bg-slate-50 gap-2"
              >
                {isQuizCollapsed ? <><Eye className="h-3.5 w-3.5" /> Expand Quiz</> : <><EyeOff className="h-3.5 w-3.5" /> Collapse Quiz</>}
              </Button>
            </div>

            {!isQuizCollapsed && (
              <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-8 md:p-12 overflow-hidden relative shadow-2xl animate-in slide-in-from-top-4 duration-500">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <HelpCircle className="h-32 w-32" />
                </div>
                <div className="space-y-10 relative z-10">
                  <div className="space-y-3">
                    <h3 className="text-2xl font-black uppercase italic text-primary">Lesson Assessment</h3>
                    <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Complete the institutional requirements below.</p>
                  </div>

                  {submission ? (
                    <div className="bg-white/5 border border-white/10 p-8 rounded-[2rem] space-y-6">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase text-slate-500">Signal Status</span>
                        <Badge className={submission.status === "PENDING" ? "bg-yellow-500 text-white" : "bg-emerald-500 text-white"}>
                          {submission.status}
                        </Badge>
                      </div>
                      <div className="text-center space-y-2">
                        <p className="text-4xl font-black italic">{submission.score} / {submission.total}</p>
                        <p className="text-[10px] font-black uppercase text-primary tracking-widest">Mastery Recorded</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-12">
                      {lesson.quizQuestions.map((q: any, qIdx: number) => (
                        <div key={qIdx} className="space-y-6">
                          <div className="flex items-center gap-3">
                            <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg bg-primary/20")}>
                              {q.type === "MULTIPLE_CHOICE" ? <HelpCircle className="h-5 w-5 text-primary" /> : q.type === "SHORT_ANSWER" ? <FileText className="h-5 w-5 text-primary" /> : <MessageCircle className="h-5 w-5 text-primary" />}
                            </div>
                            <h4 className="text-lg font-bold italic leading-tight break-words">
                              <span className="text-primary mr-2 not-italic">Q{qIdx+1}.</span> 
                              <AutoTranslate>{q.question}</AutoTranslate>
                            </h4>
                          </div>

                          {q.type === "MULTIPLE_CHOICE" ? (
                            <RadioGroup 
                              value={answers[qIdx]?.toString()}
                              onValueChange={(val) => setAnswers(prev => ({...prev, [qIdx]: val}))} 
                              className="grid gap-3"
                            >
                              {q.options?.filter((opt: string) => opt && opt.trim() !== "").map((opt: string, oIdx: number) => (
                                <div 
                                  key={oIdx} 
                                  className={cn(
                                    "flex items-center space-x-3 p-5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all cursor-pointer group",
                                    answers[qIdx] === oIdx.toString() && "border-primary bg-primary/10"
                                  )}
                                  onClick={() => setAnswers(prev => ({...prev, [qIdx]: oIdx.toString()}))}
                                >
                                  <RadioGroupItem 
                                    value={oIdx.toString()} 
                                    id={`q${qIdx}-o${oIdx}`} 
                                    className="border-white data-[state=checked]:bg-primary" 
                                  />
                                  <Label htmlFor={`q${qIdx}-o${oIdx}`} className="text-sm font-medium cursor-pointer flex-1 break-words">
                                    <AutoTranslate>{opt}</AutoTranslate>
                                  </Label>
                                </div>
                              ))}
                            </RadioGroup>
                          ) : q.type === "SHORT_ANSWER" ? (
                            <ShadInput 
                              className="bg-white/5 border-white/10 h-14 rounded-2xl text-white focus:ring-primary text-sm p-4"
                              placeholder="Type your tactical response..."
                              value={answers[qIdx] || ""}
                              onChange={(e) => setAnswers(prev => ({...prev, [qIdx]: e.target.value}))}
                            />
                          ) : (
                            <Textarea 
                              className="bg-white/5 border-white/10 min-h-[150px] rounded-[2rem] text-white text-sm p-8 focus:ring-primary italic"
                              placeholder="Type your reflection briefing..."
                              value={answers[qIdx] || ""}
                              onChange={(e) => setAnswers(prev => ({...prev, [qIdx]: e.target.value}))}
                            />
                          )}
                        </div>
                      ))}
                      
                      <div className="pt-8">
                        <Button 
                          className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl transition-all hover:scale-[1.01] active:scale-95 disabled:opacity-30"
                          onClick={handleSubmitQuiz}
                          disabled={submitting || !isQuizComplete}
                        >
                          {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-3" /> : <Send className="h-5 w-5 mr-3 text-primary" />}
                          Finalize Assessment
                        </Button>
                        {!isQuizComplete && (
                          <p className="text-[8px] text-center text-slate-500 uppercase tracking-widest mt-4">Awaiting complete intelligence (Check all questions)</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </div>
        )}

        {!lesson.hasQuiz && (
          <Button 
            className="w-full h-16 bg-primary text-white font-black uppercase italic text-xs rounded-full shadow-2xl hover:scale-[1.01] active:scale-95 transition-all" 
            onClick={handleCompleteLesson}
          >
            Authorize Lesson Completion <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
