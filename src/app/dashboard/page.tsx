"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { 
  Users, 
  Bell, 
  MoreHorizontal,
  TrendingUp,
  FileText,
  Clock,
  ArrowRight,
  Zap,
  Edit3,
  Star,
  ClipboardList,
  ChevronRight,
  Search,
  Settings,
  Book,
  GraduationCap,
  Flame,
  Banknote,
  Target,
  Crown,
  Loader2,
  ChevronDown,
  Coffee
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SmartAvatar } from "@/components/smart-avatar";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { Input } from "@/components/ui/input";

export default function Dashboard() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();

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

  const displayName = profile?.fullName || "Daniel Carter";
  const role = profile?.roleId || "HR Manager";

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fade-in pb-32 px-4 md:px-10">
      {/* 1. IDENTITY HEADER */}
      <header className="flex items-center justify-between px-2 pt-6">
        <div className="flex items-center gap-6">
           <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-16 w-16 md:h-20 md:w-20 rounded-[2rem] border-4 border-white/5 shadow-2xl" />
           <div className="flex flex-col">
              <h2 className="text-2xl md:text-3xl font-black text-white italic uppercase leading-none tracking-tighter">Saint {displayName}</h2>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-2">{role}</p>
           </div>
        </div>
        <div className="flex items-center gap-3">
           <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-white/40 border border-white/5 relative cursor-pointer hover:text-white transition-colors">
              <Bell className="h-5 w-5" />
              <div className="absolute top-3.5 right-3.5 h-1.5 w-1.5 bg-[#ff7a00] rounded-full" />
           </div>
           <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-white/40 border border-white/5 cursor-pointer hover:text-white transition-colors">
              <Settings className="h-5 w-5" />
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* 2. PRIMARY PROGRESS (TASKS) */}
        <div className="lg:col-span-8">
          <Card className="h-full rounded-[3.5rem] border-none bg-[#161618] text-white p-10 md:p-14 relative overflow-hidden group shadow-2xl border-t border-white/5">
             <div className="flex justify-between items-start mb-12 relative z-10">
                <div className="flex items-center gap-4">
                   <div className="h-14 w-14 rounded-2xl bg-white/5 flex items-center justify-center">
                      <Target className="h-7 w-7 text-white" />
                   </div>
                   <div className="flex flex-col">
                      <span className="text-sm font-black uppercase tracking-[0.4em] text-white/40">Sector Mastery</span>
                      <h4 className="text-xl font-black italic uppercase text-white">Daily Tasks</h4>
                   </div>
                </div>
                <MoreHorizontal className="h-6 w-6 text-white/10" />
             </div>

             <div className="space-y-8 relative z-10">
                <div className="flex items-end justify-between">
                   <h3 className="text-7xl md:text-9xl font-black italic tracking-tighter leading-none">72%</h3>
                   <div className="flex items-center gap-2 text-sm font-black text-[#ff7a00] mb-4">
                      <TrendingUp className="h-4 w-4" /> ↑ +5%
                   </div>
                </div>
                
                <div className="h-10 w-full bg-white/5 rounded-full overflow-hidden p-1.5 border border-white/5">
                   <div 
                     className="h-full bg-[#ff7a00] rounded-full transition-all duration-1000 ease-out relative overflow-hidden" 
                     style={{ width: '72%' }}
                   >
                     <div className="absolute inset-0 striped-progress opacity-25" />
                   </div>
                </div>
             </div>
             
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.02] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
               <Zap className="h-[500px] w-[500px] text-[#ff7a00]" />
             </div>
          </Card>
        </div>

        {/* 3. BIFURCATED METRICS */}
        <div className="lg:col-span-4 flex flex-col gap-8">
           <Card className="flex-1 rounded-[3.5rem] border-none bg-[#161618] p-10 space-y-10 shadow-xl relative overflow-hidden group border border-white/5">
              <div className="flex justify-between items-start">
                 <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-white/40 group-hover:text-[#ff7a00] transition-colors">
                    <Clock className="h-6 w-6" />
                 </div>
                 <MoreHorizontal className="h-5 w-5 text-white/20" />
              </div>
              <div className="space-y-2">
                 <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Intelligence Hours</span>
                 <div className="flex items-end gap-3">
                    <h4 className="text-6xl font-black italic leading-none">29</h4>
                    <div className="flex items-center gap-0.5 text-xs font-black text-red-500/40 mb-3">
                      <ChevronDown className="h-4 w-4" /> -2%
                    </div>
                 </div>
              </div>
           </Card>

           <Card className="flex-1 rounded-[3.5rem] border-none bg-[#161618] p-10 space-y-10 shadow-xl relative overflow-hidden group border border-white/5">
              <div className="flex justify-between items-start">
                 <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-white/40 group-hover:text-[#ff7a00] transition-colors">
                    <Users className="h-6 w-6" />
                 </div>
                 <MoreHorizontal className="h-5 w-5 text-white/20" />
              </div>
              <div className="space-y-2">
                 <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Aligned Citizens</span>
                 <div className="flex items-end gap-3">
                    <h4 className="text-6xl font-black italic leading-none">142</h4>
                    <div className="flex items-center gap-0.5 text-xs font-black text-[#ff7a00] mb-3">
                      <TrendingUp className="h-4 w-4" /> +10%
                    </div>
                 </div>
              </div>
           </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-6">
        {/* 4. UPCOMING EVENTS */}
        <section className="lg:col-span-7 space-y-8 px-2">
           <div className="flex items-center justify-between px-2">
              <h3 className="text-3xl font-black uppercase italic text-white tracking-tighter">Upcoming events</h3>
              <button className="text-[11px] font-black text-[#ff7a00] uppercase tracking-widest hover:underline">Review all</button>
           </div>

           <div className="space-y-4">
              {[
                { title: "Project Review", date: "19 Aug, 2:30 PM", icon: Edit3, color: "text-blue-500" },
                { title: "Workforce Summit", date: "21 Aug, 5:00-7:00 PM", icon: Star, color: "text-amber-500" },
                { title: "Monthly briefing", date: "21 Aug, 9:00 AM", icon: Coffee, color: "text-emerald-500" }
              ].map((event, i) => (
                <Card key={i} className="rounded-[2.5rem] border-none bg-[#161618] p-6 flex items-center justify-between shadow-lg group hover:bg-[#1c1c1e] transition-all border border-white/5">
                   <div className="flex items-center gap-6">
                      <div className="h-16 w-16 rounded-2xl bg-white/5 flex items-center justify-center text-white/40 shadow-inner group-hover:bg-[#ff7a00]/10 transition-colors">
                         <event.icon className={cn("h-7 w-7", event.color)} />
                      </div>
                      <div className="space-y-1">
                         <h4 className="text-lg font-black uppercase italic text-white truncate max-w-[240px]"><AutoTranslate>{event.title}</AutoTranslate></h4>
                         <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{event.date}</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-3">
                      <Button variant="ghost" size="icon" className="h-12 w-12 text-white/10 hover:text-white rounded-full">
                         <ChevronRight className="h-6 w-6" />
                      </Button>
                   </div>
                </Card>
              ))}
           </div>
        </section>

        {/* 5. TACTICAL GRID (QUICK ACTIONS) */}
        <section className="lg:col-span-5 space-y-8 px-2">
           <div className="flex items-center gap-3 px-2">
              <div className="h-1 w-8 bg-[#ff7a00] rounded-full" />
              <h3 className="text-[11px] font-black uppercase text-slate-500 tracking-[0.5em]">Grid command</h3>
           </div>
           <div className="grid grid-cols-2 gap-6">
              {[
                { label: "Give", icon: Banknote, href: "/dashboard/giving", color: "text-emerald-500" },
                { label: "Pray", icon: Flame, href: "/dashboard/prayer-wall", color: "text-red-500" },
                { label: "Bible", icon: Book, href: "/dashboard/bible", color: "text-blue-500" },
                { label: "Learn", icon: GraduationCap, href: "/dashboard/academy", color: "text-[#ff7a00]" }
              ].map((action) => (
                <Card key={action.label} className="rounded-[3rem] border-none bg-[#161618] p-10 flex flex-col items-center justify-center gap-6 group cursor-pointer hover:bg-[#1c1c1e] transition-all shadow-xl border border-white/5" onClick={() => router.push(action.href)}>
                   <div className="h-20 w-20 rounded-3xl bg-white/5 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                      <action.icon className={cn("h-9 w-9", action.color)} />
                   </div>
                   <span className="text-[12px] font-black uppercase italic tracking-widest text-slate-400 group-hover:text-white transition-colors">{action.label}</span>
                </Card>
              ))}
           </div>
        </section>
      </div>
    </div>
  );
}
