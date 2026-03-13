
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Crown, 
  Bird, 
  Anchor, 
  Flame, 
  BookOpen, 
  ChevronRight, 
  Shield, 
  Sparkles, 
  Users,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Video,
  Target,
  ArrowRight,
  Zap,
  Star,
  Activity,
  Calendar,
  X,
  Send,
  Info
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, where, doc, setDoc, serverTimestamp, addDoc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";

const OFFICES = [
  {
    id: "APOSTLE",
    title: "Apostolic",
    icon: Crown,
    color: "bg-amber-500",
    description: "Governance, strategy, and territorial oversight.",
    role: "The Builder"
  },
  {
    id: "PROPHET",
    title: "Prophetic",
    icon: Bird,
    color: "bg-purple-500",
    description: "Intelligence, vision, and spiritual alignment.",
    role: "The Voice"
  },
  {
    id: "EVANGELIST",
    title: "Evangelistic",
    icon: Flame,
    color: "bg-red-500",
    description: "Expansion, outreach, and grid growth.",
    role: "The Gatherer"
  },
  {
    id: "PASTOR",
    title: "Pastoral",
    icon: Shield,
    color: "bg-emerald-500",
    description: "Shepherding, care, and family stabilization.",
    role: "The Guardian"
  },
  {
    id: "TEACHER",
    title: "Teaching",
    icon: BookOpen,
    color: "bg-blue-500",
    description: "Instruction, doctrine, and system clarity.",
    role: "The Architect"
  }
];

export default function MentorshipHub() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [selectedOffice, setSelectedOffice] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [isRequestingSession, setIsRequestingSession] = useState(false);
  const [isViewingTrack, setIsViewingTrack] = useState<any>(null);
  const [intent, setIntent] = useState("");
  const [sessionNote, setSessionNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const appsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "mentorship_applications"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: applications } = useCollection(appsQuery);

  const programsQuery = useMemoFirebase(() => 
    query(collection(firestore, "mentorship_programs")),
    [firestore]
  );
  const { data: programs, isLoading: programsLoading } = useCollection(programsQuery);

  const activeAlignment = applications?.find(a => a.status === "APPROVED");

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedOffice || !intent.trim()) return;

    setSubmitting(true);
    try {
      const appId = `${user.uid}_${selectedOffice}_${Date.now()}`;
      await setDoc(doc(firestore, "mentorship_applications", appId), {
        id: appId,
        userId: user.uid,
        userName: profile?.fullName || user.displayName || "Citizen",
        office: selectedOffice,
        intent,
        status: "PENDING",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      toast({ title: "Mantle Alignment Requested", description: "Your application is being reviewed by High Command." });
      setIsApplying(false);
      setIntent("");
    } catch (e: any) {
      toast({ variant: "destructive", title: "Alignment Error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeAlignment) return;

    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "mentorship_requests"), {
        userId: user.uid,
        userName: profile?.fullName || user.displayName || "Citizen",
        office: activeAlignment.office,
        note: sessionNote,
        status: "PENDING",
        createdAt: serverTimestamp()
      });

      // Also dispatch a notification to High Command
      await addDoc(collection(firestore, "notifications"), {
        title: "1-on-1 Requested",
        message: `${profile?.fullName || 'A citizen'} has requested a mentorship session for the ${activeAlignment.office} office.`,
        type: "INFO",
        role: "High Command",
        createdAt: serverTimestamp()
      });

      toast({ title: "Briefing Signal Dispatched", description: "High Command has been notified of your request." });
      setIsRequestingSession(false);
      setSessionNote("");
    } catch (e) {
      toast({ variant: "destructive", title: "Dispatch Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const startMentorChat = () => {
    // Navigate to Signal Hub and filter for mentors or High Command
    router.push('/dashboard/communications');
    toast({ title: "Signal Hub Active", description: "Initialize direct encrypted link." });
  };

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <Crown className="h-4 w-4" />
          The Five Fold
        </div>
        <h2 className="text-5xl font-black italic uppercase leading-none text-slate-900">Mentorship Hub</h2>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">
          Align your mandate with experienced oversight. Request mentorship in governance, intelligence, growth, shepherding, or architecture.
        </p>
      </header>

      {/* ACTIVE MANTLE SECTION - FOR APPROVED MENTEES */}
      {activeAlignment && (
        <section className="px-2 animate-in slide-in-from-top-4 duration-700">
          <Card className="rounded-[3rem] border-none bg-primary text-white p-10 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <Crown className="h-48 w-48" />
            </div>
            <div className="relative z-10 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[10px] uppercase tracking-widest rounded-full">
                    Active Alignment
                  </Badge>
                  <div className="flex items-center gap-1.5 text-[9px] font-black uppercase text-white/60">
                    <Activity className="h-3 w-3 animate-pulse" />
                    Signal Active
                  </div>
                </div>
                <h3 className="text-4xl md:text-6xl font-black uppercase italic leading-[0.85]">
                  Your Mantle: <br /> <span className="text-accent">{activeAlignment.office}</span>
                </h3>
                <p className="text-white/70 text-lg font-medium leading-relaxed italic max-w-2xl">
                  "You are strategically aligned for high-level equipment and deployment under direct institutional oversight."
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button 
                  onClick={startMentorChat}
                  className="h-16 bg-white text-primary hover:bg-slate-100 rounded-2xl font-black uppercase italic text-xs shadow-2xl flex items-center justify-center gap-3"
                >
                  <MessageCircle className="h-5 w-5" />
                  Direct Signal
                </Button>
                
                <Dialog open={isRequestingSession} onOpenChange={setIsRequestingSession}>
                  <DialogTrigger asChild>
                    <Button className="h-16 bg-black/30 hover:bg-black/40 text-white rounded-2xl font-black uppercase italic text-xs border border-white/10 flex items-center justify-center gap-3">
                      <Calendar className="h-5 w-5" />
                      Request 1-on-1
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-black uppercase italic">Briefing Request</DialogTitle>
                      <DialogDescription className="text-slate-400">Dispatch a request for a private session with High Command.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleRequestSession} className="space-y-6 pt-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Session Objectives</Label>
                        <Textarea 
                          required 
                          placeholder="Briefly state what you wish to discuss..."
                          className="bg-white/5 border-white/10 rounded-2xl text-sm p-4"
                          value={sessionNote}
                          onChange={(e) => setSessionNote(e.target.value)}
                        />
                      </div>
                      <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">
                        {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                        Dispatch Request
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </Card>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6">
        <div className="flex items-center gap-3 px-2">
          <Target className="h-5 w-5 text-primary" />
          <h3 className="text-xl font-black uppercase italic">Mantle Sectors</h3>
        </div>

        {OFFICES.map((office) => {
          const officePrograms = programs?.filter(p => p.office === office.id) || [];
          const currentApp = applications?.find(a => a.office === office.id);
          const isApproved = currentApp?.status === "APPROVED";
          const isPending = currentApp?.status === "PENDING";

          return (
            <Card key={office.id} className={`group rounded-[2.5rem] border-none shadow-2xl bg-[#0b0e14] text-white overflow-hidden relative transition-all hover:scale-[1.01] ${isApproved ? 'ring-4 ring-primary ring-inset' : ''}`}>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                <office.icon className="h-64 w-64" />
              </div>

              <CardHeader className="p-10 pb-4 relative z-10">
                <div className="flex justify-between items-start">
                  <div className="space-y-3">
                    <Badge className={`${office.color} text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest`}>
                      {office.role}
                    </Badge>
                    <CardTitle className="text-4xl font-black uppercase italic leading-none group-hover:text-primary transition-colors">
                      {office.title}
                    </CardTitle>
                  </div>
                  <div className="h-16 w-16 rounded-[1.5rem] bg-white/5 border border-white/10 flex items-center justify-center">
                    <office.icon className={`h-8 w-8 ${office.color.replace('bg-', 'text-')}`} />
                  </div>
                </div>
                <CardDescription className="text-slate-400 text-base font-medium mt-4 leading-relaxed italic">
                  "{office.description}"
                </CardDescription>
              </CardHeader>

              <CardContent className="px-10 pb-10 space-y-8 relative z-10">
                <div className="flex items-center gap-6 text-[10px] font-black uppercase tracking-widest text-slate-500 border-t border-white/5 pt-6">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    {officePrograms.length} Active Tracks
                  </div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    High-Level Alignment
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {officePrograms.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-[8px] font-black text-slate-600 uppercase tracking-[0.3em] mb-4">Assigned Protocols</p>
                      {officePrograms.map((p) => (
                        <div 
                          key={p.id} 
                          className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between group/item hover:bg-white/10 transition-colors cursor-pointer"
                          onClick={() => setIsViewingTrack(p)}
                        >
                          <div className="flex flex-col">
                            <span className="text-xs font-black uppercase italic">{p.title}</span>
                            <span className="text-[8px] font-bold text-slate-500 uppercase mt-1">Mentor: {p.mentorName}</span>
                          </div>
                          <ChevronRight className="h-4 w-4 text-primary" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 rounded-2xl bg-white/[0.02] border border-dashed border-white/5 text-center">
                      <p className="text-[10px] font-black uppercase text-slate-600 italic">No public tracks available. Direct alignment required.</p>
                    </div>
                  )}
                </div>

                <div className="pt-4">
                  {isApproved ? (
                    <div className="w-full h-14 rounded-2xl bg-primary text-white flex items-center justify-center gap-3 shadow-xl">
                      <CheckCircle2 className="h-5 w-5 text-accent" />
                      <span className="font-black uppercase text-[10px] tracking-widest">Aligned & Synchronized</span>
                    </div>
                  ) : isPending ? (
                    <div className="w-full h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center gap-3">
                      <Loader2 className="h-5 w-5 text-emerald-500 animate-spin" />
                      <span className="text-emerald-500 font-black uppercase text-[10px] tracking-widest">Vetting Signal...</span>
                    </div>
                  ) : (
                    <Dialog open={isApplying && selectedOffice === office.id} onOpenChange={(v) => { setIsApplying(v); setSelectedOffice(v ? office.id : null); }}>
                      <DialogTrigger asChild>
                        <Button className="w-full h-14 bg-white text-black font-black uppercase text-[11px] rounded-2xl shadow-2xl hover:bg-slate-100">
                          Request Mantle Alignment
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
                        <DialogHeader>
                          <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] mb-2">
                            <office.icon className="h-4 w-4" />
                            Office Coordination
                          </div>
                          <DialogTitle className="text-3xl font-black uppercase italic leading-none">
                            {office.title} Alignment
                          </DialogTitle>
                          <DialogDescription className="text-slate-400 font-medium pt-2">
                            Describe your spiritual journey and why you seek alignment with this office.
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleApply} className="space-y-6 pt-6">
                          <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Statement of Purpose</Label>
                            <Textarea 
                              required 
                              placeholder="Share your mandate and heart for this office..."
                              className="bg-white/5 border-white/10 min-h-[150px] rounded-2xl text-white text-sm p-6 focus:ring-primary"
                              value={intent}
                              onChange={(e) => setIntent(e.target.value)}
                            />
                          </div>
                          <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                            {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "Dispatch Application"}
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* TRACK DETAIL DIALOG */}
      <Dialog open={!!isViewingTrack} onOpenChange={(v) => !v && setIsViewingTrack(null)}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg overflow-hidden flex flex-col">
          <DialogHeader className="shrink-0">
            <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] mb-2">
              <Zap className="h-4 w-4" />
              Institutional Protocol
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic leading-tight">
              {isViewingTrack?.title}
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 mt-6">
            <div className="space-y-8 pr-4">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Badge className="bg-white/10 text-white uppercase text-[8px] font-black">{isViewingTrack?.duration}</Badge>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Mentor: {isViewingTrack?.mentorName}</span>
                </div>
                <p className="text-slate-300 text-sm italic leading-relaxed">
                  "{isViewingTrack?.description}"
                </p>
              </div>
              
              <div className="p-6 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                <h4 className="text-[10px] font-black uppercase text-primary tracking-widest flex items-center gap-2">
                  <Info className="h-3 w-3" />
                  Mantle Intelligence
                </h4>
                <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                  Aligning with this track requires consistent attendance at hub briefings and personal accountability syncs.
                </p>
              </div>
            </div>
          </ScrollArea>
          <Button onClick={() => setIsViewingTrack(null)} className="mt-8 w-full h-14 bg-white text-black font-black uppercase rounded-full">
            Acknowledge Protocol
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
