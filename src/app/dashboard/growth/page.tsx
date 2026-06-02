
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
  MessageCircle,
  Gamepad2,
  Sun
} from "lucide-react";
import { calculateGrowth } from "@/lib/growth";

export default function GrowthDashboard() {
  const { user } = useUser();
  const firestore = useFirestore();

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile, isLoading: profileLoading } = useDoc(profileRef);

  const txQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "transactions"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: transactions } = useCollection(txQuery);

  const progressQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "progress"), where("userId", "==", user.uid), where("isCompleted", "==", true)) : null,
    [firestore, user]
  );
  const { data: allProgress } = useCollection(progressQuery);

  const prayerQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "prayer_requests"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: prayers } = useCollection(prayerQuery);

  const allPrayersQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "prayer_requests"), where("intercessors", "array-contains", user.uid)) : null,
    [firestore, user]
  );
  const { data: intercessions } = useCollection(allPrayersQuery);

  const postsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "posts"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: posts } = useCollection(postsQuery);

  if (profileLoading) return (
    <div className="flex flex-col items-center justify-center py-32 gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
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
    completedDevotionsCount: (profile as any)?.completedDevotionsCount || 0
  });

  const recentActivity = [
    ...(prayers || []).map(p => ({ id: p.id, type: "PRAYER", title: "Prayer Dispatch", date: p.createdAt })),
    ...(transactions || []).map(t => ({ id: t.id, type: "GIVING", title: `${t.type} Logged`, date: t.createdAt })),
    ...(allProgress || []).map(p => ({ id: p.id, type: "COURSE", title: `Alignment: ${p.courseTitle}`, date: p.updatedAt })),
    ...(posts || []).map(p => ({ id: p.id, type: "ENGAGEMENT", title: "Community Signal", date: p.createdAt })),
  ].sort((a, b) => {
    const tA = a.date?.seconds || 0;
    const tB = b.date?.seconds || 0;
    return tB - tA;
  }).slice(0, 5);

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <TrendingUp className="h-4 w-4" />
          Spiritual Intelligence
        </div>
        <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900">Growth Profile</h2>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
          "Visualizing your transformation through Kingdom protocols and territorial assignment."
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-1">
        <div className="lg:col-span-4">
          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 shadow-2xl relative overflow-hidden h-full flex flex-col items-center justify-center text-center">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Shield className="h-48 w-48 text-accent" />
            </div>
            
            <div className="relative z-10 space-y-8 w-full">
              <div className="relative inline-flex items-center justify-center">
                <svg className="h-48 w-48 -rotate-90">
                  <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-white/5" />
                  <circle 
                    cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" 
                    strokeDasharray={552.92}
                    strokeDashoffset={552.92 - (552.92 * metrics.totalScore) / 100}
                    strokeLinecap="round"
                    className="text-primary transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-black italic leading-none">{metrics.totalScore}</span>
                  <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest mt-1">Growth Index</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-3xl">{metrics.levelIcon}</span>
                  <h3 className="text-2xl font-black uppercase italic leading-none">{metrics.level}</h3>
                </div>
                <p className="text-[10px] font-bold text-primary uppercase tracking-[0.3em]">Institutional Mastery Tier</p>
              </div>

              <div className="pt-6 border-t border-white/5 grid grid-cols-2 gap-4">
                <div className="text-left space-y-1">
                  <span className="text-[8px] font-black text-slate-500 uppercase">Status</span>
                  <p className="text-xs font-bold text-emerald-500 uppercase">Ascending</p>
                </div>
                <div className="text-right space-y-1">
                  <span className="text-[8px] font-black text-slate-500 uppercase">Sector</span>
                  <p className="text-xs font-bold text-white uppercase truncate">{profile?.tribe || "Global"}</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-8 space-y-8">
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
              title="Hero Adventures" 
              value={metrics.kidsScore} 
              max={10} 
              icon={<Gamepad2 className="h-6 w-6" />} 
              color="bg-emerald-500" 
            />
          </div>

          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border border-slate-50">
            <CardHeader className="p-0 mb-6">
              <CardTitle className="text-xl font-black uppercase italic flex items-center gap-3">
                <Clock className="h-5 w-5 text-primary" />
                Activity Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ActivityTimeline activities={recentActivity} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
