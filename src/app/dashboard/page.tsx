
"use client";

import React, { memo, useMemo, useCallback, useEffect } from "react";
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
  Volume2,
  TrendingUp,
  ChevronRight,
  ShieldCheck,
  MicVocal,
  Loader2
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AutoTranslate } from "@/components/auto-translate";
import { useUser, useDoc, useFirestore, useMemoFirebase, useCollection } from "@/firebase";
import { doc, query, collection, where } from "firebase/firestore";
import { calculateGrowth } from "@/lib/growth";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * STATIC REGISTRY: Standard labels for the dashboard grid.
 */
const GRID_ITEMS = [
  { label: "PRAYERS", href: "/dashboard/interactive-prayers", icon: Flame, trait: "Faith" },
  { label: "BIBLE STUDY", href: "/dashboard/bible-study", icon: BookOpen, trait: "Knowledge" },
  { label: "COURSES", href: "/dashboard/academy", icon: GraduationCap, trait: "Learning" },
  { label: "SERMONS", href: "/dashboard/preachings", icon: MicVocal, trait: "Wisdom" },
  { label: "AUDIO LIBRARY", href: "/dashboard/audio-vault", icon: Volume2, trait: "Listening" },
  { label: "LIVE BROADCASTS", href: "/dashboard/live", icon: Radio, trait: "Presence" },
  { label: "CHURCH HUBS", href: "/dashboard/hubs", icon: Users, trait: "Community" },
  { label: "MENTORSHIP", href: "/dashboard/mentorship", icon: UserCheck, trait: "Growth" },
  { label: "BIBLE", href: "/dashboard/bible", icon: Globe, trait: "Word" },
  { label: "HEALING", href: "/dashboard/healing", icon: Heart, trait: "Mercy" },
  { label: "MESSAGES", href: "/dashboard/communications", icon: MessageSquare, trait: "Chat" },
  { label: "VIDEO CALLS", href: "/dashboard/communications", icon: Video, trait: "Video" },
  { label: "AUDIO CALLS", href: "/dashboard/communications", icon: Phone, trait: "Audio" },
  { label: "VOICE NOTES", href: "/dashboard/communications", icon: Mic, trait: "Voice" },
  { label: "PODCASTS", href: "/dashboard/podcasts", icon: Headphones, trait: "Deep Study" },
  { label: "MEETINGS", href: "/dashboard/meetings", icon: MonitorPlay, trait: "Meetings" },
  { label: "SHOP", href: "/dashboard/store", icon: ShoppingBag, trait: "Resources" },
  { label: "LIBRARY", href: "/dashboard/library", icon: Library, trait: "Books" },
  { label: "KIDS MINISTRY", href: "/dashboard/kids", icon: Gamepad2, trait: "Next Gen" },
  { label: "DEVOTIONS", href: "/dashboard/devotional", icon: Zap, trait: "Daily" },
];

/**
 * High-Performance Item Variant
 */
const itemVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 15 },
  visible: { 
    opacity: 1, 
    scale: 1, 
    y: 0,
    transition: { 
      type: "spring",
      damping: 25,
      stiffness: 300
    }
  }
};

/**
 * Tactical Grid Item Component
 */
const TacticalGridItem = memo(({ item, onClick }: { item: any, onClick: (href: string) => void }) => {
  return (
    <motion.div 
      variants={itemVariants}
      className="h-full transform-gpu backface-hidden"
    >
      <Card 
        className={cn(
          "aspect-square bg-[#0a1120]/40 backdrop-blur-xl border border-white/5 rounded-3xl md:rounded-[4rem] flex flex-col items-center justify-center p-4 md:p-12 cursor-pointer relative group overflow-hidden shadow-2xl",
          "hover:bg-[#111a2e]/80 hover:border-[#facc15]/30 hover:shadow-[0_40px_80px_-20px_rgba(250,204,21,0.2)] active:scale-[0.97] transition-[background-color,border-color,box-shadow,transform] duration-300"
        )}
        onClick={() => onClick(item.href)}
      >
        <div className="absolute top-6 right-8 opacity-0 group-hover:opacity-20 transition-opacity duration-300 hidden md:block">
           <span className="text-[10px] font-black uppercase tracking-widest text-[#facc15]">{item.trait}</span>
        </div>
        
        <div className="relative mb-4 md:mb-8">
          <div className="absolute inset-0 bg-[#facc15]/20 blur-[30px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 scale-125 pointer-events-none" />
          <item.icon className="h-10 w-10 md:h-20 md:w-20 text-[#facc15] relative z-10 transition-transform duration-500 group-hover:scale-110 drop-shadow-[0_0_15px_rgba(250,204,21,0.4)]" strokeWidth={1.5} />
        </div>
        
        <span className="text-[8px] md:text-[14px] font-black text-white/80 text-center uppercase tracking-[0.2em] leading-tight px-2 group-hover:text-white transition-colors duration-300 italic">
          <AutoTranslate>{item.label}</AutoTranslate>
        </span>

        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none light-sweep" />
      </Card>
    </motion.div>
  );
});

TacticalGridItem.displayName = "TacticalGridItem";

export default function Dashboard() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();

  const userRef = useMemoFirebase(() => user ? doc(firestore, "users", user.uid) : null, [firestore, user]);
  const { data: userData, isLoading: userLoading } = useDoc(userRef);

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  // REDIRECT PROTOCOL: If account is a VISITOR, redirect to Visitor Centre instantly.
  useEffect(() => {
    if (userData && userData.accountType === "VISITOR") {
      router.push("/dashboard/visitor-centre");
    }
  }, [userData, router]);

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

  const metrics = useMemo(() => calculateGrowth({
    completedCoursesCount: allProgress?.length || 0,
    prayerRequestsCount: prayers?.length || 0,
    intercessionCount: intercessions?.length || 0,
    transactionsCount: transactions?.length || 0,
    attendanceCount: (profile as any)?.attendanceCount || 0,
    postsCount: posts?.length || 0,
    kidsAdventuresCount: (profile as any)?.kidsAdventuresCount || 0,
    completedDevotionsCount: (profile as any)?.completedDevotionsCount || 0,
    bibleReadingCount: 0 
  }), [allProgress, prayers, intercessions, transactions, profile, posts]);

  const handleItemClick = useCallback((href: string) => {
    router.push(href);
  }, [router]);

  // VISITOR PROTECTION: Do not render the citizen grid if the account type is VISITOR
  if (userLoading || userData?.accountType === "VISITOR") return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center -m-10">
      <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
      <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500 mt-6">
        {userData?.accountType === "VISITOR" ? "Synchronizing Visitor Centre..." : "Establishing Link..."}
      </span>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#020617] -m-6 md:-m-12 lg:-m-16 p-6 md:p-12 lg:p-20 flex flex-col items-center pb-48 relative overflow-x-hidden scroll-smooth">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[80%] bg-[radial-gradient(circle_at_50%_20%,rgba(250,204,21,0.06)_0%,transparent_70%)]" />
        <div className="absolute bottom-0 left-0 right-0 h-[40%] bg-gradient-to-t from-[#020617] to-transparent z-10" />
      </div>

      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="text-center space-y-4 mb-12 md:mb-16 relative z-20 pt-8"
      >
        <div className="inline-flex items-center gap-4 bg-white/5 backdrop-blur-2xl border border-white/10 px-8 py-2 rounded-full shadow-2xl signal-pulse">
          <ShieldCheck className="h-3.5 w-3.5 text-[#facc15]" />
          <span className="text-[9px] font-black uppercase tracking-[0.6em] text-white/80">Official App</span>
        </div>
        <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[10rem] font-headline font-black text-white tracking-tighter leading-none italic uppercase">
          Family Hubs
        </h1>
      </motion.header>

      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.8 }}
        className="w-full max-w-6xl mb-12 md:mb-16 relative z-20 transform-gpu"
      >
        <Card 
          className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] p-6 flex flex-col md:flex-row items-center justify-between gap-8 cursor-pointer hover:bg-white/10 transition-all duration-300 shadow-2xl group overflow-hidden"
          onClick={() => router.push('/dashboard/growth')}
        >
           <div className="flex items-center gap-6">
              <div className="h-14 w-14 rounded-2xl bg-[#facc15] flex items-center justify-center text-primary shadow-[0_0_25px_rgba(250,204,21,0.2)]">
                <TrendingUp className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                 <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase text-[#facc15] tracking-[0.3em]">Growth Progress</span>
                    <Badge className="bg-emerald-500 text-white text-[7px] font-black border-none px-2 rounded-full">LIVE</Badge>
                 </div>
                 <h3 className="text-xl md:text-2xl font-black uppercase italic text-white leading-none">Activity Level: {metrics.level} {metrics.levelIcon}</h3>
              </div>
           </div>
           <div className="flex items-center gap-8 w-full md:w-auto">
              <div className="flex-1 md:w-64 space-y-2">
                 <div className="flex justify-between text-[8px] font-black uppercase text-slate-500">
                    <span>App Activity</span>
                    <span className="text-[#facc15]">{metrics.totalScore}%</span>
                 </div>
                 <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-[#facc15] shadow-[0_0_10px_#facc15] transition-all duration-1000" style={{ width: `${metrics.totalScore}%` }} />
                 </div>
              </div>
              <ChevronRight className="h-5 w-5 text-slate-600 group-hover:text-white transition-colors" />
           </div>
        </Card>
      </motion.div>

      <motion.div 
        variants={{
          visible: { transition: { staggerChildren: 0.04, delayChildren: 0.3 } }
        }}
        initial="hidden"
        animate="visible"
        className="w-full max-w-6xl grid grid-cols-3 gap-3 md:gap-10 relative z-20"
      >
        {GRID_ITEMS.map((gridItem) => (
          <TacticalGridItem 
            key={gridItem.label} 
            item={gridItem} 
            onClick={handleItemClick} 
          />
        ))}
      </motion.div>

      <footer className="mt-32 text-center opacity-20 relative z-20 pb-10">
        <p className="text-[9px] font-black text-white uppercase tracking-[1em]">Growing In Faith Global Church</p>
      </footer>
    </div>
  );
}
