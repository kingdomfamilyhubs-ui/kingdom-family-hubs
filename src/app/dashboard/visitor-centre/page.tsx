"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, where, limit, doc, addDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Loader2, 
  CheckCircle2, 
  QrCode, 
  Zap,
  Radio,
  Megaphone,
  Send,
  ShieldCheck,
  Target,
  Calendar,
  Clock,
  ArrowRight,
  Flame,
  Heart,
  Globe,
  Waypoints,
  BookOpen,
  Users,
  User,
  Plus,
  ShieldAlert,
  Crown
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { useResolvedMedia } from "@/lib/media-vault";
import { calculateDaysElapsed } from "@/lib/visitor-centre";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

/**
 * RE-ENGINEERED VISITOR DASHBOARD
 * Central command for the 30-day discipleship journey.
 * Optimized with Identity Handshake Protocol.
 */
export default function VisitorDashboard() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const [isIntroducing, setIsIntroducing] = useState(false);
  const [introductionText, setIntroductionText] = useState("");
  const [submittingIntro, setSubmittingIntro] = useState(false);

  const landingSettingsRef = useMemoFirebase(() => doc(firestore, "settings", "landing"), [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);
  const visitorHeroUrl = useResolvedMedia(landingSettings?.visitorHeroImageUrl);

  const visitorQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "visitors"), where("userId", "==", user.uid), limit(1)) : null,
    [firestore, user]
  );
  const { data: visitors, isLoading } = useCollection(visitorQuery);
  const visitor = visitors?.[0];

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const userRef = useMemoFirebase(() => user ? doc(firestore, "users", user.uid) : null, [firestore, user]);
  const { data: userData } = useDoc(userRef);

  const handleDispatchIntro = async () => {
    if (!user || !introductionText.trim()) return;
    setSubmittingIntro(true);
    try {
      const authorName = profile?.fullName || user.displayName || "New Visitor";
      const authorAvatar = profile?.photoURL || user.photoURL || "";
      
      await addDoc(collection(firestore, "posts"), {
        userId: user.uid,
        author: authorName,
        avatar: authorAvatar,
        content: `Greetings Saints! I am new to the Family Hub. ${introductionText}`,
        type: "VISITOR_INTRO",
        category: "GLOBAL",
        likes: [],
        welcomes: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      toast({ title: "Signal Dispatched", description: "Your introduction is live on the global feed." });
      setIsIntroducing(false);
      setIntroductionText("");
    } catch (e) {
      toast({ variant: "destructive", title: "Broadcast Failed" });
    } finally {
      setSubmittingIntro(false);
    }
  };

  if (isLoading) return (
    <div className="h-full flex flex-col items-center justify-center py-40 gap-4 opacity-20">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500 mt-6">Syncing Journey...</span>
    </div>
  );

  const daysElapsed = calculateDaysElapsed(visitor?.journeyStartedAt);
  const journeyProgress = Math.round((daysElapsed / 30) * 100);
  const isEligibleForMembership = daysElapsed >= 30;

  return (
    <div className="animate-fade-in -m-6 md:-m-12 lg:-m-16 pb-32">
      {/* 16:9 Cinematic Hero - Edge-to-Edge Sharp */}
      <div className="relative aspect-video w-full overflow-hidden shadow-2xl bg-[#020617]">
        <img 
          src={visitorHeroUrl || "https://picsum.photos/seed/visitor_hq/1200/675"} 
          className="w-full h-full object-cover opacity-80" 
          alt="Visitor Centre" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
           <div className="space-y-4">
              <Badge className="bg-emerald-500 text-white border-none font-black text-[9px] uppercase tracking-[0.4em] px-6 py-2 rounded-full w-fit shadow-xl">
                 <CheckCircle2 className="h-4 w-4 mr-2" /> JOURNEY ACTIVE
              </Badge>
              <h1 className="text-4xl md:text-7xl font-black uppercase italic text-white leading-none tracking-tighter">
                Welcome, {visitor?.firstName || "Saint"}
              </h1>
           </div>
           <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-[2.5rem] flex items-center gap-6 min-w-[200px]">
              <div className="text-center space-y-1">
                 <span className="text-[9px] font-black text-slate-500 uppercase">Day</span>
                 <p className="text-3xl font-black text-primary italic leading-none">{daysElapsed}</p>
              </div>
              <div className="h-10 w-px bg-white/10" />
              <div className="flex-1 space-y-2">
                 <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Alignment</span>
                 <Progress value={journeyProgress} className="h-1 bg-white/10" />
              </div>
           </div>
        </div>
      </div>

      <div className="max-w-xl mx-auto space-y-12 px-6 pt-12">
        {/* MEMBERSHIP INVITATION TERMINAL */}
        {isEligibleForMembership && userData?.membershipStatus !== 'APPLIED' && (
          <Card className="rounded-[3rem] border-none bg-primary text-white p-10 shadow-2xl relative overflow-hidden group border-l-8 border-accent">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform"><Crown className="h-32 w-32" /></div>
            <div className="relative z-10 space-y-6">
               <div className="space-y-2">
                  <Badge className="bg-accent text-white font-black text-[8px] uppercase tracking-widest px-3 py-1">INVITATION ACTIVE</Badge>
                  <h3 className="text-3xl font-black uppercase italic leading-none">Become a <br /> Kingdom Citizen</h3>
               </div>
               <p className="text-white/60 text-sm italic font-medium">"You have successfully completed the 30-day synchronization period. We formally invite you to align with the GIFGC global mandate."</p>
               <Button 
                onClick={() => router.push('/dashboard/visitor-centre/apply')}
                className="w-full h-16 bg-white text-black font-black uppercase italic text-xs rounded-2xl shadow-xl hover:bg-accent hover:text-white transition-all"
               >
                 Review Membership Protocol <ChevronRight className="ml-2 h-4 w-4" />
               </Button>
            </div>
          </Card>
        )}

        {/* IDENTITY HANDSHAKE TERMINAL */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 px-4">
             <Megaphone className="h-6 w-6 text-primary" />
             <h3 className="text-xl font-black uppercase italic text-slate-900">Identity Handshake</h3>
          </div>
          
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-8 border border-slate-50 relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform"><Radio className="h-32 w-32 text-primary" /></div>
             <div className="relative z-10 space-y-6">
                <div className="space-y-2">
                   <Badge className="bg-primary/5 text-primary border-none font-black text-[8px] uppercase tracking-widest px-4 py-1">SIGNAL READY</Badge>
                   <h4 className="text-2xl font-black uppercase italic text-slate-900">Introduce Yourself</h4>
                </div>
                <p className="text-sm text-slate-500 font-medium italic leading-relaxed">
                   "Dispatch your first prophetic greeting to the global grid. Our community is standing by to welcome you into the family."
                </p>
                
                <Dialog open={isIntroducing} onOpenChange={setIsIntroducing}>
                   <DialogTrigger asChild>
                      <Button className="w-full h-16 bg-[#0b0e14] text-white hover:bg-black rounded-2xl font-black uppercase italic text-xs shadow-xl transition-all">
                        Dispatch Introduction Signal <Send className="ml-2 h-4 w-4 text-primary" />
                      </Button>
                   </DialogTrigger>
                   <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
                      <DialogHeader>
                        <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] mb-2"><Zap className="h-4 w-4" /> Identity Broadcast</div>
                        <DialogTitle className="text-3xl font-black uppercase italic text-white">New Member Introduction</DialogTitle>
                        <DialogDescription className="text-slate-500">Your signal will be broadcast to the global feed for community welcome.</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-8 pt-6">
                        <div className="space-y-3">
                           <Label className="text-[10px] font-black uppercase text-slate-500">Your Greeting Briefing</Label>
                           <Textarea 
                             placeholder="e.g. Greetings Saints! I am joined from Lusaka, seeking deeper alignment with the Word..." 
                             className="bg-white/5 border-white/10 rounded-2xl min-h-[150px] text-white text-sm p-6 italic"
                             value={introductionText}
                             onChange={e => setIntroductionText(e.target.value)}
                           />
                        </div>
                        <Button 
                          onClick={handleDispatchIntro}
                          disabled={submittingIntro || !introductionText.trim()}
                          className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl transition-all"
                        >
                          {submittingIntro ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2 text-primary" />}
                          Broadcast to Grid
                        </Button>
                      </div>
                   </DialogContent>
                </Dialog>
             </div>
          </Card>
        </section>

        {/* MISSION POINTS SECTION */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 px-4">
             <Target className="h-6 w-6 text-primary" />
             <h3 className="text-xl font-black uppercase italic text-slate-900">Next Mission Points</h3>
          </div>
          <div className="grid grid-cols-1 gap-4">
             {[
               { label: "Foundation Class", icon: BookOpen, color: "bg-blue-500", href: "/dashboard/visitor-centre/foundation" },
               { label: "Prayer & Deliverance", icon: Flame, color: "bg-red-500", href: "/dashboard/prayer-wall" },
               { label: "Meet the Care Team", icon: Heart, color: "bg-rose-500", href: "/dashboard/visitor-centre/care-team" }
             ].map((mission) => (
               <Card 
                key={mission.label} 
                className="rounded-3xl border-none shadow-sm bg-white p-6 hover:shadow-lg transition-all cursor-pointer border border-slate-50 group"
                onClick={() => router.push(mission.href)}
               >
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-5">
                        <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-lg", mission.color)}>
                           <mission.icon className="h-6 w-6" />
                        </div>
                        <h4 className="text-base font-black uppercase italic text-slate-900 leading-none"><AutoTranslate>{mission.label}</AutoTranslate></h4>
                     </div>
                     <ArrowRight className="h-5 w-5 text-slate-300 group-hover:text-primary transition-colors" />
                  </div>
               </Card>
             ))}
          </div>
        </section>

        {/* HUB SCANNER */}
        <Card className="rounded-[4rem] border border-slate-100 bg-white shadow-2xl p-12 text-center space-y-12 relative overflow-hidden group">
           <div className="space-y-4 relative z-10">
              <span className="text-[10px] font-black uppercase text-primary tracking-[0.6em]">GRID SYNCHRONIZATION</span>
              <h3 className="text-3xl font-black uppercase italic text-slate-900 leading-none">Sector QR Signal</h3>
           </div>
           <div className="p-10 bg-slate-50 rounded-[4rem] inline-block mx-auto border-2 border-dashed border-slate-100 shadow-inner">
              <QrCode className="h-40 w-40 text-slate-900" strokeWidth={1} />
           </div>
           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest max-w-[280px] mx-auto italic opacity-60">
              "Scan this coordinate at your local hub to log your attendance in the global repository."
           </p>
        </Card>
      </div>
    </div>
  );
}