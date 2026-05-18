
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
  Anchor, 
  Crown,
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  Milestone,
  Clock,
  Calendar,
  Radio,
  BookOpen,
  Sword,
  Home,
  Star,
  Quote,
  Verified,
  UserCheck,
  ShieldCheck,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useFirestore, useCollection } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";

const DEFAULT_FOUNDERS = [
  {
    name: "Apostle Joseph Tryson",
    role: "Founder & Global Visionary",
    bio: "A dedicated servant of the Lord with a mandate to transform the non-extinct into existence. Apostle Joseph provides strategic oversight and spiritual governance to the global network.",
    photo: "https://picsum.photos/seed/joseph/400/400",
    specialty: "Apostolic Governance"
  },
  {
    name: "Prophetess Norah Tryson",
    role: "Co-Founder & Leading Prophetess",
    bio: "A pillar of faith and a sharp prophetic voice for the Global Hub Network. Prophetess Norah focuses on spiritual alignment, ensuring the community remains sensitive to the voice of God while shepherding family structures toward maturity.",
    photo: "https://picsum.photos/seed/norah/400/400",
    specialty: "Prophetic Insight & Character Training"
  }
];

const DAILY_PROGRAMS = [
  { time: "05:00 AM", title: "Global Prayer Session", type: "PRAYER", icon: Flame, description: "Worldwide prayer to strengthen our community." },
  { time: "08:00 AM", title: "Intelligence Briefing", type: "TRAINING", icon: BookOpen, description: "Daily Bible Institute lessons and teaching." },
  { time: "12:00 PM", title: "Mid-Day Prayer", type: "VISION", icon: Zap, description: "Prophetic declarations for our territories." },
  { time: "07:00 PM", title: "Family Prayer Hub", type: "HUB", icon: Home, description: "Local hub prayer and family support." }
];

const WEEKLY_PROGRAMS = [
  { day: "Monday", title: "Leadership Update", focus: "Strategy", icon: Target },
  { day: "Wednesday", title: "Mid-Week Service", focus: "Teaching", icon: Zap },
  { day: "Friday", title: "Prayer Warfare", focus: "Prayer", icon: Sword },
  { day: "Sunday", title: "Global Service", focus: "Community", icon: Globe }
];

export default function ChurchMandatePage() {
  const router = useRouter();
  const firestore = useFirestore();

  // DYNAMIC FOUNDER SYNC: Fetch High Command profiles to potentially override defaults
  const leadersQuery = useMemoFirebase(() => 
    query(collection(firestore, "profiles"), where("roleId", "==", "High Command")),
    [firestore]
  );
  const { data: leaders, isLoading: leadersLoading } = useCollection(leadersQuery);

  const joseph = leaders?.find(l => l.fullName?.toLowerCase().includes("joseph")) || DEFAULT_FOUNDERS[0];
  const norah = leaders?.find(l => l.fullName?.toLowerCase().includes("norah")) || DEFAULT_FOUNDERS[1];

  const foundersToDisplay = [
    { ...DEFAULT_FOUNDERS[0], name: joseph.fullName || DEFAULT_FOUNDERS[0].name, photo: joseph.photoURL || DEFAULT_FOUNDERS[0].photo },
    { ...DEFAULT_FOUNDERS[1], name: norah.fullName || DEFAULT_FOUNDERS[1].name, photo: norah.photoURL || DEFAULT_FOUNDERS[1].photo }
  ];

  return (
    <div className="max-w-full space-y-16 animate-fade-in pb-24 overflow-x-hidden">
      {/* HEADER: INSTITUTIONAL BRANDING */}
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <Shield className="h-4 w-4" />
          Growing In Faith Global Church
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 min-w-0 flex-1">
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900 break-words">
              Vision
            </h2>
            <div className="flex items-center gap-3 flex-wrap">
              <Badge className="bg-primary text-white border-none px-4 py-1 font-black text-[10px] uppercase tracking-widest rounded-full">
                Church Mandate
              </Badge>
              <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Verified • 2026 Cycle</span>
            </div>
          </div>
        </div>
      </header>

      {/* VISION: THE PRIMARY COORDINATE */}
      <section className="px-2">
        <Card className="rounded-[4rem] border-none bg-primary text-white p-10 md:p-20 relative overflow-hidden shadow-2xl group transition-transform hover:scale-[1.01]">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
            <Zap className="h-[500px] w-[500px]" />
          </div>
          <div className="relative z-10 space-y-8">
            <div className="space-y-4">
              <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[10px] uppercase tracking-widest">Global Vision</Badge>
              <h3 className="text-2xl md:text-5xl font-black uppercase italic leading-[0.85] tracking-tighter break-words">
                Transforming <br /> <span className="text-accent">non extinct</span> <br /> into existence
              </h3>
            </div>
            <p className="text-white/70 text-sm md:text-lg font-medium leading-relaxed italic max-w-2xl break-words">
              "We are called to manifest the realities of the Kingdom in areas where hope has grown faint, restoring life and purpose to every community."
            </p>
          </div>
        </Card>
      </section>

      {/* LEADERSHIP COMMAND: FOUNDERS & LEADERS */}
      <section className="px-2 space-y-10">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <Crown className="h-6 w-6 text-primary" />
            <h3 className="text-xl font-black uppercase italic text-slate-900">Leadership</h3>
          </div>
          <Badge className="bg-accent/10 text-accent border-none font-black text-[9px] uppercase px-4 py-1">Authorized Dossiers</Badge>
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
                <div className="flex flex-col sm:flex-row items-center gap-8 text-center sm:text-left">
                  <Avatar className="h-24 w-24 md:h-28 md:w-28 rounded-[2rem] border-4 border-accent/20 shadow-2xl ring-4 ring-white/5 shrink-0">
                    <AvatarImage src={founder.photo} className="object-cover" />
                    <AvatarFallback className="bg-primary text-white text-2xl font-black">{founder.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="space-y-3 min-w-0 flex-1">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase text-accent tracking-[0.4em]">{idx === 0 ? 'Founder' : 'Co-Founder'}</span>
                      <h4 className="text-xl md:text-2xl font-black uppercase italic leading-none truncate">{founder.name}</h4>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{founder.role}</p>
                    </div>
                    <div className="flex items-center justify-center sm:justify-start gap-2 text-emerald-500 bg-emerald-500/10 px-4 py-1.5 rounded-full border border-emerald-500/20 w-fit mx-auto sm:mx-0">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span className="text-[8px] font-black uppercase tracking-widest">Verified Global Mandate</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-6 relative">
                  <div className="absolute -left-6 top-0 opacity-10"><Quote className="h-10 w-10 text-accent rotate-180" /></div>
                  <p className="text-sm md:text-base font-medium text-slate-300 leading-relaxed italic border-l-4 border-accent/20 pl-8">
                    "{founder.bio}"
                  </p>
                  <div className="flex items-center gap-4 pt-4 border-t border-white/5">
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-accent fill-accent" />
                      <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Specialization: {founder.specialty}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* LEADERSHIP CONTEXT: THE COLLECTIVE */}
        <div className="pt-8">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 md:p-16 border border-slate-50 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform">
              <Users className="h-64 w-64 text-primary" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
              <div className="lg:col-span-8 space-y-8">
                <div className="space-y-4">
                  <div className="h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center text-primary border border-slate-100 group-hover:scale-110 transition-transform">
                    <Users className="h-8 w-8" />
                  </div>
                  <h4 className="text-2xl md:text-3xl font-black uppercase italic text-slate-900 leading-none">The Leadership Collective</h4>
                  <p className="text-slate-500 text-base md:text-lg font-medium leading-relaxed italic border-l-4 border-primary/20 pl-8">
                    "Raising a force that will lead and influence the earth with Kingdom principles, lifestyle, and culture requires a unified, high-accountability leadership structure. Our Admin Team maintains the integrity of the grid across all sectors."
                  </p>
                </div>
                <div className="flex flex-wrap gap-4">
                  {[
                    { label: "Accountability", icon: ShieldCheck },
                    { label: "Governance", icon: Globe },
                    { label: "Excellence", icon: Sparkles }
                  ].map((val) => (
                    <div key={val.label} className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-slate-50 border border-slate-100 shadow-sm">
                      <val.icon className="h-4 w-4 text-primary" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">{val.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-4 flex flex-col justify-end">
                <Button 
                  onClick={() => router.push('/dashboard/leadership')}
                  className="w-full h-16 bg-[#0b0e14] text-white hover:bg-black rounded-2xl font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105"
                >
                  Enter Leadership Hub <ChevronRight className="ml-3 h-5 w-5 text-primary" />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* TACTICAL PROGRAMS: DAILY & WEEKLY */}
      <section className="px-2 space-y-8">
        <div className="flex items-center gap-3 px-2">
          <Calendar className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-black uppercase italic text-slate-900">Programs</h3>
        </div>

        <Tabs defaultValue="daily" className="w-full">
          <TabsList className="bg-slate-100 p-1.5 rounded-[2rem] h-14 w-full md:w-fit flex mb-8">
            <TabsTrigger value="daily" className="flex-1 md:w-48 rounded-[1.5rem] font-black uppercase italic text-[10px] data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
              Daily Prayer
            </TabsTrigger>
            <TabsTrigger value="weekly" className="flex-1 md:w-48 rounded-[1.5rem] font-black uppercase italic text-[10px] data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm">
              Weekly Services
            </TabsTrigger>
          </TabsList>

          <TabsContent value="daily" className="animate-fade-in space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {DAILY_PROGRAMS.map((prog, idx) => (
                <Card key={idx} className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 group hover:bg-[#0b0e14] hover:text-white transition-all duration-500">
                  <div className="flex justify-between items-start mb-6">
                    <div className="h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                      <prog.icon className="h-7 w-7 text-primary" />
                    </div>
                    <Badge className="bg-primary/10 text-primary border-none font-black text-[8px] uppercase px-3 py-1 group-hover:bg-primary group-hover:text-white">{prog.type}</Badge>
                  </div>
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 group-hover:text-primary transition-colors">{prog.time}</span>
                    <h4 className="text-lg font-black uppercase italic leading-none group-hover:text-white truncate">{prog.title}</h4>
                    <p className="text-xs text-slate-500 font-medium italic leading-relaxed group-hover:text-slate-400 break-words">"{prog.description}"</p>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="weekly" className="animate-fade-in space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {WEEKLY_PROGRAMS.map((prog, idx) => (
                <Card key={idx} className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-8 shadow-2xl relative overflow-hidden group hover:scale-[1.02] transition-all">
                  <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <prog.icon className="h-32 w-32" />
                  </div>
                  <div className="relative z-10 space-y-6">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase text-primary tracking-widest">{prog.day}</span>
                      <h4 className="text-sm font-black uppercase italic leading-none truncate">{prog.title}</h4>
                    </div>
                    <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                      <span className="text-[8px] font-black uppercase text-slate-500">Focus</span>
                      <Badge className="bg-white/5 text-white border-none font-black text-[7px] uppercase">{prog.focus}</Badge>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {/* MISSION & PURPOSE GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-2">
        {/* MISSION SECTOR */}
        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 space-y-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Target className="h-32 w-32" />
          </div>
          <div className="space-y-2 relative z-10">
            <h4 className="text-xl font-black uppercase italic text-primary leading-none break-words">Our Mission</h4>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Save • Equip • Deploy</p>
          </div>
          
          <div className="space-y-6 relative z-10">
            <div className="flex gap-6 items-start">
              <div className="h-10 w-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 font-black text-primary">01</div>
              <div className="space-y-1 min-w-0 flex-1">
                <span className="text-sm font-black uppercase italic break-words">Save</span>
                <p className="text-xs text-slate-400 font-medium break-words">Helping people find hope and purpose through faith in Christ Jesus.</p>
              </div>
            </div>
            <div className="flex gap-6 items-start">
              <div className="h-10 w-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 font-black text-primary">02</div>
              <div className="space-y-1 min-w-0 flex-1">
                <span className="text-sm font-black uppercase italic break-words">Equip</span>
                <p className="text-xs text-slate-400 font-medium break-words">Training and empowering members through Bible Institute courses.</p>
              </div>
            </div>
            <div className="flex gap-6 items-start">
              <div className="h-10 w-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 font-black text-primary">03</div>
              <div className="space-y-1 min-w-0 flex-1">
                <span className="text-sm font-black uppercase italic break-words">Deploy</span>
                <p className="text-xs text-slate-400 font-medium break-words">Supporting members as they fulfill their divine assignment on earth.</p>
              </div>
            </div>
          </div>
        </Card>

        {/* PURPOSE SECTOR */}
        <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-10 flex flex-col justify-between group">
          <div className="space-y-6">
            <div className="h-16 w-16 rounded-[1.5rem] bg-slate-50 flex items-center justify-center text-primary border border-slate-100 group-hover:scale-110 transition-transform">
              <Users className="h-8 w-8" />
            </div>
            <div className="space-y-4">
              <h4 className="text-2xl md:text-3xl font-black uppercase italic text-slate-900 leading-none break-words">Our Purpose</h4>
              <p className="text-slate-500 text-sm md:text-base font-medium leading-relaxed italic border-l-4 border-primary pl-6 break-words">
                "To help believers or Christians to discover who and what they are in Christ Jesus, and to help people to discover their God-given purpose and assignment here on earth."
              </p>
            </div>
          </div>
          <div className="pt-6">
            <Button 
              className="w-full h-14 bg-slate-900 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest"
              onClick={() => router.push('/dashboard/academy')}
            >
              Start Training
              <ArrowUpRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </Card>
      </div>

      {/* THE ASSIGNMENT */}
      <section className="px-2">
        <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-10 md:p-20 relative overflow-hidden shadow-2xl">
          <div className="absolute bottom-0 right-0 p-12 opacity-5">
            <Crown className="h-[400px] w-[400px]" />
          </div>
          <div className="max-w-4xl mx-auto space-y-12 relative z-10">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Globe className="h-6 w-6 text-primary animate-pulse" />
                <Badge className="bg-primary/20 text-primary border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest">The Assignment</Badge>
              </div>
              <h3 className="text-2xl md:text-4xl font-black uppercase italic leading-[0.9] tracking-tighter break-words">
                Transform generations <br /> into <span className="text-primary">leaders</span>
              </h3>
            </div>

            <p className="text-slate-400 text-sm md:text-lg font-medium leading-relaxed italic break-words">
              "Our objective is to raise a force that will lead and influence the earth with Kingdom principles, lifestyle, and culture."
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 border-t border-white/5">
              {[
                { label: "Principles", icon: Anchor },
                { label: "Values", icon: Shield },
                { label: "Leadership", icon: Crown },
                { label: "Culture", icon: Sparkles }
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-3 p-6 rounded-[2rem] bg-white/5 border border-white/5 min-w-0">
                  <item.icon className="h-6 w-6 text-primary shrink-0" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 truncate w-full text-center">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </section>

      {/* FOOTER */}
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
