"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, BookOpen, Clock, ChevronRight, GraduationCap, Shield, Loader2, UserCheck, PlayCircle, Lock, Calendar, Radio, Wifi, ShieldAlert } from "lucide-react";
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, query, orderBy, where, limit, doc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useRouter } from "next/navigation";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];
const checkIsAdmin = (email?: string | null) => email && ADMIN_EMAILS.includes(email.toLowerCase());

function MediaImage({ src, alt, className }: { src?: string, alt: string, className?: string }) {
  const resolved = useResolvedMedia(src);
  if (!resolved && !src) return <div className={cn("bg-slate-900 flex items-center justify-center", className)}><BookOpen className="h-10 w-10 text-white/10" /></div>;
  return <img src={resolved || src} alt={alt} className={className} />;
}

function CourseModulePreview({ courseId, firestore }: { courseId: string, firestore: any }) {
  const lessonsQuery = useMemoFirebase(() => {
    if (!firestore || !courseId) return null;
    return query(collection(firestore, "courses", courseId, "lessons"));
  }, [firestore, courseId]);
  const { data: rawLessons, isLoading } = useCollection(lessonsQuery);

  if (isLoading) return <div className="h-40 flex items-center justify-center opacity-40"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>;
  
  if (!rawLessons || rawLessons.length === 0) return (
    <div className="h-40 flex items-center justify-center text-[9px] font-black uppercase text-slate-600 italic border border-dashed border-white/5 rounded-3xl mt-4 px-4 text-center">
      No lessons available
    </div>
  );

  const lessons = [...rawLessons].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

  return (
    <div className="space-y-3 mt-6">
      <div className="flex items-center justify-between px-1">
        <span className="text-[8px] font-black uppercase tracking-[0.3em] text-slate-500">Course Lessons</span>
        <span className="text-[8px] font-black text-accent px-2 py-0.5 bg-accent/10 rounded-full shrink-0">{lessons.length} Lessons</span>
      </div>
      <ScrollArea className="h-40 pr-3 border-t border-white/5 pt-4">
        <div className="space-y-2 pb-4">
          {lessons.map((l, idx) => (
            <div key={l.id} className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-between group/item hover:bg-white/10 transition-all gap-3">
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-[10px] font-black uppercase italic truncate text-white/90">{l.title}</span>
                <span className="text-[7px] font-bold uppercase text-slate-500">Lesson {l.order || idx + 1}</span>
              </div>
              <Badge className="bg-accent/20 text-accent border-none text-[7px] font-black h-4 shrink-0 px-2">{l.duration || '15m'}</Badge>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

export default function AcademyBrowser() {
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const settingsRef = useMemoFirebase(() => firestore ? doc(firestore, "settings", "system") : null, [firestore]);
  const { data: settings } = useDoc(settingsRef);

  const coursesQuery = useMemoFirebase(() => 
    user && firestore ? query(collection(firestore, "courses"), orderBy("createdAt", "desc")) : null, 
    [firestore, user]
  );
  const { data: courses, isLoading } = useCollection(coursesQuery);

  const progressQuery = useMemoFirebase(() => 
    user && firestore ? query(collection(firestore, "progress"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: userProgress } = useCollection(progressQuery);

  const filteredCourses = (courses || []).filter(course => 
    course.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeEnrollment = (userProgress || []).find(p => !p.isCompleted);
  const isLocked = settings?.academyLocked && !checkIsAdmin(user?.email);

  if (isLocked) {
    return (
      <div className="max-w-5xl mx-auto p-4 md:p-8 flex flex-col items-center justify-center min-h-[60vh] space-y-8 animate-fade-in text-center">
        <div className="h-24 w-24 rounded-[2rem] bg-red-600/10 border border-red-600/20 flex items-center justify-center">
          <Lock className="h-12 w-12 text-red-600" />
        </div>
        <div className="space-y-4 max-w-md">
          <h2 className="text-3xl font-black uppercase italic text-red-600 leading-none">Briefing Shield Active</h2>
          <p className="text-slate-500 font-medium italic">
            "The Bible Academy is currently in a scheduled maintenance or security cycle. Entry coordinates have been rescinded by High Command."
          </p>
        </div>
        <Button variant="outline" className="rounded-full h-12 px-10 border-2 uppercase font-black text-[10px]" onClick={() => router.push('/dashboard')}>
          Return to Hub
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-20">
      <header className="flex flex-col gap-6 px-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[10px]">
              <GraduationCap className="h-4 w-4" />
              Bible Academy
            </div>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Course Library</h2>
            <p className="text-muted-foreground text-xs font-medium leading-relaxed max-w-2xl">Equipping members for leadership and spiritual growth.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <Button 
              onClick={() => router.push('/dashboard/academy/reading-plan')}
              className="h-12 px-8 bg-[#0b0e14] text-white font-black uppercase rounded-xl tracking-widest text-[9px] shadow-xl hover:bg-black transition-all shrink-0"
            >
              <Calendar className="h-4 w-4 mr-2 text-primary" />
              Bible Reading Plan
            </Button>
          </div>
        </div>
        
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-accent transition-colors" />
          <Input 
            placeholder="Search for courses..." 
            className="pl-12 h-12 rounded-2xl border-none ring-1 ring-slate-200 focus-visible:ring-accent shadow-sm bg-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {activeEnrollment && (
        <Card className="rounded-[2.5rem] border-none bg-primary text-white p-8 shadow-xl relative overflow-hidden group mx-1 border-l-4 border-accent">
          <div className="absolute top-0 right-0 p-6 opacity-10"><PlayCircle className="h-20 w-20" /></div>
          <div className="relative z-10 space-y-6">
            <div className="space-y-1">
              <Badge className="bg-accent text-white border-none font-black text-[8px] uppercase tracking-widest px-3 py-1 mb-2">Continue Learning</Badge>
              <h3 className="text-2xl md:text-4xl font-black uppercase italic leading-none">{activeEnrollment.courseTitle}</h3>
            </div>
            <Button 
              className="h-11 px-8 bg-white text-primary font-black uppercase text-[10px] rounded-xl shadow-xl hover:bg-accent hover:text-white transition-all"
              onClick={() => router.push(`/dashboard/academy/${activeEnrollment.courseId}`)}
            >
              Resume Lesson <ChevronRight className="ml-1.5 h-4 w-4" />
            </Button>
          </div>
        </Card>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-accent" />
          <p className="text-[9px] font-black uppercase text-slate-400 tracking-[0.3em]">Loading Library...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 px-1">
          {filteredCourses.map((course) => {
            const isCurrentActive = activeEnrollment?.courseId === course.id;
            const isBlocked = activeEnrollment && !isCurrentActive;
            const progress = userProgress?.find(p => p.courseId === course.id);
            const isCompleted = progress?.isCompleted;

            return (
              <Card key={course.id} className={cn(
                "group overflow-hidden border-none shadow-xl bg-[#0b0e14] text-white rounded-[2.5rem] flex flex-col relative transition-all hover:scale-[1.01] h-full",
                isBlocked && "opacity-60 grayscale"
              )}>
                <div className="aspect-video relative overflow-hidden z-10 bg-slate-950 shrink-0">
                  <MediaImage 
                    src={course.thumbnailUrl} 
                    alt={course.title}
                    className="object-cover w-full h-full opacity-40 group-hover:opacity-60 transition-opacity duration-700"
                  />
                  <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                    {isCompleted ? (
                      <Badge className="bg-emerald-500 text-white border-none px-3 py-1 font-black text-[8px] uppercase">COMPLETED</Badge>
                    ) : (
                      <Badge className="bg-accent text-white border-none px-3 py-1 font-black text-[8px] uppercase">{course.level || "LEVEL 1"}</Badge>
                    )}
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-transparent to-transparent" />
                </div>

                <div className="flex flex-col flex-1 relative z-10 p-8">
                  <div className="space-y-4 flex-1">
                    <CardTitle className="text-xl font-black leading-tight uppercase italic truncate">{course.title}</CardTitle>
                    <p className="line-clamp-2 text-slate-400 text-xs font-medium italic leading-relaxed">"{course.description}"</p>
                    <CourseModulePreview courseId={course.id} firestore={firestore} />
                  </div>

                  <div className="mt-8 pt-6 border-t border-white/5 flex flex-col gap-4">
                    <div className="flex items-center justify-between text-[8px] font-black uppercase text-slate-500 tracking-widest px-1">
                      <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-accent" /> {course.duration || "6 Weeks"}</span>
                      <span className="flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5 text-accent" /> {isCompleted ? "Completed" : "Active Study"}</span>
                    </div>
                    <Button 
                      className="w-full h-11 bg-white text-black hover:bg-accent hover:text-white rounded-xl font-black uppercase text-[10px] transition-all"
                      disabled={isBlocked && !isCurrentActive}
                      onClick={() => router.push(`/dashboard/academy/${course.id}`)}
                    >
                      {isCurrentActive ? (
                        <><PlayCircle className="h-4 w-4 mr-2" /> Resume Course</>
                      ) : isBlocked ? (
                        <><Lock className="h-4 w-4 mr-2" /> Course Locked</>
                      ) : (
                        <>Start Course <ChevronRight className="h-4 w-4 ml-1.5" /></>
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}