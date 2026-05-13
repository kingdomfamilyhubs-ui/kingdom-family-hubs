
"use client";

import React, { useState, useEffect } from "react";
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
  Loader2,
  Target,
  Crown,
  ShoppingBag,
  Library,
  Gamepad2,
  Book,
  MonitorPlay,
  Signal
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
import { AFFIRMATIONS } from "@/lib/affirmations";

function AffirmationWidget() {
  const router = useRouter();
  const [affirmation, setAffirmation] = useState<any>(null);

  useEffect(() => {
    const random = AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)];
    setAffirmation(random);
  }, []);

  if (!affirmation) return null;

  return (
    <Card 
      className="rounded-[2rem] border-none bg-gradient-to-br from-[#0b0e14] via-[#1a1a1a] to-[#0b0e14] text-white p-8 shadow-2xl relative overflow-hidden group cursor-pointer mb-10 border-t-2 border-accent/20"
      onClick={() => router.push('/dashboard/affirmations')}
    >
      <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
        <Crown className="h-20 w-20 text-accent" />
      </div>
      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-4 text-center md:text-left flex-1 min-w-0 w-full">
          <div className="flex items-center justify-center md:justify-start gap-3">
            <Sparkles className="h-4 w-4 text-accent animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-accent">Affirmation of the Moment</span>
          </div>
          <h3 className="text-2xl md:text-4xl font-black uppercase italic leading-none truncate max-w-full drop-shadow-lg">
            {affirmation.text}
          </h3>
          <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{affirmation.reference}</p>
        </div>
        <Button className="h-12 px-8 bg-white text-black font-black uppercase text-[10px] rounded-xl shrink-0 group-hover:bg-accent group-hover:text-white transition-all shadow-xl">
          Enter Realm <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}

function GlobalBroadcastPreview() {
  const firestore = useFirestore();
  const router = useRouter();
  
  const sessionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), orderBy("createdAt", "desc"), limit(10)),
    [firestore]
  );
  const { data: allSessions } = useCollection(sessionsQuery);
  
  // Dashboard preview only shows GLOBAL signals
  const liveSession = (allSessions || []).find(s => s.status === "LIVE" && (s.targetNetwork === "GLOBAL" || !s.targetNetwork));

  if (!liveSession) return null;

  return (
    <Card className="rounded-[2rem] border-none bg-red-600 text-white shadow-2xl overflow-hidden relative group mb-10 animate-in slide-in-from-top-4 duration-700">
      <div className="absolute top-0 right-0 p-8 opacity-10">
        <MonitorPlay className="h-24 w-24 animate-pulse" />
      </div>
      <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
        <div className="flex items-center gap-6 min-w-0 flex-1">
          <div className="h-16 w-16 rounded-2xl bg-white/20 backdrop-blur-xl border border-white/20 flex items-center justify-center relative shrink-0">
            <Signal className="h-8 w-8 text-white" />
            <div className="absolute -top-1 -right-1 h-4 w-4 bg-white rounded-full border-2 border-red-600 animate-ping" />
          </div>
          <div className="space-y-1 min-w-0 flex-1">
            <Badge className="bg-white text-red-600 border-none text-[8px] font-black uppercase tracking-[0.3em] px-3 py-1 mb-2">Live Global Transmission</Badge>
            <h4 className="text-2xl font-black uppercase italic leading-none truncate">{liveSession.title}</h4>
            <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest flex items-center gap-2">
              <Users className="h-3 w-3" /> {liveSession.viewerCount || 0} Citizens Synchronized
            </p>
          </div>
        </div>
        <Button 
          onClick={() => router.push('/dashboard/live')}
          className="w-full md:w-auto h-14 px-10 bg-white text-red-600 font-black uppercase text-[11px] rounded-2xl shadow-xl hover:bg-slate-100 transition-all hover:scale-105 active:scale-95"
        >
          Watch Signal Now <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}

function LiveHubStreams() {
  const firestore = useFirestore();
  const router = useRouter();
  
  const liveHubsQuery = useMemoFirebase(() => 
    query(collection(firestore, "hubs"), where("isLive", "==", true)),
    [firestore]
  );
  const { data: liveHubs } = useCollection(liveHubsQuery);

  if (!liveHubs || liveHubs.length === 0) return null;

  return (
    <div className="space-y-4 mb-10 px-1">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]">
          <Radio className="h-3.5 w-3.5 animate-pulse" />
          Live Hub Broadcasts
        </div>
        <Badge className="bg-red-600 text-white text-[7px] font-black uppercase animate-pulse border-none px-3 py-0.5">Live Now</Badge>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        {liveHubs.map((hub) => (
          <Card key={hub.id} className="rounded-[1.8rem] border-none bg-primary text-white shadow-xl overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-6 opacity-5">
              <Radio className="h-16 w-16" />
            </div>
            <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
              <div className="flex items-center gap-5 min-w-0 w-full flex-1">
                <div className="h-14 w-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center relative shrink-0">
                  <Video className="h-7 w-7 text-white" />
                  <div className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-red-500 rounded-full border-2 border-primary animate-ping" />
                </div>
                <div className="space-y-1 min-w-0 flex-1">
                  <h4 className="text-xl font-black uppercase italic leading-none truncate">{hub.name}</h4>
                  <div className="flex items-center gap-3 text-[9px] font-bold text-white/50 uppercase truncate">
                    <span className="flex items-center gap-1.5 shrink-0"><Users className="h-3 w-3" /> {hub.membersCount || 1} Members</span>
                    <span>•</span>
                    <span className="truncate">{hub.city} Location</span>
                  </div>
                </div>
              </div>
              <Button 
                onClick={() => router.push(`/dashboard/meetings/${hub.onlineMeetingId || hub.id}?title=${encodeURIComponent(hub.name + ' Meeting')}`, { scroll: false })}
                className="w-full md:w-auto h-11 px-8 bg-accent text-white font-black uppercase text-[10px] rounded-xl hover:brightness-110"
              >
                Join Meeting
                <ChevronRight className="h-4 w-4 ml-1.5" />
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

  const currentDisplayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Member";

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-16">
      <header className="flex flex-col gap-3 px-1">
        <div className="flex items-center gap-2 text-accent font-black tracking-widest text-[9px] uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          Welcome back, {currentDisplayName.split(' ')[0]}
        </div>
        <h2 className={cn("font-black italic uppercase leading-none text-slate-900 tracking-tight", isMobile ? "text-3xl" : "text-5xl")}>
          Dashboard
        </h2>
        <p className="text-muted-foreground text-xs font-medium leading-relaxed max-xl italic">Manage your community activities and track your progress here.</p>
      </header>

      {/* QUICK ACTIONS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 px-1">
        <Card 
          className="rounded-2xl border-none bg-primary text-white p-6 shadow-lg hover:scale-[1.02] transition-all cursor-pointer overflow-hidden relative group"
          onClick={() => router.push('/dashboard/bible')}
        >
          <div className="absolute -right-4 -top-4 opacity-10 group-hover:opacity-20 transition-all"><Book className="h-20 w-20" /></div>
          <div className="flex flex-col gap-4 relative z-10">
            <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Book className="h-5 w-5" />
            </div>
            <span className="font-black uppercase italic text-[11px] leading-none truncate">Spirit Life Bible</span>
          </div>
        </Card>
        <Card 
          className="rounded-2xl border-none bg-red-600 text-white p-6 shadow-lg hover:scale-[1.02] transition-all cursor-pointer overflow-hidden relative group"
          onClick={() => router.push('/dashboard/live')}
        >
          <div className="absolute -right-4 -top-4 opacity-10 group-hover:opacity-20 transition-all"><Radio className="h-20 w-20" /></div>
          <div className="flex flex-col gap-4 relative z-10">
            <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Radio className="h-5 w-5" />
            </div>
            <span className="font-black uppercase italic text-[11px] leading-none truncate">Live Service</span>
          </div>
        </Card>
        <Card 
          className="rounded-2xl border-none bg-blue-700 text-white p-6 shadow-lg hover:scale-[1.02] transition-all cursor-pointer overflow-hidden relative group"
          onClick={() => router.push('/dashboard/tv')}
        >
          <div className="absolute -right-4 -top-4 opacity-10 group-hover:opacity-20 transition-all"><Tv className="h-20 w-20" /></div>
          <div className="flex flex-col gap-4 relative z-10">
            <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Tv className="h-5 w-5" />
            </div>
            <span className="font-black uppercase italic text-[11px] leading-none truncate">Royal Life TV</span>
          </div>
        </Card>
        <Card 
          className="rounded-2xl border-none bg-emerald-600 text-white p-6 shadow-lg hover:scale-[1.02] transition-all cursor-pointer overflow-hidden relative group"
          onClick={() => router.push('/dashboard/store')}
        >
          <div className="absolute -right-4 -top-4 opacity-10 group-hover:opacity-20 transition-all"><ShoppingBag className="h-20 w-20" /></div>
          <div className="flex flex-col gap-4 relative z-10">
            <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <span className="font-black uppercase italic text-[11px] leading-none truncate">Digital Store</span>
          </div>
        </Card>
        <Card 
          className="rounded-2xl border-none bg-indigo-600 text-white p-6 shadow-lg hover:scale-[1.02] transition-all cursor-pointer overflow-hidden relative group"
          onClick={() => router.push('/dashboard/library')}
        >
          <div className="absolute -right-4 -top-4 opacity-10 group-hover:opacity-20 transition-all"><Library className="h-20 w-20" /></div>
          <div className="flex flex-col gap-4 relative z-10">
            <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Library className="h-5 w-5" />
            </div>
            <span className="font-black uppercase italic text-[11px] leading-none truncate">Global Library</span>
          </div>
        </Card>
        <Card 
          className="rounded-2xl border-none bg-accent text-white p-6 shadow-lg hover:scale-[1.02] transition-all cursor-pointer overflow-hidden relative group"
          onClick={() => router.push('/dashboard/communities')}
        >
          <div className="absolute -right-4 -top-4 opacity-10 group-hover:opacity-20 transition-all"><Network className="h-20 w-20" /></div>
          <div className="flex flex-col gap-4 relative z-10">
            <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Network className="h-5 w-5" />
            </div>
            <span className="font-black uppercase italic text-[11px] leading-none truncate">Groups</span>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-1">
        <div className="lg:col-span-8 space-y-8">
          <GlobalBroadcastPreview />
          <AffirmationWidget />
          <LiveHubStreams />

          {/* GROWTH SUMMARY */}
          <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-xl overflow-hidden relative p-8 md:p-12 border border-accent/10">
            <div className="absolute top-0 right-0 p-10 opacity-5">
              <TrendingUp className="h-48 w-48 text-accent" />
            </div>
            <div className="relative z-10 space-y-8">
              <div className="space-y-2">
                <Badge className="bg-accent/20 text-accent border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full">My Progress</Badge>
                <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Spiritual Growth</h3>
              </div>
              <p className="text-slate-400 text-sm md:text-base font-medium italic max-w-lg leading-relaxed">
                "Track your spiritual journey through Academy courses and community participation."
              </p>
              <Button 
                onClick={() => router.push('/dashboard/growth')}
                className="h-11 px-10 bg-accent text-white font-black uppercase text-[10px] rounded-xl shadow-xl hover:brightness-110 transition-all"
              >
                View Full Profile <ChevronRight className="ml-1.5 h-4 w-4" />
              </Button>
            </div>
          </Card>

          {/* QUICK DASHBOARD WIDGETS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="rounded-[2rem] border-none bg-white shadow-xl p-8 space-y-6 overflow-hidden relative group border-t-4 border-accent">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform"><GraduationCap className="h-24 w-24" /></div>
              <h3 className="text-lg font-black uppercase italic flex items-center gap-3 relative z-10">
                <BookOpen className="h-5 w-5 text-accent" />
                Academy Status
              </h3>
              <div className="space-y-4 relative z-10">
                <div className="space-y-2">
                  <p className="text-xs font-black uppercase italic truncate text-slate-600">
                    {activeProgress?.[0]?.courseTitle || "No Active Course"}
                  </p>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className={cn("h-full bg-accent", activeProgress?.[0] ? "animate-pulse w-[40%]" : "w-0")} />
                  </div>
                </div>
                <Button 
                  onClick={() => router.push('/dashboard/academy')}
                  variant="outline"
                  className="w-full h-10 rounded-xl font-bold uppercase text-[9px] border-2"
                >
                  Enter Academy <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                </Button>
              </div>
            </Card>

            <Card className="rounded-[2rem] border-none bg-white shadow-xl p-8 space-y-6 overflow-hidden relative group border-t-4 border-accent">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform"><Target className="h-24 w-24" /></div>
              <h3 className="text-lg font-black uppercase italic flex items-center gap-3 relative z-10">
                <Target className="h-5 w-5 text-accent" />
                Our Vision
              </h3>
              <div className="space-y-4 relative z-10">
                <p className="text-[11px] text-slate-500 font-medium italic leading-relaxed line-clamp-3">
                  "Helping believers discover their identity in Christ and find their God-given purpose on earth."
                </p>
                <Button 
                  onClick={() => router.push('/dashboard/mandate')}
                  variant="outline"
                  className="w-full h-10 rounded-xl font-bold uppercase text-[9px] border-2"
                >
                  Explore Vision <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                </Button>
              </div>
            </Card>
          </div>
        </div>

        {/* SIDEBAR WIDGETS */}
        <div className="lg:col-span-4 space-y-8">
          {/* EVENTS WIDGET */}
          <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white shadow-xl p-8 space-y-6 border border-white/5">
            <h3 className="text-lg font-black uppercase italic flex items-center gap-3">
              <CalendarIcon className="h-5 w-5 text-accent" />
              Calendar
            </h3>
            <div className="space-y-4">
              {!events || events.length === 0 ? (
                <p className="text-[10px] font-bold uppercase text-slate-500 italic">No upcoming events.</p>
              ) : events.map(event => (
                <div key={event.id} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-accent/30 transition-all cursor-pointer group" onClick={() => router.push('/dashboard/leadership/calendar')}>
                  <span className="text-[8px] font-black text-accent uppercase block mb-1.5 tracking-widest">{new Date(event.date).toLocaleDateString('en-US', { weekday: 'long' })}</span>
                  <p className="text-xs font-black uppercase italic truncate text-white group-hover:text-accent transition-colors">{event.title}</p>
                </div>
              ))}
            </div>
            <Button variant="ghost" onClick={() => router.push('/dashboard/leadership/calendar')} className="w-full h-10 rounded-xl text-[9px] font-black uppercase text-slate-500 hover:text-accent hover:bg-white/5">
              Full Schedule <ChevronRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </Card>

          {/* FEED PREVIEW REDIRECT */}
          <Card className="rounded-[2rem] border-none bg-primary text-white shadow-xl p-8 space-y-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
              <Network className="h-20 w-20 text-accent" />
            </div>
            <div className="relative z-10 space-y-4">
              <h3 className="text-lg font-black uppercase italic leading-tight">Community Feed</h3>
              <p className="text-white/60 text-[11px] font-medium leading-relaxed italic">
                Connect with fellow members and see the latest updates from the church.
              </p>
              <Button 
                onClick={() => router.push('/dashboard/feed')}
                className="w-full h-11 bg-white text-primary font-black uppercase text-[10px] rounded-xl shadow-xl hover:bg-accent hover:text-white transition-all"
              >
                Go to Feed
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
