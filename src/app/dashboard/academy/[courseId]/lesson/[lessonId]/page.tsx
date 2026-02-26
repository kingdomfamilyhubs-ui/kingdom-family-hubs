"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDoc, useFirestore, useUser } from "@/firebase";
import { doc, updateDoc, arrayUnion, setDoc, getDoc, collection, serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, CheckCircle2, Play, BookOpen, ShieldCheck, ClipboardList, Send, Loader2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useMemoFirebase } from "@/firebase/provider";

export default function LessonPlayer() {
  const { courseId, lessonId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [assignmentText, setAssignmentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const lessonRef = useMemoFirebase(() => doc(firestore, "courses", courseId as string, "lessons", lessonId as string), [firestore, courseId, lessonId]);
  const { data: lesson, isLoading } = useDoc(lessonRef);

  const submissionRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, "submissions", `${user.uid}_${lessonId}`);
  }, [firestore, user, lessonId]);
  const { data: submission } = useDoc(submissionRef);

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

  const handleSubmitAssignment = async () => {
    if (!user || !assignmentText.trim()) return;
    setSubmitting(true);
    try {
      const subId = `${user.uid}_${lessonId}`;
      await setDoc(doc(firestore, "submissions", subId), {
        id: subId,
        userId: user.uid,
        courseId,
        lessonId,
        lessonTitle: lesson.title,
        content: assignmentText,
        status: "PENDING",
        createdAt: serverTimestamp()
      });
      toast({ title: "Assignment Dispatched", description: "Your report is awaiting review by High Command." });
      handleCompleteLesson();
    } catch (e: any) {
      toast({ variant: "destructive", title: "Submission Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20">
      <header className="flex items-center justify-between">
        <Button variant="ghost" className="rounded-full h-10 px-4 text-[10px]" onClick={() => router.push(`/dashboard/academy/${courseId}`)}>
          <ChevronLeft className="h-4 w-4 mr-2" /> Back
        </Button>
        <Badge className="bg-primary text-white uppercase font-black px-4 py-1.5 rounded-full text-[10px] tracking-widest">
          Protocol {lesson.order}
        </Badge>
      </header>

      <div className="space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-black italic uppercase leading-none break-words">{lesson.title}</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">{lesson.duration || "15 mins"} Intel Briefing</p>
        </div>

        {lesson.videoUrl && (
          <div className="aspect-video bg-[#0b0e14] rounded-[2rem] overflow-hidden shadow-2xl flex items-center justify-center relative group">
            <Play className="h-16 w-16 text-white opacity-20 group-hover:opacity-40 transition-opacity cursor-pointer" />
            <div className="absolute bottom-6 left-6 flex items-center gap-3">
               <Badge className="bg-red-600 border-none px-2 font-black text-[8px] uppercase tracking-widest animate-pulse">Live Signal</Badge>
               <span className="text-white/40 text-[9px] font-bold uppercase">Encrypted Feed</span>
            </div>
          </div>
        )}

        <Card className="rounded-[2rem] border-none shadow-xl bg-white p-8 md:p-12">
          <CardContent className="p-0 prose prose-slate max-w-none text-base leading-relaxed font-medium text-slate-700 whitespace-pre-wrap">
            {lesson.content}
          </CardContent>
        </Card>

        {lesson.hasAssignment && (
          <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white p-8 md:p-12 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <ClipboardList className="h-32 w-32" />
            </div>
            <div className="space-y-8 relative z-10">
              <div className="space-y-3">
                <h3 className="text-2xl font-black uppercase italic">Mastery Assignment</h3>
                <p className="text-slate-400 font-medium text-sm italic">"{lesson.assignmentPrompt}"</p>
              </div>

              {submission ? (
                <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-slate-500">Submission Status</span>
                    <Badge className={submission.status === "PENDING" ? "bg-yellow-500 text-white" : "bg-emerald-500 text-white"}>
                      {submission.status}
                    </Badge>
                  </div>
                  <p className="text-sm italic text-slate-300">"{submission.content}"</p>
                  {submission.grade && (
                    <div className="pt-4 border-t border-white/10">
                      <span className="text-[10px] font-black uppercase text-primary">Result: {submission.grade}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  <Textarea 
                    placeholder="Enter your report coordinates..." 
                    className="bg-white/5 border-white/10 min-h-[150px] rounded-2xl text-white placeholder:text-slate-600 focus-visible:ring-primary"
                    value={assignmentText}
                    onChange={(e) => setAssignmentText(e.target.value)}
                  />
                  <Button 
                    className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-xl"
                    onClick={handleSubmitAssignment}
                    disabled={submitting || !assignmentText.trim()}
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                    Submit Report
                  </Button>
                </div>
              )}
            </div>
          </Card>
        )}

        {!lesson.hasAssignment && (
          <Button className="w-full h-16 bg-primary text-white font-black uppercase italic text-lg rounded-full shadow-2xl shadow-primary/30" onClick={handleCompleteLesson}>
            Complete Lesson Protocol
          </Button>
        )}
      </div>
    </div>
  );
}
