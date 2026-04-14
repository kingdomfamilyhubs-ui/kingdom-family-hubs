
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
  Shield, 
  Target, 
  Radio, 
  Video, 
  Send, 
  Loader2, 
  Plus, 
  MessageCircle, 
  Layout, 
  MonitorPlay,
  Compass,
  Briefcase,
  History,
  Network,
  Scale,
  Sitemap,
  FileText
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useDoc, addDocumentNonBlocking } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const PRINCIPLES = [
  { id: 1, title: "Recruit", description: "Mobilizing citizens into the GIFGC Global Grid.", icon: Users, color: "bg-blue-500" },
  { id: 2, title: "Identify", description: "Discerning spiritual giftings and tribe alignment.", icon: Search, color: "bg-amber-500" },
  { id: 3, title: "Equip", description: "Training through Bible Institute protocols.", icon: GraduationCap, color: "bg-emerald-500" },
  { id: 4, title: "Deploy", description: "Dispatching into territorial purpose.", icon: Rocket, color: "bg-primary" }
];

const STRUCTURE = [
  { 
    role: "High Command", 
    title: "Global Visionary", 
    responsibility: "Strategic oversight, mandate definition, and apostolic governance of the entire grid.",
    icon: Crown
  },
  { 
    role: "Coordinator", 
    title: "Sector Commander", 
    responsibility: "Localized leadership oversight, Hub synchronization, and regional mission path execution.",
    icon: Compass
  },
  { 
    role: "Secretary", 
    title: "Grid Intelligence", 
    responsibility: "Communication management, dossier maintenance, and institutional record keeping.",
    icon: FileText
  },
  { 
    role: "Treasurer", 
    title: "Treasury Steward", 
    responsibility: "Financial accountability, resource allocation, and citizenship membership tracking.",
    icon: Scale
  }
];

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

  const isAdmin = profile?.roleId === "Coordinator" || profile?.roleId === "High Command";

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
    toast({ title: "Mandate Dispatched" });
  };

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
        <MessageCircle className="h-5 w-5 text-primary" />
        Leadership Signal
      </h3>
      {isAdmin && (
        <Card className="rounded-[2rem] border-none bg-white shadow-xl p-6">
          <Textarea 
            placeholder="Dispatch strategic signal..." 
            className="resize-none min-h-[80px] bg-slate-50 border-none rounded-xl text-sm p-4 mb-4"
            value={newMandate}
            onChange={(e) => setNewMandate(e.target.value)}
          />
          <div className="flex justify-end">
            <Button onClick={handleDispatchMandate} disabled={isSubmitting || !newMandate.trim()} className="h-10 rounded-full px-6 bg-primary text-white font-black uppercase text-[10px]">
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Dispatch"}
            </Button>
          </div>
        </Card>
      )}
      <div className="space-y-4">
        {mandates?.map((post) => (
          <Card key={post.id} className="rounded-[2rem] border-none shadow-sm bg-white p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8"><AvatarImage src={post.avatar} /><AvatarFallback>{post.author[0]}</AvatarFallback></Avatar>
                <div>
                  <span className="font-black uppercase italic text-xs block">{post.author}</span>
                  <Badge className="bg-primary/5 text-primary border-none text-[7px] font-black">{post.role}</Badge>
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed italic border-l-2 border-primary/20 pl-4">"{post.content}"</p>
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
  const [activeTab, setActiveTab] = useState("overview");

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  const liveHubsQuery = useMemoFirebase(() => 
    query(collection(firestore, "hubs"), where("isLive", "==", true)),
    [firestore]
  );
  const { data: liveBriefings } = useCollection(liveHubsQuery);

  const isAdmin = profile?.roleId === "Coordinator" || profile?.roleId === "High Command";

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <Shield className="h-4 w-4" />
          GIFGC High Command
        </div>
        <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 truncate">Leadership Center</h2>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">
          Identifying, equipping, and deploying people into their God-given purpose and earthly assignment.
        </p>
      </header>

      <div className="px-2">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10">
          <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-16 w-full flex">
            <TabsTrigger value="overview" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Overview</TabsTrigger>
            <TabsTrigger value="structure" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Structure</TabsTrigger>
            <TabsTrigger value="briefings" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Boardroom</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-12 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {PRINCIPLES.map((p) => (
                <Card key={p.id} className="rounded-[2rem] border-none bg-[#0b0e14] text-white p-6 shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><p.icon className="h-16 w-16" /></div>
                  <div className="relative z-10 space-y-3">
                    <div className={`h-10 w-10 rounded-xl ${p.color} flex items-center justify-center`}><p.icon className="h-5 w-5 text-white" /></div>
                    <div className="space-y-1">
                      <h4 className="text-lg font-black uppercase italic leading-none truncate">{p.title}</h4>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight leading-relaxed">{p.description}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-7 space-y-8">
                <div className="flex items-center gap-3 px-2">
                  <Network className="h-5 w-5 text-primary" />
                  <h3 className="text-xl font-black uppercase italic">Tactical Sectors</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { title: "Meeting Protocols", href: "/dashboard/leadership/meeting-formats", icon: Layout, desc: "Instructional briefing styles." },
                    { title: "Command Calendar", href: "/dashboard/leadership/calendar", icon: Calendar, desc: "Yearly deployment schedule." },
                    { title: "Global Mentorship", href: "/dashboard/mentorship", icon: Crown, desc: "Mantle alignment tracks." },
                    { title: "Accountability", href: "/dashboard/leadership/accountability", icon: ShieldCheck, desc: "Oversight and sync logs." }
                  ].map((sector) => (
                    <Card key={sector.title} className="rounded-[2rem] border-none shadow-xl bg-white hover:bg-slate-50 transition-all cursor-pointer group p-6" onClick={() => router.push(sector.href)}>
                      <div className="h-12 w-12 rounded-xl bg-slate-900 flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
                        <sector.icon className="h-6 w-6" />
                      </div>
                      <h4 className="font-black uppercase italic text-sm mb-1">{sector.title}</h4>
                      <p className="text-[9px] font-bold text-slate-400 uppercase">{sector.desc}</p>
                    </Card>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-5">
                <MandateLog />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="structure" className="space-y-8 animate-fade-in">
            <div className="flex items-center gap-3 px-2">
              <Sitemap className="h-6 w-6 text-primary" />
              <h3 className="text-2xl font-black uppercase italic">Grid Command Structure</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {STRUCTURE.map((pos) => (
                <Card key={pos.role} className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 group hover:shadow-2xl transition-all">
                  <div className="flex items-start gap-6">
                    <div className="h-16 w-16 rounded-[1.5rem] bg-slate-900 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
                      <pos.icon className="h-8 w-8" />
                    </div>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <Badge className="bg-primary/10 text-primary border-none text-[8px] font-black uppercase tracking-widest">{pos.role}</Badge>
                        <h4 className="text-2xl font-black uppercase italic leading-none text-slate-900">{pos.title}</h4>
                      </div>
                      <p className="text-sm text-slate-500 font-medium italic leading-relaxed">"{pos.responsibility}"</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="briefings" className="space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
              <div className="space-y-1">
                <h3 className="text-2xl font-black uppercase italic flex items-center gap-3">
                  <MonitorPlay className="h-6 w-6 text-primary" />
                  Live Boardroom Signals
                </h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active High-Level Strategic Sessions</p>
              </div>
              {isAdmin && (
                <Button 
                  onClick={() => {
                    const id = `BOARDROOM-${Math.random().toString(36).substring(7).toUpperCase()}`;
                    router.push(`/dashboard/meetings/${id}?title=${encodeURIComponent('Institutional Boardroom')}`, { scroll: false });
                  }} 
                  className="h-14 px-10 bg-primary text-white font-black uppercase rounded-2xl shadow-xl"
                >
                  <Plus className="h-4 w-4 mr-2" /> Start Boardroom
                </Button>
              )}
            </div>

            {(!liveBriefings || liveBriefings.length === 0) ? (
              <Card className="rounded-[3rem] border-none bg-slate-900 text-white p-12 text-center space-y-6">
                <div className="h-20 w-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
                  <Video className="h-10 w-10 text-slate-700" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-2xl font-black uppercase italic">Boardroom Clear</h4>
                  <p className="text-slate-500 text-sm font-medium italic">"No active strategic signals detected in this sector."</p>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {liveBriefings.map((brief) => (
                  <Card key={brief.id} className="rounded-[2.5rem] border-none bg-primary text-white p-8 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10"><Radio className="h-32 w-32" /></div>
                    <div className="flex items-center gap-6 relative z-10 min-w-0 flex-1">
                      <div className="h-20 w-20 rounded-[1.8rem] bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center relative shrink-0">
                        <MonitorPlay className="h-10 w-10 text-white" />
                        <div className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 rounded-full border-2 border-primary animate-ping" />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h4 className="text-2xl font-black uppercase italic leading-none truncate">{brief.name} Briefing</h4>
                        <p className="text-[10px] font-bold text-white/60 uppercase">{brief.city} Sector • Boardroom Protocol Active</p>
                      </div>
                    </div>
                    <Button onClick={() => router.push(`/dashboard/meetings/${brief.id}?title=${encodeURIComponent(brief.name)}`, { scroll: false })} className="h-16 px-12 bg-white text-primary font-black uppercase text-xs rounded-2xl shadow-2xl relative z-10 w-full md:w-auto">
                      Join Boardroom
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
