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
  Crown,
  Search,
  MessageCircle,
  ExternalLink,
  ChevronRight,
  Award,
  Settings,
  LayoutGrid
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
import { ScrollArea } from "@/components/ui/scroll-area";

/**
 * HIGH-FIDELITY GRID COMMAND TERMINAL
 * Matches the institutional 3-column blueprint.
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
  const logoUrl = useResolvedMedia(landingSettings?.logoImageUrl);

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

  const handleDispatchIntro = async () => {
    if (!user || !introductionText.trim()) return;
    setSubmittingIntro(true);
    try {
      const authorName = profile?.fullName || user.displayName || "New Visitor";
      await addDoc(collection(firestore, "posts"), {
        userId: user.uid,
        author: authorName,
        avatar: profile?.photoURL || user.photoURL || "",
        content: `Greetings Saints! I am new to the Family Hub. ${introductionText}`,
        type: "VISITOR_INTRO",
        category: "GLOBAL",
        likes: [],
        welcomes: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      toast({ title: "Signal Dispatched" });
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
    </div>
  );

  return (
    <div className="animate-fade-in -m-6 md:-m-12 lg:-m-16 min-h-screen bg-[#111315] text-white">
      {/* 3-COLUMN COMMAND GRID */}
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 md:p-10">
        
        {/* COLUMN 1: STEWARDSHIP & CONTACT */}
        <div className="lg:col-span-3 space-y-6">
          {/* GIVING CARD */}
          <Card className="rounded-[2rem] border-none bg-[#1e2124] text-white shadow-xl overflow-hidden">
            <CardContent className="p-8 space-y-6">
              <h3 className="text-xl font-black uppercase italic tracking-tighter">Giving</h3>
              <div className="space-y-4">
                 <button className="w-full flex items-center justify-between text-[10px] font-bold uppercase text-slate-400 hover:text-white transition-colors">
                    Current Year Giving <ExternalLink className="h-3 w-3" />
                 </button>
                 <button className="w-full flex items-center justify-between text-[10px] font-bold uppercase text-slate-400 hover:text-white transition-colors">
                    My Contribution Statements <ExternalLink className="h-3 w-3" />
                 </button>
              </div>
              <div className="space-y-2">
                 <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Give Now</Label>
                 <div className="bg-[#282b2e] h-12 rounded-xl flex items-center px-4 justify-between cursor-pointer border border-white/5">
                    <span className="text-[10px] font-black uppercase">Choose Campus</span>
                    <ChevronDown className="h-4 w-4 text-slate-500" />
                 </div>
              </div>
              <Button onClick={() => router.push('/dashboard/giving')} className="w-full h-12 bg-[#008080] hover:bg-[#006666] text-white rounded-xl font-black uppercase text-[10px] shadow-lg">
                Give Now
              </Button>
            </CardContent>
          </Card>

          {/* GET IN TOUCH CARD */}
          <Card className="rounded-[2rem] border-none bg-[#1e2124] text-white shadow-xl overflow-hidden">
            <CardContent className="p-8 space-y-6">
              <h3 className="text-xl font-black uppercase italic tracking-tighter">Get In Touch</h3>
              <div className="space-y-4">
                 {[
                   { label: "I have a Prayer Request", href: "/dashboard/prayer-wall" },
                   { label: "I want to be baptized", href: "/dashboard/visitor-centre/foundation" },
                   { label: "I have a question", href: "/dashboard/faq" }
                 ].map((link) => (
                   <div 
                    key={link.label}
                    onClick={() => router.push(link.href)}
                    className="flex items-center justify-between group cursor-pointer"
                   >
                      <span className="text-[10px] font-bold text-slate-400 group-hover:text-white transition-all italic">{link.label}</span>
                      <MessageCircle className="h-4 w-4 text-slate-600 group-hover:text-[#008080] transition-colors" />
                   </div>
                 ))}
                 <Button onClick={() => setIsIntroducing(true)} variant="ghost" className="w-full justify-start p-0 text-[#008080] hover:text-white hover:bg-transparent font-black uppercase text-[9px] tracking-widest gap-2">
                    <Plus className="h-3 w-3" /> Introduce Myself
                 </Button>
              </div>
            </CardContent>
          </Card>

          {/* AWARDS CARD */}
          <Card className="rounded-[2rem] border-none bg-[#1e2124] text-white shadow-xl overflow-hidden">
            <CardContent className="p-8 space-y-6">
              <h3 className="text-xl font-black uppercase italic tracking-tighter">Awards</h3>
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5">
                 <div className="h-10 w-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-500"><ShieldCheck className="h-6 w-6" /></div>
                 <div className="min-w-0">
                    <p className="text-[10px] font-black uppercase italic leading-none truncate">Small Group Initiate</p>
                    <p className="text-[8px] font-bold text-slate-500 uppercase mt-1 truncate">Earn the Attend a Small Group Milestone</p>
                 </div>
              </div>
              <Button onClick={() => router.push('/dashboard/growth')} className="w-full h-12 bg-[#008080] hover:bg-[#006666] text-white rounded-xl font-black uppercase text-[10px]">
                See All Awards
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* COLUMN 2: PRIMARY BROADCAST (THE HUB) */}
        <div className="lg:col-span-6 space-y-10">
          {/* BRAND HEADER */}
          <div className="text-center py-10 space-y-8">
             <div className="flex flex-col items-center gap-4">
                <div className="h-24 w-24 md:h-32 md:w-32 flex items-center justify-center relative">
                   {logoUrl ? (
                     <img src={logoUrl} className="h-full w-auto object-contain" alt="Logo" />
                   ) : (
                     <Users className="h-full w-full text-white opacity-20" />
                   )}
                </div>
                <div className="space-y-1">
                   <h1 className="text-4xl md:text-7xl font-black uppercase italic tracking-tighter leading-none">COMMUNITY <br /> CHURCH</h1>
                   <p className="text-[9px] md:text-[11px] font-bold text-slate-400 uppercase tracking-[0.4em] italic mt-4 px-10">
                     Register for Events, Join a Group, Volunteer for a Project and more...
                   </p>
                </div>
             </div>
             <Button className="h-11 px-8 rounded-xl bg-[#008080] hover:bg-[#006666] text-white font-black uppercase text-[9px] gap-2 mx-auto shadow-xl">
               Browse All <Search className="h-3 w-3" />
             </Button>
          </div>

          {/* EVENTS SECTOR */}
          <section className="space-y-6">
            <h3 className="text-xl font-black uppercase italic text-[#008080] px-2 tracking-tighter">Events</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((i) => (
                <Card key={i} className="rounded-[1.5rem] border-none bg-[#1e2124] overflow-hidden group cursor-pointer hover:scale-[1.02] transition-all">
                  <div className="aspect-[16/9] relative overflow-hidden">
                    <img src={`https://picsum.photos/seed/event_${i}/800/450`} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" alt="Event" />
                    <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest text-white border border-white/10">REGISTERED</div>
                  </div>
                  <div className="p-6 flex items-start gap-4">
                     <div className="flex flex-col items-center bg-[#0b0e14] rounded-xl px-2 py-1.5 min-w-[45px] border border-white/5">
                        <span className="text-[7px] font-black uppercase text-slate-500">AUG</span>
                        <span className="text-lg font-black leading-none">22</span>
                     </div>
                     <div className="min-w-0">
                        <h4 className="text-sm font-black uppercase italic text-white truncate">Event Title Coordinate</h4>
                        <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-1">SAT, AUG 22, 7:30 PM EDT</p>
                     </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* GATHERINGS SECTOR */}
          <section className="space-y-6">
            <h3 className="text-xl font-black uppercase italic text-[#008080] px-2 tracking-tighter">Gatherings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[3, 4].map((i) => (
                <Card key={i} className="rounded-[1.5rem] border-none bg-[#1e2124] overflow-hidden group cursor-pointer hover:scale-[1.02] transition-all">
                  <div className="aspect-[16/9] relative overflow-hidden">
                    <img src={`https://picsum.photos/seed/gathering_${i}/800/450`} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" alt="Gathering" />
                    <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest text-white border border-white/10">REGISTERED</div>
                  </div>
                  <div className="p-6 flex items-start gap-4">
                     <div className="flex flex-col items-center bg-[#0b0e14] rounded-xl px-2 py-1.5 min-w-[45px] border border-white/5">
                        <span className="text-[7px] font-black uppercase text-slate-500">AUG</span>
                        <span className="text-lg font-black leading-none">22</span>
                     </div>
                     <div className="min-w-0">
                        <h4 className="text-sm font-black uppercase italic text-white truncate">Gathering Title Brief</h4>
                        <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-1">SAT, AUG 22, 7:30 PM EDT</p>
                     </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        </div>

        {/* COLUMN 3: FEATURED & RESOURCES */}
        <div className="lg:col-span-3 space-y-10">
           {/* FEATURED CARD */}
           <Card className="rounded-[2rem] border-none bg-[#1e2124] text-white shadow-xl overflow-hidden">
             <CardHeader className="p-8 pb-4">
               <CardTitle className="text-xl font-black uppercase italic tracking-tighter">Featured</CardTitle>
             </CardHeader>
             <CardContent className="p-8 pt-0 space-y-6">
                <div className="aspect-square rounded-2xl overflow-hidden bg-slate-950 border border-white/5">
                   <img src="https://picsum.photos/seed/featured/400/400" className="w-full h-full object-cover opacity-60" alt="Featured" />
                </div>
                <div className="space-y-4">
                   <h4 className="text-lg font-black uppercase italic leading-tight">In-Person Sunday Services</h4>
                   <p className="text-[11px] text-slate-400 italic leading-relaxed">Register for a Sunday Service this weekend!</p>
                   <Button onClick={() => router.push('/dashboard/visitor-centre/events')} className="w-full h-11 bg-[#008080] hover:bg-[#006666] text-white rounded-xl font-black uppercase text-[9px] shadow-lg">
                     Register
                   </Button>
                </div>
             </CardContent>
           </Card>

           {/* RESOURCES LIST */}
           <Card className="rounded-[2rem] border-none bg-[#1e2124] text-white shadow-xl overflow-hidden">
             <CardHeader className="p-8 pb-4">
               <CardTitle className="text-xl font-black uppercase italic tracking-tighter">Resources</CardTitle>
             </CardHeader>
             <CardContent className="p-8 pt-0">
                <div className="divide-y divide-white/5">
                   {[
                     { label: "Spiritual Gifts Assessment", href: "/dashboard/growth" },
                     { label: "Volunteer Opportunities", href: "/dashboard/leadership/programs" },
                     { label: "Family Code", href: "/dashboard/guidelines" },
                     { label: "Small Group Resources", href: "/dashboard/bible-study" }
                   ].map((item) => (
                     <div 
                      key={item.label}
                      onClick={() => router.push(item.href)}
                      className="py-4 flex items-center justify-between group cursor-pointer"
                     >
                        <span className="text-[10px] font-bold text-slate-400 group-hover:text-white transition-all">{item.label}</span>
                        <ChevronRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-[#008080] transition-all" />
                     </div>
                   ))}
                </div>
             </CardContent>
           </Card>
        </div>
      </div>

      {/* INTRODUCTION DIALOG */}
      <Dialog open={isIntroducing} onOpenChange={setIsIntroducing}>
         <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
            <DialogHeader>
              <div className="flex items-center gap-3 text-[#008080] font-black uppercase text-[10px] mb-2"><Zap className="h-4 w-4" /> Identity Signal</div>
              <DialogTitle className="text-3xl font-black uppercase italic text-white">Introduce Yourself</DialogTitle>
              <DialogDescription className="text-slate-500">Your signal will be broadcast to the global feed for community welcome.</DialogDescription>
            </DialogHeader>
            <div className="space-y-8 pt-6">
              <div className="space-y-3">
                 <Label className="text-[10px] font-black uppercase text-slate-500">Greeting Briefing</Label>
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
                className="w-full h-16 bg-[#008080] hover:bg-[#006666] text-white font-black uppercase rounded-full shadow-2xl transition-all"
              >
                {submittingIntro ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                Broadcast Signal
              </Button>
            </div>
         </DialogContent>
      </Dialog>
    </div>
  );
}