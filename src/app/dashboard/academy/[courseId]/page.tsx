
"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useDoc, useFirestore, useCollection, useUser } from "@/firebase";
import { doc, query, collection, where, orderBy } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Play, CheckCircle2, Lock, ChevronRight, GraduationCap, Shield, Layers } from "lucide-react";
import { useMemoFirebase } from "@/firebase/provider";

export default function CourseOverview() {
  const { courseId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();

  const courseRef = useMemoFirebase(() => doc(firestore, "courses", courseId as string), [firestore, courseId]);
  const { data: course, isLoading: courseLoading } = useDoc(courseRef);

  const lessonsQuery = useMemoFirebase(() => 
    query(collection(firestore, "courses", courseId as string, "lessons"), orderBy("order", "asc")), 
    [firestore, courseId]
  );
  const { data: lessons } = useCollection(lessonsQuery);

  const progressRef = useMemoFirebase(() => 
    doc(firestore, "users", user?.uid || "none", "progress", courseId as string), 
    [firestore, user, courseId]
  );
  const { data: progress } = useDoc(progressRef);

  if (courseLoading) return <div className="p-20 text-center uppercase font-black">Scanning Intel...</div>;
  if (!course) return <div className="p-20 text-center uppercase font-black">Module Not Found</div>;

  const completedCount = progress?.completedLessons?.length || 0;
  const totalCount = lessons?.length || 0;
  const percent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in">
      <div className="relative rounded-[4rem] overflow-hidden bg-[#0b0e14] text-white p-12 md:p-20 shadow-2xl">
        <div className="absolute top-0 right-0 p-20 opacity-5">
          <Shield className="h-64 w-64" />
        </div>
        <div className="relative z-10 space-y-8">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
            <GraduationCap className="h-5 w-5" />
            Academy Module
          </div>
          <h1 className="text-5xl md:text-8xl font-black italic uppercase leading-none">{course.title}</h1>
          <p className="text-slate-400 text-lg md:text-xl font-medium max-w-2xl">{course.description}</p>
          
          <div className="space-y-4 max-w-md">
            <div className="flex justify-between text-[11px] font-black uppercase tracking-widest">
              <span className="text-slate-500">Mastery Progress</span>
              <span className="text-primary">{Math.round(percent)}%</span>
            </div>
            <Progress value={percent} className="h-3 bg-white/5" />
          </div>
        </div>
      </div>

      <div className="space-y-8">
        <h3 className="text-3xl font-black uppercase italic flex items-center gap-3">
          <Layers className="h-8 w-8 text-primary" />
          Lesson Protocol
        </h3>
        
        <div className="grid gap-6">
          {lessons?.map((lesson, idx) => {
            const isCompleted = progress?.completedLessons?.includes(lesson.id);
            const isLocked = idx > 0 && !progress?.completedLessons?.includes(lessons[idx - 1].id);
            
            return (
              <Card 
                key={lesson.id} 
                className={`rounded-[2.5rem] border-none shadow-xl overflow-hidden transition-all ${isLocked ? 'opacity-50 grayscale' : 'hover:scale-[1.01] cursor-pointer'}`}
                onClick={() => !isLocked && router.push(`/dashboard/academy/${courseId}/lesson/${lesson.id}`)}
              >
                <CardContent className="p-8 flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <div className={`h-16 w-16 rounded-2xl flex items-center justify-center font-black text-2xl ${isCompleted ? 'bg-emerald-500 text-white' : 'bg-[#0b0e14] text-white'}`}>
                      {isCompleted ? <CheckCircle2 className="h-8 w-8" /> : idx + 1}
                    </div>
                    <div>
                      <h4 className="text-2xl font-black uppercase italic leading-none">{lesson.title}</h4>
                      <p className="text-slate-500 text-sm font-bold uppercase mt-2">{lesson.duration || "15 mins"} • {lesson.type || "Intel Briefing"}</p>
                    </div>
                  </div>
                  {isLocked ? <Lock className="h-8 w-8 text-slate-300" /> : <ChevronRight className="h-8 w-8 text-primary" />}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
