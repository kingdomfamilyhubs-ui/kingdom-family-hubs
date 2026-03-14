
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  Search, 
  GraduationCap, 
  Rocket, 
  ShieldCheck, 
  Calendar, 
  LayoutGrid, 
  ChevronRight,
  Flame,
  ArrowUpRight,
  Shield,
  Target,
  Radio,
  Video,
  Send,
  Loader2,
  Clock,
  Plus,
  MessageCircle,
  AlertCircle,
  Layout,
  MonitorPlay
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useDoc, addDocumentNonBlocking } from "@/firebase";
import { collection, query, orderBy, where, serverTimestamp, doc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const PRINCIPLES = [
  { id: 1, title: "Recruit", description: "Mobilizing citizens into the GIFGC Global Grid.", icon: Users, color: "bg-blue-500" },
  { id: 2, title: "Identify", description: "Discerning spiritual giftings and tribe alignment.", icon: Search, color: "bg-amber-500" },
  { id: 3, title: "Equip", description: "Training through Bible Institute protocols and mentorship.", icon: GraduationCap, color: "bg-emerald-500" },
  { id: 4, title: "Deploy", description: "Dispatching into territorial purpose and assignment.", icon: Rocket, color: "bg-primary" }
];

const SECTORS = [
  { title: "Mantle Alignment", description: "Five-Fold mentorship oversight.", href: "/dashboard/mentorship", icon: Flame, status: "ACTIVE" },
  { title: "Meeting Protocols", description: "Leadership & meeting styles.", href: "/dashboard/leadership/meeting-formats", icon: Layout, status: "NEW" },
  { title: "Command Calendar", description: "Yearly programs and briefings.", href: "/dashboard/leadership/calendar", icon: Calendar, status: "ACTIVE" },
  { title: "Accountability", description: "Oversight and coordination logs.", href: "/dashboard/leadership/accountability", icon: ShieldCheck, status: "SECURE" },
  { title: "Global Programs", description: "Church-wide initiatives.", href: "/dashboard/leadership/programs", icon: LayoutGrid, status: "SYNCED" }
];

/** Robust date formatter for consistent grid intelligence */
const formatSignalDate = (date: any) => {
  if (!date) return "Dispatching...";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Active Signal";
    return d.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  } catch (e) {
    return "Active Signal";
  }
};

function MandateLog() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [newMandate, setNewMandate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  const mandatesQuery = useMemoFirebase(() => 
    query(collection(firestore, "leadership_posts"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: mandates, isLoading } = useCollection(mandatesQuery);

  const isAdmin = user?.email === "kingdomfamilyhubs@gmail.com" || user?.email === "josephtryson@gmail.com" || profile?.roleId === "Coordinator";

  const handleDispatchMandate = () => {
    if (!newMandate.trim() || !user) return;
    setIsSubmitting(true);
    
    const postData = {
      userId: user.uid,
      author: profile?.fullName || user.displayName || "Leader",
      role: profile?.roleId || "Coordinator",
      avatar: profile?.photoURL || user.photoURL || "",
      content: newMandate,
      createdAt: serverTimestamp()
    };

    addDocumentNonBlocking(collection(firestore, "leadership_posts"), postData);
    setNewMandate("");
    setIsSubmitting(false);
    toast({ title: "Mandate Dispatched", description: "Intelligence synchronized with the leadership grid." });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
          <MessageCircle className="h-5 w-5 text-primary" />
          Mandate Log
        </h3>
        <Badge className="bg-slate-100 text-slate-500 border-none font-black text-[8px] uppercase tracking-widest">Official Updates</Badge>
      </div>

      {isAdmin && (
        <Card className="rounded-[2rem] border-none bg-white shadow-xl p-6">
          <div className="flex gap-4">
            <Avatar className="h-10 w-10 ring-2 ring-primary/10 shrink-0">
              <AvatarFallback className="bg-primary text-white font-black text-xs">HQ</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-4 min-w-0">
              <Textarea 
                placeholder="Dispatch a strategic mandate..." 
                className="resize-none min-h-[80px] bg-slate-50 border-none focus-visible:ring-1 focus-visible:ring-primary rounded-xl text-sm p-4"
                value={newMandate}
                onChange={(e) => setNewMandate(e.target.value)}
              />
              <div className="flex justify-end">
                <Button onClick={handleDispatchMandate} disabled={isSubmitting || !newMandate.trim()} className="h-10 rounded-full px-6 bg-primary text-white font-black uppercase text-[10px]">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
                  Dispatch Mandate
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      <div className="space-y-4">
        {isLoading ? (
          <div className="py-10 text-center opacity-20"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>
        ) : (!mandates || mandates.length === 0) ? (
          <div className="text-center py-12 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
            <p className="text-[10px] font-black uppercase text-slate-400">No active mandates in this sector.</p>
          </div>
        ) : mandates.map((post) => (
          <Card key={post.id} className="rounded-[2rem] border-none shadow-sm bg-white p-6 border border-slate-50 group hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-4 gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar className="h-9 w-9 shrink-0">
                  <AvatarImage src={post.avatar} />
                  <AvatarFallback className="bg-primary text-white font-black text-xs">{post.author[0]}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-black uppercase italic text-xs text-slate-900 truncate">{post.author}</span>
                    <Badge className="bg-primary/5 text-primary border-none text-[7px] font-black shrink-0">{post.role}</Badge>
                  </div>
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest truncate block">{formatSignalDate(post.createdAt)}</span>
                </div>
              </div>
              <Shield className="h-4 w-4 text-slate-200 shrink-0" />
            </div>
            <p className="text-sm text-slate-600 leading-relaxed font-medium italic border-l-2 border-primary/20 pl-4 break-words">
              "{post.content}"
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function LeadershipHub() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const activeMeetingsQuery = useMemoFirebase(() => 
    query(collection(firestore, "hubs"), where("isLive", "==", true)),
    [firestore]
  );
  const { data: liveBriefings } = useCollection(activeMeetingsQuery);

  const handleStartBriefing = () => {
    const meetingId = `BRIEF-${Math.random().toString(36).substring(7).toUpperCase()}`;
    router.push(`/dashboard/meetings/${meetingId}?title=${encodeURIComponent('Leadership Briefing')}`, { scroll: false });
    toast({ title: "Briefing Signal Established", description: "Secure link activated. Invite citizens to join." });
  };

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <Shield className="h-4 w-4" />
          GIFGC High Command
        </div>
        <h2 className="text-5xl md:text-7xl font-black italic uppercase leading-none text-slate-900 truncate">Leadership Hub</h2>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">
          Identifying, equipping, and deploying people into their God-given purpose and earthly assignment.
        </p>
      </header>

      <div className="space-y-6 px-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.2em] text-[10px]">
            <Radio className="h-3 w-3 animate-pulse" />
            Active Briefing Signals
          </div>
          <Button 
            onClick={handleStartBriefing}
            className="h-9 px-4 rounded-full bg-primary text-white font-black uppercase text-[9px] shadow-lg"
          >
            <Plus className="h-3 w-3 mr-2" /> Start Briefing
          </Button>
        </div>

        {(!liveBriefings || liveBriefings.length === 0) ? (
          <Card className="rounded-[2.5rem] border-none bg-slate-900 text-white p-8 overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Video className="h-24 w-24" />
            </div>
            <div className="relative z-10 flex flex-col items-center text-center space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                <AlertCircle className="h-6 w-6 text-slate-500" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black uppercase italic">Briefing Room Clear</h4>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">No active high-level signals detected.</p>
              </div>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {liveBriefings.map((brief) => (
              <Card key={brief.id} className="rounded-[2.5rem] border-none bg-primary text-white shadow-xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-6 opacity-10"><Radio className="h-20 w-20" /></div>
                <div className="flex items-center gap-5 relative z-10 min-w-0">
                  <div className="h-16 w-16 rounded-[1.5rem] bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center relative shrink-0">
                    <Video className="h-8 w-8 text-white" />
                    <div className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full border-2 border-primary animate-ping" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <h4 className="text-xl font-black uppercase italic leading-none truncate">{brief.name} Briefing</h4>
                    <div className="flex items-center gap-3 text-[10px] font-bold text-white/60 uppercase truncate">
                      <span className="flex items-center gap-1 shrink-0"><Users className="h-3 w-3" /> {brief.membersCount || 1}</span>
                      <span>•</span>
                      <span className="truncate">{brief.city} Sector</span>
                    </div>
                  </div>
                </div>
                <Button 
                  onClick={() => router.push(`/dashboard/meetings/${brief.onlineMeetingId || brief.id}?title=${encodeURIComponent(brief.name + ' Briefing')}`, { scroll: false })}
                  className="w-full md:w-auto h-14 px-8 bg-white text-primary font-black uppercase text-[10px] rounded-2xl shadow-2xl relative z-10 shrink-0"
                >
                  Enter Briefing Room
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 px-2">
        {PRINCIPLES.map((p) => (
          <Card key={p.id} className="rounded-[2rem] border-none bg-[#0b0e14] text-white p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><p.icon className="h-16 w-16" /></div>
            <div className="relative z-10 space-y-3">
              <div className={`h-10 w-10 rounded-xl ${p.color} flex items-center justify-center`}><p.icon className="h-5 w-5 text-white" /></div>
              <div className="space-y-1">
                <h4 className="text-lg font-black uppercase italic leading-none truncate">{p.id}. {p.title}</h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight leading-relaxed line-clamp-2">{p.description}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 px-2">
        <div className="space-y-8">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
              <Target className="h-5 w-5 text-primary" />
              Tactical Sectors
            </h3>
          </div>
          <div className="grid gap-4">
            {SECTORS.map((sector) => (
              <Card 
                key={sector.title} 
                className="rounded-[2rem] border-none shadow-xl bg-white hover:bg-slate-50 transition-all cursor-pointer group overflow-hidden"
                onClick={() => router.push(sector.href)}
              >
                <CardContent className="p-6 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-5 min-w-0">
                    <div className="h-14 w-14 rounded-2xl bg-slate-900 flex items-center justify-center text-primary group-hover:scale-110 transition-transform shrink-0">
                      <sector.icon className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <h4 className="font-black uppercase italic text-slate-900 leading-none truncate">{sector.title}</h4>
                        <Badge className="bg-primary/10 text-primary border-none text-[7px] font-black shrink-0">{sector.status}</Badge>
                      </div>
                      <p className="text-slate-400 text-[10px] font-bold uppercase mt-1.5 truncate">{sector.description}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-200 group-hover:text-primary transition-colors shrink-0" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <MandateLog />
      </div>

      {/* LEADERSHIP & MEETING FORMATS QUICK PREVIEW */}
      <section className="px-2 space-y-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <MonitorPlay className="h-5 w-5 text-primary" />
            <h3 className="text-xl font-black uppercase italic">Leadership & Meeting Formats</h3>
          </div>
          <Button variant="ghost" onClick={() => router.push('/dashboard/leadership/meeting-formats')} className="text-[10px] font-black uppercase tracking-widest text-primary gap-2">
            View All <ArrowUpRight className="h-3 w-3" />
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: "Teaching Webinars", icon: Radio, id: "webinar" },
            { title: "Roundtables", icon: Users, id: "roundtable" },
            { title: "Strategic Planning", icon: Target, id: "strategy" }
          ].map((item) => (
            <Card 
              key={item.id} 
              className="rounded-3xl border-none shadow-xl bg-white p-6 group hover:bg-[#0b0e14] hover:text-white transition-all cursor-pointer"
              onClick={() => router.push('/dashboard/leadership/meeting-formats')}
            >
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                  <item.icon className="h-6 w-6" />
                </div>
                <h4 className="font-black uppercase italic text-sm truncate">{item.title}</h4>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <Card className="rounded-[3rem] border-none bg-primary text-white p-10 relative overflow-hidden shadow-2xl mx-2">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10"><Shield className="h-96 w-96" /></div>
        <div className="relative z-10 space-y-8">
          <div className="space-y-4">
            <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest">Global Mandate</Badge>
            <h3 className="text-4xl font-black uppercase italic leading-[0.9]">Territorial Oversight</h3>
            <p className="text-white/70 text-base font-medium leading-relaxed italic">
              "Our mission is to establish the Kingdom grid through localized oversight, peer-to-peer accountability, and tactical spiritual training."
            </p>
          </div>
          <Button 
            className="w-full h-16 bg-white text-black hover:bg-slate-100 rounded-2xl font-black uppercase text-xs shadow-2xl"
            onClick={() => router.push('/dashboard/leadership/programs')}
          >
            View Yearly Programs
            <ArrowUpRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
