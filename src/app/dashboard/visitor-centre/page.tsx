
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useMemoFirebase, useDoc, useCollection } from "@/firebase";
import { collection, addDoc, serverTimestamp, doc, query, where, limit, orderBy } from "firebase/firestore";
import { registerForService } from "@/lib/visitor-centre";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Loader2, 
  CheckCircle2, 
  Zap,
  Send,
  ShieldCheck,
  Search,
  MessageSquare,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Plus,
  Users,
  Home,
  Globe,
  Heart,
  BookOpen,
  Target,
  Sparkles,
  Camera,
  ShoppingBag,
  Calendar,
  Shield,
  HelpCircle,
  Flame,
  MessageCircle,
  Award,
  Crown,
  ArrowRight,
  Quote,
  BookMarked
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { useResolvedMedia } from "@/lib/media-vault";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { getConversationId } from "@/lib/chat";
import { usePerspective } from "@/context/PerspectiveContext";
import { SmartAvatar } from "@/components/smart-avatar";
import { motion } from "framer-motion";

function StudyImage({ src, studyId }: { src?: string, studyId: string }) {
  const resolved = useResolvedMedia(src);
  if (!resolved && !src) return <div className="w-full h-full bg-[#0b0e14] flex items-center justify-center"><BookMarked className="h-10 w-10 text-white/5" /></div>;
  return <img src={resolved || src} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />;
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
};

/**
 * HIGH-FIDELITY VISITOR COMMAND TERMINAL
 * THEME: Professional White Background, Navy Command Cards, Gold Buttons.
 */
export default function VisitorDashboard() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { isEligible } = usePerspective();
  
  const [isIntroducing, setIsIntroducing] = useState(false);
  const [isRegisteringService, setIsRegisteringService] = useState(false);
  const [introductionText, setIntroductionText] = useState("");
  const [selectedCampus, setSelectedCampus] = useState("Lusaka HQ");
  const [submittingIntro, setSubmittingIntro] = useState(false);
  const [submittingReg, setSubmittingReg] = useState(false);

  const [regForm, setRegForm] = useState({
    date: "Next Sunday",
    attendees: "1",
    needs: ""
  });

  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);
  const visitorHeroUrl = useResolvedMedia(landingSettings?.visitorHeroImageUrl);

  const visitorQuery = useMemoFirebase(() => 
    user && firestore ? query(collection(firestore, "visitors"), where("userId", "==", user.uid), limit(1)) : null,
    [firestore, user]
  );
  const { data: visitors } = useCollection(visitorQuery);
  const visitor = visitors?.[0];

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const isAdmin = ["High Command", "Admin", "Coordinator"].includes(profile?.roleId || "");

  // SECTOR SYNCHRONIZATION: Pull global signals to filter for VISITOR only
  const studiesQuery = useMemoFirebase(() => 
    firestore ? query(
      collection(firestore, "bible_studies"), 
      orderBy("createdAt", "desc"), 
      limit(20)
    ) : null, 
    [firestore]
  );
  const { data: rawStudies, isLoading: studiesLoading } = useCollection(studiesQuery);

  const visitorStudies = React.useMemo(() => {
    return (rawStudies || []).filter(s => s.targetAccount === 'VISITOR').slice(0, 3);
  }, [rawStudies]);

  const handleDispatchIntro = async () => {
    if (!user || !introductionText.trim() || !firestore) return;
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

  const handleServiceRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore) return;
    setSubmittingReg(true);
    try {
      await registerForService(firestore, user.uid, {
        fullName: profile?.fullName || user.displayName || "Visitor",
        ...regForm,
        type: "SUNDAY_SERVICE"
      });
      toast({ title: "Registration Verified", description: "Your attendance coordinate is archived." });
      setIsRegisteringService(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    } finally {
      setSubmittingReg(false);
    }
  };

  const handleMessageLeader = () => {
    if (!user) return;
    if (visitor?.assignedLeaderId) {
      const chatId = getConversationId(user.uid, visitor.assignedLeaderId);
      router.push(`/dashboard/communications/chat/${chatId}`);
    } else {
      router.push('/dashboard/visitor-centre/care-team');
    }
  };

  return (
    <div className="animate-fade-in -m-6 md:-m-12 lg:-m-16 min-h-screen bg-white text-slate-900 pb-32">
      
      {/* IMMERSIVE 16:9 HERO SECTOR */}
      <motion.section 
        variants={itemVariants}
        initial="hidden"
        animate="visible"
        className="relative aspect-video w-full overflow-hidden shadow-2xl bg-[#0b0e14] rounded-none mb-12"
      >
        <div className="absolute inset-0 z-0">
           {visitorHeroUrl ? (
             <img src={visitorHeroUrl} className="w-full h-full object-cover opacity-80" alt="Visitor Hero" />
           ) : (
             <div className="w-full h-full bg-gradient-to-br from-blue-900 to-black flex items-center justify-center">
                <Users className="h-20 w-20 text-white/5" />
             </div>
           )}
           <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14]/40 via-transparent to-transparent" />
        </div>
        
        <div className="absolute bottom-10 left-10 right-10 space-y-4 z-10">
           <Badge className="bg-primary text-white border-none font-black text-[10px] uppercase tracking-[0.5em] px-4 py-2 rounded-full w-fit shadow-xl">
              VISITOR CENTRE
           </Badge>
           <h3 className="text-4xl md:text-8xl font-black uppercase italic leading-[0.8] tracking-tighter text-white drop-shadow-2xl">
              NEW <br /> <span className="text-primary">ALIGNMENT</span>
           </h3>
           <p className="text-primary font-black uppercase text-xs tracking-[0.6em] italic">ORIENTATION PROTOCOL • 2026</p>
        </div>
      </motion.section>

      {/* MANTLE ADVANCEMENT INVITATION (Conditional) */}
      {isEligible && profile?.accountType === "VISITOR" && (
        <section className="max-w-[1600px] mx-auto px-6 md:px-10 mb-12">
          <Card className="rounded-[3rem] border-none bg-emerald-600 text-white p-8 md:p-12 shadow-2xl relative overflow-hidden group border-b-8 border-emerald-800">
             <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-1000"><Crown className="h-48 w-48" /></div>
             <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
                <div className="space-y-4 text-center md:text-left">
                   <div className="flex items-center gap-3 justify-center md:justify-start">
                      <div className="h-3 w-3 bg-white rounded-full animate-ping" />
                      <Badge className="bg-white/20 text-white border-none font-black text-[9px] uppercase tracking-[0.3em] px-4 py-1.5 rounded-full">Strategic Opportunity</Badge>
                   </div>
                   <h3 className="text-3xl font-black uppercase italic leading-none tracking-tighter">Become a Member</h3>
                   <p className="text-emerald-100 text-sm md:text-lg font-medium italic leading-relaxed max-w-2xl">
                     "Your 30-day orientation coordinate is now archived. You have fulfilled the requirements to apply for Kingdom Citizenship and full Hub alignment."
                   </p>
                </div>
                <Button 
                  onClick={() => router.push('/dashboard/visitor-centre/apply')}
                  className="h-20 px-12 bg-white text-emerald-800 hover:bg-slate-50 rounded-2xl font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95 shrink-0 w-full md:w-auto"
                >
                  Dispatch Membership Application <ArrowRight className="ml-3 h-5 w-5" />
                </Button>
             </div>
          </Card>
        </section>
      )}

      {/* WELCOME BRIEFING SECTOR */}
      <section className="max-w-[1600px] mx-auto px-6 md:px-10 mb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <Card className="rounded-[3rem] border-none bg-slate-50 p-10 border border-slate-100 flex flex-col justify-center shadow-inner relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-6 opacity-5"><Quote className="h-32 w-32" /></div>
              <div className="space-y-6 relative z-10">
                 <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-white"><ShieldCheck className="h-6 w-6" /></div>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Institutional Greeting</span>
                 </div>
                 <p className="text-xl md:text-2xl font-black italic text-slate-900 leading-tight">
                    "Greetings saint, Saint {profile?.fullName || user?.displayName || "Citizen"}! We are delighted that you have chosen to walk with us. Our mandate is to help you discover your identity and deploy you into your divine purpose."
                 </p>
                 <div className="flex items-center gap-4">
                    <SmartAvatar fallback="JT" className="h-12 w-12 border-2 border-white shadow-md" />
                    <div className="flex flex-col">
                       <span className="text-xs font-black uppercase text-slate-900 leading-none">Apostle Joseph Tryson</span>
                       <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">High Command</span>
                    </div>
                 </div>
              </div>
           </Card>

           <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 shadow-2xl relative overflow-hidden flex flex-col justify-center border-t-4 border-accent">
              <div className="absolute top-0 right-0 p-8 opacity-5"><Zap className="h-48 w-48 text-primary" /></div>
              <div className="space-y-6 relative z-10">
                 <div className="space-y-2">
                    <Badge className="bg-primary text-white border-none font-black text-[8px] uppercase tracking-widest px-4 py-1.5 rounded-full mb-2">New Alignment</Badge>
                    <h3 className="text-3xl font-black uppercase italic leading-none">Step Into <br /> Your Journey</h3>
                 </div>
                 <p className="text-slate-400 text-sm italic font-medium max-sm">
                   "We have structured a 30-day orientation path to stabilize your foundation and prepare you for territorial deployment."
                 </p>
                 <Button onClick={() => router.push('/dashboard/visitor-centre/journey')} className="h-14 px-8 bg-white text-black font-black uppercase rounded-2xl shadow-xl hover:bg-accent hover:text-white transition-all w-fit">
                    Open Journey Roadmap <ChevronRight className="ml-2 h-4 w-4" />
                 </Button>
              </div>
           </Card>
        </div>
      </section>

      {/* 3-COLUMN COMMAND GRID */}
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 md:p-10 pt-0">
        
        {/* COLUMN 1: STEWARDSHIP & CARE */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-6">
              <h3 className="text-xl font-black uppercase italic tracking-tighter text-accent">Stewardship</h3>
              <div className="space-y-4">
                 <button className="w-full flex items-center justify-between text-[10px] font-bold uppercase text-slate-400 hover:text-accent transition-colors">
                    Annual Summary <ExternalLink className="h-3 w-3" />
                 </button>
              </div>
              <div className="space-y-2">
                 <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Target Hub</Label>
                 <Select value={selectedCampus} onValueChange={setSelectedCampus}>
                    <SelectTrigger className="bg-white/5 h-12 rounded-xl border-white/10 text-[10px] font-black uppercase text-white">
                      <SelectValue placeholder="Select Hub" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                      <SelectItem value="Lusaka HQ" className="text-[10px] font-black uppercase">LUSAKA HQ</SelectItem>
                      <SelectItem value="Copperbelt Hub" className="text-[10px] font-black uppercase">COPPERBELT HUB</SelectItem>
                      <SelectItem value="Southern Province" className="text-[10px] font-black uppercase">SOUTHERN PROVINCE</SelectItem>
                      <SelectItem value="International" className="text-[10px] font-black uppercase">INTERNATIONAL SIGNAL</SelectItem>
                    </SelectContent>
                 </Select>
              </div>
              <Button onClick={() => router.push('/dashboard/giving')} className="w-full h-14 bg-accent hover:brightness-110 text-primary font-black uppercase text-[10px] shadow-lg rounded-2xl">
                Initialize Giving
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-6">
              <h3 className="text-xl font-black uppercase italic tracking-tighter text-accent">Get In Touch</h3>
              <div className="space-y-4">
                 {[
                   { label: "Request Intercession", href: "/dashboard/prayer-wall", icon: Flame },
                   { label: "Baptism Authorization", href: "/dashboard/visitor-centre/foundation", icon: Zap },
                   { label: "Intelligence FAQ", href: "/dashboard/faq", icon: HelpCircle }
                 ].map((link) => (
                   <div 
                    key={link.label}
                    onClick={() => router.push(link.href)}
                    className="py-5 flex items-center justify-between group cursor-pointer"
                   >
                      <div className="flex items-center gap-3">
                         <link.icon className="h-3.5 w-3.5 text-accent" />
                         <span className="text-[10px] font-bold text-slate-400 group-hover:text-white transition-all italic">{link.label}</span>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-accent transition-colors" />
                   </div>
                 ))}
                 <div 
                    onClick={handleMessageLeader}
                    className="flex items-center justify-between group cursor-pointer"
                   >
                      <div className="flex items-center gap-3">
                         <MessageSquare className="h-3.5 w-3.5 text-accent" />
                         <span className="text-[10px] font-bold text-slate-400 group-hover:text-white transition-all italic">Chat with Leader</span>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-accent transition-colors" />
                   </div>
                 <Button onClick={() => setIsIntroducing(true)} className="w-full h-11 bg-accent text-primary font-black uppercase text-[9px] tracking-widest rounded-xl gap-2 mt-2">
                    <Plus className="h-3" /> Identity Handshake
                 </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* COLUMN 2: PRIMARY BROADCAST & STUDIES */}
        <div className="lg:col-span-6 space-y-10">
          <div className="text-center py-10 space-y-8 bg-slate-50 rounded-[3rem] border border-slate-100 shadow-inner">
             <div className="flex flex-col items-center gap-6">
                <div className="h-24 w-24 md:h-32 md:w-32 flex items-center justify-center relative">
                   <Users className="h-10 w-10 md:h-14 md:w-14 text-primary opacity-20" />
                </div>
                <div className="space-y-2">
                   <h1 className="text-4xl md:text-7xl font-black uppercase italic tracking-tighter leading-none text-slate-900">FAMILY <br /> HUB</h1>
                   <p className="text-[9px] md:text-[11px] font-bold text-slate-500 uppercase tracking-[0.4em] italic mt-4 px-10">
                     Register for Events, Join a Sector, and Synchronize with the Mandate.
                   </p>
                </div>
             </div>
             <Button className="h-12 px-10 bg-accent hover:brightness-110 text-primary font-black uppercase text-[10px] gap-2 mx-auto shadow-xl rounded-2xl">
               Browse All <Search className="h-3 w-3" />
             </Button>
          </div>

          <section className="space-y-6">
             <div className="flex items-center justify-between px-4">
                <div className="flex items-center gap-3">
                   <BookOpen className="h-6 w-6 text-primary" />
                   <h3 className="text-xl font-black uppercase italic text-slate-900 tracking-tighter">Orientation Studies</h3>
                </div>
                <div className="flex items-center gap-3">
                   {isAdmin && (
                     <Button onClick={() => router.push('/dashboard/bible-study')} className="h-8 px-4 bg-primary text-white font-black uppercase text-[8px] rounded-xl shadow-lg">
                       <Plus className="h-3 w-3 mr-1" /> Add Orientation Study
                     </Button>
                   )}
                   <Button onClick={() => router.push('/dashboard/bible-study')} variant="ghost" className="text-[10px] font-black uppercase text-primary tracking-widest hover:underline">View All <ChevronRight className="h-3 w-3 ml-1" /></Button>
                </div>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {studiesLoading ? (
                  <div className="col-span-full py-10 text-center opacity-20"><Loader2 className="animate-spin h-6 w-6 mx-auto text-primary" /></div>
                ) : (visitorStudies && visitorStudies.length > 0) ? visitorStudies.map(study => (
                  <Card key={study.id} className="rounded-[2rem] border-none shadow-xl bg-white overflow-hidden group cursor-pointer border border-slate-100" onClick={() => router.push(`/dashboard/bible-study/${study.id}`)}>
                    <div className="aspect-video relative overflow-hidden bg-slate-900">
                      <StudyImage src={study.headerURL} studyId={study.id} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4">
                        <h4 className="text-white font-black uppercase italic text-xs truncate drop-shadow-lg"><AutoTranslate>{study.title}</AutoTranslate></h4>
                      </div>
                    </div>
                  </Card>
                )) : (
                  <div className="col-span-full p-10 text-center bg-slate-50 border border-dashed border-slate-200 rounded-[2rem]"><p className="text-[10px] font-black uppercase text-slate-400">No visitor studies found</p></div>
                )}
             </div>
          </section>

          <section className="space-y-6">
            <h3 className="text-xl font-black uppercase italic text-slate-900 px-4 tracking-tighter">Strategic Events</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map((i) => (
                <Card key={i} className="rounded-[2rem] border-none bg-[#0b0e14] text-white overflow-hidden group cursor-pointer hover:scale-[1.02] transition-all shadow-xl">
                  <div className="aspect-[16/9] relative overflow-hidden">
                    <img src={`https://picsum.photos/seed/event_${i}/800/450`} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" alt="Event" />
                    <div className="absolute top-4 left-4 bg-accent/90 backdrop-blur-md px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest text-primary border border-white/10 shadow-lg">REGISTERED</div>
                  </div>
                  <div className="p-8 flex items-start gap-6">
                     <div className="flex flex-col items-center bg-white/5 rounded-2xl px-3 py-2 min-w-[55px] border border-white/5">
                        <span className="text-[8px] font-black uppercase text-accent">AUG</span>
                        <span className="text-xl font-black leading-none text-white">22</span>
                     </div>
                     <div className="min-w-0">
                        <h4 className="text-base font-black uppercase italic truncate text-white group-hover:text-accent transition-colors">Strategic Briefing</h4>
                        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1.5">SAT, AUG 22, 7:30 PM</p>
                     </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        </div>

        {/* COLUMN 3: FEATURED & RESOURCES */}
        <div className="lg:col-span-3 space-y-10">
           <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden border-t-4 border-accent">
             <CardHeader className="p-8 pb-4">
               <CardTitle className="text-xl font-black uppercase italic tracking-tighter text-accent">Featured</CardTitle>
             </CardHeader>
             <CardContent className="p-8 pt-0 space-y-6">
                <div className="aspect-square rounded-[2rem] overflow-hidden bg-slate-950 border border-white/5 shadow-inner">
                   <img src="https://picsum.photos/seed/sunday/400/400" className="w-full h-full object-cover opacity-60" alt="Featured" />
                </div>
                <div className="space-y-4">
                   <h4 className="text-lg font-black uppercase italic leading-tight">Sunday Service Registration</h4>
                   <p className="text-[11px] text-slate-400 italic leading-relaxed">Register for our in-person gathering at Lusaka HQ.</p>
                   <Button onClick={() => setIsRegisteringService(true)} className="w-full h-12 bg-accent hover:brightness-110 text-primary rounded-xl font-black uppercase text-[10px] shadow-lg">
                     Register Now
                   </Button>
                </div>
             </CardContent>
           </Card>

           <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden">
             <CardHeader className="p-8 pb-4">
               <CardTitle className="text-xl font-black uppercase italic tracking-tighter text-accent">Resources</CardTitle>
             </CardHeader>
             <CardContent className="p-8 pt-0">
                <div className="divide-y divide-white/5">
                   {[
                     { label: "Mantle Alignment Scan", href: "/dashboard/growth" },
                     { label: "Bible Academy Protocols", href: "/dashboard/academy" },
                     { label: "Institutional Guidelines", href: "/dashboard/guidelines" },
                     { label: "Global Repository", href: "/dashboard/library" }
                   ].map((item) => (
                     <div 
                      key={item.label}
                      onClick={() => router.push(item.href)}
                      className="py-5 flex items-center justify-between group cursor-pointer"
                     >
                        <span className="text-[10px] font-bold text-slate-400 group-hover:text-accent transition-all uppercase tracking-widest">{item.label}</span>
                        <ChevronRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-accent transition-all" />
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
              <div className="flex items-center gap-3 text-accent font-black uppercase text-[10px] mb-2"><Zap className="h-4 w-4 fill-accent" /> Identity Signal</div>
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
                className="w-full h-16 bg-accent hover:brightness-110 text-primary font-black uppercase rounded-full shadow-2xl transition-all"
              >
                {submittingIntro ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                Dispatch Signal
              </Button>
            </div>
         </DialogContent>
      </Dialog>

      {/* SUNDAY SERVICE REGISTRATION DIALOG */}
      <Dialog open={isRegisteringService} onOpenChange={setIsRegisteringService}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
          <DialogHeader>
            <div className="flex items-center gap-3 text-accent font-black uppercase text-[10px] mb-2">
              <Calendar className="h-4 w-4" /> Service Protocol
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic text-white">Briefing Registration</DialogTitle>
            <DialogDescription className="text-slate-500">Secure your coordinate for the upcoming in-person gathering.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleServiceRegistration} className="space-y-6 pt-6">
             <div className="space-y-2">
               <Label className="text-[9px] font-black uppercase text-slate-500">Select Date</Label>
               <Select value={regForm.date} onValueChange={v => setRegForm({...regForm, date: v})}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white font-bold"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                    <SelectItem value="Next Sunday">Next Sunday Service</SelectItem>
                    <SelectItem value="Mid-week">Wednesday Strategy Session</SelectItem>
                  </SelectContent>
               </Select>
             </div>
             <div className="space-y-2">
               <Label className="text-[9px] font-black uppercase text-slate-500">Personnel Count</Label>
               <Input type="number" min="1" max="10" value={regForm.attendees} onChange={e => setRegForm({...regForm, attendees: e.target.value})} className="bg-white/5 border-white/10 h-12 text-white" />
             </div>
             <div className="space-y-2">
               <Label className="text-[9px] font-black uppercase text-slate-500">Operational Notes</Label>
               <Textarea placeholder="e.g. Bringing guests, special assistance required..." className="bg-white/5 border-white/10 text-white text-xs h-24" value={regForm.needs} onChange={e => setRegForm({...regForm, needs: e.target.value})} />
             </div>
             <Button type="submit" disabled={submittingReg} className="w-full h-16 bg-accent hover:brightness-110 text-primary font-black uppercase rounded-full shadow-2xl">
               {submittingReg ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ShieldCheck className="h-4 w-4 mr-2" />}
               Finalize Sync
             </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
