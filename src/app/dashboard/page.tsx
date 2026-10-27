"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { 
  Users, 
  MessageSquare, 
  Bell, 
  Search, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Zap, 
  ArrowUpRight, 
  Loader2, 
  Menu,
  FileText,
  TrendingUp,
  Settings,
  MoreHorizontal,
  Edit3,
  Star,
  ArrowRight,
  Book,
  Crown,
  Sparkles,
  Flame,
  LayoutGrid,
  Target
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { SmartAvatar } from "@/components/smart-avatar";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { usePerspective } from "@/context/PerspectiveContext";

export default function Dashboard() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { perspective } = usePerspective();

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile, isLoading: profileLoading } = useDoc(profileRef);

  if (profileLoading) return (
    <div className="h-full flex flex-col items-center justify-center py-40">
      <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
    </div>
  );

  const displayName = profile?.fullName || user?.displayName || "Kingdom Saint";
  const role = profile?.roleId || "Member";

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-fade-in pb-32">
      {/* 1. PREMIUM HEADER */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
        <div className="flex items-center gap-6">
           <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-16 w-16 rounded-[1.5rem] ring-4 ring-white shadow-xl" />
           <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase text-primary tracking-[0.3em]">Authorized Session</span>
                <Badge variant="outline" className="text-[8px] border-primary/20 text-primary uppercase font-black">{perspective} MANTLE</Badge>
              </div>
              <h2 className="text-2xl md:text-4xl font-black text-slate-900 italic uppercase leading-none mt-1">Saint {displayName.split(' ')[0]}</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">{role} • Global Network</p>
           </div>
        </div>
        <div className="flex items-center gap-4">
           <div className="relative group hidden sm:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
              <Input placeholder="Scan Grid..." className="h-11 pl-12 rounded-xl bg-slate-50 border-none w-64 shadow-inner" />
           </div>
           <Button variant="ghost" size="icon" className="h-11 w-11 rounded-xl bg-slate-100/50 relative">
              <Bell className="h-5 w-5 text-slate-900" />
              <div className="absolute top-2.5 right-2.5 h-2 w-2 bg-accent rounded-full border-2 border-white animate-pulse" />
           </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-2">
        {/* 2. PROGRESS & ANALYTICS SECTOR */}
        <div className="lg:col-span-8 space-y-8">
           <Card className="rounded-[3rem] border-none bg-primary text-white p-10 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform">
                 <Sparkles className="h-32 w-32 text-accent" />
              </div>
              <div className="relative z-10 space-y-12">
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
                         <Target className="h-5 w-5 text-accent" />
                       </div>
                       <span className="text-xs font-black uppercase tracking-[0.4em] text-white/60">Spiritual Alignment</span>
                    </div>
                    <Badge className="bg-accent text-white border-none font-black text-[9px] px-3 py-1">ON TARGET</Badge>
                 </div>

                 <div className="space-y-6">
                    <div className="flex items-end justify-between">
                       <div className="space-y-1">
                          <h3 className="text-6xl md:text-8xl font-black italic tracking-tighter leading-none">72%</h3>
                          <p className="text-xs font-bold text-white/40 uppercase tracking-widest">Protocol Mastery Index</p>
                       </div>
                       <div className="flex items-center gap-2 text-sm font-black text-accent mb-4">
                          <TrendingUp className="h-5 w-5" />
                          ↑ +5% Efficiency
                       </div>
                    </div>
                    <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden">
                       <div 
                         className="h-full bg-accent rounded-full shadow-[0_0_30px_rgba(255,140,0,0.4)] transition-all duration-1000 ease-out" 
                         style={{ 
                           width: '72%',
                           backgroundImage: 'linear-gradient(45deg, rgba(255,255,255,0.1) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.1) 75%, transparent 75%, transparent)',
                           backgroundSize: '20px 20px'
                         }} 
                       />
                    </div>
                 </div>

                 <div className="pt-6 border-t border-white/5 flex gap-4">
                    <Button onClick={() => router.push('/dashboard/growth')} className="h-12 px-8 bg-white text-primary rounded-xl font-black uppercase text-[10px] shadow-lg">
                       Full Analytics <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                 </div>
              </div>
           </Card>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="rounded-[3rem] border-none bg-white p-8 shadow-xl border border-slate-50 space-y-8 group hover:shadow-2xl transition-all">
                 <div className="flex items-center justify-between">
                    <div className="h-14 w-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary shadow-sm group-hover:bg-primary group-hover:text-white transition-all">
                       <Flame className="h-7 w-7" />
                    </div>
                    <Badge variant="ghost" className="text-[10px] font-black uppercase text-slate-300">WATCHMAN</Badge>
                 </div>
                 <div className="space-y-1">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Intercession Hours</span>
                    <div className="flex items-end gap-3">
                       <h4 className="text-4xl font-black italic text-slate-900">29</h4>
                       <span className="text-xs font-black text-red-500 mb-2">↓ -2% Sync</span>
                    </div>
                 </div>
              </Card>

              <Card className="rounded-[3rem] border-none bg-white p-8 shadow-xl border border-slate-50 space-y-8 group hover:shadow-2xl transition-all">
                 <div className="flex items-center justify-between">
                    <div className="h-14 w-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary shadow-sm group-hover:bg-primary group-hover:text-white transition-all">
                       <Crown className="h-7 w-7" />
                    </div>
                    <Badge variant="ghost" className="text-[10px] font-black uppercase text-slate-300">STEWARD</Badge>
                 </div>
                 <div className="space-y-1">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Growth Points</span>
                    <div className="flex items-end gap-3">
                       <h4 className="text-4xl font-black italic text-slate-900">142</h4>
                       <span className="text-xs font-black text-accent mb-2">↑ +10% Yield</span>
                    </div>
                 </div>
              </Card>
           </div>
        </div>

        {/* 3. QUICK ACTIONS & SIDEBAR */}
        <div className="lg:col-span-4 space-y-8">
           <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 space-y-10 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-5"><Zap className="h-24 w-24 text-accent" /></div>
              <h3 className="text-xl font-black uppercase italic tracking-tight text-white relative z-10">Command Grid</h3>
              <div className="grid grid-cols-2 gap-4 relative z-10">
                 {[
                   { label: "Give", icon: Banknote, href: "/dashboard/giving", color: "text-emerald-500" },
                   { label: "Pray", icon: Flame, href: "/dashboard/prayer-wall", color: "text-red-500" },
                   { label: "Bible", icon: Book, href: "/dashboard/bible", color: "text-blue-500" },
                   { label: "Learn", icon: GraduationCap, href: "/dashboard/academy", color: "text-amber-500" }
                 ].map((action) => (
                   <Button 
                    key={action.label}
                    onClick={() => router.push(action.href)}
                    variant="ghost" 
                    className="flex flex-col items-center justify-center gap-3 h-28 rounded-[2rem] bg-white/5 hover:bg-white/10 transition-all border border-white/5"
                   >
                      <action.icon className={cn("h-6 w-6", action.color)} />
                      <span className="text-[10px] font-black uppercase tracking-widest">{action.label}</span>
                   </Button>
                 ))}
              </div>
              <Button className="w-full h-14 bg-white text-black font-black uppercase rounded-2xl shadow-xl hover:bg-accent hover:text-white transition-all">
                 <Zap className="h-4 w-4 mr-2" /> Global Broadcast
              </Button>
           </Card>

           <Card className="rounded-[3rem] border-none bg-white p-8 shadow-xl border border-slate-50 space-y-8">
              <div className="flex items-center justify-between">
                 <h3 className="text-xl font-black uppercase italic text-slate-900 tracking-tighter">Mission Roster</h3>
                 <button className="text-[10px] font-black text-accent uppercase tracking-widest hover:underline">See all</button>
              </div>

              <div className="space-y-4">
                 {[
                   { title: "Project Review", date: "19 Aug, 2:30 PM", icon: Edit3, color: "bg-blue-50 text-blue-600" },
                   { title: "Workforce Summit", date: "21 Aug, 5:00 PM", icon: Star, color: "bg-amber-50 text-amber-600" },
                   { title: "Monthly briefing", date: "21 Aug, 9:00 AM", icon: ClipboardList, color: "bg-emerald-600 text-emerald-600" }
                 ].map((event, i) => (
                   <div key={i} className="flex items-center justify-between p-4 rounded-[1.5rem] bg-slate-50/50 border border-slate-100 hover:bg-white hover:shadow-md transition-all group">
                      <div className="flex items-center gap-5">
                         <div className={cn("h-11 w-11 rounded-xl flex items-center justify-center shadow-inner", event.color)}>
                            <event.icon className="h-5 w-5" />
                         </div>
                         <div className="space-y-0.5">
                            <h4 className="text-sm font-black uppercase italic text-slate-900 truncate max-w-[120px]">{event.title}</h4>
                            <p className="text-[9px] font-bold text-slate-400 uppercase">{event.date}</p>
                         </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-primary transition-colors" />
                   </div>
                 ))}
              </div>
           </Card>
        </div>
      </div>
    </div>
  );
}

function ClipboardList({ className }: { className?: string }) {
  return <Badge variant="ghost" className="p-0"><FileText className={className} /></Badge>;
}

function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm", className)} {...props} />;
}