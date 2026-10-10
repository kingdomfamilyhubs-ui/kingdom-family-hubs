
"use client";

import React, { memo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { 
  Users, 
  MessageSquare, 
  BookOpen, 
  GraduationCap, 
  Home, 
  Bell, 
  User, 
  ChevronRight, 
  Play, 
  Search, 
  Plus, 
  Zap, 
  Globe, 
  Flame, 
  Target, 
  Sparkles, 
  Clock, 
  ShieldCheck, 
  MicVocal, 
  Loader2, 
  MapPin, 
  UserPlus, 
  Waypoints, 
  Volume2, 
  Smartphone,
  Book,
  Wallet,
  Banknote,
  X,
  Package,
  ArrowRight,
  Headphones,
  Gamepad2,
  Swords,
  Heart,
  MonitorPlay,
  UserCheck
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AutoTranslate } from "@/components/auto-translate";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, Timestamp } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { usePerspective, Perspective } from "@/context/PerspectiveContext";
import { cn } from "@/lib/utils";
import { SmartAvatar } from "@/components/smart-avatar";
import { useResolvedMedia } from "@/lib/media-vault";

const VISITOR_GRID = [
  { label: "VISITOR HOME", href: "/dashboard/visitor-centre", icon: MapPin, trait: "Welcome" },
  { label: "REGISTER VISIT", href: "/dashboard/visitor-centre/register", icon: UserPlus, trait: "Identity" },
  { label: "CARE TEAM", href: "/dashboard/visitor-centre/care-team", icon: Heart, trait: "Support" },
  { label: "MY JOURNEY", href: "/dashboard/visitor-centre/journey", icon: Waypoints, trait: "Progress" },
  { label: "FOUNDATIONS", href: "/dashboard/visitor-centre/foundation", icon: GraduationCap, trait: "Doctrine" },
  { label: "EVENTS", href: "/dashboard/visitor-centre/events", icon: Globe, trait: "Presence" },
  { label: "BIBLE", href: "/dashboard/bible", icon: Book, trait: "Word" },
  { label: "SUPPORT", href: "/support", icon: Zap, trait: "Help" },
];

const CHURCH_GRID = [
  { label: "MANDATE", href: "/dashboard/mandate", icon: Target, trait: "Vision" },
  { label: "PRAYERS", href: "/dashboard/interactive-prayers", icon: Flame, trait: "Warfare" },
  { label: "BRIEFING ROOM", href: "/dashboard/meetings/global-briefing", icon: MonitorPlay, trait: "Strategy" },
  { label: "SERMONS", href: "/dashboard/preachings", icon: MicVocal, trait: "Wisdom" },
  { label: "TREASURY", href: "/dashboard/treasury", icon: Wallet, trait: "Stewardship" },
  { label: "MENTORSHIP", href: "/dashboard/mentorship", icon: UserCheck, trait: "Gifting" },
  { label: "AFFIRMATIONS", href: "/dashboard/affirmations", icon: Sparkles, trait: "Identity" },
  { label: "GUIDELINES", href: "/dashboard/guidelines", icon: ShieldCheck, trait: "Order" },
];

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 15 },
  visible: { 
    opacity: 1, 
    scale: 1, 
    y: 0,
    transition: { type: "spring", damping: 25, stiffness: 300 }
  }
};

const TacticalGridItem = memo(({ item, onClick }: { item: any, onClick: (href: string) => void }) => {
  return (
    <motion.div variants={itemVariants} className="h-full">
      <Card 
        className="aspect-square bg-[#0a1120]/40 backdrop-blur-xl border border-white/5 rounded-3xl md:rounded-[4rem] flex flex-col items-center justify-center p-4 md:p-12 cursor-pointer relative group overflow-hidden shadow-2xl hover:bg-[#111a2e]/80 hover:border-[#facc15]/30 transition-all duration-300"
        onClick={() => onClick(item.href)}
      >
        <div className="absolute top-6 right-8 opacity-0 group-hover:opacity-20 transition-opacity hidden md:block">
           <span className="text-[10px] font-black uppercase tracking-widest text-[#facc15]">{item.trait}</span>
        </div>
        <item.icon className="h-10 w-10 md:h-20 md:w-20 text-[#facc15] relative z-10 transition-transform group-hover:scale-110" strokeWidth={1.5} />
        <span className="text-[8px] md:text-[14px] font-black text-white/80 text-center uppercase tracking-[0.2em] mt-4 italic">
          <AutoTranslate>{item.label}</AutoTranslate>
        </span>
      </Card>
    </motion.div>
  );
});
TacticalGridItem.displayName = "TacticalGridItem";

function HubPerspectiveView({ user, profile, onNavigate }: { user: any, profile: any, onNavigate: (h: string) => void }) {
  const displayName = profile?.fullName?.split(' ')[0] || user?.displayName?.split(' ')[0] || "John";
  const firestore = useFirestore();

  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);
  const coverUrl = useResolvedMedia(landingSettings?.visitorHeroImageUrl) || "https://picsum.photos/seed/familyhub_cover/1200/600";

  return (
    <div className="flex flex-col gap-8 pb-10 max-w-2xl mx-auto w-full">
      {/* 1. COVER PHOTO HEADER BLOCK */}
      <div className="-mx-6 -mt-6 md:-mx-12 md:-mt-12 lg:-mx-16 lg:-mt-16 min-h-[300px] md:min-h-[350px] p-8 pt-12 md:pt-16 rounded-b-[3.5rem] relative overflow-hidden shadow-2xl flex flex-col justify-between">
        <div className="absolute inset-0 z-0">
          <img 
            src={coverUrl} 
            className="w-full h-full object-cover" 
            alt="Hub Cover"
            data-ai-hint="family connection"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/40 to-transparent" />
        </div>
        
        <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none z-10">
          <Globe className="h-48 w-48 text-white" />
        </div>
        
        <div className="flex items-center justify-between relative z-20">
           <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/10 shadow-xl">
                 <Users className="h-6 w-6 text-white" />
              </div>
              <span className="font-headline text-xl text-white uppercase italic tracking-tighter">Family Hubs</span>
           </div>
           <Button variant="ghost" size="icon" className="text-white/60 hover:text-white hover:bg-white/10 rounded-full h-10 w-10" onClick={() => onNavigate('/dashboard')}>
              <X className="h-5 w-5" />
           </Button>
        </div>
        
        <div className="flex items-center gap-5 relative z-20">
           <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-20 w-20 md:h-24 md:w-24 border-4 border-white/20 shadow-2xl" />
           <div className="space-y-1">
              <h3 className="text-white text-xl md:text-2xl font-black uppercase italic leading-none tracking-tight">Family Hubs Account</h3>
              <Badge className="bg-primary text-white border-none font-black text-[10px] uppercase px-4 py-1 rounded-full shadow-lg">Active</Badge>
           </div>
        </div>
      </div>

      {/* 2. GREETING */}
      <div className="space-y-1 px-2 animate-in fade-in slide-in-from-left duration-700">
        <h2 className="text-4xl md:text-5xl font-black text-emerald-600 italic tracking-tighter leading-none">Hello, {displayName}!</h2>
        <p className="text-slate-500 text-sm md:text-base font-medium">Connect with your family, friends and Christian community.</p>
      </div>

      {/* 3. HERO CARD */}
      <Card className="rounded-[3rem] border-none bg-slate-900 h-56 md:h-64 relative overflow-hidden group cursor-pointer shadow-2xl animate-in zoom-in duration-700" onClick={() => onNavigate('/dashboard/hubs')}>
        <img src="https://picsum.photos/seed/community2026/1200/600" className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-1000" alt="Community" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/30 to-transparent" />
        <div className="absolute inset-0 p-8 md:p-12 flex flex-col justify-center gap-6">
           <h3 className="text-3xl md:text-5xl font-black text-white uppercase italic leading-[0.9] tracking-tighter max-w-[250px] md:max-w-[400px]">Stronger Together in Christ</h3>
           <Button className="w-fit h-12 px-8 bg-white text-slate-900 rounded-full font-black uppercase text-[11px] gap-2 shadow-xl hover:bg-emerald-50 transition-all">
              Explore Communities <ArrowRight className="h-4 w-4" />
           </Button>
        </div>
      </Card>

      {/* 4. CIRCLE ACTIONS */}
      <div className="grid grid-cols-4 gap-4 px-2 md:gap-8">
         {[
           { label: "Groups", href: "/dashboard/hubs", icon: Users, color: "bg-blue-500", shadow: "shadow-blue-500/20" },
           { label: "Messages", href: "/dashboard/communications", icon: MessageSquare, color: "bg-emerald-500", shadow: "shadow-emerald-500/20" },
           { label: "Bible Study", href: "/dashboard/bible-study", icon: BookOpen, color: "bg-purple-500", shadow: "shadow-purple-500/20" },
           { label: "Courses", href: "/dashboard/academy", icon: GraduationCap, color: "bg-cyan-500", shadow: "shadow-cyan-500/20" }
         ].map((act, idx) => (
           <motion.div 
            key={act.label} 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="flex flex-col items-center gap-4 group cursor-pointer" 
            onClick={() => onNavigate(act.href)}
           >
              <div className={cn(
                "h-16 w-16 md:h-24 md:w-24 rounded-full flex items-center justify-center text-white shadow-2xl transition-all group-hover:scale-110 active:scale-95 group-hover:rotate-6",
                act.color,
                act.shadow
              )}>
                 <act.icon className="h-8 w-8 md:h-12 md:w-12" />
              </div>
              <span className="text-[10px] md:text-xs font-black uppercase text-slate-500 tracking-widest text-center">{act.label}</span>
           </motion.div>
         ))}
      </div>

      {/* 5. FEATURED */}
      <div className="space-y-6 px-2 pt-4">
        <div className="flex items-center justify-between">
           <h4 className="text-xl font-black uppercase italic text-slate-900 tracking-tight">Featured</h4>
           <Button variant="link" className="text-primary font-black uppercase text-[10px] tracking-widest p-0 h-auto" onClick={() => onNavigate('/dashboard/academy')}>See All</Button>
        </div>
        <Card className="rounded-[2rem] border-none shadow-xl bg-white p-5 hover:shadow-2xl transition-all border border-slate-100 group cursor-pointer" onClick={() => onNavigate('/dashboard/academy')}>
           <div className="flex items-center gap-6">
              <div className="h-20 w-20 rounded-2xl overflow-hidden shadow-lg shrink-0 border-2 border-slate-50">
                 <img src="https://picsum.photos/seed/familylife/400/400" className="w-full h-full object-cover" alt="Course" />
              </div>
              <div className="flex-1 min-w-0">
                 <h5 className="font-black uppercase italic text-lg text-slate-900 leading-none truncate group-hover:text-primary transition-colors">Family Life Course</h5>
                 <p className="text-sm text-slate-400 italic mt-1.5 truncate">Build stronger families in Christ.</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-primary group-hover:text-white transition-all shrink-0">
                 <ChevronRight className="h-5 w-5" />
              </div>
           </div>
        </Card>
      </div>

      {/* 6. HIGHLIGHTS */}
      <div className="space-y-6 px-2">
        <div className="flex items-center justify-between">
           <h4 className="text-xl font-black uppercase italic text-slate-900 tracking-tight">Community Highlights</h4>
           <Button variant="link" className="text-primary font-black uppercase text-[10px] tracking-widest p-0 h-auto" onClick={() => onNavigate('/dashboard/hubs')}>See All</Button>
        </div>
        <Card className="rounded-[2rem] border-none shadow-xl bg-white p-5 hover:shadow-2xl transition-all border border-slate-100 group cursor-pointer" onClick={() => onNavigate('/dashboard/hubs')}>
           <div className="flex items-center gap-6">
              <div className="h-16 w-16 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0 shadow-lg border-4 border-white">
                 <Users className="h-8 w-8" />
              </div>
              <div className="flex-1 min-w-0">
                 <div className="flex justify-between items-center mb-1">
                    <h5 className="font-black uppercase italic text-base text-slate-900 truncate leading-none group-hover:text-primary transition-colors">Faith Together Community</h5>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">2h ago</span>
                 </div>
                 <p className="text-sm text-slate-400 italic truncate">Let's grow together in God's Word.</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-primary group-hover:text-white transition-all shrink-0">
                 <ChevronRight className="h-5 w-5" />
              </div>
           </div>
        </Card>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const firestore = useFirestore();
  const { perspective, isSwitching, isEligible, countdownText, eligibilityDate } = usePerspective();
  const { user } = useUser();

  const profileRef = useMemoFirebase(() => 
    (user && firestore) ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const activeGrid = perspective === 'VISITOR' ? VISITOR_GRID : CHURCH_GRID;

  const handleItemClick = useCallback((href: string) => {
    router.push(href);
  }, [router]);

  if (perspective === 'HUB' && user) {
    return <HubPerspectiveView user={user} profile={profile} onNavigate={handleItemClick} />;
  }

  return (
    <div className="min-h-screen bg-[#020617] -m-6 md:-m-12 lg:-m-16 p-6 md:p-12 lg:p-20 flex flex-col items-center pb-48 relative overflow-x-hidden">
      <AnimatePresence>
        {isSwitching && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#020617] flex flex-col items-center justify-center"
          >
            <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500 mt-6">Switching Mantle...</p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.header 
        key={perspective}
        initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4 mb-12 md:mb-16 relative z-20 pt-8 w-full max-w-4xl"
      >
        <div className="flex flex-col items-center gap-6">
          <div className="inline-flex items-center gap-4 bg-white/5 backdrop-blur-2xl border border-white/10 px-8 py-2 rounded-full shadow-2xl">
            <ShieldCheck className="h-3.5 w-3.5 text-[#facc15]" />
            <span className="text-[9px] font-black uppercase tracking-[0.6em] text-white/80">{perspective.replace('_', ' ')} SECTOR</span>
          </div>

          {!isEligible && (
            <Card className="w-full bg-amber-500/10 border-2 border-dashed border-amber-500/20 p-6 rounded-[2.5rem] animate-in slide-in-from-top duration-700">
               <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4 text-left">
                     <div className="h-12 w-12 rounded-2xl bg-amber-500 flex items-center justify-center text-primary shadow-xl shrink-0">
                        <Clock className="h-6 w-6" />
                     </div>
                     <div className="space-y-1">
                        <h4 className="text-sm font-black uppercase italic text-amber-500 leading-none">Orientation Mandate Active</h4>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
                          Standard 30-day synchronization period. Access full grid in {countdownText}.
                        </p>
                     </div>
                  </div>
                  <Badge variant="outline" className="border-amber-500/20 text-amber-500 font-black text-[9px] px-6 py-2 rounded-full">
                    ELIGIBLE: {eligibilityDate?.toLocaleDateString()}
                  </Badge>
               </div>
            </Card>
          )}
        </div>

        <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[10rem] font-headline font-black text-white tracking-tighter leading-none italic uppercase mt-12">
          {perspective === 'VISITOR' ? 'VISITOR' : 'COMMAND'}
        </h1>
      </motion.header>

      <motion.div 
        variants={{ visible: { transition: { staggerChildren: 0.04, delayChildren: 0.2 } } }}
        initial="hidden" animate="visible"
        className="w-full max-w-6xl grid grid-cols-3 gap-3 md:gap-10 relative z-20"
      >
        {activeGrid.map((gridItem) => (
          <TacticalGridItem key={gridItem.label} item={gridItem} onClick={handleItemClick} />
        ))}
      </motion.div>

      <footer className="mt-32 text-center opacity-20 relative z-20 pb-10">
        <p className="text-[9px] font-black text-white uppercase tracking-[1em]">Growing In Faith Global Church</p>
      </footer>
    </div>
  );
}
