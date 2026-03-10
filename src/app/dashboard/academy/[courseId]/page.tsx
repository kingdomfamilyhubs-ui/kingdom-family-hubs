
"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useDoc, useFirestore, useCollection, useUser } from "@/firebase";
import { doc, query, collection } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, ChevronRight, GraduationCap, Shield, Layers, Award, FileText, Loader2 } from "lucide-react";
import { useMemoFirebase } from "@/firebase/provider";

export default function CourseOverview() {
  const { courseId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();

  const courseRef = useMemoFirebase(() => doc(firestore, "courses", courseId as string), [firestore, courseId]);
  const { data: course, isLoading: courseLoading } = useDoc(courseRef);

  // INTEL RECOVERY: Removed orderBy from queries. Firestore excludes documents missing the 'order' field when ordering.
  // We will now sort in memory to ensure 100% visibility of all lessons.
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
    doc(firestore, "users", user?.uid || "none", "progress", courseId as string), 
    [firestore, user, courseId]
  );
  const { data: progress } = useDoc(progressRef);

  if (courseLoading) return (
    <div className="flex flex-col items-center justify-center py-32">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase text-slate-400 mt-4 tracking-widest">Scanning Signal...</p>
    </div>
  );

  if (!course) return <div className="p-20 text-center uppercase font-black">Module Not Found</div>;

  // Memory-based tactical sorting to prevent data loss
  const sections = (rawSections || []).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  const lessons = (rawLessons || []).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

  const completedCount = progress?.completedLessons?.length || 0;
  const totalCount = lessons?.length || 0;
  const percent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
  const isFullyMastered = percent === 100;

  // Identify lessons that don't belong to any existing section
  const sectionIds = sections.map(s => s.id);
  const orphanLessons = lessons.filter(l => !l.sectionId || !sectionIds.includes(l.sectionId));

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20">
      <div className="relative rounded-[2.5rem] overflow-hidden bg-[#0b0e14] text-white p-10 shadow-2xl">
        <div className="absolute top-0 right-0 p-10 opacity-5">
          <Shield className="h-48 w-48" />
        </div>
        <div className="relative z-10 space-y-8">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-[10px]">
            <GraduationCap className="h-5 w-5" />
            Bible Institute Module
          </div>
          <h1 className="text-4xl md:text-6xl font-black italic uppercase leading-none break-words">{course.title}</h1>
          <p className="text-slate-400 text-sm md:text-base font-medium max-w-2xl leading-relaxed">{course.description}</p>
          
          <div className="space-y-4 max-w-md">
            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
              <span className="text-slate-500">Mastery Progress</span>
              <span className="text-primary">{Math.round(percent)}%</span>
            </div>
            <Progress value={percent} className="h-2 bg-white/5" />
          </div>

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
        {/* Sections and their Lessons */}
        {sections.map((section) => {
          const sectionLessons = lessons.filter(l => l.sectionId === section.id);
          if (sectionLessons.length === 0) return null;

          return (
            <div key={section.id} className="space-y-6">
              <h3 className="text-xl font-black uppercase italic flex items-center gap-3 text-slate-900">
                <Layers className="h-5 w-5 text-primary" />
                {section.title}
              </h3>
              
              <div className="grid gap-4">
                {sectionLessons.map((lesson, idx) => {
                  const isCompleted = progress?.completedLessons?.includes(lesson.id);
                  return (
                    <Card 
                      key={lesson.id} 
                      className={`rounded-[1.5rem] border-none shadow-sm transition-all hover:bg-slate-50 cursor-pointer overflow-hidden border border-slate-100`}
                      onClick={() => router.push(`/dashboard/academy/${courseId}/lesson/${lesson.id}`)}
                    >
                      <CardContent className="p-6 flex items-center justify-between">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${isCompleted ? 'bg-emerald-500 text-white' : 'bg-[#0b0e14] text-white'}`}>
                            {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : idx + 1}
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-base font-black uppercase italic leading-none truncate max-w-[200px] md:max-w-none">{lesson.title}</h4>
                            <p className="text-slate-500 text-[9px] font-bold uppercase mt-1">{lesson.duration || "15 mins"} • {lesson.hasQuiz ? "Quiz Protocol" : "Intel Brief"}</p>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-primary shrink-0" />
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* FALLBACK: Orphan Lessons Recovery Sector */}
        {orphanLessons.length > 0 && (
          <div className="space-y-6 pt-10 border-t border-slate-100">
            <h3 className="text-xl font-black uppercase italic flex items-center gap-3 text-slate-400">
              <FileText className="h-5 w-5 text-slate-300" />
              Additional Briefings
            </h3>
            <div className="grid gap-4">
              {orphanLessons.map((lesson, idx) => {
                const isCompleted = progress?.completedLessons?.includes(lesson.id);
                return (
                  <Card 
                    key={lesson.id} 
                    className="rounded-[1.5rem] border-none shadow-sm transition-all hover:bg-slate-50 cursor-pointer overflow-hidden border border-slate-100"
                    onClick={() => router.push(`/dashboard/academy/${courseId}/lesson/${lesson.id}`)}
                  >
                    <CardContent className="p-6 flex items-center justify-between">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${isCompleted ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                          {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : idx + 1}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-base font-black uppercase italic leading-none truncate max-w-[200px] md:max-w-none">{lesson.title}</h4>
                          <p className="text-slate-500 text-[9px] font-bold uppercase mt-1">Direct Module Entry</p>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-primary shrink-0" />
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
