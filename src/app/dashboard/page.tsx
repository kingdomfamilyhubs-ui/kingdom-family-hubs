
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
  Clock, 
  ShieldCheck, 
  Loader2, 
  FileText,
  TrendingUp,
  Banknote,
  Search,
  Bell,
  MoreVertical,
  MonitorPlay,
  CheckCircle2,
  Calendar,
  PlayCircle,
  Settings,
  ArrowRight,
  Book,
  Crown
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { AutoTranslate } from "@/components/auto-translate";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { collection, query, where, orderBy, limit, doc } from "firebase/firestore";
import { usePerspective } from "@/context/PerspectiveContext";
import { cn } from "@/lib/utils";
import { SmartAvatar } from "@/components/smart-avatar";
import { useTranslation } from "@/context/LanguageContext";
import { calculateGrowth } from "@/lib/growth";

/**
 * MODERN DASHBOARD TERMINAL
 * High-fidelity architecture re-engineered for edge-to-edge photo headers.
 */
export default function Dashboard() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { t } = useTranslation();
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

  const eventsQuery = useMemoFirebase(() => 
    query(collection(firestore, "calendar_events"), orderBy("date", "asc"), limit(3)),
    [firestore]
  );
  const { data: events } = useCollection(eventsQuery);

  const conversationsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "conversations"), where("participantIds", "array-contains", user.uid), orderBy("updatedAt", "desc"), limit(3)) : null,
    [firestore, user]
  );
  const { data: conversations } = useCollection(conversationsQuery);

  const dailyDevsQuery = useMemoFirebase(() => 
    query(collection(firestore, "devotionals"), orderBy("id", "desc"), limit(1)),
    [firestore]
  );
  const { data: dailyDevs } = useCollection(dailyDevsQuery);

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
      
      {/* SECTION 1: EDGE-TO-EDGE PHOTO HEADER */}
      <section className="relative w-full h-[250px] md:h-[350px] overflow-hidden bg-slate-900 shrink-0">
        {landingSettings?.churchHeroImageUrl ? (
          <img 
            src={landingSettings.churchHeroImageUrl} 
            className="w-full h-full object-cover opacity-60" 
            alt="Dashboard Header" 
          />
        ) : (
          <div className="w-full h-full sidebar-grid-pattern opacity-10" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/40" />
        
        {/* Identity Overlay */}
        <div className="absolute inset-0 p-8 md:p-12 flex items-end justify-between z-10">
          <div className="flex items-center gap-6">
             <div className="relative group cursor-pointer" onClick={() => handleNavigate('/dashboard/profile')}>
                <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-16 w-16 md:h-20 md:w-20 rounded-[2.5rem] ring-4 ring-white/10 shadow-2xl transition-transform group-hover:scale-105" />
                <div className="absolute -bottom-1 -right-1 h-5 w-5 bg-emerald-500 rounded-full border-4 border-[#0b0e14]" />
             </div>
             <div className="space-y-1">
                <div className="flex items-center gap-2">
                   <h2 className="text-2xl md:text-4xl font-black text-white uppercase italic tracking-tighter drop-shadow-lg">Saint {displayName}</h2>
                   <CheckCircle2 className="h-5 w-5 text-blue-500 drop-shadow-md" />
                </div>
                <Badge className="bg-primary/80 backdrop-blur-md text-accent border-none font-black text-[9px] uppercase tracking-widest px-4 py-1 rounded-full">
                   {profile?.roleId || 'Citizen'} Mantle
                </Badge>
             </div>
          </div>
          <div className="hidden md:flex items-center gap-3">
             <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl bg-white/10 backdrop-blur-md text-white border border-white/10"><Bell className="h-5 w-5" /></Button>
             <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl bg-white/10 backdrop-blur-md text-white border border-white/10"><Settings className="h-5 w-5" /></Button>
          </div>
        </div>
      </section>

      {/* SECTION 2: MISSION INTELLIGENCE BLOCK */}
      <section className="bg-[#0b0e14] text-white py-10 px-8 md:px-12 flex flex-col md:flex-row items-center justify-between gap-10">
         <div className="space-y-3 flex-1 text-center md:text-left">
            <h1 className="text-3xl md:text-5xl font-black uppercase italic leading-none tracking-tighter">Together in His <br /> <span className="text-[#ff8c00]">Mission</span></h1>
            <p className="text-[10px] md:text-xs font-black uppercase tracking-[0.5em] text-slate-500">Worship • Serve • Grow</p>
         </div>
         <div className="flex items-center gap-8 bg-white/5 p-6 rounded-[2.5rem] border border-white/5 shadow-inner">
            <div className="flex flex-col items-center">
               <span className="text-2xl">⚡</span>
               <span className="text-[8px] font-black uppercase text-slate-500 mt-1">Status</span>
               <span className="text-xs font-black text-emerald-500">ONLINE</span>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div className="flex flex-col items-center">
               <span className="text-2xl text-[#ff8c00]">🔥</span>
               <span className="text-[8px] font-black uppercase text-slate-500 mt-1">Level</span>
               <span className="text-xs font-black text-white">{growthMetrics.level.toUpperCase()}</span>
            </div>
         </div>
      </section>

      {/* SECTION 3: TACTICAL DASHBOARD GRID */}
      <section className="p-8 md:p-12 space-y-12">
        {/* Growth Mastery Card */}
        <Card className="rounded-[3.5rem] border-none bg-slate-50 p-8 md:p-12 shadow-inner relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-110 transition-transform"><Target className="h-48 w-48 text-primary" /></div>
           <div className="relative z-10 flex flex-col md:flex-row items-end justify-between gap-10">
              <div className="space-y-6 w-full max-w-sm">
                 <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.4em]">Spiritual Alignment Index</span>
                    <h3 className="text-6xl font-black italic text-slate-900 leading-none">{growthMetrics.totalScore}%</h3>
                 </div>
                 <div className="space-y-2">
                    <Progress value={growthMetrics.totalScore} className="h-2 bg-white shadow-inner" />
                    <div className="flex justify-between text-[8px] font-black uppercase text-slate-400">
                       <span>Mastery Depth</span>
                       <span className="text-primary">+12% Signal Increase</span>
                    </div>
                 </div>
              </div>
              <Button onClick={() => handleNavigate('/dashboard/growth')} className="h-16 px-10 bg-[#0b0e14] text-white rounded-2xl font-black uppercase text-xs shadow-xl active:scale-95 transition-all">
                Review My Progress <ArrowRight className="ml-2 h-4 w-4 text-primary" />
              </Button>
           </div>
        </Card>

        {/* Command Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
           {[
             { label: "Give", icon: Banknote, href: "/dashboard/giving", color: "bg-emerald-50 text-emerald-600" },
             { label: "Pray", icon: Flame, href: "/dashboard/interactive-prayers", color: "bg-red-50 text-red-500" },
             { label: "Bible", icon: Book, href: "/dashboard/bible", color: "bg-blue-50 text-blue-600" },
             { label: "Archive", icon: PlayCircle, href: "/dashboard/preachings", color: "bg-amber-50 text-amber-600" }
           ].map((act) => (
             <Card 
              key={act.label} 
              className="rounded-[2.5rem] border-none bg-white p-6 shadow-md hover:shadow-2xl transition-all cursor-pointer group flex flex-col items-center text-center gap-4 border border-slate-50"
              onClick={() => handleNavigate(act.href)}
             >
                <div className={cn("h-16 w-16 md:h-20 md:w-20 rounded-[2.2rem] flex items-center justify-center transition-all group-hover:scale-110 shadow-lg", act.color)}>
                   <act.icon className="h-8 w-8" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">{act.label}</span>
             </Card>
           ))}
        </div>

        {/* Intelligence Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
           {/* Primary Feed Column */}
           <div className="lg:col-span-8 space-y-10">
              <div className="flex items-center justify-between px-2">
                 <h3 className="text-2xl font-black uppercase italic text-slate-900 flex items-center gap-3">
                   <MonitorPlay className="h-6 w-6 text-primary" />
                   Recent Dispatches
                 </h3>
                 <button className="text-[10px] font-black uppercase text-slate-400 hover:text-primary tracking-widest" onClick={() => handleNavigate('/dashboard/feed')}>View Global Feed</button>
              </div>

              {dailyDevs?.[0] && (
                <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 relative overflow-hidden group shadow-2xl border-l-8 border-accent">
                   <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform"><Zap className="h-32 w-32 text-accent" /></div>
                   <div className="relative z-10 space-y-6">
                      <div className="space-y-1">
                        <Badge className="bg-primary text-accent border-none font-black text-[8px] uppercase tracking-widest px-4 py-1 rounded-full mb-2 shadow-lg">Daily Mandate</Badge>
                        <h4 className="text-2xl md:text-3xl font-black uppercase italic leading-tight truncate">{dailyDevs[0].title}</h4>
                      </div>
                      <p className="text-slate-400 text-sm italic font-medium line-clamp-2">"<AutoTranslate>{dailyDevs[0].verse}</AutoTranslate>"</p>
                      <Button onClick={() => handleNavigate('/dashboard/devotional')} className="h-12 px-8 bg-white text-primary rounded-xl font-black uppercase text-[10px] shadow-xl hover:bg-accent hover:text-white transition-all">Engage Signal</Button>
                   </div>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {events?.map(event => (
                   <Card key={event.id} className="rounded-[2.5rem] border-none bg-white p-6 shadow-lg border border-slate-50 group hover:shadow-xl transition-all">
                      <div className="flex flex-col gap-5">
                         <div className="flex justify-between items-start">
                            <div className="h-12 w-12 rounded-xl bg-slate-900 flex items-center justify-center text-primary shadow-lg"><Calendar className="h-6 w-6" /></div>
                            <Badge variant="outline" className="text-[7px] font-black uppercase border-slate-100 text-slate-400">{event.type}</Badge>
                         </div>
                         <div className="space-y-1">
                            <h5 className="text-lg font-black uppercase italic text-slate-900"><AutoTranslate>{event.title}</AutoTranslate></h5>
                            <div className="flex items-center gap-3 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                               <span className="flex items-center gap-1.5"><Clock className="h-3 w-3 text-primary" /> {event.date}</span>
                               <span className="flex items-center gap-1.5"><MapPin className="h-3 w-3 text-primary" /> HQ</span>
                            </div>
                         </div>
                      </div>
                   </Card>
                 ))}
              </div>
           </div>

           {/* Sidebar Signals */}
           <div className="lg:col-span-4 space-y-10">
              <Card className="rounded-[3rem] border-none bg-white shadow-xl p-8 space-y-8 border border-slate-100">
                 <h3 className="text-xl font-black uppercase italic flex items-center gap-3"><MessageSquare className="h-5 w-5 text-primary" /> Active Links</h3>
                 <div className="space-y-4">
                    {conversations?.map(convo => (
                      <div 
                        key={convo.id} 
                        className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-all cursor-pointer group"
                        onClick={() => handleNavigate(`/dashboard/communications/chat/${convo.id}`)}
                      >
                         <SmartAvatar fallback="C" className="h-10 w-10 rounded-xl" />
                         <div className="min-w-0 flex-1">
                            <h5 className="text-[11px] font-black uppercase italic group-hover:text-primary transition-colors">Signal Channel</h5>
                            <p className="text-[9px] font-bold text-slate-400 uppercase truncate mt-0.5">{convo.lastMessage || 'Link active.'}</p>
                         </div>
                      </div>
                    ))}
                    {(!conversations || conversations.length === 0) && <p className="text-[9px] text-center text-slate-300 font-bold uppercase py-4">Registry Clear</p>}
                 </div>
                 <Button onClick={() => handleNavigate('/dashboard/communications')} variant="outline" className="w-full h-11 border-2 text-[9px] font-black uppercase rounded-xl">View Hub</Button>
              </Card>

              <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 relative overflow-hidden shadow-2xl border-t-4 border-accent">
                 <div className="absolute top-0 right-0 p-4 opacity-10"><Crown className="h-24 w-24 text-accent" /></div>
                 <div className="relative z-10 space-y-6">
                    <h4 className="text-lg font-black uppercase italic">Mantle Academy</h4>
                    <p className="text-xs text-slate-400 italic leading-relaxed">"Master the foundational protocols to secure your territorial deployment."</p>
                    <Button onClick={() => handleNavigate('/dashboard/academy')} className="h-11 px-8 bg-white text-black font-black uppercase text-[10px] rounded-xl hover:bg-accent hover:text-white transition-all">Enter Institute</Button>
                 </div>
              </Card>
           </div>
        </div>
      </section>

      <footer className="mt-20 text-center opacity-30 pb-20">
         <p className="text-[10px] font-black text-slate-900 uppercase tracking-[1em]">Growing In Faith Global Church</p>
      </footer>
    </div>
  );
}
