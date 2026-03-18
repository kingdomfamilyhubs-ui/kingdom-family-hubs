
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
  TrendingUp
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
    <div className="space-y-4 mb-10 px-2">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.2em] text-[10px]">
          <Radio className="h-3 w-3 animate-pulse" />
          Active Hub Signals
        </div>
        <Badge className="bg-red-600 text-white text-[8px] font-black uppercase animate-pulse border-none">Live Grid</Badge>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        {liveHubs.map((hub) => (
          <Card key={hub.id} className="rounded-[2rem] border-none bg-primary text-white shadow-xl overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Radio className="h-20 w-20" />
            </div>
            <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
              <div className="flex items-center gap-5 min-w-0 w-full flex-1">
                <div className="h-16 w-16 rounded-[1.5rem] bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center relative shrink-0">
                  <Video className="h-8 w-8 text-white" />
                  <div className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full border-2 border-primary animate-ping" />
                </div>
                <div className="space-y-1 min-w-0 flex-1">
                  <h4 className="text-xl font-black uppercase italic leading-none truncate">{hub.name}</h4>
                  <div className="flex items-center gap-3 text-[10px] font-bold text-white/60 uppercase truncate">
                    <span className="flex items-center gap-1 shrink-0"><Users className="h-3 w-3" /> {hub.membersCount || 1}</span>
                    <span>•</span>
                    <span className="truncate">{hub.city} Sector</span>
                  </div>
                </div>
              </div>
              <Button 
                onClick={() => router.push(`/dashboard/meetings/${hub.onlineMeetingId || hub.id}?title=${encodeURIComponent(hub.name + ' Briefing')}`, { scroll: false })}
                className="w-full md:w-auto h-14 px-8 bg-white text-primary font-black uppercase text-[10px] rounded-2xl shadow-2xl hover:bg-slate-100 shrink-0"
              >
                Join Briefing
                <ChevronRight className="h-4 w-4 ml-2" />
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

  const eventsQuery = useMemoFirebase(() => 
    query(collection(firestore, "calendar_events"), orderBy("date", "asc"), limit(3)),
    [firestore]
  );
  const { data: events } = useCollection(eventsQuery);

  const currentDisplayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen";

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden">
      <header className="flex flex-col gap-2 px-2">
        <div className="flex items-center gap-2 text-primary font-black tracking-[0.2em] text-[10px] uppercase">
          <Sparkles className="h-3 w-3" />
          Welcome back, {currentDisplayName.split(' ')[0]} 👋
        </div>
        <h2 className={cn("font-black italic uppercase leading-none text-slate-900", isMobile ? "text-3xl" : "text-4xl")}>
          Command Terminal
        </h2>
        <p className="text-muted-foreground text-xs font-medium">Your centralized oversight for Hub operations and growth.</p>
      </header>

      {/* QUICK ACTIONS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-2">
        <Card 
          className="rounded-2xl border-none bg-red-600 text-white p-6 shadow-lg hover:scale-[1.02] transition-all cursor-pointer overflow-hidden relative"
          onClick={() => router.push('/dashboard/meetings')}
        >
          <div className="absolute -right-4 -top-4 opacity-10"><Radio className="h-20 w-20" /></div>
          <div className="flex flex-col gap-4 relative z-10">
            <Radio className={cn(isMobile ? "h-5 w-5" : "h-6 w-6")} />
            <span className={cn("font-black uppercase italic leading-none truncate", isMobile ? "text-xs" : "text-sm")}>Join Live Service</span>
          </div>
        </Card>
        <Card 
          className="rounded-2xl border-none bg-blue-600 text-white p-6 shadow-lg hover:scale-[1.02] transition-all cursor-pointer overflow-hidden relative"
          onClick={() => window.open('https://royallifetelevision.online.church/', '_blank')}
        >
          <div className="absolute -right-4 -top-4 opacity-10"><Tv className="h-20 w-20" /></div>
          <div className="flex flex-col gap-4 relative z-10">
            <Tv className={cn(isMobile ? "h-5 w-5" : "h-6 w-6")} />
            <span className={cn("font-black uppercase italic leading-none truncate", isMobile ? "text-xs" : "text-sm")}>Watch Royal Life TV</span>
          </div>
        </Card>
        <Card 
          className="rounded-2xl border-none bg-emerald-600 text-white p-6 shadow-lg hover:scale-[1.02] transition-all cursor-pointer overflow-hidden relative"
          onClick={() => router.push('/dashboard/communities')}
        >
          <div className="absolute -right-4 -top-4 opacity-10"><Network className="h-20 w-20" /></div>
          <div className="flex flex-col gap-4 relative z-10">
            <Network className={cn(isMobile ? "h-5 w-5" : "h-6 w-6")} />
            <span className={cn("font-black uppercase italic leading-none truncate", isMobile ? "text-xs" : "text-sm")}>Open Community</span>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-2">
        <div className="lg:col-span-8 space-y-8">
          <LiveHubSignals />

          {/* GROWTH SUMMARY */}
          <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative p-8 md:p-12">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <TrendingUp className="h-48 w-48" />
            </div>
            <div className="relative z-10 space-y-8">
              <div className="space-y-2">
                <Badge className="bg-primary/20 text-primary border-none px-4 py-1 font-black text-[10px] uppercase tracking-widest rounded-full">Growth Profile</Badge>
                <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Maturity Index</h3>
              </div>
              <p className="text-slate-400 text-lg font-medium italic max-w-xl">
                "Monitor your spiritual ascent through institutional protocols and territorial assignments."
              </p>
              <Button 
                onClick={() => router.push('/dashboard/growth')}
                className="h-14 px-10 bg-white text-black font-black uppercase text-[10px] rounded-2xl shadow-2xl hover:bg-slate-100"
              >
                View Full Metrics <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </Card>

          {/* QUICK DASHBOARD WIDGETS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="rounded-[2rem] border-none bg-white shadow-xl p-8 space-y-6 overflow-hidden relative group">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform"><GraduationCap className="h-24 w-24" /></div>
              <h3 className="text-xl font-black uppercase italic flex items-center gap-3 relative z-10">
                <BookOpen className="h-5 w-5 text-primary" />
                Academy Status
              </h3>
              <div className="space-y-4 relative z-10">
                <div className="space-y-2">
                  <p className="text-sm font-black uppercase italic truncate">Active Mandate</p>
                  <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase">
                    <span>Protocol Progress</span>
                    <span className="text-primary">SYNCING</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary animate-pulse w-[40%]" />
                  </div>
                </div>
                <Button 
                  onClick={() => router.push('/dashboard/academy')}
                  variant="outline"
                  className="w-full h-12 rounded-xl font-black uppercase text-[10px] border-2"
                >
                  Enter Institute <ArrowRight className="h-3.5 w-3.5 ml-2" />
                </Button>
              </div>
            </Card>

            <Card className="rounded-[2rem] border-none bg-white shadow-xl p-8 space-y-6 overflow-hidden relative group">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform"><Shield className="h-24 w-24" /></div>
              <h3 className="text-xl font-black uppercase italic flex items-center gap-3 relative z-10">
                <Zap className="h-5 w-5 text-primary" />
                Grid Access
              </h3>
              <div className="space-y-4 relative z-10">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="text-[10px] font-black uppercase text-slate-500">Security Clearance: {profile?.roleId || "Member"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="text-[10px] font-black uppercase text-slate-500">Sector Alignment: {profile?.hubId || "Global"}</span>
                  </div>
                </div>
                <Button 
                  onClick={() => router.push('/dashboard/profile')}
                  variant="outline"
                  className="w-full h-12 rounded-xl font-black uppercase text-[10px] border-2"
                >
                  Manage Dossier
                </Button>
              </div>
            </Card>
          </div>
        </div>

        {/* SIDEBAR WIDGETS */}
        <div className="lg:col-span-4 space-y-8">
          {/* EVENTS WIDGET */}
          <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white shadow-xl p-8 space-y-6 border border-white/5">
            <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
              <CalendarIcon className="h-5 w-5 text-primary" />
              Upcoming Events
            </h3>
            <div className="space-y-4">
              {events?.length === 0 ? (
                <p className="text-[10px] font-black uppercase text-slate-500 italic">No scheduled signals.</p>
              ) : events?.map(event => (
                <div key={event.id} className="p-4 rounded-xl bg-white/5 border border-white/5 group hover:border-primary/20 transition-all">
                  <span className="text-[8px] font-black text-primary uppercase block mb-1">{new Date(event.date).toLocaleDateString('en-US', { weekday: 'long' })}</span>
                  <p className="text-sm font-black uppercase italic truncate text-white">{event.title}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Global Signal</p>
                </div>
              ))}
            </div>
            <Button variant="ghost" onClick={() => router.push('/dashboard/leadership/calendar')} className="w-full text-[9px] font-black uppercase text-slate-500 hover:text-primary">
              Full Schedule <ChevronRight className="h-3 w-3 ml-1" />
            </Button>
          </Card>

          {/* FEED PREVIEW REDIRECT */}
          <Card className="rounded-[2rem] border-none bg-primary text-white shadow-xl p-8 space-y-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <Network className="h-20 w-20" />
            </div>
            <div className="relative z-10 space-y-4">
              <h3 className="text-xl font-black uppercase italic leading-tight">Citizen Feed</h3>
              <p className="text-white/70 text-[10px] font-medium leading-relaxed italic">
                "Coordinate with other citizens and view the latest tactical reports from the grid."
              </p>
              <Button 
                onClick={() => router.push('/dashboard/feed')}
                className="w-full h-12 bg-white text-black font-black uppercase text-[10px] rounded-xl shadow-xl hover:bg-slate-100"
              >
                Open Social Feed <ChevronRight className="h-3.5 w-3.5 ml-2" />
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
