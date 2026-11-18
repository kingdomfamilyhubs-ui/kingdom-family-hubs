"use client";

import React, { useState, useEffect } from "react";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, BookOpen, Clock, ChevronRight, GraduationCap, Loader2, PlayCircle, Lock, Calendar, Heart, Shield, Zap, Globe, Sparkles, Settings } from "lucide-react";
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, query, orderBy, where, doc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useRouter } from "next/navigation";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useResolvedMedia } from "@/lib/media-vault";
import { usePerspective } from "@/context/PerspectiveContext";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";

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
        <span className="text-[8px] font-black uppercase tracking-[0.3em] text-slate-500">Briefing Roster</span>
        <span className="text-[8px] font-black text-accent px-2 py-0.5 bg-accent/10 rounded-full shrink-0">{lessons.length} Segments</span>
      </div>
      <ScrollArea className="h-32 pr-3 border-t border-white/5 pt-4">
        <div className="space-y-2 pb-4">
          {lessons.map((l, idx) => (
            <div key={l.id} className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-between group/item hover:bg-white/10 transition-all gap-3">
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-[10px] font-black uppercase italic truncate text-white/90">
                  <AutoTranslate>{l.title}</AutoTranslate>
                </span>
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
  const { perspective } = usePerspective();

  const settingsRef = useMemoFirebase(() => firestore ? doc(firestore, "settings", "system") : null, [firestore]);
  const { data: settings } = useDoc(settingsRef);

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);
  const isAdmin = ["High Command", "Admin", "Coordinator"].includes(profile?.roleId || "") || checkIsAdmin(user?.email);

  // INCLUSIVE QUERY: Fetch all courses to handle legacy (5 month old) records lacking targetAccount
  const coursesQuery = useMemoFirebase(() => 
    user && firestore ? query(
      collection(firestore, "courses"), 
      orderBy("createdAt", "desc")
    ) : null, 
    [firestore, user]
  );
  const { data: courses, isLoading } = useCollection(coursesQuery);

  const progressQuery = useMemoFirebase(() => 
    user && firestore ? query(collection(firestore, "progress"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: userProgress } = useCollection(progressQuery);

  const activeEnrollment = (userProgress || []).find(p => !p.isCompleted);

  // RE-ENGINEERED FILTERING: Include courses from 5 months ago (no targetAccount) in CHURCH view
  const filteredCourses = (courses || []).filter(course => {
    const matchesSearch = course.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          course.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPerspective = perspective === 'CHURCH' 
      ? (!course.targetAccount || course.targetAccount === 'CHURCH')
      : course.targetAccount === perspective;

    return matchesSearch && matchesPerspective;
  });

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
        <Button variant="outline" className="rounded-full h-12 px-10 border-2 uppercase font-black text-[10px] text-white" onClick={() => router.push('/dashboard')}>
          Return to Hub
        </Button>
      </div>
    );
  }

  // Perspective-specific content mapping
  const isChurch = perspective === 'CHURCH';
  const themeTitle = isChurch ? "Global Bible Institute" : "Life & Community Academy";
  const themeDesc = isChurch ? "Equipping members for leadership and spiritual warfare." : "Mastering family life, relationships, and community growth.";
  const themeColor = isChurch ? "text-white" : "text-emerald-500";
  const themeIcon = isChurch ? <Shield className="h-4 w-4 text-accent" /> : <Heart className="h-4 w-4 text-emerald-500" />;

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="flex flex-col gap-6 px-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[10px]">
              <GraduationCap className="h-4 w-4" />
              {isChurch ? "Apostolic Training" : "Family Excellence"}
            </div>
            <h2 className={cn("text-3xl md:text-5xl font-black italic uppercase leading-none", themeColor)}>
              {themeTitle}
            </h2>
            <p className="text-slate-400 text-xs font-medium leading-relaxed max-w-2xl">{themeDesc}</p>
          </div>
          
          <div className="flex items-center gap-3">
            {isAdmin && (
              <Button 
                onClick={() => router.push('/dashboard/admin/academy')}
                variant="outline"
                className="h-12 px-6 rounded-xl border-2 font-black uppercase text-[9px] gap-2 hover:bg-primary hover:text-white transition-all text-white border-white/10 bg-white/5"
              >
                <Settings className="h-4 w-4" />
                Academy Command
              </Button>
            )}
            <Button 
              onClick={() => router.push('/dashboard/academy/reading-plan')}
              className="h-12 px-8 bg-[#0b0e14] text-white font-black uppercase rounded-xl tracking-widest text-[9px] shadow-xl hover:bg-black transition-all shrink-0"
            >
              <BookOpen className="h-4 w-4 mr-2 text-primary" />
              Bible Plan
            </Button>
          </div>
        </div>
        
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-accent transition-colors" />
          <Input 
            placeholder={isChurch ? "Search doctrinal courses..." : "Search life skills modules..."} 
            className="pl-12 h-12 rounded-2xl border-none ring-1 ring-white/10 shadow-sm bg-white/5 text-white focus-visible:ring-accent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {activeEnrollment && (
        <Card className={cn(
          "rounded-[2.5rem] border-none text-white p-8 shadow-xl relative overflow-hidden group mx-1 border-l-4",
          isChurch ? "bg-[#0b0e14] border-accent" : "bg-emerald-600 border-white/20"
        )}>
          <div className="absolute top-0 right-0 p-6 opacity-10"><PlayCircle className="h-20 w-20" /></div>
          <div className="relative z-10 space-y-6">
            <div className="space-y-1">
              <Badge className="bg-accent text-primary border-none font-black text-[8px] uppercase tracking-widest px-3 py-1 mb-2">Continue Briefing</Badge>
              <h3 className="text-2xl md:text-4xl font-black uppercase italic leading-none">{activeEnrollment.courseTitle}</h3>
            </div>
            <Button 
              className="h-11 px-8 bg-white text-slate-900 font-black uppercase text-[10px] rounded-xl shadow-xl hover:brightness-110 transition-all"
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
          <p className="text-[9px] font-black uppercase text-slate-400 tracking-[0.3em]">Syncing Academy...</p>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="text-center py-20 space-y-6">
           <div className="h-20 w-20 rounded-[2.5rem] bg-white/5 border-2 border-dashed border-white/10 flex items-center justify-center mx-auto">
              <GraduationCap className="h-8 w-8 text-white/20" />
           </div>
           <p className="text-[10px] font-black uppercase text-slate-400 italic">No modules dispatched to this sector yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 px-1">
          {filteredCourses.map((course) => {
            const isCurrentActive = activeEnrollment?.courseId === course.id;
            const progress = userProgress?.find(p => p.courseId === course.id);
            const isCompleted = progress?.isCompleted;

            return (
              <Card key={course.id} className="group overflow-hidden border-none shadow-xl bg-white rounded-[2.5rem] flex flex-col relative transition-all hover:scale-[1.01] h-full border border-slate-100">
                <div className="aspect-video relative overflow-hidden z-10 bg-slate-950 shrink-0">
                  <MediaImage 
                    src={course.thumbnailUrl} 
                    alt={course.title}
                    className="object-cover w-full h-full opacity-40 group-hover:opacity-60 transition-opacity duration-700"
                  />
                  <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                    {isCompleted ? (
                      <Badge className="bg-emerald-500 text-white border-none px-3 py-1 font-black text-[8px] uppercase">CERTIFIED</Badge>
                    ) : (
                      <Badge className="bg-accent text-primary border-none font-black text-[8px] uppercase px-3 py-1 rounded-full">{course.level || "LVL 1"}</Badge>
                    )}
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-8 right-8">
                     <CardTitle className="text-2xl font-black leading-tight uppercase italic truncate text-white">
                        <AutoTranslate>{course.title}</AutoTranslate>
                     </CardTitle>
                  </div>
                </div>

                <div className="flex flex-col flex-1 relative z-10 p-8">
                  <div className="space-y-4 flex-1">
                    <p className="line-clamp-2 text-slate-500 text-xs font-medium italic leading-relaxed">
                      "<AutoTranslate>{course.description}</AutoTranslate>"
                    </p>
                    <CourseModulePreview courseId={course.id} firestore={firestore} />
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-50 flex flex-col gap-4">
                    <div className="flex items-center justify-between text-[8px] font-black uppercase text-slate-400 tracking-widest px-1">
                      <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-accent" /> {course.duration || "6 Weeks"}</span>
                      <span className="flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5 text-accent" /> {isCompleted ? "Protocol Mastered" : "Active Mandate"}</span>
                    </div>
                    <Button 
                      className="w-full h-11 bg-black text-white hover:bg-accent hover:text-white rounded-xl font-black uppercase text-[10px] transition-all shadow-xl"
                      onClick={() => router.push(`/dashboard/academy/${course.id}`)}
                    >
                      {isCurrentActive ? (
                        <><PlayCircle className="h-4 w-4 mr-2" /> Resume Protocol</>
                      ) : (
                        <>Start Module <ChevronRight className="h-4 w-4 ml-1.5" /></>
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
