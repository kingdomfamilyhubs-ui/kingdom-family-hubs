"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, where, limit, doc } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  MapPin, 
  Heart, 
  Zap, 
  ChevronRight, 
  Users, 
  BookOpen, 
  ShieldCheck, 
  MessageSquare,
  Flame,
  Globe,
  Waypoints,
  Sparkles,
  Loader2,
  Calendar,
  Home,
  ArrowRight,
  Crown,
  CheckCircle2,
  Shield,
  QrCode,
  UserCheck,
  ChevronLeft,
  Menu,
  User,
  LayoutGrid
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { useResolvedMedia } from "@/lib/media-vault";

/**
 * SCREEN 7: VISITOR DASHBOARD (PRO VERSION)
 * Re-engineered with a professional sharp 16:9 hero banner and real-time branding sync.
 */
export default function VisitorCentreHome() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { t } = useTranslation();
  
  // INSTITUTIONAL BRANDING SYNC
  const landingSettingsRef = useMemoFirebase(() => doc(firestore, "settings", "landing"), [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);
  const visitorHeroUrl = useResolvedMedia(landingSettings?.visitorHeroImageUrl);

  const visitorQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "visitors"), where("userId", "==", user.uid), limit(1)) : null,
    [firestore, user]
  );
  const { data: visitors, isLoading } = useCollection(visitorQuery);
  const activeVisitor = visitors?.[0];

  if (isLoading) return <div className="p-40 text-center flex flex-col items-center justify-center gap-6"><Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" /><span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">Syncing Signal...</span></div>;

  const displayName = activeVisitor?.firstName || user?.displayName?.split(' ')[0] || "Citizen";

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fade-in pb-32 px-4 pt-6">
      <header className="flex items-center justify-between">
        <div className="h-10 w-10 bg-slate-50 rounded-full flex items-center justify-center cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => router.back()}>
           <ChevronLeft className="h-6 w-6 text-slate-400" />
        </div>
        <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center p-1.5">
               <Users className="h-full w-auto text-primary" />
            </div>
            <span className="font-headline text-sm font-black uppercase italic text-slate-900">Family Hubs</span>
        </div>
        <div className="h-10 w-10 bg-slate-50 rounded-full flex items-center justify-center">
           <Menu className="h-6 w-6 text-slate-400" />
        </div>
      </header>

      {/* PROFESSIONAL 16:9 HERO SECTOR - SHARP ARCHITECTURE */}
      <div className="relative aspect-video w-full overflow-hidden rounded-none shadow-2xl group">
        <img 
          src={visitorHeroUrl || "https://picsum.photos/seed/visitor_hq/1200/675"} 
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" 
          alt="Visitor Centre" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
        <div className="absolute bottom-8 left-8 right-8 space-y-3">
           <Badge className="bg-emerald-500 text-white border-none font-black text-[8px] uppercase tracking-widest px-4 py-1.5 rounded-full animate-pulse w-fit shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="h-3 w-3 mr-1.5" /> CONNECTED VISITOR
           </Badge>
           <h1 className="text-3xl md:text-5xl font-black uppercase italic text-white leading-none tracking-tighter drop-shadow-2xl">
             Welcome, {displayName}
           </h1>
        </div>
      </div>

      <Card className="rounded-[3rem] border border-slate-100 bg-white shadow-2xl p-10 text-center space-y-10 relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none group-hover:scale-110 transition-transform"><Sparkles className="h-24 w-24" /></div>
         
         <div className="space-y-3 relative z-10">
            <span className="text-[10px] font-black uppercase text-[#0047ab] tracking-[0.4em]">YOUR NEXT STEP</span>
            <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">Connect with a Family Hub</h3>
         </div>

         <Button 
          onClick={() => router.push('/dashboard/hubs')}
          className="h-16 px-10 bg-[#ff8c00] hover:bg-[#e67e00] text-white rounded-full font-black uppercase italic text-xs shadow-xl gap-3 w-full transition-all hover:scale-[1.02] active:scale-95"
         >
           CONTINUE JOURNEY <ChevronRight className="h-5 w-5" />
         </Button>

         <div className="p-8 bg-slate-50 rounded-[3rem] inline-block mx-auto border-2 border-dashed border-slate-100 relative group">
            <div className="absolute inset-0 bg-[#0047ab]/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-[3rem]" />
            <QrCode className="h-32 w-32 text-slate-900 relative z-10" strokeWidth={1.5} />
         </div>

         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest max-w-[280px] mx-auto leading-relaxed italic">
            "A member of our visitor care team will connect with you."
         </p>
      </Card>

      <div className="grid grid-cols-1 gap-4">
         <Button onClick={() => router.push('/dashboard/visitor-centre/journey')} className="h-16 bg-[#0047ab] text-white rounded-2xl font-black uppercase italic text-[10px] shadow-lg flex items-center justify-center gap-3 active:scale-95 transition-all">
            <Waypoints className="h-5 w-5" /> VIEW MY JOURNEY
         </Button>
         <Button onClick={() => router.push('/dashboard/prayer-wall')} className="h-16 bg-[#ff8c00] text-white rounded-2xl font-black uppercase italic text-[10px] shadow-lg flex items-center justify-center gap-3 active:scale-95 transition-all">
            <Flame className="h-5 w-5" /> REQUEST PRAYER
         </Button>
         <Button onClick={() => router.push('/dashboard/hubs')} variant="outline" className="h-16 border-2 border-slate-100 text-slate-600 rounded-2xl font-black uppercase italic text-[10px] shadow-sm flex items-center justify-center gap-3 bg-white hover:bg-slate-50 active:scale-95 transition-all">
            <Globe className="h-5 w-5" /> EXPLORE FAMILY HUBS
         </Button>
      </div>

      {/* INSTITUTIONAL BOTTOM NAV */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 h-24 flex items-center justify-around px-8 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] rounded-t-[2.5rem]">
         {[
           { icon: Home, label: "Home", href: "/dashboard/visitor-centre" },
           { icon: Waypoints, label: "Journey", href: "/dashboard/visitor-centre/journey" },
           { icon: Heart, label: "Prayer", href: "/dashboard/prayer-wall" },
           { icon: Users, label: "Family Hub", href: "/dashboard/hubs" },
           { icon: User, label: "Profile", href: "/dashboard/profile" }
         ].map((t) => (
           <button key={t.label} onClick={() => router.push(t.href)} className={cn("flex flex-col items-center gap-1.5 transition-all duration-300", "/dashboard/visitor-centre" === t.href ? "text-[#0047ab] scale-110" : "text-slate-300 hover:text-slate-400")}>
              <t.icon className={cn("h-6 w-6", "/dashboard/visitor-centre" === t.href && "fill-[#0047ab]")} />
              <span className="text-[8px] font-black uppercase tracking-widest">{t.label}</span>
           </button>
         ))}
      </nav>
    </div>
  );
}
