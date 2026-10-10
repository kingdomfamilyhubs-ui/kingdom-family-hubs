
"use client";

import React, { memo, useCallback, useState, useEffect } from "react";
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
  XCircle,
  Package,
  ArrowRight,
  Headphones,
  Gamepad2,
  Swords,
  Heart,
  MonitorPlay,
  UserCheck,
  Camera,
  Settings,
  Activity,
  Network,
  ShieldAlert,
  Crown,
  PlayCircle,
  Award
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
  const displayName = profile?.fullName?.split(' ')[0] || user?.displayName?.split(' ')[0] || "Citizen";
  const firestore = useFirestore();
  const router = useRouter();
  const { isAdmin } = usePerspective();

  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);
  const coverUrl = useResolvedMedia(landingSettings?.hubHeroImageUrl) || "https://picsum.photos/seed/familyhub_cover/1200/600";

  return (
    <div className="flex flex-col gap-10 pb-20 max-w-4xl mx-auto w-full">
      {/* 1. IMMERSIVE COMMAND HEADER */}
      <div className="-mx-6 -mt-6 md:-mx-12 md:-mt-12 lg:-mx-16 lg:-mt-16 min-h-[400px] md:min-h-[450px] p-8 md:p-16 rounded-b-[4rem] relative overflow-hidden shadow-2xl flex flex-col justify-between group">
        <div className="absolute inset-0 z-0">
          <img 
            src={coverUrl} 
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" 
            alt="Hub Cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/40 to-transparent" />
          <div className="absolute inset-0 sidebar-grid-pattern opacity-10" />
        </div>
        
        <div className="flex items-center justify-between relative z-20">
           <div className="flex items-center gap-3 bg-black/40 backdrop-blur-md px-5 py-2 rounded-full border border-white/10">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Sovereign Signal: Active</span>
           </div>
           <div className="flex items-center gap-3">
              {isAdmin && (
                <Button 
                  variant="outline" 
                  className="bg-white/5 backdrop-blur-md text-white border-white/20 hover:bg-primary font-black uppercase text-[8px] h-10 px-5 rounded-2xl gap-2 transition-all"
                  onClick={() => router.push('/dashboard/admin/security')}
                >
                   <Camera className="h-4 w-4 text-primary" /> Edit Grid Aesthetic
                </Button>
              )}
              <Button variant="ghost" size="icon" className="text-white/40 hover:text-white hover:bg-white/10 rounded-full h-11 w-11" onClick={() => onNavigate('/dashboard')}>
                 <XCircle className="h-6 w-6" />
              </Button>
           </div>
        </div>
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 relative z-20">
           <div className="flex items-center gap-6">
              <div className="relative">
                 <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-24 w-24 md:h-32 md:w-32 rounded-[2.5rem] border-4 border-white/10 shadow-2xl ring-4 ring-primary/20" />
                 <div className="absolute -bottom-2 -right-2 h-10 w-10 bg-emerald-500 rounded-2xl border-4 border-[#0b0e14] flex items-center justify-center shadow-xl">
                    <ShieldCheck className="h-6 w-6 text-white" />
                 </div>
              </div>
              <div className="space-y-1">
                 <div className="flex items-center gap-2">
                    <h3 className="text-white text-2xl md:text-4xl font-black uppercase italic leading-none tracking-tighter">Saint {displayName}</h3>
                 </div>
                 <p className="text-primary font-black uppercase text-[10px] md:text-xs tracking-[0.4em] italic">Mantle: {isAdmin ? "High Command" : "Verified Citizen"}</p>
              </div>
           </div>

           <div className="flex items-center gap-4 bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-3xl hidden md:flex">
              <div className="text-right space-y-1">
                 <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest leading-none">Territorial Unit</span>
                 <p className="text-sm font-black text-white uppercase italic">{profile?.tribe || "Global Hub"}</p>
              </div>
              <div className="h-8 w-px bg-white/10 mx-2" />
              <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-accent shadow-lg"><Globe className="h-5 w-5" /></div>
           </div>
        </div>
      </div>

      {/* 2. STRATEGIC GREETING */}
      <div className="px-4 space-y-3 animate-in fade-in slide-in-from-left duration-700">
        <div className="flex items-center gap-3">
           <span className="text-[10px] font-black uppercase tracking-[0.6em] text-slate-400">Operational Readiness</span>
           <div className="h-1 flex-1 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 w-3/4 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
           </div>
        </div>
        <h2 className="text-4xl md:text-6xl font-black text-slate-900 italic tracking-tighter leading-none">Greetings, {isAdmin ? 'Commander' : 'Warrior'}.</h2>
        <p className="text-slate-500 text-sm md:text-lg font-medium italic">"Transforming non-extinct into existence. Your mandate is currently synchronized."</p>
      </div>

      {/* 3. TACTICAL ACTION GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-2">
         {[
           { label: "Sectors & Hubs", href: "/dashboard/hubs", icon: MapPin, color: "bg-blue-600", desc: "Locate your local command coordinate.", shadow: "shadow-blue-600/20" },
           { label: "Signal Center", href: "/dashboard/communications", icon: MessageSquare, color: "bg-emerald-600", desc: "Encrypted citizen-to-citizen comms.", shadow: "shadow-emerald-600/20" },
           { label: "Bible Study", href: "/dashboard/bible-study", icon: BookOpen, color: "bg-purple-600", desc: "Collaborative scriptural intelligence.", shadow: "shadow-purple-600/20" },
           { label: "Bible Academy", href: "/dashboard/academy", icon: GraduationCap, color: "bg-cyan-600", desc: "Enroll in institutional protocols.", shadow: "shadow-cyan-600/20" }
         ].map((act, idx) => (
           <Card 
             key={act.label} 
             className="rounded-[2.5rem] border-none shadow-xl bg-white p-8 group cursor-pointer hover:bg-[#0b0e14] hover:text-white transition-all duration-500 border border-slate-50"
             onClick={() => onNavigate(act.href)}
           >
              <div className="flex items-center gap-8">
                 <div className={cn(
                   "h-20 w-20 rounded-[2.2rem] flex items-center justify-center text-white shadow-2xl group-hover:scale-110 transition-transform duration-500",
                   act.color,
                   act.shadow
                 )}>
                    <act.icon className="h-10 w-10" />
                 </div>
                 <div className="space-y-2 min-w-0 flex-1">
                    <h4 className="text-xl font-black uppercase italic leading-none group-hover:text-primary transition-colors">{act.label}</h4>
                    <p className="text-xs text-slate-400 font-medium italic leading-tight">"{act.desc}"</p>
                    <div className="pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                       <span className="text-[8px] font-black uppercase tracking-[0.4em] text-primary">Initialize Protocol</span>
                    </div>
                 </div>
              </div>
           </Card>
         ))}
      </div>

      {/* 4. FRESH INTELLIGENCE (FEATURED) */}
      <section className="px-2 space-y-8">
        <div className="flex items-center justify-between px-4">
           <h4 className="text-2xl font-black uppercase italic text-slate-900 tracking-tight flex items-center gap-3">
             <Zap className="h-6 w-6 text-primary" /> Fresh Intelligence
           </h4>
           <Button variant="link" className="text-primary font-black uppercase text-[10px] tracking-widest p-0 h-auto" onClick={() => onNavigate('/dashboard/academy')}>Academy Registry</Button>
        </div>
        <Card className="rounded-[3.5rem] border-none shadow-2xl bg-[#0b0e14] text-white overflow-hidden group cursor-pointer border-t-8 border-accent" onClick={() => onNavigate('/dashboard/academy')}>
           <div className="flex flex-col lg:flex-row">
              <div className="lg:w-1/2 aspect-square relative overflow-hidden">
                 <img src="https://picsum.photos/seed/familylife2026/800/800" className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-1000" alt="Course" />
                 <div className="absolute inset-0 bg-gradient-to-r from-[#0b0e14] via-transparent to-transparent hidden lg:block" />
              </div>
              <div className="lg:w-1/2 p-10 md:p-16 flex flex-col justify-center gap-8">
                 <div className="space-y-4">
                    <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full">New Mandate</Badge>
                    <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-[0.9] tracking-tighter">Family Life <br /> & Excellence</h3>
                    <p className="text-slate-400 text-sm md:text-lg font-medium italic leading-relaxed">
                      "Equipping households to operate as high-fidelity Kingdom outposts. Master the foundational protocols of family unity."
                    </p>
                 </div>
                 <Button className="w-full h-16 bg-white text-slate-900 rounded-2xl font-black uppercase italic text-xs gap-3 shadow-xl hover:bg-emerald-50 transition-all active:scale-95">
                    Start Briefing <PlayCircle className="h-5 w-5 text-primary" />
                 </Button>
              </div>
           </div>
        </Card>
      </section>

      {/* 5. GRID PULSE (HIGHLIGHTS) */}
      <section className="px-2 space-y-8">
        <div className="flex items-center justify-between px-4">
           <h4 className="text-2xl font-black uppercase italic text-slate-900 tracking-tight flex items-center gap-3">
             <Activity className="h-6 w-6 text-primary" /> Grid Pulse
           </h4>
           <Button variant="link" className="text-primary font-black uppercase text-[10px] tracking-widest p-0 h-auto" onClick={() => onNavigate('/dashboard/feed')}>Signal Feed</Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           {[
             { title: "Faith Together", sub: "New Community Signal", time: "2h ago", icon: Users, color: "bg-blue-500" },
             { title: "Dominion Shield", sub: "Prophetic Update Published", time: "5h ago", icon: ShieldAlert, color: "bg-red-500" }
           ].map((item, i) => (
             <Card key={i} className="rounded-[2.5rem] border-none shadow-xl bg-white p-6 hover:shadow-2xl transition-all border border-slate-50 group cursor-pointer" onClick={() => onNavigate('/dashboard/feed')}>
                <div className="flex items-center gap-6">
                   <div className={cn("h-16 w-16 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg border-4 border-white", item.color)}>
                      <item.icon className="h-8 w-8" />
                   </div>
                   <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                         <h5 className="font-black uppercase italic text-base text-slate-900 truncate leading-none group-hover:text-primary transition-colors"><AutoTranslate>{item.title}</AutoTranslate></h5>
                         <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter shrink-0">{item.time}</span>
                      </div>
                      <p className="text-xs text-slate-400 font-medium italic truncate">"<AutoTranslate>{item.sub}</AutoTranslate>"</p>
                   </div>
                   <div className="h-10 w-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-primary group-hover:text-white transition-all shrink-0">
                      <ChevronRight className="h-5 w-5" />
                   </div>
                </div>
             </Card>
           ))}
        </div>
      </section>

      {/* 6. INSTITUTIONAL FOOTER */}
      <footer className="text-center py-20 opacity-30 space-y-4">
         <div className="h-px w-24 bg-slate-200 mx-auto" />
         <p className="text-[9px] font-black uppercase text-slate-500 tracking-[1em]">Growing In Faith Global Church</p>
      </footer>
    </div>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const firestore = useFirestore();
  const { perspective, isSwitching, isEligible, countdownText, eligibilityDate, isAdmin } = usePerspective();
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

  // Detect Visitor Invitation Opportunity (Admins don't see this)
  const showInvitation = !isAdmin && perspective === 'VISITOR' && isEligible && profile?.accountType === "VISITOR";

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

          {showInvitation ? (
             <Card className="w-full bg-emerald-500 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group border-b-8 border-emerald-700 animate-in zoom-in duration-700">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-1000"><Award className="h-48 w-48" /></div>
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
                   <div className="space-y-4 text-center md:text-left">
                      <Badge className="bg-white/20 text-white border-none px-6 py-2 rounded-full font-black text-[10px] uppercase tracking-[0.3em]">Protocol Complete</Badge>
                      <h3 className="text-4xl md:text-5xl font-black uppercase italic leading-none tracking-tighter">Synchronized!</h3>
                      <p className="text-emerald-100 text-lg md:text-xl font-medium italic leading-relaxed max-xl:max-w-xl">
                        "Your 30-day orientation mandate is complete. You are now authorized to apply for full Kingdom Citizenship."
                      </p>
                   </div>
                   <Button 
                    onClick={() => router.push('/dashboard/visitor-centre/apply')}
                    className="h-20 px-16 bg-white text-emerald-700 hover:bg-slate-50 rounded-[2rem] font-black uppercase italic text-sm shadow-2xl transition-all hover:scale-105"
                   >
                     Become a Member <ArrowRight className="ml-3 h-6 w-6" />
                   </Button>
                </div>
             </Card>
          ) : (!isEligible && !isAdmin) && (
            <Card className="w-full bg-amber-500/10 border-2 border-dashed border-amber-500/20 p-6 rounded-[2.5rem] animate-in slide-in-from-top duration-700">
               <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4 text-left">
                     <div className="h-12 w-12 rounded-2xl bg-amber-50 flex items-center justify-center text-primary shadow-xl shrink-0">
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
