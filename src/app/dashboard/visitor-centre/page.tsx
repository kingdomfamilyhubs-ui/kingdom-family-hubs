
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useMemoFirebase, useDoc } from "@/firebase";
import { collection, addDoc, serverTimestamp, doc } from "firebase/firestore";
import { registerForService } from "@/lib/visitor-centre";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Loader2, 
  CheckCircle2, 
  Zap,
  Megaphone,
  Send,
  ShieldCheck,
  Search,
  MessageCircle,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Plus,
  Users,
  Home,
  Globe,
  LayoutGrid,
  Heart,
  BookOpen,
  Target,
  Sparkles,
  Camera,
  ShoppingBag,
  Calendar,
  Shield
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

/**
 * HIGH-FIDELITY GRID COMMAND TERMINAL
 * THEME: Professional White Background, Navy Command Cards, Gold Buttons.
 * ARCHITECTURE: 3-Column Tactical Grid.
 */
export default function VisitorDashboard() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const [isIntroducing, setIsIntroducing] = useState(false);
  const [isRegisteringService, setIsRegisteringService] = useState(false);
  const [introductionText, setIntroductionText] = useState("");
  const [submittingIntro, setSubmittingIntro] = useState(false);
  const [submittingReg, setSubmittingReg] = useState(false);

  const [regForm, setRegForm] = useState({
    date: "Next Sunday",
    attendees: "1",
    needs: ""
  });

  const landingSettingsRef = useMemoFirebase(() => doc(firestore, "settings", "landing"), [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);
  const logoUrl = useResolvedMedia(landingSettings?.logoImageUrl);
  const visitorHeroUrl = useResolvedMedia(landingSettings?.visitorHeroImageUrl);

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

  const handleServiceRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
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

  return (
    <div className="animate-fade-in -m-6 md:-m-12 lg:-m-16 min-h-screen bg-white text-slate-900 pb-32">
      
      {/* 16:9 EDGE-TO-EDGE HERO */}
      <section className="relative aspect-video w-full overflow-hidden shadow-2xl bg-[#020617] mb-10">
        <img 
          src={visitorHeroUrl || "https://picsum.photos/seed/visitor_centre/1200/400"} 
          alt="Visitor Centre" 
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-transparent to-transparent opacity-60" />
        <div className="absolute bottom-10 left-10 right-10 space-y-4">
           <Badge className="bg-accent text-white border-none font-black text-[9px] uppercase tracking-[0.4em] px-6 py-2 rounded-full shadow-xl">
             Welcome Saint
           </Badge>
           <h1 className="text-4xl md:text-7xl font-black uppercase italic leading-none tracking-tighter text-white">Visitor <br /> <span className="text-accent">Centre</span></h1>
        </div>
      </section>

      {/* 3-COLUMN COMMAND GRID */}
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 md:p-10 pt-0">
        
        {/* COLUMN 1: STEWARDSHIP & CARE */}
        <div className="lg:col-span-3 space-y-6">
          <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-6">
              <h3 className="text-xl font-black uppercase italic tracking-tighter text-accent">Giving</h3>
              <div className="space-y-4">
                 <button className="w-full flex items-center justify-between text-[10px] font-bold uppercase text-slate-400 hover:text-accent transition-colors">
                    Current Year Giving <ExternalLink className="h-3 w-3" />
                 </button>
                 <button className="w-full flex items-center justify-between text-[10px] font-bold uppercase text-slate-400 hover:text-accent transition-colors">
                    My Contribution Statements <ExternalLink className="h-3 w-3" />
                 </button>
              </div>
              <div className="space-y-2">
                 <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Give Now</Label>
                 <div className="bg-white/5 h-12 rounded-xl flex items-center px-4 justify-between cursor-pointer border border-white/5">
                    <span className="text-[10px] font-black uppercase">Choose Campus</span>
                    <ChevronDown className="h-4 w-4 text-slate-500" />
                 </div>
              </div>
              <Button onClick={() => router.push('/dashboard/giving')} className="w-full h-14 bg-accent hover:brightness-110 text-white font-black uppercase text-[10px] shadow-lg rounded-2xl">
                Give Now
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-6">
              <h3 className="text-xl font-black uppercase italic tracking-tighter text-accent">Get In Touch</h3>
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
                      <MessageCircle className="h-4 w-4 text-slate-600 group-hover:text-accent transition-colors" />
                   </div>
                 ))}
                 <Button onClick={() => setIsIntroducing(true)} variant="ghost" className="w-full justify-start p-0 text-accent hover:text-white hover:bg-transparent font-black uppercase text-[9px] tracking-widest gap-2">
                    <Plus className="h-3 w-3" /> Introduce Myself
                 </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden">
            <CardContent className="p-8 space-y-6">
              <h3 className="text-xl font-black uppercase italic tracking-tighter text-accent">Awards</h3>
              <div className="flex items-center gap-4 bg-white/5 p-5 rounded-2xl border border-white/5">
                 <div className="h-10 w-10 rounded-xl bg-accent/20 flex items-center justify-center text-accent"><ShieldCheck className="h-6 w-6" /></div>
                 <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-black uppercase italic leading-none truncate text-white">Small Group Initiate</p>
                    <p className="text-[8px] font-bold text-slate-500 uppercase mt-1 truncate">Attend a Hub to Unlock</p>
                 </div>
              </div>
              <Button onClick={() => router.push('/dashboard/growth')} className="w-full h-12 bg-accent hover:brightness-110 text-white rounded-xl font-black uppercase text-[10px]">
                See All Awards
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* COLUMN 2: PRIMARY BROADCAST (THE HUB) */}
        <div className="lg:col-span-6 space-y-10">
          <div className="text-center py-10 space-y-8 bg-slate-50 rounded-[3rem] border border-slate-100 shadow-inner">
             <div className="flex flex-col items-center gap-6">
                <div className="h-24 w-24 md:h-32 md:w-32 flex items-center justify-center relative">
                   {logoUrl ? (
                     <img src={logoUrl} className="h-full w-auto object-contain" alt="Logo" />
                   ) : (
                     <Users className="h-10 w-10 md:h-14 md:w-14 text-primary opacity-20" />
                   )}
                </div>
                <div className="space-y-2">
                   <h1 className="text-4xl md:text-7xl font-black uppercase italic tracking-tighter leading-none text-slate-900">COMMUNITY <br /> CHURCH</h1>
                   <p className="text-[9px] md:text-[11px] font-bold text-slate-500 uppercase tracking-[0.4em] italic mt-4 px-10">
                     Register for Events, Join a Group, Volunteer for a Project and more...
                   </p>
                </div>
             </div>
             <Button className="h-12 px-10 bg-accent hover:brightness-110 text-white font-black uppercase text-[10px] gap-2 mx-auto shadow-xl rounded-2xl">
               Browse All <Search className="h-3 w-3" />
             </Button>
          </div>

          <section className="space-y-6">
            <h3 className="text-xl font-black uppercase italic text-slate-900 px-4 tracking-tighter">Upcoming Events</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map((i) => (
                <Card key={i} className="rounded-[2rem] border-none bg-[#0b0e14] text-white overflow-hidden group cursor-pointer hover:scale-[1.02] transition-all shadow-xl">
                  <div className="aspect-[16/9] relative overflow-hidden">
                    <img src={`https://picsum.photos/seed/event_${i}/800/450`} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" alt="Event" />
                    <div className="absolute top-4 left-4 bg-accent/90 backdrop-blur-md px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest text-white border border-white/10 shadow-lg">REGISTERED</div>
                  </div>
                  <div className="p-8 flex items-start gap-6">
                     <div className="flex flex-col items-center bg-white/5 rounded-2xl px-3 py-2 min-w-[55px] border border-white/5">
                        <span className="text-[8px] font-black uppercase text-accent">AUG</span>
                        <span className="text-xl font-black leading-none text-white">22</span>
                     </div>
                     <div className="min-w-0">
                        <h4 className="text-base font-black uppercase italic truncate text-white group-hover:text-accent transition-colors">Strategic Event Dispatch</h4>
                        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1.5">SAT, AUG 22, 7:30 PM EDT</p>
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
                   <img src="https://picsum.photos/seed/featured/400/400" className="w-full h-full object-cover opacity-60" alt="Featured" />
                </div>
                <div className="space-y-4">
                   <h4 className="text-lg font-black uppercase italic leading-tight">In-Person Sunday Services</h4>
                   <p className="text-[11px] text-slate-400 italic leading-relaxed">Register for a Sunday Service this weekend!</p>
                   <Button onClick={() => setIsRegisteringService(true)} className="w-full h-12 bg-accent hover:brightness-110 text-white rounded-xl font-black uppercase text-[10px] shadow-lg">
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
                     { label: "Spiritual Gifts Assessment", href: "/dashboard/growth" },
                     { label: "Volunteer Opportunities", href: "/dashboard/leadership/programs" },
                     { label: "Family Code", href: "/dashboard/guidelines" },
                     { label: "Small Group Resources", href: "/dashboard/bible-study" }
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
                className="w-full h-16 bg-accent hover:brightness-110 text-white font-black uppercase rounded-full shadow-2xl transition-all"
              >
                {submittingIntro ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                Broadcast Signal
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
            <DialogTitle className="text-3xl font-black uppercase italic text-white">Sunday Registration</DialogTitle>
            <DialogDescription className="text-slate-500">Secure your coordinate for the upcoming in-person gathering.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleServiceRegistration} className="space-y-6 pt-6">
             <div className="space-y-2">
               <Label className="text-[9px] font-black uppercase text-slate-500">Select Date</Label>
               <Select value={regForm.date} onValueChange={v => setRegForm({...regForm, date: v})}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white font-bold"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white">
                    <SelectItem value="Next Sunday">Next Sunday Service</SelectItem>
                    <SelectItem value="Mid-week">Wednesday Briefing</SelectItem>
                  </SelectContent>
               </Select>
             </div>
             <div className="space-y-2">
               <Label className="text-[9px] font-black uppercase text-slate-500">Number of Attendees</Label>
               <Input type="number" min="1" max="10" value={regForm.attendees} onChange={e => setRegForm({...regForm, attendees: e.target.value})} className="bg-white/5 border-white/10 h-12 text-white" />
             </div>
             <div className="space-y-2">
               <Label className="text-[9px] font-black uppercase text-slate-500">Tactical Notes</Label>
               <Textarea placeholder="e.g. First time visiting, bringing family..." className="bg-white/5 border-white/10 text-white text-xs h-24" value={regForm.needs} onChange={e => setRegForm({...regForm, needs: e.target.value})} />
             </div>
             <Button type="submit" disabled={submittingReg} className="w-full h-16 bg-accent hover:brightness-110 text-white font-black uppercase rounded-full shadow-2xl">
               {submittingReg ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ShieldCheck className="h-4 w-4 mr-2" />}
               Finalize Registration
             </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
