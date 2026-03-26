
"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Radio, 
  Video, 
  ChevronRight, 
  ArrowRight, 
  Users, 
  BookOpen, 
  Zap, 
  Clock, 
  Sparkles, 
  Tv, 
  Network, 
  GraduationCap, 
  Calendar as CalendarIcon,
  Shield,
  TrendingUp,
  Loader2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { 
  collection, 
  doc, 
  query, 
  orderBy, 
  where,
  limit
} from "firebase/firestore";
import { useResponsive } from "@/hooks/use-responsive";
import { cn } from "@/lib/utils";

function LiveHubSignals() {
  const firestore = useFirestore();
  const router = useRouter();
  
  const liveHubsQuery = useMemoFirebase(() => 
    query(collection(firestore, "hubs"), where("isLive", "==", true)),
    [firestore]
  );
  const { data: liveHubs } = useCollection(liveHubsQuery);

  if (!liveHubs || liveHubs.length === 0) return null;

  return (
    <div className="space-y-6 mb-12 px-2">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3 text-primary font-black uppercase tracking-[0.2em] text-[10px]">
          <Radio className="h-4 w-4 animate-pulse" />
          Active Hub Signals
        </div>
        <Badge className="bg-red-600 text-white text-[8px] font-black uppercase animate-pulse border-none px-4 py-1">Live Grid</Badge>
      </div>
      
      <div className="grid grid-cols-1 gap-6">
        {liveHubs.map((hub) => (
          <Card key={hub.id} className="rounded-[2.5rem] border-none bg-primary text-white shadow-2xl overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Radio className="h-24 w-24" />
            </div>
            <CardContent className="p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
              <div className="flex items-center gap-6 min-w-0 w-full flex-1">
                <div className="h-20 w-20 rounded-[1.8rem] bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center relative shrink-0 shadow-lg">
                  <Video className="h-10 w-10 text-white" />
                  <div className="absolute -top-1.5 -right-1.5 h-5 w-5 bg-red-500 rounded-full border-2 border-primary animate-ping" />
                </div>
                <div className="space-y-2 min-w-0 flex-1">
                  <h4 className="text-2xl font-black uppercase italic leading-none truncate">{hub.name}</h4>
                  <div className="flex items-center gap-4 text-[11px] font-bold text-white/60 uppercase truncate">
                    <span className="flex items-center gap-2 shrink-0"><Users className="h-4 w-4" /> {hub.membersCount || 1} Citizens</span>
                    <span>•</span>
                    <span className="truncate">{hub.city} Sector</span>
                  </div>
                </div>
              </div>
              <Button 
                onClick={() => router.push(`/dashboard/meetings/${hub.onlineMeetingId || hub.id}?title=${encodeURIComponent(hub.name + ' Briefing')}`, { scroll: false })}
                className="w-full md:w-auto h-16 px-10 bg-white text-primary font-black uppercase text-[11px] rounded-2xl shadow-2xl hover:bg-slate-100 shrink-0"
              >
                Join Briefing
                <ChevronRight className="h-5 w-5 ml-2" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { isMobile } = useResponsive();

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const activeProgressQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "progress"), where("userId", "==", user.uid), where("isCompleted", "==", false), limit(1)) : null,
    [firestore, user]
  );
  const { data: activeProgress } = useCollection(activeProgressQuery);

  const eventsQuery = useMemoFirebase(() => 
    query(collection(firestore, "calendar_events"), orderBy("date", "asc"), limit(3)),
    [firestore]
  );
  const { data: events } = useCollection(eventsQuery);

  const currentDisplayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen";

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-20">
      <header className="flex flex-col gap-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black tracking-[0.2em] text-[11px] uppercase">
          <Sparkles className="h-4 w-4" />
          Welcome back, {currentDisplayName.split(' ')[0]} 👋
        </div>
        <h2 className={cn("font-black italic uppercase leading-none text-slate-900", isMobile ? "text-4xl" : "text-6xl")}>
          Command Terminal
        </h2>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">Your centralized oversight for Hub operations and institutional growth.</p>
      </header>

      {/* QUICK ACTIONS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-2">
        <Card 
          className="rounded-[2.2rem] border-none bg-red-600 text-white p-8 shadow-xl hover:scale-[1.03] transition-all cursor-pointer overflow-hidden relative"
          onClick={() => router.push('/dashboard/meetings')}
        >
          <div className="absolute -right-6 -top-6 opacity-15"><Radio className="h-28 w-28" /></div>
          <div className="flex flex-col gap-6 relative z-10">
            <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center">
              <Radio className={cn(isMobile ? "h-6 w-6" : "h-8 w-8")} />
            </div>
            <span className={cn("font-black uppercase italic leading-none truncate", isMobile ? "text-sm" : "text-lg")}>Join Live Service</span>
          </div>
        </Card>
        <Card 
          className="rounded-[2.2rem] border-none bg-blue-600 text-white p-8 shadow-xl hover:scale-[1.03] transition-all cursor-pointer overflow-hidden relative"
          onClick={() => window.open('https://royallifetelevision.online.church/', '_blank')}
        >
          <div className="absolute -right-6 -top-6 opacity-15"><Tv className="h-28 w-28" /></div>
          <div className="flex flex-col gap-6 relative z-10">
            <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center">
              <Tv className={cn(isMobile ? "h-6 w-6" : "h-8 w-8")} />
            </div>
            <span className={cn("font-black uppercase italic leading-none truncate", isMobile ? "text-sm" : "text-lg")}>Watch Royal Life TV</span>
          </div>
        </Card>
        <Card 
          className="rounded-[2.2rem] border-none bg-emerald-600 text-white p-8 shadow-xl hover:scale-[1.03] transition-all cursor-pointer overflow-hidden relative"
          onClick={() => router.push('/dashboard/communities')}
        >
          <div className="absolute -right-6 -top-6 opacity-15"><Network className="h-28 w-28" /></div>
          <div className="flex flex-col gap-6 relative z-10">
            <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center">
              <Network className={cn(isMobile ? "h-6 w-6" : "h-8 w-8")} />
            </div>
            <span className={cn("font-black uppercase italic leading-none truncate", isMobile ? "text-sm" : "text-lg")}>Open Community</span>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-2">
        <div className="lg:col-span-8 space-y-10">
          <LiveHubSignals />

          {/* GROWTH SUMMARY */}
          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative p-10 md:p-16">
            <div className="absolute top-0 right-0 p-12 opacity-5">
              <TrendingUp className="h-64 w-64" />
            </div>
            <div className="relative z-10 space-y-10">
              <div className="space-y-3">
                <Badge className="bg-primary/20 text-primary border-none px-5 py-1.5 font-black text-[11px] uppercase tracking-widest rounded-full">Growth Profile</Badge>
                <h3 className="text-4xl md:text-6xl font-black uppercase italic leading-none">Maturity Index</h3>
              </div>
              <p className="text-slate-400 text-xl font-medium italic max-w-xl leading-relaxed">
                "Monitor your spiritual ascent through institutional protocols and territorial assignments."
              </p>
              <Button 
                onClick={() => router.push('/dashboard/growth')}
                className="h-16 px-12 bg-white text-black font-black uppercase text-[11px] rounded-2xl shadow-2xl hover:bg-slate-100 transition-transform active:scale-95"
              >
                View Full Metrics <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </Card>

          {/* QUICK DASHBOARD WIDGETS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="rounded-[2.5rem] border-none bg-white shadow-2xl p-10 space-y-8 overflow-hidden relative group">
              <div className="absolute -right-6 -top-6 opacity-5 group-hover:scale-110 transition-transform"><GraduationCap className="h-32 w-32" /></div>
              <h3 className="text-2xl font-black uppercase italic flex items-center gap-4 relative z-10">
                <BookOpen className="h-6 w-6 text-primary" />
                Academy Status
              </h3>
              <div className="space-y-6 relative z-10">
                <div className="space-y-3">
                  <p className="text-base font-black uppercase italic truncate">
                    {activeProgress?.[0]?.courseTitle || "No Active Mandate"}
                  </p>
                  <div className="flex justify-between text-[11px] font-bold text-slate-500 uppercase">
                    <span>Protocol Progress</span>
                    <span className="text-primary font-black">
                      {activeProgress?.[0] ? "SYNCING" : "IDLE"}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className={cn("h-full bg-primary", activeProgress?.[0] ? "animate-pulse w-[40%]" : "w-0")} />
                  </div>
                </div>
                <Button 
                  onClick={() => router.push('/dashboard/academy')}
                  variant="outline"
                  className="w-full h-14 rounded-2xl font-black uppercase text-[11px] border-2 shadow-sm"
                >
                  Enter Institute <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </Card>

            <Card className="rounded-[2.5rem] border-none bg-white shadow-2xl p-10 space-y-8 overflow-hidden relative group">
              <div className="absolute -right-6 -top-6 opacity-5 group-hover:scale-110 transition-transform"><Shield className="h-32 w-32" /></div>
              <h3 className="text-2xl font-black uppercase italic flex items-center gap-4 relative z-10">
                <Zap className="h-6 w-6 text-primary" />
                Grid Access
              </h3>
              <div className="space-y-6 relative z-10">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl">
                    <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    <span className="text-[11px] font-black uppercase text-slate-600">Clearance: {profile?.roleId || "Member"}</span>
                  </div>
                  <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl">
                    <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    <span className="text-[11px] font-black uppercase text-slate-600">Sector Alignment: {profile?.hubId || "Global"}</span>
                  </div>
                </div>
                <Button 
                  onClick={() => router.push('/dashboard/profile')}
                  variant="outline"
                  className="w-full h-14 rounded-2xl font-black uppercase text-[11px] border-2 shadow-sm"
                >
                  Manage Dossier
                </Button>
              </div>
            </Card>
          </div>
        </div>

        {/* SIDEBAR WIDGETS */}
        <div className="lg:col-span-4 space-y-10">
          {/* EVENTS WIDGET */}
          <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-2xl p-10 space-y-8 border border-white/5">
            <h3 className="text-2xl font-black uppercase italic flex items-center gap-4">
              <CalendarIcon className="h-6 w-6 text-primary" />
              Grid Schedule
            </h3>
            <div className="space-y-5">
              {!events || events.length === 0 ? (
                <p className="text-[11px] font-black uppercase text-slate-500 italic">No scheduled signals.</p>
              ) : events.map(event => (
                <div key={event.id} className="p-5 rounded-2xl bg-white/5 border border-white/5 group hover:border-primary/40 transition-all cursor-pointer">
                  <span className="text-[9px] font-black text-primary uppercase block mb-2 tracking-widest">{new Date(event.date).toLocaleDateString('en-US', { weekday: 'long' })}</span>
                  <p className="text-base font-black uppercase italic truncate text-white">{event.title}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase mt-1.5">Global Protocol</p>
                </div>
              ))}
            </div>
            <Button variant="ghost" onClick={() => router.push('/dashboard/leadership/calendar')} className="w-full h-12 rounded-xl text-[10px] font-black uppercase text-slate-500 hover:text-primary hover:bg-white/5">
              Full Schedule <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </Card>

          {/* FEED PREVIEW REDIRECT */}
          <Card className="rounded-[2.5rem] border-none bg-primary text-white shadow-2xl p-10 space-y-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-15 group-hover:scale-110 transition-transform">
              <Network className="h-24 w-24" />
            </div>
            <div className="relative z-10 space-y-6">
              <h3 className="text-2xl font-black uppercase italic leading-tight">Citizen Feed</h3>
              <p className="text-white/70 text-sm font-medium leading-relaxed italic">
                "Coordinate with other citizens and view the latest tactical reports from the grid."
              </p>
              <Button 
                onClick={() => router.push('/dashboard/feed')}
                className="w-full h-14 bg-white text-black font-black uppercase text-[11px] rounded-2xl shadow-2xl hover:bg-slate-100 transition-transform active:scale-95"
              >
                Open Social Feed <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
