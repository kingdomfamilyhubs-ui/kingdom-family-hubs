"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, BookOpen, Clock, ChevronRight, GraduationCap, Shield, Loader2, UserCheck, PlayCircle, Lock } from "lucide-react";
import { useFirestore, useCollection, useUser } from "@/firebase";
import { collection, query, orderBy, where } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useRouter } from "next/navigation";
import { ScrollArea } from "@/components/ui/scroll-area";

/**
 * Tactical preview component for displaying lessons directly on course cards.
 */
function ModuleProtocolPreview({ courseId, firestore }: { courseId: string, firestore: any }) {
  const lessonsQuery = useMemoFirebase(() => 
    query(collection(firestore, "courses", courseId, "lessons")),
    [firestore, courseId]
  );
  const { data: rawLessons, isLoading } = useCollection(lessonsQuery);

  if (isLoading) return <div className="h-48 flex items-center justify-center opacity-20"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>;
  
  if (!rawLessons || rawLessons.length === 0) return (
    <div className="h-48 flex items-center justify-center text-[10px] font-black uppercase text-slate-600 italic border-2 border-dashed border-white/5 rounded-[2.5rem] mt-6 px-4 text-center">
      No protocols dispatched
    </div>
  );

  const lessons = [...rawLessons].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

  return (
    <div className="space-y-4 mt-8">
      <div className="flex items-center justify-between px-2">
        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Module Briefing</span>
        <span className="text-[10px] font-black text-primary px-3 py-1 bg-primary/10 rounded-full shrink-0">{lessons.length} Protocols</span>
      </div>
      <ScrollArea className="h-48 pr-4 border-t border-white/5 pt-6">
        <div className="space-y-3 pb-4">
          {lessons.map((l, idx) => (
            <div key={l.id} className="p-4 md:p-5 rounded-[1.8rem] bg-white/[0.03] border border-white/5 flex items-center justify-between group/item hover:bg-white/10 transition-all gap-4">
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-xs font-black uppercase italic truncate text-white/90">{l.title}</span>
                <span className="text-[9px] font-bold uppercase text-slate-500 mt-1">Protocol {l.order || idx + 1}</span>
              </div>
              <Badge className="bg-primary/20 text-primary border-none text-[8px] font-black h-5 shrink-0 px-2.5">{l.duration || '15m'}</Badge>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

/**
 * Intelligent image selector for professional thematic alignment.
 */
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

export default function AcademyBrowser() {
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const coursesQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "courses"), orderBy("createdAt", "desc")) : null, 
    [firestore, user]
  );
  const { data: courses, isLoading } = useCollection(coursesQuery);

  const progressQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "progress"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: userProgress } = useCollection(progressQuery);

  const filteredCourses = (courses || []).filter(course => 
    course.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeEnrollment = (userProgress || []).find(p => !p.isCompleted);

  return (
    <div className="max-w-full space-y-16 animate-fade-in pb-20 overflow-x-hidden">
      <header className="flex flex-col gap-10 px-2">
        <div className="space-y-6">
          <div className="flex items-center gap-3 text-primary font-black uppercase tracking-widest text-[11px]">
            <GraduationCap className="h-5 w-5" />
            Growing In Faith Global Church
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Bible Institute</h2>
          <p className="text-muted-foreground text-base font-medium leading-relaxed max-w-3xl">Equipping citizens for territorial governance and spiritual transformation through official institutional protocols.</p>
        </div>
        <div className="relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan Institute Modules..." 
            className="pl-14 h-16 rounded-[1.8rem] border-none ring-1 ring-slate-200 focus-visible:ring-primary shadow-xl text-lg bg-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {activeEnrollment && (
        <Card className="mx-2 rounded-[3.5rem] border-none bg-primary text-white p-8 md:p-12 shadow-[0_30px_60px_-12px_rgba(30,108,49,0.3)] relative overflow-hidden group animate-in slide-in-from-top-4 duration-700">
          <div className="absolute top-0 right-0 p-8 opacity-15">
            <PlayCircle className="h-32 w-32" />
          </div>
          <div className="relative z-10 space-y-8">
            <div className="space-y-2">
              <Badge className="bg-white/20 text-white border-none font-black text-[10px] uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">Active Mandate</Badge>
              <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none truncate">{activeEnrollment.courseTitle}</h3>
            </div>
            <p className="text-white/70 text-lg font-medium italic max-w-2xl">"You have a primary mission path active. Complete this protocol to unlock further deployments."</p>
            <Button 
              className="h-16 px-10 bg-white text-primary font-black uppercase text-[11px] rounded-2xl shadow-2xl hover:bg-slate-50 transition-transform active:scale-95"
              onClick={() => router.push(`/dashboard/academy/${activeEnrollment.courseId}`)}
            >
              Resume Briefing <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </Card>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-6">
          <Loader2 className="h-12 w-12 animate-spin text-primary opacity-30" />
          <p className="text-[11px] font-black uppercase text-slate-400 tracking-[0.4em]">Scanning Grid Signals...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 px-2">
          {filteredCourses.map((course) => {
            const isCurrentActive = activeEnrollment?.courseId === course.id;
            const isBlocked = activeEnrollment && !isCurrentActive;
            const progress = userProgress?.find(p => p.courseId === course.id);
            const isCompleted = progress?.isCompleted;

            return (
              <Card key={course.id} className={`group overflow-hidden border-none shadow-2xl bg-[#0b0e14] text-white rounded-[3.5rem] flex flex-col relative transition-all duration-500 hover:scale-[1.02] h-full ${isBlocked ? 'opacity-60 grayscale' : ''}`}>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity z-0">
                   <Shield className="h-80 w-80" />
                </div>
                
                <div className="aspect-[16/10] relative overflow-hidden z-10 bg-slate-950 shrink-0">
                  <img 
                    src={course.thumbnailUrl || getThematicBanner(course.title, course.id)} 
                    alt={course.title}
                    className="object-cover w-full h-full opacity-60 group-hover:opacity-90 transition-opacity duration-700"
                    data-ai-hint="thematic bible institute banner"
                  />
                  <div className="absolute top-6 right-6 flex flex-col items-end gap-3 max-w-[85%]">
                    {isCompleted ? (
                      <Badge className="bg-emerald-500 text-white border-none px-4 py-1.5 font-black text-[10px] uppercase shadow-lg">
                        MASTERED
                      </Badge>
                    ) : (
                      <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[10px] uppercase shadow-lg">
                        {course.level || "TIER 1"}
                      </Badge>
                    )}
                    {course.mentorName && (
                      <Badge className="bg-white/10 backdrop-blur-md text-white border-white/10 text-[9px] font-black uppercase flex items-center gap-2 px-3 py-1.5 max-w-full">
                        <UserCheck className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{course.mentorName}</span>
                      </Badge>
                    )}
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/20 to-transparent" />
                </div>

                <div className="flex flex-col flex-1 relative z-10">
                  <CardHeader className="p-8 md:p-10 pb-4">
                    <CardTitle className="text-2xl md:text-3xl font-black leading-none group-hover:text-primary transition-colors uppercase italic truncate">{course.title}</CardTitle>
                    <CardDescription className="line-clamp-2 mt-4 text-slate-400 font-medium text-base leading-relaxed min-h-[3.5rem]">
                      {course.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="px-8 md:px-10 py-0 space-y-6 flex-1">
                    <ModuleProtocolPreview courseId={course.id} firestore={firestore} />
                    
                    <div className="flex items-center justify-between text-[10px] font-black uppercase text-slate-500 border-t border-white/5 pt-8 pb-8">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <Clock className="h-4 w-4 text-primary shrink-0" />
                        <span className="truncate">{course.duration || "6 Weeks"}</span>
                      </div>
                      <div className="flex items-center gap-2.5 min-w-0 flex-1 justify-end">
                        <BookOpen className="h-4 w-4 text-primary shrink-0" />
                        <span className="truncate">{isCompleted ? "Protocol Mastered" : "Active Protocol"}</span>
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="p-8 md:p-10 pt-0 mt-auto">
                    <Button 
                      className="w-full h-16 bg-white text-black hover:bg-slate-100 rounded-[1.8rem] font-black uppercase text-[11px] shadow-2xl transition-all active:scale-95"
                      disabled={isBlocked && !isCurrentActive}
                      onClick={() => router.push(`/dashboard/academy/${course.id}`)}
                    >
                      {isCurrentActive ? (
                        <><PlayCircle className="h-5 w-5 mr-3" /> Resume Protocol</>
                      ) : isBlocked ? (
                        <><Lock className="h-5 w-5 mr-3" /> Signal Locked</>
                      ) : (
                        <>Deploy Protocol <ChevronRight className="h-5 w-5 ml-2" /></>
                      )}
                    </Button>
                  </CardFooter>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
