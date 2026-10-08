"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, where, limit, doc, addDoc, serverTimestamp } from "firebase/firestore";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronRight, 
  Users, 
  Globe, 
  Waypoints, 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  QrCode, 
  Flame,
  Home,
  User,
  Heart,
  Radio,
  Megaphone,
  MessageSquare,
  Send,
  Zap,
  UserPlus,
  ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { useResolvedMedia } from "@/lib/media-vault";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

/**
 * HIGH-FIDELITY VISITOR HOME
 * Re-engineered for professional 16:9 edge-to-edge hero alignment.
 * Includes Identity Handshake Protocol for visitor introductions.
 */
export default function VisitorCentreHome() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const [isIntroducing, setIsIntroducing] = useState(false);
  const [introMessage, setIntroMessage] = useState("");
  const [isSubmittingIntro, setIsSubmittingIntro] = useState(false);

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

  const handleDispatchIntro = async () => {
    if (!user || !introMessage.trim()) return;
    setIsSubmittingIntro(true);
    try {
      const postData = {
        userId: user.uid,
        author: activeVisitor?.fullName || user.displayName || "New Member",
        avatar: activeVisitor?.photoURL || user.photoURL || "",
        content: introMessage,
        type: "VISITOR_INTRO",
        category: "GLOBAL",
        isVerified: false,
        createdAt: serverTimestamp(),
        likes: [],
        welcomes: []
      };
      await addDoc(collection(firestore, "posts"), postData);
      toast({ title: "Signal Dispatched", description: "Your introduction is live on the community grid." });
      setIsIntroducing(false);
      setIntroMessage("");
    } catch (e) {
      toast({ variant: "destructive", title: "Transmission Failed" });
    } finally {
      setIsSubmittingIntro(false);
    }
  };

  if (isLoading) return (
    <div className="h-full flex flex-col items-center justify-center py-40 gap-4">
      <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
      <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500">Syncing Signal...</span>
    </div>
  );

  const displayName = activeVisitor?.firstName || user?.displayName?.split(' ')[0] || "Citizen";

  return (
    <div className="animate-fade-in -m-6 md:-m-12 lg:-m-16 pb-32">
      {/* PROFESSIONAL 16:9 HERO SECTOR - FLUSH FIT LEFT TO RIGHT */}
      <div className="relative aspect-video w-full overflow-hidden shadow-2xl group bg-[#020617]">
        <img 
          src={visitorHeroUrl || "https://picsum.photos/seed/visitor_hq/1200/675"} 
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 opacity-80" 
          alt="Visitor Centre" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 space-y-4">
           <Badge className="bg-emerald-500 text-white border-none font-black text-[9px] uppercase tracking-[0.4em] px-6 py-2 rounded-full animate-pulse w-fit shadow-xl shadow-emerald-500/20">
              <CheckCircle2 className="h-4 w-4 mr-2" /> CONNECTED VISITOR
           </Badge>
           <h1 className="text-4xl md:text-7xl font-black uppercase italic text-white leading-none tracking-tighter drop-shadow-2xl">
             Welcome, {displayName}
           </h1>
        </div>
      </div>

      {/* CONTENT SECTOR */}
      <div className="max-w-xl mx-auto space-y-12 px-6 pt-6">
        <Card className="rounded-[4rem] border border-slate-100 bg-white shadow-2xl p-12 text-center space-y-12 relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
             <Megaphone className="h-48 w-48 text-primary" />
           </div>
           
           <div className="space-y-4 relative z-10">
              <span className="text-[10px] font-black uppercase text-[#0047ab] tracking-[0.6em]">SOVEREIGN HANDSHAKE</span>
              <h3 className="text-3xl font-black uppercase italic text-slate-900 leading-none tracking-tight">Introduce <br /> Yourself</h3>
              <p className="text-slate-500 text-xs italic font-medium max-w-[280px] mx-auto leading-relaxed">
                "Broadcast your identity signal to the global grid and receive an institutional welcome from the community."
              </p>
           </div>

           <Dialog open={isIntroducing} onOpenChange={setIsIntroducing}>
             <DialogTrigger asChild>
               <Button className="h-16 px-12 bg-[#0047ab] text-white rounded-[2rem] font-black uppercase italic text-xs shadow-xl gap-4 w-full transition-all hover:scale-[1.02] active:scale-95">
                 DISPATCH SIGNAL <Radio className="h-5 w-5 animate-pulse" />
               </Button>
             </DialogTrigger>
             <DialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
               <DialogHeader>
                 <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] tracking-widest mb-2">
                   <Zap className="h-4 w-4" /> Strategic Dispatch
                 </div>
                 <DialogTitle className="text-3xl font-black uppercase italic">Identity Broadcast</DialogTitle>
                 <DialogDescription className="text-slate-500 pt-2 italic">Share a short greeting with the Kingdom family to establish your presence.</DialogDescription>
               </DialogHeader>
               <div className="space-y-6 pt-6">
                 <Textarea 
                   placeholder="e.g. Greetings from Lusaka! I am here to grow and serve with the family..." 
                   className="bg-white/5 border-white/10 rounded-2xl min-h-[120px] text-white p-6 italic"
                   value={introMessage}
                   onChange={e => setIntroMessage(e.target.value)}
                 />
                 <Button onClick={handleDispatchIntro} disabled={isSubmittingIntro || !introMessage.trim()} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl transition-all active:scale-95">
                   {isSubmittingIntro ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5 mr-3 text-primary" />}
                   Broadcast to Grid
                 </Button>
               </div>
             </DialogContent>
           </Dialog>

           <div className="pt-8 border-t border-slate-50 space-y-6">
              <div className="flex items-center justify-center gap-4 text-[9px] font-black uppercase text-slate-400 tracking-widest">
                 <ShieldCheck className="h-4 w-4 text-emerald-500" />
                 <span>Verified Member Response Enabled</span>
              </div>
           </div>
        </Card>

        <Card className="rounded-[4rem] border border-slate-100 bg-white shadow-2xl p-12 text-center space-y-12 relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
             <Sparkles className="h-48 w-48 text-primary" />
           </div>
           
           <div className="space-y-4 relative z-10">
              <span className="text-[10px] font-black uppercase text-[#0047ab] tracking-[0.6em]">YOUR NEXT STEP</span>
              <h3 className="text-3xl font-black uppercase italic text-slate-900 leading-none tracking-tight">Connect with a <br /> Family Hub</h3>
           </div>

           <Button 
            onClick={() => router.push('/dashboard/hubs')}
            className="h-20 px-12 bg-[#ff8c00] hover:bg-[#e67e00] text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl gap-4 w-full transition-all hover:scale-[1.02] active:scale-95"
           >
             CONTINUE JOURNEY <ChevronRight className="h-6 w-6" />
           </Button>

           <div className="p-10 bg-slate-50 rounded-[4rem] inline-block mx-auto border-2 border-dashed border-slate-100 relative group/qr shadow-inner">
              <div className="absolute inset-0 bg-[#0047ab]/5 opacity-0 group-hover/qr:opacity-100 transition-opacity rounded-[4rem]" />
              <QrCode className="h-40 w-40 text-slate-900 relative z-10" strokeWidth={1} />
           </div>

           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest max-w-[280px] mx-auto leading-relaxed italic opacity-60">
              "Scan this coordinate at your local hub to synchronize your attendance."
           </p>
        </Card>

        <div className="grid grid-cols-1 gap-4">
           <Button onClick={() => router.push('/dashboard/visitor-centre/journey')} className="h-16 bg-[#0047ab] text-white rounded-3xl font-black uppercase italic text-[11px] shadow-xl flex items-center justify-center gap-4 active:scale-95 transition-all">
              <Waypoints className="h-6 w-6 text-primary" /> VIEW MY JOURNEY
           </Button>
           <Button onClick={() => router.push('/dashboard/prayer-wall')} className="h-16 bg-[#ff8c00] text-white rounded-3xl font-black uppercase italic text-[11px] shadow-xl flex items-center justify-center gap-4 active:scale-95 transition-all">
              <Flame className="h-6 w-6" /> REQUEST PRAYER
           </Button>
           <Button onClick={() => router.push('/dashboard/hubs')} variant="outline" className="h-16 border-2 border-slate-100 text-slate-600 rounded-3xl font-black uppercase italic text-[11px] shadow-sm flex items-center justify-center gap-4 bg-white hover:bg-slate-50 active:scale-95 transition-all">
              <Globe className="h-6 w-6 text-[#0047ab]" /> EXPLORE FAMILY HUBS
           </Button>
        </div>
      </div>

      {/* INSTITUTIONAL BOTTOM NAV */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 h-24 flex items-center justify-around px-8 shadow-[0_-10px_60px_rgba(0,0,0,0.08)] rounded-t-[3rem]">
         {[
           { icon: Home, label: "Home", href: "/dashboard/visitor-centre" },
           { icon: Waypoints, label: "Journey", href: "/dashboard/visitor-centre/journey" },
           { icon: Heart, label: "Prayer", href: "/dashboard/prayer-wall" },
           { icon: Users, label: "Family Hub", href: "/dashboard/hubs" },
           { icon: User, label: "Profile", href: "/dashboard/profile" }
         ].map((t) => (
           <button 
            key={t.label} 
            onClick={() => router.push(t.href)} 
            className={cn(
              "flex flex-col items-center gap-2 transition-all duration-500", 
              window.location.pathname === t.href ? "text-[#0047ab] scale-110" : "text-slate-300 hover:text-slate-400"
            )}
           >
              <t.icon className={cn("h-7 w-7", window.location.pathname === t.href && "fill-[#0047ab]")} />
              <span className="text-[9px] font-black uppercase tracking-[0.2em]">{t.label}</span>
           </button>
         ))}
      </nav>
    </div>
  );
}
