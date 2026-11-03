"use client";

import React from "react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, where, doc, orderBy, limit } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { GrowthCard } from "@/components/growth/GrowthCard";
import { ActivityTimeline } from "@/components/growth/ActivityTimeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Flame, 
  BookOpen, 
  Zap, 
  Users, 
  Shield, 
  Target, 
  TrendingUp, 
  Loader2,
  ChevronRight,
  Sparkles,
  Crown,
  Clock,
  ShieldCheck,
  Award,
  ArrowUpRight,
  Sun,
  Gamepad2,
  Book
} from "lucide-react";
import { calculateGrowth } from "@/lib/growth";
import { AutoTranslate } from "@/components/auto-translate";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function GrowthDashboard() {
  const { user } = useUser();
  const firestore = useFirestore();

  const profileRef = useMemoFirebase(() => 
    (user && firestore) ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile, isLoading: profileLoading } = useDoc(profileRef);

  const txQuery = useMemoFirebase(() => 
    (user && firestore) ? query(collection(firestore, "transactions"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: transactions } = useCollection(txQuery);

  const progressQuery = useMemoFirebase(() => 
    (user && firestore) ? query(collection(firestore, "progress"), where("userId", "==", user.uid), where("isCompleted", "==", true)) : null,
    [firestore, user]
  );
  const { data: allProgress } = useCollection(progressQuery);

  const prayerQuery = useMemoFirebase(() => 
    (user && firestore) ? query(collection(firestore, "prayer_requests"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: prayers } = useCollection(prayerQuery);

  const allPrayersQuery = useMemoFirebase(() => 
    (user && firestore) ? query(collection(firestore, "prayer_requests"), where("intercessors", "array-contains", user.uid)) : null,
    [firestore, user]
  );
  const { data: intercessions } = useCollection(allPrayersQuery);

  const postsQuery = useMemoFirebase(() => 
    (user && firestore) ? query(collection(firestore, "posts"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: posts } = useCollection(postsQuery);

  const readingProgressRef = useMemoFirebase(() => 
    (user && firestore) ? doc(firestore, "reading_progress", user.uid) : null,
    [firestore, user]
  );
  const { data: readingProgress } = useDoc(readingProgressRef);

  if (profileLoading) return (
    <div className="flex flex-col items-center justify-center py-32 gap-4">
      <Loader2 className="h-12 w-12 animate-spin text-accent" />
      <p className="text-[10px] font-black uppercase text-slate-400">Syncing Growth Index...</p>
    </div>
  );

  const metrics = calculateGrowth({
    completedCoursesCount: allProgress?.length || 0,
    prayerRequestsCount: prayers?.length || 0,
    intercessionCount: intercessions?.length || 0,
    transactionsCount: transactions?.length || 0,
    attendanceCount: (profile as any)?.attendanceCount || 0,
    postsCount: posts?.length || 0,
    kidsAdventuresCount: (profile as any)?.kidsAdventuresCount || 0,
    completedDevotionsCount: (profile as any)?.completedDevotionsCount || 0,
    bibleReadingCount: readingProgress?.completedReadings?.length || 0
  });

  const recentActivity = [
    ...(prayers || []).map(p => ({ id: p.id, type: "PRAYER", title: "Prayer Dispatch", date: p.createdAt })),
    ...(transactions || []).map(t => ({ id: t.id, type: "GIVING", title: `${t.type} Logged`, date: t.createdAt })),
    ...(allProgress || []).map(p => ({ id: p.id, type: "COURSE", title: `Alignment: ${p.courseTitle}`, date: p.updatedAt })),
    ...(posts || []).map(p => ({ id: p.id, type: "ENGAGEMENT", title: "Community Signal", date: p.createdAt })),
    ...(readingProgress?.completedReadings || []).slice(-3).map((r: string) => ({ id: `read_${r}`, type: "BIBLE", title: `Mastered: ${r.replace('_', ' ').toUpperCase()}`, date: readingProgress.updatedAt })),
  ].sort((a, b) => {
    const tA = a.date?.seconds || 0;
    const tB = b.date?.seconds || 0;
    return tB - tA;
  }).slice(0, 8);

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <TrendingUp className="h-4 w-4" />
          Spiritual Intelligence
        </div>
        <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">My Progress</h2>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
          <AutoTranslate>"Visualizing your transformation through Kingdom protocols and territorial assignment."</AutoTranslate>
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-1">
        <div className="lg:col-span-5">
          <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-12 shadow-2xl relative overflow-hidden h-full flex flex-col items-center justify-center text-center group border-t-8 border-accent">
            <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
              <Shield className="h-64 w-64 text-accent" />
            </div>
            
            <div className="relative z-10 space-y-10 w-full">
              <div className="relative inline-flex items-center justify-center">
                <svg className="h-56 w-56 -rotate-90">
                  <circle cx="112" cy="112" r="100" stroke="currentColor" strokeWidth="16" fill="transparent" className="text-white/5" />
                  <circle 
                    cx="112" cy="112" r="100" stroke="currentColor" strokeWidth="16" fill="transparent" 
                    strokeDasharray={628.3}
                    strokeDashoffset={628.3 - (628.3 * metrics.totalScore) / 100}
                    strokeLinecap="round"
                    className="text-primary transition-all duration-1000 ease-out shadow-[0_0_20px_rgba(250,204,21,0.5)]"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-6xl font-black italic leading-none">{metrics.totalScore}</span>
                  <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.5em] mt-2">Index</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-center gap-4">
                  <span className="text-5xl">{metrics.levelIcon}</span>
                  <div className="text-left">
                    <h3 className="text-3xl font-black uppercase italic leading-none">{metrics.level}</h3>
                    <p className="text-[10px] font-bold text-primary uppercase tracking-[0.3em] mt-1">Stewardship Tier</p>
                  </div>
                </div>
              </div>

              <div className="pt-10 border-t border-white/5 grid grid-cols-2 gap-8">
                <div className="text-left space-y-1">
                  <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Active Signal</span>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <p className="text-sm font-bold text-white uppercase italic">Sovereign</p>
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Tribe Sector</span>
                  <p className="text-sm font-bold text-white uppercase truncate">{profile?.tribe || "Global"}</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7 space-y-10">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <GrowthCard 
              title="Daily Briefings" 
              value={metrics.devotionScore} 
              max={15} 
              icon={<Sun className="h-6 w-6" />} 
              color="bg-amber-500" 
            />
            <GrowthCard 
              title="Spiritual Warfare" 
              value={metrics.prayerScore} 
              max={15} 
              icon={<Flame className="h-6 w-6" />} 
              color="bg-red-500" 
            />
            <GrowthCard 
              title="Bible Mastery" 
              value={metrics.studyScore} 
              max={20} 
              icon={<BookOpen className="h-6 w-6" />} 
              color="bg-blue-500" 
            />
            <GrowthCard 
              title="Kingdom Giving" 
              value={metrics.givingScore} 
              max={20} 
              icon={<Zap className="h-6 w-6" />} 
              color="bg-emerald-600" 
            />
            <GrowthCard 
              title="Hub Presence" 
              value={metrics.attendanceScore} 
              max={15} 
              icon={<Users className="h-6 w-6" />} 
              color="bg-indigo-600" 
            />
            <GrowthCard 
              title="Hero Training" 
              value={metrics.kidsScore} 
              max={10} 
              icon={<Gamepad2 className="h-6 w-6" />} 
              color="bg-purple-500" 
            />
          </div>

          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 border border-slate-50">
            <CardHeader className="p-0 mb-8">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-black uppercase italic flex items-center gap-3">
                  <Clock className="h-5 w-5 text-primary" />
                  Signal History
                </CardTitle>
                <Badge variant="ghost" className="text-[9px] font-black uppercase text-slate-400">Tactical Logs</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ActivityTimeline activities={recentActivity} />
            </CardContent>
          </Card>
        </div>
      </div>

      <section className="px-2 pt-6">
        <div className="flex items-center gap-3 mb-8 px-4">
           <Award className="h-6 w-6 text-accent" />
           <h3 className="text-2xl font-black uppercase italic text-slate-900">Institutional Milestones</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {[
             { title: "Vision Alignment", desc: "First course completed in the Bible Academy.", achieved: (allProgress?.length || 0) > 0, icon: ShieldCheck },
             { title: "Faithful Steward", desc: "First stewardship signal successfully archived.", achieved: (transactions?.length || 0) > 0, icon: Zap },
             { title: "Grid Sentinel", desc: "Maintain a 7-day devotion synchronization.", achieved: (profile?.completedDevotionsCount || 0) >= 7, icon: Flame },
             { title: "Territorial Lead", desc: "Establish a direct link with a Hub Mentor.", achieved: profile?.roleId === "Coordinator", icon: Crown },
             { title: "Word Master", desc: "Master 50 different Bible chapters in the plan.", achieved: (readingProgress?.completedReadings?.length || 0) >= 50, icon: Book }
           ].map((milestone) => (
             <Card key={milestone.title} className={cn(
               "rounded-[2rem] border-none shadow-md p-8 flex items-center gap-6 transition-all",
               milestone.achieved ? "bg-white border border-emerald-100" : "bg-slate-50 border border-slate-100 opacity-40 grayscale"
             )}>
                <div className={cn(
                  "h-14 w-14 rounded-2xl flex items-center justify-center shadow-lg shrink-0",
                  milestone.achieved ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-400"
                )}>
                   <milestone.icon className="h-7 w-7" />
                </div>
                <div className="space-y-1">
                   <h5 className="font-black uppercase italic text-sm">{milestone.title}</h5>
                   <p className="text-[10px] text-slate-500 font-medium italic leading-relaxed">"{milestone.desc}"</p>
                </div>
             </Card>
           ))}
        </div>
      </section>
    </div>
  );
}
