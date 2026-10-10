"use client";

import React, { memo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { 
  BookOpen, 
  GraduationCap, 
  Users, 
  UserCheck, 
  Globe, 
  Heart, 
  MessageSquare, 
  MonitorPlay, 
  ShoppingBag, 
  Zap, 
  Flame, 
  ChevronRight, 
  ShieldCheck, 
  MicVocal, 
  Loader2, 
  MapPin, 
  UserPlus, 
  Waypoints, 
  Target, 
  Sparkles, 
  Clock, 
  Book, 
  Wallet, 
  Banknote,
  Home,
  Volume2
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AutoTranslate } from "@/components/auto-translate";
import { useUser } from "@/firebase";
import { motion, AnimatePresence } from "framer-motion";
import { usePerspective } from "@/context/PerspectiveContext";
import { cn } from "@/lib/utils";

const VISITOR_GRID = [
  { label: "VISITOR HOME", href: "/dashboard/visitor-centre", icon: MapPin, trait: "Welcome" },
  { label: "REGISTER VISIT", href: "/dashboard/visitor-centre/register", icon: UserPlus, trait: "Identity" },
  { label: "CARE TEAM", href: "/dashboard/visitor-centre/care-team", icon: Heart, trait: "Support" },
  { label: "MY JOURNEY", href: "/dashboard/visitor-centre/journey", icon: Waypoints, trait: "Progress" },
  { label: "FOUNDATIONS", href: "/dashboard/visitor-centre/foundation", icon: GraduationCap, trait: "Doctrine" },
  { label: "EVENTS", href: "/dashboard/visitor-centre/events", icon: Radio, trait: "Presence" },
  { label: "BIBLE", href: "/dashboard/bible", icon: Book, trait: "Word" },
  { label: "SUPPORT", href: "/support", icon: Zap, trait: "Help" },
];

const HUB_GRID = [
  { label: "HOME FEED", href: "/dashboard/feed", icon: Home, trait: "Updates" },
  { label: "CHURCH HUBS", href: "/dashboard/hubs", icon: Users, trait: "Community" },
  { label: "MESSAGES", href: "/dashboard/communications", icon: MessageSquare, trait: "Connect" },
  { label: "ACADEMY", href: "/dashboard/academy", icon: GraduationCap, trait: "Learning" },
  { label: "BIBLE STUDY", href: "/dashboard/bible-study", icon: BookOpen, trait: "Knowledge" },
  { label: "PODCASTS", href: "/dashboard/podcasts", icon: Headphones, trait: "Deep Study" },
  { label: "SHOP", href: "/dashboard/store", icon: ShoppingBag, trait: "Resources" },
  { label: "KIDS MINISTRY", href: "/dashboard/kids", icon: Gamepad2, trait: "Next Gen" },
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

// Helper icons for dynamic grid mapping
function Radio({ className }: { className?: string }) { return <MonitorPlay className={className} />; }
function Headphones({ className }: { className?: string }) { return <Volume2 className={className} />; }
function Gamepad2({ className }: { className?: string }) { return <Zap className={className} />; }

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

export default function Dashboard() {
  const router = useRouter();
  const { perspective, isSwitching, isEligible, countdownText, eligibilityDate } = usePerspective();
  const { user } = useUser();

  const activeGrid = perspective === 'VISITOR' ? VISITOR_GRID : perspective === 'CHURCH' ? CHURCH_GRID : HUB_GRID;

  const handleItemClick = useCallback((href: string) => {
    router.push(href);
  }, [router]);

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
          {perspective === 'VISITOR' ? 'VISITOR' : perspective === 'CHURCH' ? 'COMMAND' : 'FAMILY HUB'}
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