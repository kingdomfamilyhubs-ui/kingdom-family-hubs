/**
 * @fileOverview Institutional Dashboard
 * Orchestrates tactical spheres and high-fidelity widgets.
 * Fully synchronized with Multilingual Dictionary and AI Translation.
 */

"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Radio, 
  ChevronRight, 
  ArrowRight, 
  Users, 
  BookOpen, 
  Zap, 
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
  Signal,
  Sun,
  Moon,
  CloudSun,
  Heart,
  Flame,
  UserPlus,
  ShieldCheck,
  MapPin,
  Headphones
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
import { useTranslation } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";
import { AFFIRMATIONS } from "@/lib/affirmations";
import { AutoTranslate } from "@/components/auto-translate";

function DevotionalWidget() {
  const router = useRouter();
  const firestore = useFirestore();
  const { t } = useTranslation();
  const [slotId, setSlotId] = useState("morning");

  const devotionalsQuery = useMemoFirebase(() => 
    query(collection(firestore, "devotionals")),
    [firestore]
  );
  const { data: allDevs } = useCollection(devotionalsQuery);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 18 || hour < 5) setSlotId("evening");
    else if (hour >= 12) setSlotId("afternoon");
    else setSlotId("morning");
  }, []);

  const currentDev = allDevs?.find(d => d.id === slotId);

  if (!currentDev) return (
    <Card className="rounded-[2.5rem] border-none bg-white p-8 shadow-xl mb-10 border border-slate-100 flex items-center justify-center opacity-30">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </Card>
  );

  return (
    <Card 
      className="rounded-[2.5rem] border-none bg-white p-8 md:p-10 shadow-xl relative overflow-hidden group cursor-pointer mb-10 border border-slate-100"
      onClick={() => router.push('/dashboard/devotional')}
    >
      <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform">
        {slotId === 'morning' ? <Sun className="h-48 w-48" /> : slotId === 'afternoon' ? <CloudSun className="h-48 w-48" /> : <Moon className="h-48 w-48" />}
      </div>
      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-4 flex-1 min-w-0 w-full">
          <div className="flex items-center gap-3">
             <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
               <Zap className="h-5 w-5 fill-current" />
             </div>
             <span className="text-[10px] font-black uppercase tracking-[0.4em] text-accent">{t('daily_devotional')}</span>
          </div>
          <h3 className="text-xl md:text-3xl font-black uppercase italic leading-none text-slate-900 truncate">
            <AutoTranslate>{currentDev.title}</AutoTranslate>
          </h3>
          <p className="text-xs text-slate-500 italic line-clamp-2">
            "<AutoTranslate>{currentDev.message}</AutoTranslate>"
          </p>
        </div>
        <Button className="h-12 px-8 bg-[#0b0e14] text-white font-black uppercase text-[10px] rounded-2xl shrink-0 hover:bg-black transition-all shadow-xl w-full md:w-auto">
          <AutoTranslate>{t('read_more')}</AutoTranslate> <ArrowRight className="ml-2 h-4 w-4 text-primary" />
        </Button>
      </div>
    </Card>
  );
}

function AffirmationWidget() {
  const router = useRouter();
  const { t } = useTranslation();
  const [affirmation, setAffirmation] = useState<any>(null);

  useEffect(() => {
    const random = AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)];
    setAffirmation(random);
  }, []);

  if (!affirmation) return null;

  return (
    <Card 
      className="rounded-[2.5rem] border-none bg-gradient-to-br from-[#0b0e14] via-[#1a1a1a] to-[#0b0e14] text-white p-8 md:p-10 shadow-2xl relative overflow-hidden group cursor-pointer mb-10 border-t-2 border-accent/20"
      onClick={() => router.push('/dashboard/affirmations')}
    >
      <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
        <Crown className="h-20 w-20 text-accent" />
      </div>
      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-4 text-center md:text-left flex-1 min-w-0 w-full">
          <div className="flex items-center justify-center md:justify-start gap-3">
            <Sparkles className="h-4 w-4 text-accent animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-accent">{t('prophetic_decrees')}</span>
          </div>
          <h3 className="text-xl md:text-3xl font-black uppercase italic leading-tight truncate max-w-full drop-shadow-lg">
            <AutoTranslate>{affirmation.text}</AutoTranslate>
          </h3>
          <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{affirmation.reference}</p>
        </div>
        <Button className="h-12 px-10 bg-white text-black font-black uppercase text-[10px] rounded-2xl shrink-0 group-hover:bg-accent group-hover:text-white transition-all shadow-xl shadow-black/20 w-full md:w-auto">
          <AutoTranslate>{t('read_more')}</AutoTranslate> <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}

function GlobalBroadcastPreview() {
  const firestore = useFirestore();
  const router = useRouter();
  const { t } = useTranslation();
  
  const sessionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), orderBy("createdAt", "desc"), limit(10)),
    [firestore]
  );
  const { data: allSessions } = useCollection(sessionsQuery);
  
  const liveSession = (allSessions || []).find(s => s.status === "LIVE" && (s.targetNetwork === "GLOBAL" || !s.targetNetwork));

  if (!liveSession) return null;

  return (
    <Card className="rounded-[2.5rem] border-none bg-red-600 text-white shadow-2xl overflow-hidden relative group mb-10 animate-in slide-in-from-top-4 duration-700">
      <div className="absolute top-0 right-0 p-8 opacity-10">
        <MonitorPlay className="h-24 w-24 animate-pulse" />
      </div>
      <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
        <div className="flex items-center gap-6 min-w-0 flex-1">
          <div className="h-16 w-16 rounded-2xl bg-white/20 backdrop-blur-xl border border-white/20 flex items-center justify-center relative shrink-0">
            <Signal className="h-8 w-8 text-white" />
            <div className="absolute -top-1 -right-1 h-4 w-4 bg-white rounded-full border-2 border-red-600 animate-ping" />
          </div>
          <div className="space-y-1.5 min-w-0 flex-1">
            <Badge className="bg-white text-red-600 border-none text-[8px] font-black uppercase tracking-[0.3em] px-3 py-1 mb-2">Live Service</Badge>
            <h4 className="text-xl md:text-2xl font-black uppercase italic leading-none truncate">
              <AutoTranslate>{liveSession.title}</AutoTranslate>
            </h4>
            <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest flex items-center gap-2">
              <Users className="h-3.5 w-3.5" /> {liveSession.viewerCount || 0} Members online
            </p>
          </div>
        </div>
        <Button 
          onClick={() => router.push('/dashboard/live')}
          className="w-full md:w-auto h-14 px-10 bg-white text-red-600 font-black uppercase text-[10px] rounded-2xl shadow-xl hover:bg-slate-100 transition-all hover:scale-105"
        >
          Watch Now <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { isMobile } = useResponsive();
  const { t, language } = useTranslation();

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

  const SPHERES = [
    {
      title: t('spiritual_life'),
      color: "text-red-500",
      items: [
        { label: "healing_stream", href: "/dashboard/healing", icon: Heart, color: "bg-emerald-600" },
        { label: "prayer_wall", href: "/dashboard/prayer-wall", icon: Flame, color: "bg-red-600" },
        { label: "daily_devotional", href: "/dashboard/devotional", icon: Zap, color: "bg-amber-600" },
        { label: "community_guidelines", href: "/dashboard/guidelines", icon: ShieldCheck, color: "bg-slate-900" },
      ]
    },
    {
      title: t('local_hubs_groups'),
      color: "text-blue-500",
      items: [
        { label: "local_hubs", href: "/dashboard/hubs", icon: MapPin, color: "bg-slate-900" },
        { label: "connect_groups", href: "/dashboard/communities", icon: Network, color: "bg-accent" },
        { label: "prophetic_pods", href: "/dashboard/podcasts", icon: Headphones, color: "bg-indigo-600" },
        { label: "kids_ministry", href: "/dashboard/kids", icon: Gamepad2, color: "bg-emerald-500" },
      ]
    },
    {
      title: t('training_resources'),
      color: "text-emerald-500",
      items: [
        { label: "academy", href: "/dashboard/academy", icon: GraduationCap, color: "bg-primary" },
        { label: "digital_store", href: "/dashboard/store", icon: ShoppingBag, color: "bg-emerald-700" },
        { label: "global_library", href: "/dashboard/library", icon: Library, color: "bg-indigo-600" },
        { label: "visitor_portal", href: "/dashboard/visitors", icon: UserPlus, color: "bg-slate-700" },
      ]
    }
  ];

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-20">
      <header className="flex flex-col gap-4 px-1">
        <div className="flex items-center gap-2 text-accent font-black tracking-widest text-[9px] uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          <AutoTranslate>{`${t('welcome')}, ${currentDisplayName.split(' ')[0]}`}</AutoTranslate>
        </div>
        <h2 className={cn("font-black italic uppercase leading-none text-slate-900 tracking-tight", isMobile ? "text-3xl" : "text-4xl")}>
          <AutoTranslate>{t('dashboard')}</AutoTranslate>
        </h2>
        <p className="text-muted-foreground text-xs font-medium leading-relaxed max-xl italic">
          <AutoTranslate>
            {language === 'ny' 
              ? 'Yankhani mauthenga anu ndi kuyang\'anira zomwe mukuchita m\'dera lathu la tchalitchi.'
              : 'Manage your account and track your activity in our church community.'}
          </AutoTranslate>
        </p>
      </header>

      {/* CATEGORIZED SECTIONS */}
      <div className="space-y-12 px-1">
        {SPHERES.map((sphere) => (
          <div key={sphere.title} className="space-y-6">
            <div className="flex items-center gap-3 px-2">
              <div className="h-1 w-8 bg-slate-200 rounded-full" />
              <h3 className={cn("text-[10px] font-black uppercase tracking-[0.4em]", sphere.color)}>
                <AutoTranslate>{sphere.title}</AutoTranslate>
              </h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {sphere.items.map((action) => (
                <Card 
                  key={action.label}
                  className={cn("rounded-[1.5rem] border-none text-white p-6 shadow-lg hover:scale-[1.05] transition-all cursor-pointer overflow-hidden relative group", action.color)}
                  onClick={() => router.push(action.href)}
                >
                  <div className="absolute -right-4 -top-4 opacity-10 group-hover:opacity-20 transition-all"><action.icon className="h-20 w-20" /></div>
                  <div className="flex flex-col gap-5 relative z-10 h-full justify-between">
                    <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center shadow-inner">
                      <action.icon className="h-5 w-5" />
                    </div>
                    <span className="font-black uppercase italic text-[11px] leading-none truncate w-full">
                      <AutoTranslate>{t(action.label)}</AutoTranslate>
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-1 pt-8">
        <div className="lg:col-span-8 space-y-10">
          <GlobalBroadcastPreview />
          <DevotionalWidget />
          <AffirmationWidget />

          {/* GROWTH SUMMARY */}
          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative p-8 md:p-12 border border-accent/10 group">
            <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
              <TrendingUp className="h-64 w-64 text-accent" />
            </div>
            <div className="relative z-10 space-y-10">
              <div className="space-y-4">
                <Badge className="bg-accent/20 text-accent border-none px-5 py-2 font-black text-[9px] uppercase tracking-widest rounded-full">
                  <AutoTranslate>{t('my_progress')}</AutoTranslate>
                </Badge>
                <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none tracking-tighter">
                  <AutoTranslate>Progress Profile</AutoTranslate>
                </h3>
              </div>
              <p className="text-slate-400 text-sm md:text-base font-medium italic max-w-xl leading-relaxed">
                <AutoTranslate>"See your progress through church lessons, services, and community engagement."</AutoTranslate>
              </p>
              <Button 
                onClick={() => router.push('/dashboard/growth')}
                className="h-12 px-12 bg-accent text-white font-black uppercase text-[10px] rounded-2xl shadow-xl hover:brightness-110 transition-all"
              >
                <AutoTranslate>
                  {language === 'ny' ? 'Lipoti Lonse la Kupita Patsogolo' : 'Full Progress Report'}
                </AutoTranslate> <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-10 space-y-8 overflow-hidden relative group border border-slate-100">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform"><GraduationCap className="h-32 w-32" /></div>
              <h3 className="text-lg font-black uppercase italic flex items-center gap-4 relative z-10 text-slate-900">
                <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent"><BookOpen className="h-5 w-5" /></div>
                <AutoTranslate>{t('academy')}</AutoTranslate>
              </h3>
              <div className="space-y-6 relative z-10">
                <div className="space-y-3">
                  <div className="text-sm font-black uppercase italic truncate text-slate-800 leading-none">
                    {activeProgress?.[0]?.courseTitle ? <AutoTranslate>{activeProgress[0].courseTitle}</AutoTranslate> : (language === 'ny' ? <AutoTranslate>Palibe Maphunziro</AutoTranslate> : "No Active Course")}
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className={cn("h-full bg-accent transition-all duration-1000", activeProgress?.[0] ? "w-[40%]" : "w-0")} />
                  </div>
                </div>
                <Button 
                  onClick={() => router.push('/dashboard/academy')}
                  variant="outline"
                  className="w-full h-12 rounded-xl font-black uppercase text-[10px] border-2 shadow-sm"
                >
                  <AutoTranslate>{t('continue')}</AutoTranslate> <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </Card>

            <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-10 space-y-8 overflow-hidden relative group border border-slate-100">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform"><Target className="h-32 w-32" /></div>
              <h3 className="text-lg font-black uppercase italic flex items-center gap-4 relative z-10 text-slate-900">
                <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent"><Target className="h-5 w-5" /></div>
                <AutoTranslate>{t('our_vision')}</AutoTranslate>
              </h3>
              <div className="space-y-6 relative z-10">
                <p className="text-xs md:text-sm text-slate-500 font-medium italic leading-relaxed line-clamp-3">
                  <AutoTranslate>"Helping believers discover their identity in Christ and find their God-given purpose and assignment on earth."</AutoTranslate>
                </p>
                <Button 
                  onClick={() => router.push('/dashboard/mandate')}
                  variant="outline"
                  className="w-full h-12 rounded-xl font-black uppercase text-[10px] border-2 shadow-sm"
                >
                  <AutoTranslate>
                    {language === 'ny' ? 'Werengani Masomphenya' : 'Read Vision'}
                  </AutoTranslate> <ArrowRight className="ml-2 h-4 w-4 ml-2" />
                </Button>
              </div>
            </Card>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-10">
          <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-2xl p-8 md:p-10 space-y-8 border border-white/5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black uppercase italic flex items-center gap-3">
                <CalendarIcon className="h-5 w-5 text-accent" />
                <AutoTranslate>{t('calendar')}</AutoTranslate>
              </h3>
              <Badge variant="ghost" className="p-0 text-[8px] font-black text-slate-500 uppercase tracking-widest">Upcoming</Badge>
            </div>
            <div className="space-y-5">
              {!events || events.length === 0 ? (
                <div className="py-10 text-center opacity-30">
                  <p className="text-[10px] font-bold uppercase tracking-widest">No events scheduled</p>
                </div>
              ) : events.map(event => (
                <div key={event.id} className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-accent/40 transition-all cursor-pointer group" onClick={() => router.push('/dashboard/leadership/calendar')}>
                  <span className="text-[8px] font-black text-accent uppercase block mb-2 tracking-[0.3em]">{new Date(event.date).toLocaleDateString('en-GB', { weekday: 'long' })}</span>
                  <div className="text-xs font-black uppercase italic truncate text-white group-hover:text-accent transition-colors leading-none">
                    <AutoTranslate>{event.title}</AutoTranslate>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="ghost" onClick={() => router.push('/dashboard/leadership/calendar')} className="w-full h-11 rounded-2xl text-[9px] font-black uppercase text-slate-500 hover:text-accent hover:bg-white/5 border border-white/5">
              <AutoTranslate>View Calendar</AutoTranslate> <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </Card>

          <Card className="rounded-[2.5rem] border-none bg-primary text-white shadow-2xl p-10 space-y-8 relative overflow-hidden group border-t-4 border-accent">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-700">
              <Network className="h-24 w-24 text-accent" />
            </div>
            <div className="relative z-10 space-y-6">
              <h3 className="text-xl font-black uppercase italic leading-tight">
                <AutoTranslate>Community Hub</AutoTranslate>
              </h3>
              <p className="text-white/50 text-xs font-medium leading-relaxed italic">
                <AutoTranslate>Connect with members and stay updated with the latest news from our church.</AutoTranslate>
              </p>
              <Button 
                onClick={() => router.push('/dashboard/feed')}
                className="w-full h-12 bg-white text-primary font-black uppercase text-[10px] rounded-2xl shadow-xl hover:bg-accent hover:text-white transition-all hover:scale-105"
              >
                <AutoTranslate>Go to Feed</AutoTranslate>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
