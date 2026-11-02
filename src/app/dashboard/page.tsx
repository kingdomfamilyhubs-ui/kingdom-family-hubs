
"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { 
  Users, 
  MoreHorizontal,
  TrendingUp,
  FileText,
  Clock,
  ArrowRight,
  Zap,
  Edit3,
  Star,
  ChevronRight,
  Book,
  BookOpen,
  GraduationCap,
  Flame,
  Banknote,
  Target,
  Crown,
  Loader2,
  ChevronDown,
  ClipboardList,
  Building,
  BookMarked,
  Plus,
  Home,
  Calendar as CalendarIcon,
  Globe,
  Activity,
  LayoutGrid,
  ShieldCheck,
  BrainCircuit,
  ShoppingBag,
  Library,
  Tv,
  MapPin,
  Swords
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SmartAvatar } from "@/components/smart-avatar";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { doc, query, collection, where, orderBy, limit } from "firebase/firestore";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { usePerspective } from "@/context/PerspectiveContext";
import { useResolvedMedia } from "@/lib/media-vault";
import { motion } from "framer-motion";
import { calculateGrowth } from "@/lib/growth";

function StudyImage({ src, studyId }: { src?: string, studyId: string }) {
  const resolved = useResolvedMedia(src);
  if (!resolved && !src) return <div className="w-full h-full bg-[#0b0e14] flex items-center justify-center"><BookMarked className="h-10 w-10 text-white/5" /></div>;
  return <img src={resolved || src} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />;
}

function ProgramBanner({ src, id }: { src?: string, id: string }) {
  const resolved = useResolvedMedia(src);
  if (!resolved && !src) return <div className="w-full h-full bg-slate-900 flex items-center justify-center opacity-20"><LayoutGrid className="h-6 w-6 text-white" /></div>;
  return <img src={resolved || src} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Program" />;
}

function EventThumb({ src, id, alt }: { src?: string, id: string, alt: string }) {
  const resolved = useResolvedMedia(src);
  if (!resolved && !src) return <div className="w-full h-full bg-slate-100 flex items-center justify-center"><CalendarIcon className="h-6 w-6 text-slate-300" /></div>;
  return <img src={resolved || src} className="w-full h-full object-cover" alt={alt} />;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
};

const COMMAND_ACTIONS = [
  { 
    label: "STRENGTHEN", 
    icon: Banknote, 
    href: "/dashboard/giving", 
    color: "from-[#00d28d] to-[#00a36c]",
    glow: "shadow-[0_0_40px_rgba(0,210,141,0.2)]",
    accent: "bg-[#00d28d]"
  },
  { 
    label: "INTERCEDE", 
    icon: Flame, 
    href: "/dashboard/prayer-wall", 
    color: "from-[#ff4b5c] to-[#d93a4a]",
    glow: "shadow-[0_0_40px_rgba(255,75,92,0.2)]",
    accent: "bg-[#ff4b5c]"
  },
  { 
    label: "CONSULT AI", 
    icon: BrainCircuit, 
    href: "/dashboard/bible-companion", 
    color: "from-[#8b5cf6] to-[#6d28d9]",
    glow: "shadow-[0_0_40px_rgba(139,92,246,0.2)]",
    accent: "bg-[#8b5cf6]"
  },
  { 
    label: "WATCH LIVE", 
    icon: Tv, 
    href: "/dashboard/live", 
    color: "from-[#ef4444] to-[#991b1b]",
    glow: "shadow-[0_0_40px_rgba(239,68,68,0.2)]",
    accent: "bg-[#ef4444]"
  },
  { 
    label: "EQUIP", 
    icon: GraduationCap, 
    href: "/dashboard/academy", 
    color: "from-[#ff7a00] to-[#e66a00]",
    glow: "shadow-[0_0_40px_rgba(255,122,0,0.2)]",
    accent: "bg-[#ff7a00]"
  },
  { 
    label: "MARKETPLACE", 
    icon: ShoppingBag, 
    href: "/dashboard/store", 
    color: "from-[#0ea5e9] to-[#1e40af]",
    glow: "shadow-[0_0_40px_rgba(14,165,233,0.2)]",
    accent: "bg-[#0ea5e9]"
  },
  { 
    label: "VAULT", 
    icon: Library, 
    href: "/dashboard/library", 
    color: "from-[#10b981] to-[#047857]",
    glow: "shadow-[0_0_40px_rgba(16,185,129,0.2)]",
    accent: "bg-[#10b981]"
  },
  { 
    label: "MAP VIEW", 
    icon: MapPin, 
    href: "/dashboard/hubs", 
    color: "from-[#64748b] to-[#334155]",
    glow: "shadow-[0_0_40px_rgba(100,116,139,0.2)]",
    accent: "bg-[#64748b]"
  }
];

export default function Dashboard() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { perspective } = usePerspective();

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile, isLoading: profileLoading } = useDoc(profileRef);

  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);
  
  const churchHeroUrl = useResolvedMedia(landingSettings?.churchHeroImageUrl);
  const hubHeroUrl = useResolvedMedia(landingSettings?.hubHeroImageUrl);

  const isAdmin = ["High Command", "Admin", "Coordinator"].includes(profile?.roleId || "");

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  const eventsQuery = useMemoFirebase(() => 
    firestore ? query(
      collection(firestore, "calendar_events"), 
      where("date", ">=", today),
      orderBy("date", "asc"),
      limit(3)
    ) : null,
    [firestore, today]
  );
  const { data: upcomingEvents, isLoading: eventsLoading } = useCollection(eventsQuery);

  const programsQuery = useMemoFirebase(() => 
    firestore ? query(
      collection(firestore, "church_programs"), 
      orderBy("createdAt", "desc"),
      limit(3)
    ) : null,
    [firestore]
  );
  const { data: activePrograms, isLoading: programsLoading } = useCollection(programsQuery);

  const studiesQuery = useMemoFirebase(() => 
    firestore ? query(
      collection(firestore, "bible_studies"), 
      orderBy("createdAt", "desc")
    ) : null, 
    [firestore]
  );
  const { data: rawStudies, isLoading: studiesLoading } = useCollection(studiesQuery);

  const relevantStudies = useMemo(() => {
    if (!rawStudies) return [];
    return rawStudies
      .filter(s => {
        if (perspective === 'CHURCH') return !s.targetAccount || s.targetAccount === 'CHURCH';
        return s.targetAccount === perspective;
      })
      .slice(0, 3);
  }, [rawStudies, perspective]);

  // GROWTH TELEMETRY SYNC
  const txQuery = useMemoFirebase(() => user ? query(collection(firestore, "transactions"), where("userId", "==", user.uid)) : null, [firestore, user]);
  const { data: transactions } = useCollection(txQuery);
  const progressQuery = useMemoFirebase(() => user ? query(collection(firestore, "progress"), where("userId", "==", user.uid), where("isCompleted", "==", true)) : null, [firestore, user]);
  const { data: allProgress } = useCollection(progressQuery);
  const prayerQuery = useMemoFirebase(() => user ? query(collection(firestore, "prayer_requests"), where("userId", "==", user.uid)) : null, [firestore, user]);
  const { data: prayers } = useCollection(prayerQuery);
  const readingRef = useMemoFirebase(() => user ? doc(firestore, "reading_progress", user.uid) : null, [firestore, user]);
  const { data: reading } = useDoc(readingRef);

  const metrics = useMemo(() => {
    return calculateGrowth({
      completedCoursesCount: allProgress?.length || 0,
      prayerRequestsCount: prayers?.length || 0,
      intercessionCount: 0,
      transactionsCount: transactions?.length || 0,
      attendanceCount: (profile as any)?.attendanceCount || 0,
      postsCount: 0,
      kidsAdventuresCount: (profile as any)?.kidsAdventuresCount || 0,
      completedDevotionsCount: (profile as any)?.completedDevotionsCount || 0,
      bibleReadingCount: reading?.completedReadings?.length || 0
    });
  }, [allProgress, prayers, transactions, profile, reading]);

  if (profileLoading) return (
    <div className="h-full flex flex-col items-center justify-center py-40">
      <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
    </div>
  );

  const displayName = profile?.fullName || user?.displayName || "Member";
  const role = profile?.roleId === "High Command" ? "Admin" : (profile?.roleId || "Kingdom Citizen");

  const studyHeaderLabel = perspective === 'VISITOR' ? 'Orientation Studies' : perspective === 'HUB' ? 'Hub Bible Studies' : 'Apostolic Studies';

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="max-w-6xl mx-auto space-y-10 pb-32"
    >
      
      {perspective === 'CHURCH' && (
        <>
          <motion.section 
            variants={itemVariants}
            className="-mx-6 md:-mx-12 lg:-mx-16 -mt-6 md:-mt-12 lg:-mt-16 mb-10 overflow-hidden shadow-2xl relative aspect-video md:aspect-[2.4/1] bg-[#0b0e14] rounded-none"
          >
            <div className="absolute inset-0 z-0">
               {churchHeroUrl ? (
                 <img src={churchHeroUrl} className="w-full h-full object-cover object-center opacity-80" alt="Church Hero" />
               ) : (
                 <div className="w-full h-full bg-gradient-to-br from-slate-900 to-black flex items-center justify-center">
                    <Building className="h-20 w-20 text-white/5" />
                 </div>
               )}
               <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14]/40 via-transparent to-transparent" />
            </div>
          </motion.section>

          <motion.div variants={itemVariants} className="space-y-4 px-2 mb-12">
             <Badge className="bg-primary text-white border-none font-black text-[10px] uppercase tracking-[0.5em] px-4 py-2 rounded-full w-fit shadow-xl">
                CITIZEN TERMINAL
             </Badge>
             <h3 className="text-4xl md:text-8xl font-black uppercase italic leading-[0.8] tracking-tighter text-white drop-shadow-2xl">
                KINGDOM <br /> <span className="text-primary">CITIZENSHIP</span>
             </h3>
             <p className="text-primary font-black uppercase text-xs tracking-[0.6em] italic">SOVEREIGN PROTOCOL • 2026</p>
          </motion.div>
        </>
      )}

      {perspective === 'HUB' && (
        <>
          <motion.section 
            variants={itemVariants}
            className="-mx-6 md:-mx-12 lg:-mx-16 -mt-6 md:-mt-12 lg:-mt-16 mb-10 overflow-hidden shadow-2xl relative aspect-video md:aspect-[2.4/1] bg-[#051a14] rounded-none"
          >
            <div className="absolute inset-0 z-0">
               {hubHeroUrl ? (
                 <img src={hubHeroUrl} className="w-full h-full object-cover object-center opacity-80" alt="Hub Hero" />
               ) : (
                 <div className="w-full h-full bg-gradient-to-br from-emerald-900 to-black flex items-center justify-center">
                    <Users className="h-20 w-20 text-white/5" />
                 </div>
               )}
               <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14]/40 via-transparent to-transparent" />
            </div>
          </motion.section>

          <motion.div variants={itemVariants} className="space-y-4 px-2 mb-12">
             <Badge className="bg-emerald-600 text-white border-none font-black text-[10px] uppercase tracking-[0.4em] px-4 py-2 rounded-full w-fit shadow-xl">
                COMMUNITY TERMINAL
             </Badge>
             <h3 className="text-4xl md:text-8xl font-black uppercase italic leading-[0.8] tracking-tighter text-white drop-shadow-2xl">
                FAMILY <br /> <span className="text-emerald-500">FELLOWSHIP</span>
             </h3>
             <p className="text-emerald-500 font-black uppercase text-xs tracking-[0.6em] italic">COMMUNITY PROTOCOL • 2026</p>
          </motion.div>
        </>
      )}

      <motion.header variants={itemVariants} className="flex items-center justify-between px-2">
        <div className="flex items-center gap-6">
           <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-16 w-16 md:h-20 md:w-20 rounded-[1.8rem] border-4 border-white/5 shadow-2xl" />
           <div className="flex flex-col">
              <h2 className="text-2xl md:text-3xl font-black text-white uppercase italic leading-none tracking-tighter">Welcome Saint {displayName}</h2>
              <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mt-2 italic">{role}</p>
           </div>
        </div>
      </motion.header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-2">
        <motion.div variants={itemVariants} className="col-span-full">
          <Card className="h-full rounded-[3.5rem] border-none bg-white p-10 md:p-12 relative overflow-hidden group shadow-[0_20px_50px_-10px_rgba(0,0,0,0.05)] hover:shadow-primary/5 transition-all">
             <div className="flex justify-between items-start mb-12 relative z-10">
                <div className="flex items-center gap-4">
                   <div className="h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 shadow-inner">
                      <FileText className="h-7 w-7 text-slate-900" />
                   </div>
                   <h4 className="text-xl font-black uppercase italic text-slate-900">Task Mastery</h4>
                </div>
                <Button variant="ghost" size="icon" className="text-slate-200"><MoreHorizontal /></Button>
             </div>

             <div className="space-y-8 relative z-10">
                <div className="flex items-end justify-between">
                   <h3 className="text-7xl md:text-9xl font-black italic tracking-tighter leading-none text-slate-900">{metrics.totalScore}%</h3>
                   <div className="flex items-center gap-2 text-xs font-black text-primary mb-4 bg-primary/5 px-4 py-2 rounded-full border border-primary/10">
                      <TrendingUp className="h-4 w-4" /> GROWTH INDEX
                   </div>
                </div>
                
                <div className="h-8 w-full bg-slate-50 rounded-full overflow-hidden p-1.5 border border-slate-100 shadow-inner">
                   <motion.div 
                     initial={{ width: 0 }}
                     animate={{ width: `${metrics.totalScore}%` }}
                     transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
                     className="h-full bg-primary rounded-full relative overflow-hidden striped-progress shadow-xl shadow-primary/20" 
                   />
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Grid Alignment Protocol Status</p>
             </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10 px-2">
        <section className="lg:col-span-7 space-y-12">
           <motion.div variants={itemVariants} className="space-y-8">
              <div className="flex items-center justify-between px-4">
                 <h3 className="text-2xl md:text-3xl font-black uppercase italic text-white tracking-tighter">Upcoming Events</h3>
                 <Button variant="ghost" onClick={() => router.push('/dashboard/leadership/calendar')} className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline">See Roster <ChevronRight className="ml-3 h-3 w-3" /></Button>
              </div>

              <div className="space-y-4">
                 {eventsLoading ? (
                   <div className="py-20 text-center opacity-20"><Loader2 className="animate-spin h-8 w-8 mx-auto text-primary" /></div>
                 ) : (upcomingEvents && upcomingEvents.length > 0) ? upcomingEvents.map((event) => {
                   return (
                     <Card 
                      key={event.id} 
                      className="rounded-[2.5rem] border-none bg-white p-6 flex items-center justify-between shadow-xl group hover:bg-slate-50 transition-all border border-slate-100 cursor-pointer active:scale-[0.98]"
                      onClick={() => router.push('/dashboard/leadership/calendar')}
                     >
                        <div className="flex items-center gap-6 min-w-0">
                           <div className="h-16 w-16 rounded-xl overflow-hidden border-2 border-slate-100 bg-slate-50/50 shrink-0">
                              <EventThumb src={event.imageUrl} id={event.id} alt={event.title} />
                           </div>
                           <div className="space-y-1 min-w-0">
                              <h4 className="text-lg font-black uppercase italic text-slate-900 leading-none truncate max-w-[200px]"><AutoTranslate>{event.title}</AutoTranslate></h4>
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{event.date} • {event.location || 'Online'}</p>
                           </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-200 group-hover:text-primary transition-all" />
                     </Card>
                   );
                 }) : (
                   <div className="py-12 text-center bg-white/5 border border-dashed border-white/10 rounded-[2rem]">
                      <p className="text-[10px] font-black uppercase text-slate-500">No upcoming events logged</p>
                   </div>
                 )}
              </div>
           </motion.div>

           <motion.div variants={itemVariants} className="space-y-8">
              <div className="flex items-center justify-between px-4">
                 <div className="flex items-center gap-3">
                    <LayoutGrid className="h-6 w-6 text-primary" />
                    <h3 className="text-2xl md:text-3xl font-black uppercase italic text-white tracking-tighter">Mission Programs</h3>
                 </div>
                 <Button variant="ghost" onClick={() => router.push('/dashboard/leadership/programs')} className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline">View All <ChevronRight className="ml-3 h-3 w-3" /></Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {programsLoading ? (
                   <div className="col-span-full py-10 text-center opacity-20"><Loader2 className="animate-spin h-6 w-6 mx-auto text-primary" /></div>
                 ) : (activePrograms && activePrograms.length > 0) ? activePrograms.map(prog => (
                   <Card key={prog.id} className="rounded-3xl border-none shadow-xl bg-white overflow-hidden group cursor-pointer border border-slate-100 hover:scale-[1.05] transition-transform" onClick={() => router.push(`/dashboard/leadership/programs`)}>
                      <div className="aspect-video relative overflow-hidden bg-slate-950">
                         <ProgramBanner src={prog.image} id={prog.id} />
                         <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-10 transition-opacity" />
                      </div>
                      <div className="p-4 space-y-2">
                         <h4 className="text-xs font-black uppercase italic text-slate-900 truncate leading-tight"><AutoTranslate>{prog.title}</AutoTranslate></h4>
                         <p className="text-[8px] font-bold text-slate-400 uppercase truncate">{prog.phase} PHASE</p>
                      </div>
                   </Card>
                 )) : (
                   <div className="col-span-full p-10 text-center bg-white/5 border border-dashed border-white/10 rounded-[2rem]"><p className="text-[10px] font-black uppercase text-slate-500">No active programs found</p></div>
                 )}
              </div>
           </motion.div>

           <motion.div variants={itemVariants} className="space-y-8">
              <div className="flex items-center justify-between px-4">
                 <div className="flex items-center gap-3">
                    <BookMarked className="h-6 w-6 text-primary" />
                    <h3 className="text-2xl md:text-3xl font-black uppercase italic text-white tracking-tighter">
                      <AutoTranslate>{studyHeaderLabel}</AutoTranslate>
                    </h3>
              </div>
              <div className="flex items-center gap-3">
                 {isAdmin && (
                   <Button onClick={() => router.push('/dashboard/bible-study')} className="h-8 px-4 bg-primary text-primary-foreground font-black uppercase text-[8px] rounded-xl shadow-lg">
                     <Plus className="h-3 w-3 mr-1" /> Add Study
                   </Button>
                 )}
                 <Button onClick={() => router.push('/dashboard/bible-study')} variant="ghost" className="text-[10px] font-black uppercase text-primary tracking-widest hover:underline">View All <ChevronRight className="ml-3 h-3 w-3" /></Button>
              </div>
           </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {studiesLoading ? (
                   <div className="col-span-full py-10 text-center opacity-20"><Loader2 className="animate-spin h-6 w-6 mx-auto text-primary" /></div>
                 ) : (relevantStudies && relevantStudies.length > 0) ? relevantStudies.map(study => (
                   <Card key={study.id} className="rounded-3xl border-none shadow-xl bg-white overflow-hidden group cursor-pointer border border-slate-100 hover:scale-[1.05] transition-transform" onClick={() => router.push(`/dashboard/bible-study/${study.id}`)}>
                      <div className="aspect-video relative overflow-hidden bg-slate-900">
                         <StudyImage src={study.headerURL} studyId={study.id} />
                      </div>
                      <div className="p-4 space-y-2">
                         <h4 className="text-xs font-black uppercase italic text-slate-900 truncate leading-tight"><AutoTranslate>{study.title}</AutoTranslate></h4>
                         <p className="text-[8px] font-bold text-slate-400 uppercase truncate">BY {study.leaderName}</p>
                      </div>
                   </Card>
                 )) : (
                   <div className="col-span-full p-10 text-center bg-white/5 border border-dashed border-slate-200 rounded-[2rem]"><p className="text-[10px] font-black uppercase text-slate-400">No studies archived</p></div>
                 )}
              </div>
           </motion.div>
        </section>

        <section className="lg:col-span-5 space-y-12">
           <motion.div variants={itemVariants} className="flex items-center gap-4 px-4">
              <div className="h-1 w-10 bg-gradient-to-r from-blue-500 via-purple-500 to-primary rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
              <h3 className="text-[11px] font-black uppercase text-white tracking-[0.5em] italic">COMMAND GRID</h3>
           </motion.div>
           <div className="grid grid-cols-2 gap-8">
              {COMMAND_ACTIONS.map((action, i) => (
                <motion.div 
                  key={action.label} 
                  variants={itemVariants} 
                  custom={i}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className={cn(
                    "relative aspect-square rounded-[3.5rem] bg-[#0b0e14] border border-white/5 flex flex-col items-center justify-center gap-8 shadow-2xl transition-all duration-500 group overflow-hidden cursor-pointer",
                    action.glow
                  )}
                  onClick={() => router.push(action.href)}
                >
                  <div className={cn("absolute -top-12 -left-12 w-32 h-32 blur-[60px] opacity-20 rounded-full", action.accent)} />
                  <div className={cn("absolute -bottom-12 -right-12 w-24 h-24 blur-[50px] opacity-10 rounded-full", action.accent)} />
                  
                  <div className={cn(
                    "h-24 w-24 md:h-32 md:w-32 rounded-[2.8rem] bg-gradient-to-br flex items-center justify-center relative shadow-[inset_0_2px_10px_rgba(255,255,255,0.15)]",
                    action.color
                  )}>
                    <div className="absolute inset-0 bg-white/10 rounded-[2.8rem] blur-[1px] opacity-50" />
                    <action.icon className="h-10 w-10 md:h-14 md:w-14 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.4)] relative z-10" />
                  </div>

                  <div className="flex flex-col items-center gap-5 relative z-10">
                    <span className="text-xs md:text-sm font-black text-white tracking-[0.25em] italic">{action.label}</span>
                    <div className={cn("h-1 w-10 rounded-full shadow-lg opacity-80", action.accent)} />
                  </div>
                  
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.02)_0%,transparent_80%)] pointer-events-none" />
                </motion.div>
              ))}
           </div>
        </section>
      </div>
    </motion.div>
  );
}
