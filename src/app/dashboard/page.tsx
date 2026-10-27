
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Users, 
  MessageSquare, 
  BookOpen, 
  GraduationCap, 
  Home, 
  User, 
  ChevronRight, 
  Zap, 
  Globe, 
  Flame, 
  Target, 
  Sparkles, 
  Clock, 
  ShieldCheck, 
  Loader2, 
  MapPin, 
  UserPlus, 
  Waypoints, 
  Book,
  Wallet,
  ArrowRight,
  Heart,
  MonitorPlay,
  UserCheck,
  Camera,
  Settings,
  Activity,
  ShieldAlert,
  Crown,
  PlayCircle,
  Award,
  Calendar,
  Image as ImageIcon,
  CheckCircle2,
  X,
  CreditCard,
  Building,
  Contact2,
  Banknote,
  LayoutGrid,
  Search,
  Bell,
  MoreVertical,
  TrendingUp,
  Mic2,
  FileText
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { AutoTranslate } from "@/components/auto-translate";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { collection, query, where, orderBy, limit, doc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { usePerspective } from "@/context/PerspectiveContext";
import { cn } from "@/lib/utils";
import { SmartAvatar } from "@/components/smart-avatar";
import { useResolvedMedia } from "@/lib/media-vault";
import { useTranslation } from "@/context/LanguageContext";
import { calculateGrowth } from "@/lib/growth";

/**
 * MODERN DASHBOARD TERMINAL
 * High-fidelity architecture matching the provided mobile reference.
 * Optimized for Sovereign Navy, White, and Apostolic Orange branding.
 */
export default function Dashboard() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { t } = useTranslation();
  const { perspective, isAdmin } = usePerspective();

  // 1. DATA SYNCHRONIZATION
  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile, isLoading: profileLoading } = useDoc(profileRef);

  const eventsQuery = useMemoFirebase(() => 
    query(collection(firestore, "calendar_events"), orderBy("date", "asc"), limit(3)),
    [firestore]
  );
  const { data: events } = useCollection(eventsQuery);

  const messagesQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "conversations"), where("participantIds", "array-contains", user.uid), orderBy("updatedAt", "desc"), limit(3)) : null,
    [firestore, user]
  );
  const { data: conversations } = useCollection(messagesQuery);

  const coursesQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "progress"), where("userId", "==", user.uid), limit(2)) : null,
    [firestore, user]
  );
  const { data: progressItems } = useCollection(coursesQuery);

  const devotionQuery = useMemoFirebase(() => 
    query(collection(firestore, "devotionals"), orderBy("id", "desc"), limit(1)),
    [firestore]
  );
  const { data: dailyDevs } = useCollection(devotionQuery);

  // 2. METRICS CALCULATION
  const growthMetrics = calculateGrowth({
    completedCoursesCount: (profile as any)?.completedCoursesCount || 0,
    prayerRequestsCount: 0, 
    intercessionCount: (profile as any)?.intercessionCount || 0,
    transactionsCount: 1, 
    attendanceCount: (profile as any)?.attendanceCount || 0,
    postsCount: 0,
    kidsAdventuresCount: 0,
    completedDevotionsCount: (profile as any)?.completedDevotionsCount || 0,
    bibleReadingCount: 0
  });

  const handleNavigate = (href: string) => router.push(href);

  if (profileLoading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0b0e14] text-white">
      <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
      <p className="text-[10px] font-black uppercase tracking-[0.5em] mt-6 text-slate-500">Initializing Grid...</p>
    </div>
  );

  const displayName = profile?.fullName?.split(' ')[0] || user?.displayName?.split(' ')[0] || "Citizen";

  return (
    <div className="flex flex-col min-h-screen bg-white -m-6 md:-m-12 lg:-m-16 animate-fade-in pb-32">
      
      {/* SECTION 1: WELCOME HEADER */}
      <header className="p-8 md:p-12 space-y-8 bg-white shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className="relative cursor-pointer" onClick={() => handleNavigate('/dashboard/profile')}>
                <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-12 w-12 rounded-2xl ring-2 ring-slate-100 shadow-lg" />
                <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-emerald-500 rounded-full border-2 border-white" />
             </div>
             <div className="flex flex-col">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Good Morning,</span>
                <h2 className="text-xl font-black text-slate-900 leading-none">Saint {displayName}</h2>
             </div>
          </div>
          <div className="flex items-center gap-3">
             <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl bg-slate-50 text-slate-400"><Bell className="h-5 w-5" /></Button>
             <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl bg-slate-50 text-slate-400"><MoreVertical className="h-5 w-5" /></Button>
          </div>
        </div>

        <div className="relative group">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
           <Input placeholder="Search Grid intelligence..." className="h-14 pl-12 rounded-2xl bg-slate-50 border-none shadow-inner text-sm" />
        </div>
      </header>

      {/* SECTION 2: GROWTH MASTERY (AS SEEN IN REFERENCE) */}
      <section className="px-6 md:px-12 space-y-6">
        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-8 shadow-2xl relative overflow-hidden group border-t-8 border-accent">
           <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform duration-1000">
             <Target className="h-48 w-48 text-accent" />
           </div>
           <CardHeader className="p-0 mb-6 flex flex-row items-center justify-between relative z-10">
              <div className="flex items-center gap-3">
                 <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center"><FileText className="h-5 w-5 text-primary" /></div>
                 <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/60">Spiritual Alignment</span>
              </div>
              <Button variant="ghost" size="icon" className="text-white/20"><MoreVertical className="h-4 w-4" /></Button>
           </CardHeader>
           <CardContent className="p-0 space-y-6 relative z-10">
              <div className="flex items-end justify-between">
                 <h3 className="text-5xl md:text-7xl font-black italic uppercase leading-none">{growthMetrics.totalScore}%</h3>
                 <div className="flex items-center gap-2 text-emerald-500 text-[10px] font-black uppercase mb-1">
                    <TrendingUp className="h-3 w-3" /> +5% Signal Strength
                 </div>
              </div>
              <div className="space-y-2">
                 <Progress value={growthMetrics.totalScore} className="h-2 bg-white/5" />
                 <div className="flex justify-between items-center opacity-30">
                   {[...Array(12)].map((_, i) => <div key={i} className="w-1 h-2 bg-white/40 rounded-full" />) || null}
                 </div>
              </div>
           </CardContent>
        </Card>

        {/* SECONDARY STATS (AS SEEN IN REFERENCE) */}
        <div className="grid grid-cols-2 gap-4">
           <Card className="rounded-[2.5rem] border-none bg-slate-50 p-6 flex flex-col gap-4 group hover:bg-slate-100 transition-all shadow-sm">
              <div className="flex justify-between items-start">
                 <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center text-slate-900 shadow-md group-hover:rotate-12 transition-transform"><Clock className="h-5 w-5" /></div>
                 <Button variant="ghost" size="icon" className="h-6 w-6 p-0 text-slate-300"><MoreVertical className="h-3.5 w-3.5" /></Button>
              </div>
              <div className="space-y-1">
                 <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Briefings</span>
                 <div className="flex items-baseline gap-2">
                    <h4 className="text-2xl font-black text-slate-900">{profile?.completedDevotionsCount || 0}</h4>
                    <span className="text-[9px] font-bold text-red-500">-2% Weekly</span>
                 </div>
              </div>
           </Card>
           <Card className="rounded-[2.5rem] border-none bg-slate-50 p-6 flex flex-col gap-4 group hover:bg-slate-100 transition-all shadow-sm">
              <div className="flex justify-between items-start">
                 <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center text-slate-900 shadow-md group-hover:rotate-12 transition-transform"><Users className="h-5 w-5" /></div>
                 <Button variant="ghost" size="icon" className="h-6 w-6 p-0 text-slate-300"><MoreVertical className="h-3.5 w-3.5" /></Button>
              </div>
              <div className="space-y-1">
                 <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Mastery Points</span>
                 <div className="flex items-baseline gap-2">
                    <h4 className="text-2xl font-black text-slate-900">{profile?.growthPoints || 0}</h4>
                    <span className="text-[9px] font-bold text-emerald-500">+10% Signal</span>
                 </div>
              </div>
           </Card>
        </div>
      </section>

      {/* SECTION 3: QUICK ACTIONS */}
      <section className="px-6 md:px-12 pt-10 space-y-6">
        <h3 className="text-xl font-black uppercase italic text-slate-900 tracking-tighter">Command Grid</h3>
        <div className="grid grid-cols-4 gap-4">
           {[
             { label: "Give", icon: Banknote, href: "/dashboard/giving", color: "bg-emerald-50 text-emerald-600" },
             { label: "Pray", icon: Flame, href: "/dashboard/interactive-prayers", color: "bg-red-50 text-red-500" },
             { label: "Bible", icon: Book, href: "/dashboard/bible", color: "bg-blue-50 text-blue-600" },
             { label: "TV", icon: MonitorPlay, href: "/dashboard/tv", color: "bg-amber-50 text-amber-600" }
           ].map((act) => (
             <div 
              key={act.label} 
              className="flex flex-col items-center gap-2 cursor-pointer group"
              onClick={() => handleNavigate(act.href)}
             >
                <div className={cn("h-16 w-16 md:h-20 md:w-20 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110 shadow-sm border border-slate-50", act.color)}>
                   <act.icon className="h-7 w-7 md:h-8 md:w-8" />
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-500"><AutoTranslate>{act.label}</AutoTranslate></span>
             </div>
           ))}
        </div>
      </section>

      {/* SECTION 4: UPCOMING EVENTS (AS SEEN IN REFERENCE) */}
      <section className="px-6 md:px-12 pt-12 space-y-8">
        <div className="flex items-center justify-between">
           <h3 className="text-xl font-black uppercase italic text-slate-900 tracking-tighter">Upcoming Signals</h3>
           <button className="text-accent font-black uppercase text-[10px] tracking-widest" onClick={() => handleNavigate('/dashboard/leadership/calendar')}>See all</button>
        </div>
        
        <div className="space-y-4">
           {events?.length === 0 ? (
             <p className="text-[10px] text-slate-400 font-bold uppercase text-center py-10 border-2 border-dashed border-slate-100 rounded-3xl">No scheduled dispatches.</p>
           ) : events?.map((event) => (
             <Card 
              key={event.id} 
              className="rounded-[2rem] border-none shadow-md bg-white p-5 flex items-center justify-between group cursor-pointer hover:shadow-xl transition-all border border-slate-50"
              onClick={() => handleNavigate('/dashboard/leadership/calendar')}
             >
                <div className="flex items-center gap-6">
                   <div className="h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-inner">
                      {event.type === 'GLOBAL' ? <Globe className="h-6 w-6" /> : <Calendar className="h-6 w-6" />}
                   </div>
                   <div className="min-w-0">
                      <h4 className="text-lg font-black uppercase italic text-slate-900 leading-none truncate"><AutoTranslate>{event.title}</AutoTranslate></h4>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1.5">{event.date} • {event.location || 'Online HQ'}</p>
                   </div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-200 group-hover:text-primary"><MoreVertical className="h-4 w-4" /></Button>
             </Card>
           ))}
        </div>
      </section>

      {/* SECTION 5: DAILY MANDATE (DEVOTION) */}
      <section className="px-6 md:px-12 pt-12 space-y-6">
         <h3 className="text-xl font-black uppercase italic text-slate-900 tracking-tighter">Sovereign Dispatch</h3>
         {dailyDevs?.[0] ? (
            <Card className="rounded-[3rem] border-none bg-primary text-white p-10 relative overflow-hidden group shadow-2xl border-l-8 border-accent" onClick={() => handleNavigate('/dashboard/devotional')}>
               <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform"><Zap className="h-48 w-48 text-accent" /></div>
               <div className="relative z-10 space-y-6">
                  <div className="space-y-1">
                     <Badge className="bg-accent text-white border-none font-black text-[8px] uppercase tracking-widest px-3 py-1 mb-2">Today's Decree</Badge>
                     <h4 className="text-2xl md:text-4xl font-black uppercase italic leading-none">{dailyDevs[0].title}</h4>
                  </div>
                  <p className="text-white/60 text-sm italic font-medium line-clamp-2">"<AutoTranslate>{dailyDevs[0].verse}</AutoTranslate>"</p>
                  <Button className="h-12 px-8 bg-white text-primary rounded-xl font-black uppercase text-[10px] shadow-xl group-hover:bg-accent group-hover:text-white transition-all">Engage Mandate</Button>
               </div>
            </Card>
         ) : (
           <div className="p-20 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-100">
              <Mic2 className="h-10 w-10 mx-auto text-slate-200 mb-4" />
              <p className="text-[10px] font-black uppercase text-slate-400">Awaiting Prophetic Impartation...</p>
           </div>
         )}
      </section>

      {/* SECTION 6: RECENT SIGNALS (CHATS) */}
      <section className="px-6 md:px-12 pt-12 space-y-8">
        <h3 className="text-xl font-black uppercase italic text-slate-900 tracking-tighter">Active Coordinates</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           {conversations?.length === 0 ? (
             <p className="col-span-full text-[10px] text-slate-400 font-bold uppercase text-center py-10 border-2 border-dashed border-slate-100 rounded-3xl">Link Registry Clear.</p>
           ) : conversations?.map((convo) => (
             <Card 
              key={convo.id} 
              className="rounded-3xl border-none shadow-md bg-white p-5 hover:bg-slate-50 transition-all cursor-pointer border border-slate-50"
              onClick={() => handleNavigate(`/dashboard/communications/chat/${convo.id}`)}
             >
                <div className="flex items-center gap-4">
                   <SmartAvatar fallback="C" className="h-10 w-10 rounded-xl" />
                   <div className="min-w-0 flex-1">
                      <h5 className="text-xs font-black uppercase italic text-slate-900 truncate">Signal Stream</h5>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate">{convo.lastMessage || 'Establishing link...'}</p>
                   </div>
                   <ChevronRight className="h-4 w-4 text-slate-200" />
                </div>
             </Card>
           ))}
        </div>
      </section>

      {/* SECTION 7: ACADEMY PROGRESS */}
      <section className="px-6 md:px-12 pt-12 space-y-8">
        <h3 className="text-xl font-black uppercase italic text-slate-900 tracking-tighter">Active Protocols</h3>
        <div className="grid grid-cols-1 gap-6">
           {progressItems?.length === 0 ? (
              <Card className="rounded-[3rem] border-none bg-slate-50 p-12 text-center group cursor-pointer hover:border-primary border-2 border-dashed border-slate-100" onClick={() => handleNavigate('/dashboard/academy')}>
                 <GraduationCap className="h-10 w-10 mx-auto text-slate-200 mb-4" />
                 <p className="text-[10px] font-black uppercase text-slate-400">Enroll in your first Bible Academy protocol.</p>
              </Card>
           ) : progressItems?.map((item) => (
             <Card key={item.id} className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-8 group hover:scale-[1.01] transition-all cursor-pointer shadow-xl" onClick={() => handleNavigate(`/dashboard/academy/${item.courseId}`)}>
                <div className="flex items-center justify-between gap-6">
                   <div className="space-y-4 flex-1">
                      <div className="space-y-1">
                         <Badge className="bg-primary text-accent border-none font-black text-[7px] uppercase px-3 py-0.5 rounded-full mb-2">Protocol: Active</Badge>
                         <h4 className="text-2xl font-black uppercase italic leading-none">{item.courseTitle}</h4>
                      </div>
                      <div className="space-y-2">
                         <div className="flex justify-between text-[8px] font-black uppercase text-slate-500">
                            <span>Mastery Sync</span>
                            <span>{Math.round((item.completedLessons?.length / 10) * 100)}%</span>
                         </div>
                         <Progress value={(item.completedLessons?.length / 10) * 100} className="h-1.5 bg-white/5" />
                      </div>
                   </div>
                   <div className="h-16 w-16 rounded-[1.8rem] bg-white/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-inner shrink-0">
                      <PlayCircle className="h-8 w-8" />
                   </div>
                </div>
             </Card>
           ))}
        </div>
      </section>

      <footer className="mt-20 text-center opacity-30 pb-10">
         <p className="text-[9px] font-black text-slate-900 uppercase tracking-[1em]">Growing In Faith Global Church</p>
      </footer>
    </div>
  );
}
