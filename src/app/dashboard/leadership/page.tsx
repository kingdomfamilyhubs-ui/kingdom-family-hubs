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
  Waypoints,
  FileText,
  Crown
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useDoc, addDocumentNonBlocking } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const PRINCIPLES = [
  { id: 1, title: "Recruit", description: "Mobilizing members into the global grid.", icon: Users, color: "bg-blue-500" },
  { id: 2, title: "Identify", description: "Discerning giftings and tribe alignment.", icon: Search, color: "bg-amber-500" },
  { id: 3, title: "Equip", description: "Training via Bible Institute protocols.", icon: GraduationCap, color: "bg-emerald-500" },
  { id: 4, title: "Deploy", description: "Dispatching into territorial purpose.", icon: Rocket, color: "bg-accent" }
];

const STRUCTURE = [
  { role: "High Command", title: "Global Visionary", responsibility: "Strategic oversight, mandate definition, and apostolic governance.", icon: Crown },
  { role: "Coordinator", title: "Sector Commander", responsibility: "Localized leadership oversight and region mission paths.", icon: Compass },
  { role: "Secretary", title: "Grid Intelligence", responsibility: "Communication management and institutional record keeping.", icon: FileText },
  { role: "Treasurer", title: "Treasury Steward", responsibility: "Financial accountability and citizenship membership tracking.", icon: Scale }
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
  const { data: mandates } = useCollection(mandatesQuery);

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
      <h3 className="text-lg font-black uppercase italic flex items-center gap-3">
        <MessageCircle className="h-4 w-4 text-accent" />
        Leadership Signal
      </h3>
      {isAdmin && (
        <Card className="rounded-[2rem] border-none bg-white shadow-xl p-6 border border-slate-100">
          <Textarea 
            placeholder="Dispatch strategic signal..." 
            className="resize-none min-h-[80px] bg-slate-50 border-none rounded-xl text-xs p-4 mb-4 focus-visible:ring-accent"
            value={newMandate}
            onChange={(e) => setNewMandate(e.target.value)}
          />
          <div className="flex justify-end">
            <Button onClick={handleDispatchMandate} disabled={isSubmitting || !newMandate.trim()} className="h-10 rounded-xl px-6 bg-primary text-white font-black uppercase text-[10px] shadow-lg">
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Dispatch Signal"}
            </Button>
          </div>
        </Card>
      )}
      <div className="space-y-4">
        {mandates?.map((post) => (
          <Card key={post.id} className="rounded-[2rem] border-none shadow-sm bg-white p-6 border border-slate-100">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9 ring-1 ring-slate-100"><AvatarImage src={post.avatar} /><AvatarFallback className="bg-primary/5 text-primary text-[8px] font-black">{post.author[0]}</AvatarFallback></Avatar>
                <div>
                  <span className="font-black uppercase italic text-xs block text-slate-900">{post.author}</span>
                  <Badge className="bg-accent/10 text-accent border-none text-[7px] font-black uppercase px-2 py-0.5">{post.role}</Badge>
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed italic border-l-2 border-accent/30 pl-4">"{post.content}"</p>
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
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-1">
        <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]">
          <Shield className="h-3.5 w-3.5" />
          High Command Terminal
        </div>
        <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Leadership Hub</h2>
        <p className="text-muted-foreground text-xs font-medium leading-relaxed max-w-2xl">
          Identifying, equipping, and deploying people into their God-given purpose and assignment.
        </p>
      </header>

      <div className="px-1">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10">
          <TabsList className="bg-slate-100 p-1 rounded-[1.5rem] h-12 w-full flex">
            <TabsTrigger value="overview" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Overview</TabsTrigger>
            <TabsTrigger value="structure" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Structure</TabsTrigger>
            <TabsTrigger value="briefings" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Boardroom</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-10 animate-fade-in">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {PRINCIPLES.map((p) => (
                <Card key={p.id} className="rounded-[2rem] border-none bg-[#0b0e14] text-white p-5 shadow-xl relative overflow-hidden group border-t-2 border-accent/20">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><p.icon className="h-10 w-10" /></div>
                  <div className="relative z-10 space-y-3">
                    <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center shadow-lg", p.color)}><p.icon className="h-5 w-5 text-white" /></div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-black uppercase italic leading-none">{p.title}</h4>
                      <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">{p.description}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-7 space-y-8">
                <div className="flex items-center gap-3 px-1">
                  <Network className="h-4 w-4 text-accent" />
                  <h3 className="text-lg font-black uppercase italic">Tactical Sectors</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { title: "Meeting Protocols", href: "/dashboard/leadership/meeting-formats", icon: Layout, desc: "Instructional Briefings" },
                    { title: "Command Calendar", href: "/dashboard/leadership/calendar", icon: Calendar, desc: "Deployment Schedule" },
                    { title: "Global Mentorship", href: "/dashboard/mentorship", icon: Crown, desc: "Mantle Alignment" },
                    { title: "Accountability", href: "/dashboard/leadership/accountability", icon: ShieldCheck, desc: "Oversight Logs" }
                  ].map((sector) => (
                    <Card key={sector.title} className="rounded-[2rem] border-none shadow-sm bg-white hover:bg-slate-50 transition-all cursor-pointer group p-5 border border-slate-100" onClick={() => router.push(sector.href)}>
                      <div className="h-10 w-10 rounded-xl bg-slate-900 flex items-center justify-center text-accent mb-4 group-hover:scale-110 transition-transform shadow-lg">
                        <sector.icon className="h-5 w-5" />
                      </div>
                      <h4 className="font-black uppercase italic text-xs mb-1 text-slate-900">{sector.title}</h4>
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{sector.desc}</p>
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
            <div className="flex items-center gap-3 px-1">
              <Waypoints className="h-4 w-4 text-accent" />
              <h3 className="text-lg font-black uppercase italic">Grid Command Structure</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {STRUCTURE.map((pos) => (
                <Card key={pos.role} className="rounded-[2.5rem] border-none bg-white shadow-xl p-6 group hover:shadow-2xl transition-all border border-slate-100">
                  <div className="flex items-start gap-5">
                    <div className="h-12 w-12 rounded-xl bg-slate-900 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors shrink-0 shadow-lg">
                      <pos.icon className="h-6 w-6" />
                    </div>
                    <div className="space-y-2">
                      <div className="space-y-1">
                        <Badge className="bg-accent/10 text-accent border-none text-[7px] font-black uppercase tracking-widest px-2 py-0.5">{pos.role}</Badge>
                        <h4 className="text-lg font-black uppercase italic leading-none text-slate-900">{pos.title}</h4>
                      </div>
                      <p className="text-xs text-slate-500 font-medium italic leading-relaxed">"{pos.responsibility}"</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="briefings" className="space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-1">
              <div className="space-y-1">
                <h3 className="text-lg font-black uppercase italic flex items-center gap-3">
                  <MonitorPlay className="h-5 w-5 text-accent" />
                  Live Boardroom Signals
                </h3>
              </div>
              {isAdmin && (
                <Button 
                  onClick={() => {
                    const id = `BOARDROOM-${Math.random().toString(36).substring(7).toUpperCase()}`;
                    router.push(`/dashboard/meetings/${id}?title=${encodeURIComponent('Institutional Boardroom')}`, { scroll: false });
                  }} 
                  className="h-10 px-8 bg-primary text-white font-black uppercase rounded-xl shadow-xl text-[10px]"
                >
                  <Plus className="h-4 w-4 mr-2 text-accent" /> Start Boardroom
                </Button>
              )}
            </div>

            {(!liveBriefings || liveBriefings.length === 0) ? (
              <Card className="rounded-[3rem] border-none bg-slate-900 text-white p-12 text-center space-y-6">
                <div className="h-14 w-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
                  <Video className="h-7 w-7 text-slate-700" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-black uppercase italic">Boardroom Clear</h4>
                  <p className="text-slate-500 text-xs font-medium italic">"No active strategic signals detected."</p>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {liveBriefings.map((brief) => (
                  <Card key={brief.id} className="rounded-[2rem] border-none bg-primary text-white p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden border-l-4 border-accent">
                    <div className="flex items-center gap-5 relative z-10 min-w-0 flex-1">
                      <div className="h-14 w-14 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center relative shrink-0">
                        <MonitorPlay className="h-7 w-7 text-white" />
                        <div className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-red-500 rounded-full border-2 border-primary animate-ping" />
                      </div>
                      <div className="space-y-1 min-w-0 flex-1">
                        <h4 className="text-lg font-black uppercase italic leading-none truncate">{brief.name} Briefing</h4>
                        <p className="text-[8px] font-bold text-white/50 uppercase tracking-widest">Sector {brief.city}</p>
                      </div>
                    </div>
                    <Button onClick={() => router.push(`/dashboard/meetings/${brief.id}?title=${encodeURIComponent(brief.name)}`, { scroll: false })} className="h-10 px-8 bg-white text-primary font-black uppercase text-[10px] rounded-xl shadow-xl w-full md:w-auto hover:bg-accent hover:text-white transition-all">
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
