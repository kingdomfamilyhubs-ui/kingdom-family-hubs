"use client";

import React, { memo } from "react";
import { useRouter } from "next/navigation";
import { 
  BookOpen, 
  GraduationCap, 
  Radio, 
  Users, 
  UserCheck, 
  Globe, 
  Heart, 
  MessageSquare, 
  Video, 
  Phone, 
  Mic, 
  Headphones, 
  MonitorPlay, 
  ShoppingBag, 
  Library, 
  Gamepad2, 
  Zap, 
  Flame,
  Sun,
  Sparkles,
  ShieldCheck,
  Crown,
  Compass,
  Briefcase,
  Volume2,
  TrendingUp,
  Activity,
  ChevronRight
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/LanguageContext";
import { AutoTranslate } from "@/components/auto-translate";
import { useUser, useDoc, useFirestore, useMemoFirebase, useCollection } from "@/firebase";
import { doc, query, collection, where } from "firebase/firestore";
import { calculateGrowth } from "@/lib/growth";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Tactical Grid Item Component
 */
const TacticalGridItem = memo(({ item, onClick }: { item: any, onClick: () => void }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.92, y: 15, filter: "blur(5px)" }}
      animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
      transition={{ 
        type: "spring", 
        stiffness: 260, 
        damping: 20 
      }}
      className="h-full"
    >
      <Card 
        className={cn(
          "aspect-square bg-[#0a1120]/40 backdrop-blur-3xl border border-white/5 rounded-[2rem] md:rounded-[4rem] flex flex-col items-center justify-center p-4 md:p-12 cursor-pointer transition-all duration-700 light-sweep relative group",
          "hover:bg-[#111a2e]/80 hover:border-[#facc15]/30 hover:scale-[1.03] hover:shadow-[0_40px_80px_-20px_rgba(250,204,21,0.25)] active:scale-95 shadow-2xl"
        )}
        onClick={onClick}
      >
        <div className="absolute top-6 right-8 opacity-0 group-hover:opacity-10 transition-opacity duration-700 hidden md:block">
           <span className="text-[10px] font-black uppercase tracking-widest text-[#facc15]">{item.trait}</span>
        </div>
        
        <div className="relative mb-6 md:mb-10">
          <div className="absolute inset-0 bg-[#facc15]/40 blur-[40px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000 scale-150" />
          <item.icon className="h-12 w-12 md:h-20 md:w-20 text-[#facc15] relative z-10 transition-all duration-700 group-hover:rotate-[8deg] group-hover:scale-110 drop-shadow-[0_0_15px_rgba(250,204,21,0.4)]" strokeWidth={1.5} />
        </div>
        
        <span className="text-[8px] md:text-[14px] font-black text-white/90 text-center uppercase tracking-[0.3em] leading-tight px-2 group-hover:text-white transition-all group-hover:tracking-[0.4em] duration-700 italic">
          <AutoTranslate>{item.label}</AutoTranslate>
        </span>
      </Card>
    </motion.div>
  );
});

TacticalGridItem.displayName = "TacticalGridItem";

/**
 * Elite Sovereign Dashboard
 */
export default function Dashboard() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();

  // Growth Telemetry Handshake
  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  const txQuery = useMemoFirebase(() => user ? query(collection(firestore, "transactions"), where("userId", "==", user.uid)) : null, [firestore, user]);
  const { data: transactions } = useCollection(txQuery);

  const progressQuery = useMemoFirebase(() => user ? query(collection(firestore, "progress"), where("userId", "==", user.uid), where("isCompleted", "==", true)) : null, [firestore, user]);
  const { data: allProgress } = useCollection(progressQuery);

  const prayerQuery = useMemoFirebase(() => user ? query(collection(firestore, "prayer_requests"), where("userId", "==", user.uid)) : null, [firestore, user]);
  const { data: prayers } = useCollection(prayerQuery);

  const interQuery = useMemoFirebase(() => user ? query(collection(firestore, "prayer_requests"), where("intercessors", "array-contains", user.uid)) : null, [firestore, user]);
  const { data: intercessions } = useCollection(interQuery);

  const postsQuery = useMemoFirebase(() => user ? query(collection(firestore, "posts"), where("userId", "==", user.uid)) : null, [firestore, user]);
  const { data: posts } = useCollection(postsQuery);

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

  const GRID_ITEMS = [
    { label: "PRAYERS", href: "/dashboard/interactive-prayers", icon: Flame, trait: "Fear of God" },
    { label: "BIBLE STUDY", href: "/dashboard/bible-study", icon: BookOpen, trait: "Knowledge" },
    { label: "COURSES", href: "/dashboard/academy", icon: GraduationCap, trait: "Understanding" },
    { label: "ACOUSTIC VAULT", href: "/dashboard/audio-vault", icon: Volume2, trait: "Prophetic" },
    { label: "LIVE STREAMS", href: "/dashboard/live", icon: Radio, trait: "Counsel" },
    { label: "FAMILY HUBS", href: "/dashboard/hubs", icon: Users, trait: "Kingdom" },
    { label: "MENTORSHIP", href: "/dashboard/mentorship", icon: UserCheck, trait: "Mighty" },
    { label: "BIBLE TRANSLATIONS", href: "/dashboard/bible", icon: Globe, trait: "Universal" },
    { label: "HEALING STREAMS", href: "/dashboard/healing", icon: Heart, trait: "Kindness" },
    { label: "CHATTING", href: "/dashboard/communications", icon: MessageSquare, trait: "Love" },
    { label: "VIDEO CALLS", href: "/dashboard/communications", icon: Video, trait: "Presence" },
    { label: "AUDIO CALLS", href: "/dashboard/communications", icon: Phone, trait: "Signal" },
    { label: "VOICE NOTES", href: "/dashboard/communications", icon: Mic, trait: "Acoustic" },
    { label: "PODCASTS", href: "/dashboard/podcasts", icon: Headphones, trait: "Wisdom" },
    { label: "CONFERENCE CALLS", href: "/dashboard/meetings", icon: MonitorPlay, trait: "Structure" },
    { label: "DIGITAL STORE", href: "/dashboard/store", icon: ShoppingBag, trait: "Provision" },
    { label: "LIBRARY", href: "/dashboard/library", icon: Library, trait: "Repository" },
    { label: "KIDS MINISTRY", href: "/dashboard/kids", icon: Gamepad2, trait: "Legacy" },
    { label: "DEVOTIONS", href: "/dashboard/devotional", icon: Zap, trait: "Purity" },
  ];

  return (
    <div className="min-h-screen bg-[#020617] -m-6 md:-m-12 lg:-m-16 p-6 md:p-12 lg:p-20 flex flex-col items-center pb-48 relative overflow-hidden">
      {/* ATMOSPHERIC SIGNAL LAYERS */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[80%] bg-[radial-gradient(circle_at_50%_20%,rgba(250,204,21,0.08)_0%,transparent_70%)]" />
        <div className="absolute bottom-0 left-0 right-0 h-[40%] bg-gradient-to-t from-[#020617] to-transparent z-10" />
      </div>

      {/* COMMAND HEADER */}
      <motion.header 
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-6 mb-16 relative z-20 pt-8"
      >
        <div className="inline-flex items-center gap-4 bg-white/5 backdrop-blur-2xl border border-white/10 px-8 py-2.5 rounded-full shadow-2xl signal-pulse">
          <ShieldCheck className="h-4 w-4 text-[#facc15]" />
          <span className="text-[10px] font-black uppercase tracking-[0.5em] text-white/90">Sovereign Grid</span>
        </div>
        <div className="space-y-4">
          <h1 className="text-6xl sm:text-8xl md:text-[10rem] font-headline font-black text-white tracking-tighter leading-none italic uppercase">
            Family Hubs
          </h1>
        </div>
      </motion.header>

      {/* GROWTH QUICK SCAN */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-6xl mb-16 relative z-20"
      >
        <Card 
          className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] p-6 flex flex-col md:flex-row items-center justify-between gap-8 cursor-pointer hover:bg-white/10 transition-all shadow-2xl group"
          onClick={() => router.push('/dashboard/growth')}
        >
           <div className="flex items-center gap-6">
              <div className="h-16 w-16 rounded-[1.8rem] bg-[#facc15] flex items-center justify-center text-primary shadow-[0_0_30px_rgba(250,204,21,0.3)]">
                <TrendingUp className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                 <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase text-[#facc15] tracking-[0.3em]">Mantle Index</span>
                    <Badge className="bg-emerald-500 text-white text-[8px] font-black border-none px-2 rounded-full">LIVE</Badge>
                 </div>
                 <h3 className="text-2xl font-black uppercase italic text-white leading-none">Growth Level: {metrics.level} {metrics.levelIcon}</h3>
              </div>
           </div>
           <div className="flex items-center gap-8 w-full md:w-auto">
              <div className="flex-1 md:w-64 space-y-2">
                 <div className="flex justify-between text-[9px] font-black uppercase text-slate-500">
                    <span>Sync Strength</span>
                    <span className="text-[#facc15]">{metrics.totalScore}%</span>
                 </div>
                 <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-[#facc15] shadow-[0_0_15px_#facc15]" style={{ width: `${metrics.totalScore}%` }} />
                 </div>
              </div>
              <ChevronRight className="h-6 w-6 text-slate-600 group-hover:text-white transition-colors" />
           </div>
        </Card>
      </motion.div>

      {/* TACTICAL GRID */}
      <div className="w-full max-w-6xl grid grid-cols-3 gap-4 md:gap-10 relative z-20">
        {GRID_ITEMS.map((gridItem, idx) => (
          <TacticalGridItem 
            key={idx} 
            item={gridItem} 
            onClick={() => router.push(gridItem.href)} 
          />
        ))}
      </div>

      <footer className="mt-32 text-center opacity-30 relative z-20 pb-10">
        <p className="text-[10px] font-black text-white uppercase tracking-[0.8em]">Growing In Faith Global Church</p>
      </footer>
    </div>
  );
}
