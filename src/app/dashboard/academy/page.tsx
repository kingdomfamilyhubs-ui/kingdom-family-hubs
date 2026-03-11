
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, BookOpen, Clock, ChevronRight, GraduationCap, Shield, Loader2, UserCheck } from "lucide-react";
import { useFirestore, useCollection, useUser } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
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

  if (isLoading) return <div className="h-40 flex items-center justify-center opacity-20"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div>;
  
  if (!rawLessons || rawLessons.length === 0) return (
    <div className="h-40 flex items-center justify-center text-[8px] font-black uppercase text-slate-600 italic border border-dashed border-white/5 rounded-[1.5rem] mt-4">
      No protocols dispatched
    </div>
  );

  const lessons = [...rawLessons].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

  return (
    <div className="space-y-3 mt-6">
      <div className="flex items-center justify-between px-1">
        <span className="text-[8px] font-black uppercase tracking-[0.3em] text-slate-500">Module Briefing</span>
        <span className="text-[8px] font-black text-primary px-2 py-0.5 bg-primary/10 rounded-full">{lessons.length} Protocols</span>
      </div>
      <ScrollArea className="h-40 pr-2 border-t border-white/5 pt-4">
        <div className="space-y-2 pb-2">
          {lessons.map((l, idx) => (
            <div key={l.id} className="p-4 rounded-[1.2rem] bg-white/[0.03] border border-white/5 flex items-center justify-between group/item hover:bg-white/10 transition-colors">
              <div className="flex flex-col min-w-0 pr-4">
                <span className="text-[10px] font-black uppercase italic truncate text-white/80">{l.title}</span>
                <span className="text-[7px] font-bold uppercase text-slate-500 mt-0.5">Protocol {l.order || idx + 1}</span>
              </div>
              <Badge className="bg-primary/20 text-primary border-none text-[6px] font-black h-4 shrink-0 px-1.5">{l.duration || '15m'}</Badge>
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

  const filteredCourses = (courses || []).filter(course => 
    course.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-20 overflow-x-hidden">
      <header className="flex flex-col gap-8 px-2">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-[10px]">
            <GraduationCap className="h-4 w-4" />
            Growing In Faith Global Bible Institute
          </div>
          <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900">Global Bible Institute</h2>
          <p className="text-muted-foreground text-sm font-medium leading-relaxed">Equipping citizens for territorial governance and spiritual transformation through official institute protocols.</p>
        </div>
        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan Institute Modules..." 
            className="pl-12 h-14 rounded-2xl border-none ring-1 ring-slate-200 focus-visible:ring-primary shadow-sm text-base"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-[10px] font-black uppercase text-slate-400">Scanning Signal...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-10">
          {filteredCourses.map((course) => (
            <Card key={course.id} className="group overflow-hidden border-none shadow-2xl bg-[#0b0e14] text-white rounded-[2.5rem] flex flex-col relative transition-transform hover:scale-[1.01]">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity z-0">
                 <Shield className="h-64 w-64" />
              </div>
              
              <div className="aspect-[16/9] relative overflow-hidden z-10 bg-slate-950">
                <img 
                  src={course.thumbnailUrl || getThematicBanner(course.title, course.id)} 
                  alt={course.title}
                  className="object-cover w-full h-full opacity-60 group-hover:opacity-90 transition-opacity duration-700"
                  data-ai-hint="thematic bible institute banner"
                />
                <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                  <Badge className="bg-primary text-white border-none px-3 py-1 font-black text-[8px] uppercase">
                    {course.level || "TIER 1"}
                  </Badge>
                  {course.mentorName && (
                    <Badge className="bg-white/10 backdrop-blur-md text-white border-white/10 text-[7px] font-black uppercase flex items-center gap-1">
                      <UserCheck className="h-2.5 w-2.5" />
                      {course.mentorName}
                    </Badge>
                  )}
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/20 to-transparent" />
              </div>

              <CardHeader className="p-8 pb-2 relative z-10">
                <CardTitle className="text-2xl font-black leading-none group-hover:text-primary transition-colors uppercase italic truncate">{course.title}</CardTitle>
                <CardDescription className="line-clamp-2 mt-3 text-slate-400 font-medium text-sm leading-relaxed">
                  {course.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="px-8 py-0 space-y-4 relative z-10">
                <ModuleProtocolPreview courseId={course.id} firestore={firestore} />
                
                <div className="flex items-center justify-between text-[9px] font-black uppercase text-slate-500 border-t border-white/5 pt-6 pb-6">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
                    {course.duration || "6 Weeks"}
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" />
                    Active Protocol
                  </div>
                </div>
              </CardContent>

              <CardFooter className="p-8 pt-0 mt-auto relative z-10">
                <Button 
                  className="w-full h-14 bg-white text-black hover:bg-slate-100 rounded-2xl font-black uppercase text-[10px] shadow-xl"
                  onClick={() => router.push(`/dashboard/academy/${course.id}`)}
                >
                  Deploy Protocol
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
