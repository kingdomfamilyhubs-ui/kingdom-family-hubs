
"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDoc, useFirestore, useUser } from "@/firebase";
import { doc, updateDoc, arrayUnion, setDoc, getDoc } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, CheckCircle2, Play, BookOpen, ShieldCheck } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useMemoFirebase } from "@/firebase/provider";

export default function LessonPlayer() {
  const { courseId, lessonId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [quizStarted, setQuizStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const lessonRef = useMemoFirebase(() => doc(firestore, "courses", courseId as string, "lessons", lessonId as string), [firestore, courseId, lessonId]);
  const { data: lesson, isLoading } = useDoc(lessonRef);

  if (isLoading) return <div className="p-20 text-center uppercase font-black">Syncing Lesson Data...</div>;
  if (!lesson) return <div className="p-20 text-center uppercase font-black">Intel Missing</div>;

  const handleCompleteLesson = async () => {
    if (!user) return;
    const progressRef = doc(firestore, "users", user.uid, "progress", courseId as string);
    const progressSnap = await getDoc(progressRef);
    
    if (!progressSnap.exists()) {
      await setDoc(progressRef, {
        userId: user.uid,
        courseId,
        completedLessons: [lessonId],
        isCompleted: false
      });
    } else {
      await updateDoc(progressRef, {
        completedLessons: arrayUnion(lessonId)
      });
    }
    
    toast({ title: "Module Completed", description: "Intelligence captured and verified." });
    router.push(`/dashboard/academy/${courseId}`);
  };

  const isQuizCorrect = () => {
    return lesson.quiz?.questions?.every((q: any, i: number) => answers[i] === q.correctAnswer);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20">
      <header className="flex items-center justify-between">
        <Button variant="ghost" className="rounded-full" onClick={() => router.push(`/dashboard/academy/${courseId}`)}>
          <ChevronLeft className="h-5 w-5 mr-2" />
          Back to Protocol
        </Button>
        <Badge className="bg-primary text-white uppercase font-black px-4 py-1.5 rounded-full text-[10px] tracking-widest">
          Lesson {lesson.order}
        </Badge>
      </header>

      <div className="space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-7xl font-black italic uppercase leading-none">{lesson.title}</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">{lesson.duration || "15 mins"} Intel Briefing</p>
        </div>

        {lesson.videoUrl && (
          <div className="aspect-video bg-[#0b0e14] rounded-[3rem] overflow-hidden shadow-2xl flex items-center justify-center relative group">
            <Play className="h-20 w-20 text-white opacity-20 group-hover:opacity-40 transition-opacity cursor-pointer" />
            <div className="absolute bottom-10 left-10 flex items-center gap-3">
               <Badge className="bg-red-600 border-none px-3 font-black text-[9px] uppercase tracking-widest animate-pulse">Live Signal</Badge>
               <span className="text-white/40 text-xs font-bold uppercase">Encrypted Feed</span>
            </div>
          </div>
        )}

        <Card className="rounded-[3rem] border-none shadow-xl bg-white p-10 md:p-16">
          <CardContent className="p-0 prose prose-slate max-w-none text-lg leading-relaxed font-medium text-slate-700">
            {lesson.content}
          </CardContent>
        </Card>

        {lesson.quiz && (
          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 md:p-16 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-10 opacity-10">
              <ShieldCheck className="h-32 w-32" />
            </div>
            {!quizStarted ? (
              <div className="text-center space-y-8 relative z-10">
                <BookOpen className="h-16 w-16 mx-auto text-primary" />
                <div className="space-y-3">
                  <h3 className="text-3xl font-black uppercase italic">Intelligence Verification</h3>
                  <p className="text-slate-400 font-medium">Verify your understanding of this brief to proceed.</p>
                </div>
                <Button className="h-16 px-12 rounded-full bg-white text-black font-black uppercase" onClick={() => setQuizStarted(true)}>
                  Start Verification
                </Button>
              </div>
            ) : (
              <div className="space-y-12 relative z-10">
                <h3 className="text-3xl font-black uppercase italic">Assessment</h3>
                <div className="space-y-10">
                  {lesson.quiz.questions.map((q: any, qIdx: number) => (
                    <div key={qIdx} className="space-y-6">
                      <p className="text-xl font-bold uppercase tracking-tight">{qIdx + 1}. {q.question}</p>
                      <RadioGroup onValueChange={(val) => setAnswers({...answers, [qIdx]: parseInt(val)})}>
                        {q.options.map((opt: string, oIdx: number) => (
                          <div key={oIdx} className="flex items-center space-x-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                            <RadioGroupItem value={oIdx.toString()} id={`q${qIdx}-o${oIdx}`} className="border-white" />
                            <Label htmlFor={`q${qIdx}-o${oIdx}`} className="text-lg font-medium cursor-pointer flex-1">{opt}</Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>
                  ))}
                </div>
                <Button 
                  className="w-full h-16 bg-primary text-white font-black uppercase rounded-full"
                  onClick={() => setQuizSubmitted(true)}
                  disabled={Object.keys(answers).length < lesson.quiz.questions.length}
                >
                  Submit Intel
                </Button>
                {quizSubmitted && (
                  <div className={`p-8 rounded-[2rem] text-center space-y-6 ${isQuizCorrect() ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
                    <h4 className={`text-2xl font-black uppercase ${isQuizCorrect() ? 'text-emerald-500' : 'text-red-500'}`}>
                      {isQuizCorrect() ? "Verification Successful" : "Verification Failed"}
                    </h4>
                    <p className="text-slate-400 font-medium">
                      {isQuizCorrect() ? "You have mastered this intel. Proceed to the next objective." : "Your intelligence report is incomplete. Review and retry."}
                    </p>
                    {isQuizCorrect() && (
                      <Button className="w-full h-14 bg-white text-black font-black uppercase rounded-full" onClick={handleCompleteLesson}>
                        Secure Progress
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}
          </Card>
        )}

        {!lesson.quiz && (
          <Button className="w-full h-20 bg-primary text-white font-black uppercase italic text-xl rounded-full shadow-2xl shadow-primary/30" onClick={handleCompleteLesson}>
            Complete Lesson Protocol
          </Button>
        )}
      </div>
    </div>
  );
}
