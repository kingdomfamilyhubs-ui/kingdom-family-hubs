
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Crown, 
  Bird, 
  Flame, 
  BookOpen, 
  ChevronRight, 
  Shield, 
  Users,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Target,
  ArrowRight,
  Activity,
  Calendar,
  Send,
  Library,
  BookMarked,
  Globe,
  ExternalLink,
  Download
} from "lucide-react";
import { useUser, useAuth, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, where, doc, setDoc, serverTimestamp, addDoc, orderBy } from "firebase/firestore";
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
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";

const OFFICES = [
  { id: "APOSTLE", title: "Apostolic", icon: Crown, color: "bg-amber-500", description: "Governance, strategy, and territorial oversight.", role: "The Builder" },
  { id: "PROPHET", title: "Prophetic", icon: Bird, color: "bg-purple-500", description: "Intelligence, vision, and spiritual alignment.", role: "The Voice" },
  { id: "EVANGELIST", title: "Evangelistic", icon: Flame, color: "bg-red-500", description: "Expansion, outreach, and grid growth.", role: "The Gatherer" },
  { id: "PASTOR", title: "Pastoral", icon: Shield, color: "bg-emerald-500", description: "Shepherding, care, and family stabilization.", role: "The Guardian" },
  { id: "TEACHER", title: "Teaching", icon: BookOpen, color: "bg-blue-500", description: "Instruction, doctrine, and system clarity.", role: "The Architect" }
];

export default function MentorshipHub() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [selectedOffice, setSelectedOffice] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [isRequestingSession, setIsRequestingSession] = useState(false);
  const [intent, setIntent] = useState("");
  const [sessionNote, setSessionNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedLibraryItem, setSelectedLibraryItem] = useState<any>(null);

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
  const { data: programs } = useCollection(programsQuery);

  const globalLibraryQuery = useMemoFirebase(() => 
    query(collection(firestore, "global_library"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: globalLibrary, isLoading: libraryLoading } = useCollection(globalLibraryQuery);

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
    router.push('/dashboard/communications');
    toast({ title: "Connect Active", description: "Initialize direct encrypted link." });
  };

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <Crown className="h-4 w-4" />
          The Five Fold
        </div>
        <h2 className="text-5xl font-black italic uppercase leading-none text-slate-900 truncate">Mentorship Hub</h2>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">
          Align your mandate with experienced oversight. Request mentorship in governance, intelligence, growth, shepherding, or architecture.
        </p>
      </header>

      {activeAlignment && (
        <section className="px-2 animate-in slide-in-from-top-4 duration-700">
          <Card className="rounded-[3rem] border-none bg-primary text-white p-8 md:p-10 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none"><Crown className="h-48 w-48" /></div>
            <div className="relative z-10 space-y-8">
              <div className="space-y-4 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[10px] uppercase tracking-widest rounded-full">Active Alignment</Badge>
                  <div className="flex items-center gap-1.5 text-[9px] font-black uppercase text-white/60">
                    <Activity className="h-3 w-3 animate-pulse" /> Signal Active
                  </div>
                </div>
                <h3 className="text-4xl md:text-6xl font-black uppercase italic leading-[0.85] break-words">
                  Your Mantle: <br /> <span className="text-accent">{activeAlignment.office}</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button onClick={startMentorChat} className="h-16 bg-white text-primary hover:bg-slate-100 rounded-2xl font-black uppercase italic text-xs shadow-2xl flex items-center justify-center gap-3 w-full">
                  <MessageCircle className="h-5 w-5 shrink-0" /> <span className="truncate">Direct Signal</span>
                </Button>
                <Dialog open={isRequestingSession} onOpenChange={setIsRequestingSession}>
                  <DialogTrigger asChild>
                    <Button className="h-16 bg-black/30 hover:bg-black/40 text-white rounded-2xl font-black uppercase italic text-xs border border-white/10 flex items-center justify-center gap-3 w-full">
                      <Calendar className="h-5 w-5 shrink-0" /> <span className="truncate">Request 1-on-1</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-black uppercase italic">Briefing Request</DialogTitle>
                      <DialogDescription className="text-slate-400">Dispatch a request for a private session with High Command.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleRequestSession} className="space-y-6 pt-6">
                      <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Session Objectives</Label>
                        <Textarea required placeholder="Share what you wish to discuss..." className="bg-white/5 border-white/10 rounded-2xl text-sm p-4" value={sessionNote} onChange={(e) => setSessionNote(e.target.value)} />
                      </div>
                      <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">
                        {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />} Dispatch Request
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </Card>
        </section>
      )}

      {/* INSTITUTIONAL LIBRARY SECTION */}
      <section className="px-2 space-y-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <Library className="h-5 w-5 text-primary" />
            <h3 className="text-xl font-black uppercase italic">Institutional Library</h3>
          </div>
          {libraryLoading && <Loader2 className="h-4 w-4 animate-spin text-primary opacity-40" />}
        </div>
        
        {(!globalLibrary || globalLibrary.length === 0) && !libraryLoading ? (
          <div className="p-12 text-center bg-white/50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
            <BookMarked className="h-8 w-8 mx-auto text-slate-300 mb-2" />
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Awaiting Foundation Texts</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {globalLibrary?.map((item) => (
              <Card key={item.id} className="rounded-3xl border-none shadow-xl bg-white p-6 group hover:scale-[1.02] transition-all cursor-pointer flex flex-col justify-between h-full">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
                      <BookMarked className="h-5 w-5" />
                    </div>
                    <Badge className="bg-slate-100 text-slate-500 border-none text-[7px] font-black uppercase shrink-0">{item.type}</Badge>
                  </div>
                  <div className="space-y-1 min-w-0">
                    <h4 className="text-sm font-black uppercase italic text-slate-900 leading-none truncate">{item.title}</h4>
                    <p className="text-[10px] text-slate-400 font-medium italic line-clamp-2 mt-2">"{item.description || 'Core institutional text.'}"</p>
                  </div>
                </div>
                <Button 
                  onClick={() => setSelectedLibraryItem(item)}
                  variant="ghost" 
                  className="w-full mt-6 h-9 rounded-xl border border-slate-100 text-[9px] font-black uppercase text-primary group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all shrink-0"
                >
                  Access Signal
                </Button>
              </Card>
            ))}
          </div>
        )}
      </section>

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
            <Card key={office.id} className={`group rounded-[2.5rem] border-none shadow-2xl bg-[#0b0e14] text-white overflow-hidden relative transition-all hover:scale-[1.01] h-full ${isApproved ? 'ring-4 ring-primary ring-inset' : ''}`}>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                <office.icon className="h-64 w-64" />
              </div>

              <CardHeader className="p-8 md:p-10 pb-4 relative z-10">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-3 min-w-0 flex-1">
                    <Badge className={`${office.color} text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest shrink-0`}>{office.role}</Badge>
                    <CardTitle className="text-3xl md:text-4xl font-black uppercase italic leading-none group-hover:text-primary transition-colors truncate">{office.title}</CardTitle>
                  </div>
                  <div className="h-16 w-16 rounded-[1.5rem] bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                    <office.icon className={`h-8 w-8 ${office.color.replace('bg-', 'text-')}`} />
                  </div>
                </div>
                <CardDescription className="text-slate-400 text-sm md:text-base font-medium mt-4 leading-relaxed italic line-clamp-2">"{office.description}"</CardDescription>
              </CardHeader>

              <CardContent className="px-8 md:px-10 pb-10 space-y-8 relative z-10 flex flex-col justify-between">
                <div className="flex flex-col gap-3 min-w-0">
                  {officePrograms.length > 0 ? (
                    <div className="space-y-2 min-w-0">
                      <p className="text-[8px] font-black text-slate-600 uppercase tracking-[0.3em] mb-4">Assigned Protocols</p>
                      {officePrograms.map((p) => (
                        <div 
                          key={p.id} 
                          className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between group/item hover:bg-white/10 transition-colors cursor-pointer min-w-0"
                          onClick={() => router.push(`/dashboard/mentorship/${p.id}`)}
                        >
                          <div className="flex flex-col min-w-0 flex-1 pr-4">
                            <span className="text-xs font-black uppercase italic truncate">{p.title}</span>
                            <span className="text-[8px] font-bold text-slate-500 uppercase mt-1 truncate">Mentor: {p.mentorName}</span>
                          </div>
                          <ChevronRight className="h-4 w-4 text-primary shrink-0" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 rounded-2xl bg-white/[0.02] border border-dashed border-white/5 text-center">
                      <p className="text-[10px] font-black uppercase text-slate-600 italic">No public tracks available.</p>
                    </div>
                  )}
                </div>

                <div className="pt-4">
                  {isApproved ? (
                    <div className="w-full h-14 rounded-2xl bg-primary text-white flex items-center justify-center gap-3 shadow-xl">
                      <CheckCircle2 className="h-5 w-5 text-accent shrink-0" />
                      <span className="font-black uppercase text-[10px] tracking-widest truncate px-2">Aligned & Synchronized</span>
                    </div>
                  ) : isPending ? (
                    <div className="w-full h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center gap-3">
                      <Loader2 className="h-5 w-5 text-emerald-500 animate-spin shrink-0" />
                      <span className="text-emerald-500 font-black uppercase text-[10px] tracking-widest">Vetting Signal...</span>
                    </div>
                  ) : (
                    <Dialog open={isApplying && selectedOffice === office.id} onOpenChange={(v) => { setIsApplying(v); setSelectedOffice(v ? office.id : null); }}>
                      <DialogTrigger asChild>
                        <Button className="w-full h-14 bg-white text-black font-black uppercase text-[11px] rounded-2xl shadow-2xl hover:bg-slate-100 transition-all">Request Mantle Alignment</Button>
                      </DialogTrigger>
                      <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] mb-2"><office.icon className="h-4 w-4" /> Office Coordination</div>
                          <DialogTitle className="text-3xl font-black uppercase italic leading-none">{office.title} Alignment</DialogTitle>
                          <DialogDescription className="text-slate-400 font-medium pt-2">Describe your spiritual journey and why you seek alignment with this office.</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleApply} className="space-y-6 pt-6">
                          <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Statement of Purpose</Label>
                            <Textarea required placeholder="Share your mandate and heart for this office..." className="bg-white/5 border-white/10 min-h-[150px] rounded-2xl text-white text-sm p-6 focus:ring-primary" value={intent} onChange={(e) => setIntent(e.target.value)} />
                          </div>
                          <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                            {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />} Dispatch Application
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

      {/* READING TERMINAL FOR GLOBAL LIBRARY ITEMS */}
      <Dialog open={!!selectedLibraryItem} onOpenChange={(v) => !v && setSelectedLibraryItem(null)}>
        <DialogContent className="rounded-[2.5rem] bg-white border-none p-0 max-w-4xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
          <div className="p-8 md:p-10 bg-[#0b0e14] text-white shrink-0">
            <div className="flex items-center gap-3 mb-4">
              <Badge className="bg-primary text-white border-none font-black text-[8px] uppercase tracking-widest px-3 py-1 shrink-0">
                {selectedLibraryItem?.type}
              </Badge>
              <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] truncate">Institutional Foundation</span>
            </div>
            <DialogTitle className="text-2xl md:text-4xl font-black uppercase italic leading-none break-words">{selectedLibraryItem?.title}</DialogTitle>
          </div>
          
          <ScrollArea className="flex-1 p-8 md:p-16">
            <div className="max-w-none prose prose-slate text-slate-700 font-medium leading-loose text-base md:text-lg italic whitespace-pre-wrap break-words">
              {selectedLibraryItem?.content || selectedLibraryItem?.description}
              
              {selectedLibraryItem?.link && (
                <div className="mt-12 p-8 rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 text-center space-y-6">
                  <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm shrink-0">
                    <Download className="h-8 w-8 text-primary" />
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-xl font-black uppercase italic text-slate-900">External Coordinate</h4>
                    <p className="text-sm text-slate-500">"This resource is hosted on a secure external grid."</p>
                  </div>
                  <Button asChild className="h-14 px-10 rounded-full bg-primary text-white font-black uppercase text-xs shadow-xl w-full sm:w-auto">
                    <a href={selectedLibraryItem.link} target="_blank" rel="noopener noreferrer">
                      Open Resource Link <ExternalLink className="ml-2 h-4 w-4 shrink-0" />
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </ScrollArea>
          
          <div className="p-8 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center shrink-0 gap-4">
            <div className="flex items-center gap-2 min-w-0">
              <Shield className="h-4 w-4 text-primary shrink-0" />
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest truncate">GIFGC Global Doctrine</span>
            </div>
            <Button onClick={() => setSelectedLibraryItem(null)} className="w-full sm:w-auto h-12 px-8 bg-black text-white rounded-xl font-black uppercase text-[10px] shrink-0">
              Acknowledge Briefing
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
