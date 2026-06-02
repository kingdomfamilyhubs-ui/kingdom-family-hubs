
"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  Target, 
  Zap, 
  Flame, 
  Globe, 
  Users, 
  Rocket, 
  Crown,
  ChevronRight,
  ShieldCheck,
  Star,
  Quote,
  Verified,
  UserCheck,
  Loader2,
  Settings,
  Home,
  BookOpen,
  Sword,
  Sparkles,
  Calendar,
  CheckCircle2,
  Activity,
  ArrowRight,
  Clock,
  LayoutGrid
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, where, doc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { SmartAvatar } from "@/components/smart-avatar";
import { cn } from "@/lib/utils";

const DEFAULT_FOUNDERS = [
  {
    id: "founder-1",
    name: "Apostle Joseph Tryson",
    role: "Founder & Global Visionary",
    bio: "A dedicated servant of the Lord with a mission to help people discover their true purpose. Apostle Joseph provides leadership and spiritual guidance to our global network of church hubs.",
    photo: "https://picsum.photos/seed/joseph/400/400",
    specialty: "Church Leadership & Vision"
  },
  {
    id: "founder-2",
    name: "Prophetess Norah Tryson",
    role: "Co-Founder & Leading Prophetess",
    bio: "A pillar of faith for our church community. Prophetess Norah focuses on spiritual growth, helping individuals and families align their lives with God's purpose while providing prophetic insight.",
    photo: "https://picsum.photos/seed/norah/400/400",
    specialty: "Spiritual Growth & Character Development"
  }
];

const DAILY_PROGRAMS = [
  { time: "05:00 AM", title: "Morning Prayer", type: "PRAYER", icon: Flame, description: "Start your day with community prayer." },
  { time: "08:00 AM", title: "Daily Lesson", type: "TRAINING", icon: BookOpen, description: "Bible Academy teachings and resources." },
  { time: "12:00 PM", title: "Noon Prayer", type: "VISION", icon: Zap, description: "Mid-day prayer and reflection." },
  { time: "07:00 PM", title: "Hub Gathering", type: "HUB", icon: Home, description: "Local hub meetings and family support." }
];

const WEEKLY_PROGRAMS = [
  { day: "Monday", title: "Leadership Meeting", focus: "Strategy", icon: Target },
  { day: "Wednesday", title: "Mid-Week Service", focus: "Teaching", icon: Zap },
  { day: "Friday", title: "Prayer Night", focus: "Prayer", icon: Sword },
  { day: "Sunday", title: "Main Service", focus: "Community", icon: Globe }
];

const CORE_VALUES = [
  { title: "Identity", desc: "Knowing who you are in Christ Jesus.", icon: User },
  { title: "Integrity", desc: "Living with unshakeable righteousness.", icon: ShieldCheck },
  { title: "Impact", desc: "Dominating your assigned territory.", icon: Zap },
  { title: "Inheritance", desc: "Securing generational spiritual wealth.", icon: Crown }
];

export default function ChurchMandatePage() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();

  const leadersQuery = useMemoFirebase(() => 
    query(collection(firestore, "profiles"), where("roleId", "in", ["High Command", "Coordinator", "Secretary", "Treasurer"])),
    [firestore]
  );
  const { data: allLeaders, isLoading: leadersLoading } = useCollection(leadersQuery);

  const currentUserProfileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: currentUserProfile } = useDoc(currentUserProfileRef);

  const isAdmin = currentUserProfile?.roleId === "High Command" || currentUserProfile?.roleId === "Admin";

  const joseph = allLeaders?.find(l => l.fullName?.toLowerCase().includes("joseph")) || DEFAULT_FOUNDERS[0];
  const norah = allLeaders?.find(l => l.fullName?.toLowerCase().includes("norah")) || DEFAULT_FOUNDERS[1];

  const executiveLeadership = (allLeaders || []).filter(l => 
    l.id !== joseph.id && 
    l.id !== norah.id && 
    ["Coordinator", "Secretary", "Treasurer"].includes(l.roleId)
  );

  const foundersToDisplay = [
    { 
      ...DEFAULT_FOUNDERS[0], 
      name: joseph.fullName || DEFAULT_FOUNDERS[0].name, 
      photo: joseph.photoURL || DEFAULT_FOUNDERS[0].photo,
      bio: joseph.spiritualInfo || DEFAULT_FOUNDERS[0].bio
    },
    { 
      ...DEFAULT_FOUNDERS[1], 
      name: norah.fullName || DEFAULT_FOUNDERS[1].name, 
      photo: norah.photoURL || DEFAULT_FOUNDERS[1].photo,
      bio: norah.spiritualInfo || DEFAULT_FOUNDERS[1].bio
    }
  ];

  return (
    <div className="max-w-full space-y-16 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <Shield className="h-4 w-4" />
          Growing In Faith Global Church
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 min-w-0 flex-1">
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900 break-words">
              Our Vision
            </h2>
            <div className="flex items-center gap-3 flex-wrap">
              <Badge className="bg-primary text-white border-none px-4 py-1 font-black text-[10px] uppercase tracking-widest rounded-full">
                Church Vision
              </Badge>
              <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Official Handbook • 2026</span>
            </div>
          </div>
          {isAdmin && (
            <Button 
              onClick={() => router.push('/dashboard/admin/users')}
              variant="outline"
              className="rounded-xl h-11 px-6 border-2 font-black uppercase text-[9px] gap-2 hover:bg-primary hover:text-white transition-all"
            >
              <Settings className="h-4 w-4" />
              Manage Members
            </Button>
          )}
        </div>
      </header>

      <section className="px-2">
        <Card className="rounded-[4rem] border-none bg-primary text-white p-10 md:p-20 relative overflow-hidden shadow-2xl group transition-transform hover:scale-[1.01]">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
            <Zap className="h-[500px] w-[500px]" />
          </div>
          <div className="relative z-10 space-y-8">
            <div className="space-y-4">
              <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[10px] uppercase tracking-widest">The Mandate</Badge>
              <h3 className="text-2xl md:text-5xl font-black uppercase italic leading-[0.85] tracking-tighter break-words">
                Transforming <br /> <span className="text-accent">non extinct</span> <br /> into existence
              </h3>
            </div>
            <p className="text-white/70 text-sm md:text-lg font-medium italic leading-relaxed max-w-2xl break-words">
              "We are dedicated to showing the reality of God's Kingdom in places of need, helping people find hope and purpose again."
            </p>
          </div>
        </Card>
      </section>

      {/* CORE VALUES SECTION */}
      <section className="px-2 space-y-10">
        <div className="flex items-center gap-3 px-2">
          <Sparkles className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-black uppercase italic text-slate-900">Core Values</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {CORE_VALUES.map((val) => (
            <Card key={val.title} className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border border-slate-50 group hover:shadow-2xl transition-all">
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                  <val.icon className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-lg font-black uppercase italic leading-none mb-2">{val.title}</h4>
                  <p className="text-xs text-slate-500 italic">"{val.desc}"</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* PROGRAM SCHEDULE SECTION */}
      <section className="px-2 space-y-10">
        <div className="flex items-center gap-3 px-2">
          <LayoutGrid className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-black uppercase italic text-slate-900">Program Schedule</h3>
        </div>

        <Tabs defaultValue="daily" className="w-full">
          <TabsList className="bg-slate-100 p-1.5 rounded-[2rem] h-16 w-full max-w-md mx-auto flex mb-10">
            <TabsTrigger value="daily" className="flex-1 rounded-[1.5rem] font-black uppercase italic text-[10px]">Daily Sync</TabsTrigger>
            <TabsTrigger value="weekly" className="flex-1 rounded-[1.5rem] font-black uppercase italic text-[10px]">Weekly Gathering</TabsTrigger>
          </TabsList>

          <TabsContent value="daily" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {DAILY_PROGRAMS.map((prog) => (
                <Card key={prog.time} className="rounded-[2rem] border-none bg-white shadow-lg p-6 border border-slate-50 group hover:border-primary/20 transition-all">
                  <div className="flex items-center gap-6">
                    <div className="h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center text-primary shrink-0 group-hover:bg-primary group-hover:text-white transition-all">
                      <prog.icon className="h-7 w-7" />
                    </div>
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase text-accent tracking-widest">{prog.time}</span>
                        <Badge variant="ghost" className="p-0 h-auto text-[7px] font-black uppercase text-slate-400">{prog.type}</Badge>
                      </div>
                      <h4 className="text-xl font-black uppercase italic leading-none">{prog.title}</h4>
                      <p className="text-xs text-slate-500 italic truncate">"{prog.description}"</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="weekly" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {WEEKLY_PROGRAMS.map((prog) => (
                <Card key={prog.day} className="rounded-[2rem] border-none bg-[#0b0e14] text-white shadow-xl p-8 group hover:scale-[1.05] transition-all">
                  <div className="space-y-6">
                    <div className="flex justify-between items-start">
                      <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center text-primary shadow-inner">
                        <prog.icon className="h-5 w-5" />
                      </div>
                      <Badge className="bg-primary text-white border-none font-black text-[8px] uppercase tracking-widest">{prog.day}</Badge>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-lg font-black uppercase italic leading-tight">{prog.title}</h4>
                      <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Focus: {prog.focus}</p>
                    </div>
                    <Button variant="ghost" className="p-0 h-auto text-primary font-black uppercase text-[8px] tracking-[0.3em] group-hover:translate-x-2 transition-transform">
                      VIEW BRIEFING <ArrowRight className="h-3 w-3 ml-2" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </section>

      <section className="px-2 space-y-10">
        <div className="flex items-center gap-3 px-2">
          <Crown className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-black uppercase italic text-slate-900">Our Founders</h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {leadersLoading ? (
            <div className="col-span-full py-20 text-center opacity-20"><Loader2 className="animate-spin h-10 w-10 mx-auto" /></div>
          ) : foundersToDisplay.map((founder, idx) => (
            <Card key={founder.name} className="rounded-[3.5rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden group border-t-4 border-accent relative h-full">
              <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                <Verified className="h-48 w-48 text-accent" />
              </div>
              <CardContent className="p-8 md:p-12 space-y-8 relative z-10">
                <div className="flex flex-col items-center gap-8 text-center sm:text-left">
                  <SmartAvatar src={founder.photo} fallback={founder.name[0]} className="h-24 w-24 md:h-28 md:w-28 rounded-[2rem] border-4 border-accent/20 shadow-2xl ring-4 ring-white/5 shrink-0" />
                  <div className="space-y-3 min-w-0 flex-1">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase text-accent tracking-[0.4em]">{idx === 0 ? 'Founder' : 'Co-Founder'}</span>
                      <div className="flex items-center justify-center sm:justify-start gap-2">
                        <h4 className="text-xl md:text-2xl font-black uppercase italic leading-none truncate">{founder.name}</h4>
                        <div className="h-5 w-5 bg-blue-500 rounded-full flex items-center justify-center shrink-0 shadow-sm">
                          <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                        </div>
                      </div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{founder.role}</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-6 relative">
                  <p className="text-sm md:text-base font-medium text-slate-300 leading-relaxed italic border-l-4 border-accent/20 pl-8">
                    "{founder.bio}"
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {executiveLeadership.length > 0 && (
        <section className="px-2 space-y-8 animate-in slide-in-from-bottom-4 duration-700">
          <div className="flex items-center gap-3 px-2">
            <UserCheck className="h-6 w-6 text-primary" />
            <h3 className="text-xl font-black uppercase italic text-slate-900">Leadership Team</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {executiveLeadership.map((leader) => (
              <Card key={leader.id} className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border border-slate-50 group hover:shadow-2xl transition-all">
                <div className="flex items-center gap-6">
                  <SmartAvatar src={leader.photoURL} fallback={leader.fullName[0]} className="h-16 w-16 rounded-2xl ring-4 ring-slate-50 group-hover:ring-primary/20 transition-all" />
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="ghost" className="bg-primary/5 text-primary border-none text-[7px] font-black uppercase px-2 py-0.5 rounded-full">{leader.roleId}</Badge>
                      {leader.isVerified && (
                        <div className="h-3.5 w-3.5 bg-blue-500 rounded-full flex items-center justify-center shrink-0">
                          <CheckCircle2 className="h-2.5 w-2.5 text-white" />
                        </div>
                      )}
                    </div>
                    <h4 className="text-lg font-black uppercase italic text-slate-900 truncate leading-none">{leader.fullName}</h4>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{leader.tribe} Group</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      <footer className="text-center space-y-6 pt-10">
        <div className="inline-flex items-center gap-4 px-8 py-3 bg-slate-100 rounded-full border border-slate-200 max-w-full overflow-hidden">
          <Flame className="h-5 w-5 text-primary shrink-0" />
          <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500 truncate">Vision Verified</span>
        </div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-4">
          Growing In Faith Global Church © 2026 • All Rights Reserved
        </p>
      </footer>
    </div>
  );
}
