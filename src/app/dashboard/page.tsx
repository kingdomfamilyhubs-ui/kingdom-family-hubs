"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { 
  Users, 
  MoreHorizontal,
  TrendingUp,
  FileText,
  Clock,
  ArrowRight,
  Zap,
  Edit3,
  Star,
  ChevronRight,
  Book,
  GraduationCap,
  Flame,
  Banknote,
  Target,
  Crown,
  Loader2,
  ChevronDown,
  ClipboardList
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SmartAvatar } from "@/components/smart-avatar";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";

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

  const displayName = profile?.fullName || user?.displayName || "Admin User";
  const rawRole = profile?.roleId || "Kingdom Citizen";
  // MAP HIGH COMMAND TO ADMIN FOR DISPLAY
  const role = rawRole === "High Command" ? "Admin" : rawRole;

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fade-in pb-32 px-4 md:px-10">
      {/* 1. IDENTITY HEADER */}
      <header className="flex items-center justify-between px-2 pt-6">
        <div className="flex items-center gap-4 md:gap-6">
           <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-12 w-12 md:h-16 md:w-16 rounded-2xl md:rounded-[1.5rem] border-2 border-white/5 shadow-2xl" />
           <div className="flex flex-col">
              <h2 className="text-xl md:text-2xl font-black text-white uppercase italic leading-none tracking-tighter">Welcome Saint {displayName}</h2>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-2">{role}</p>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
        {/* 2. PRIMARY PROGRESS (TASKS) */}
        <div className="lg:col-span-8">
          <Card className="h-full rounded-[2.5rem] border-none bg-card text-white p-8 md:p-12 relative overflow-hidden group shadow-2xl border-t-2 border-white/5">
             <div className="flex justify-between items-start mb-10 relative z-10">
                <div className="flex items-center gap-4">
                   <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                      <FileText className="h-6 w-6 text-white" />
                   </div>
                   <h4 className="text-lg font-black uppercase italic">Tasks</h4>
                </div>
                <MoreHorizontal className="h-6 w-6 text-slate-600" />
             </div>

             <div className="space-y-6 relative z-10">
                <div className="flex items-end justify-between">
                   <h3 className="text-6xl md:text-8xl font-black italic tracking-tighter leading-none">72%</h3>
                   <div className="flex items-center gap-1.5 text-[10px] font-black text-primary mb-3">
                      <TrendingUp className="h-3 w-3" /> ↑ +5%
                   </div>
                </div>
                
                <div className="h-6 w-full bg-white/5 rounded-full overflow-hidden p-1 border border-white/5">
                   <div 
                     className="h-full bg-primary rounded-full transition-all duration-1000 ease-out relative overflow-hidden striped-progress" 
                     style={{ width: '72%' }}
                   />
                </div>
             </div>
             
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.01] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
               <Zap className="h-[500px] w-[500px] text-primary" />
             </div>
          </Card>
        </div>

        {/* 3. BIFURCATED METRICS */}
        <div className="lg:col-span-4 flex flex-col gap-6 md:gap-8">
           <Card className="flex-1 rounded-[2.5rem] border-none bg-card p-8 space-y-8 shadow-xl relative overflow-hidden group border border-white/5">
              <div className="flex justify-between items-start">
                 <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors border border-white/5">
                    <Clock className="h-5 w-5" />
                 </div>
                 <MoreHorizontal className="h-5 w-5 text-slate-600" />
              </div>
              <div className="space-y-1">
                 <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Hours</span>
                 <div className="flex items-end justify-between">
                    <h4 className="text-5xl font-black italic leading-none text-white">29</h4>
                    <div className="flex items-center gap-0.5 text-[10px] font-black text-red-500 mb-1">
                      <ChevronDown className="h-3 w-3" /> -2%
                    </div>
                 </div>
              </div>
           </Card>

           <Card className="flex-1 rounded-[2.5rem] border-none bg-card p-8 space-y-8 shadow-xl relative overflow-hidden group border border-white/5">
              <div className="flex justify-between items-start">
                 <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors border border-white/5">
                    <Users className="h-5 w-5" />
                 </div>
                 <MoreHorizontal className="h-5 w-5 text-slate-600" />
              </div>
              <div className="space-y-1">
                 <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Members</span>
                 <div className="flex items-end justify-between">
                    <h4 className="text-5xl font-black italic leading-none text-white">7</h4>
                    <div className="flex items-center gap-0.5 text-[10px] font-black text-emerald-500 mb-1">
                      <TrendingUp className="h-3 w-3" /> +10%
                    </div>
                 </div>
              </div>
           </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-6">
        {/* 4. UPCOMING EVENTS */}
        <section className="lg:col-span-7 space-y-6">
           <div className="flex items-center justify-between px-2">
              <h3 className="text-xl md:text-2xl font-black uppercase italic text-white tracking-tighter">Upcoming events</h3>
              <button className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline" onClick={() => router.push('/dashboard/leadership/calendar')}>See all</button>
           </div>

           <div className="space-y-3">
              {[
                { title: "Project Review", date: "19 Aug, 2.30 PM", icon: Edit3, color: "text-blue-500" },
                { title: "Workforce Summit", date: "21 Aug, 5.00–7.00 PM", icon: Star, color: "text-amber-500" },
                { title: "Monthly meeting", date: "21 Aug, 9.00 AM", icon: ClipboardList, color: "text-emerald-500" }
              ].map((event, i) => (
                <Card key={i} className="rounded-[1.8rem] border-none bg-card p-5 flex items-center justify-between shadow-lg group hover:bg-white/5 transition-all border border-white/5">
                   <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 border border-white/10 group-hover:bg-primary group-hover:text-white transition-colors">
                         <event.icon className={cn("h-5 w-5", event.color)} />
                      </div>
                      <div className="space-y-1">
                         <h4 className="text-sm font-black uppercase italic text-white truncate max-w-[200px]"><AutoTranslate>{event.title}</AutoTranslate></h4>
                         <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{event.date}</p>
                      </div>
                   </div>
                   <MoreHorizontal className="h-5 w-5 text-slate-700" />
                </Card>
              ))}
           </div>
        </section>

        {/* 5. TACTICAL GRID (QUICK ACTIONS) */}
        <section className="lg:col-span-5 space-y-6">
           <div className="flex items-center gap-3 px-2">
              <div className="h-0.5 w-6 bg-white/10 rounded-full" />
              <h3 className="text-[10px] font-black uppercase text-slate-600 tracking-[0.4em]">Grid command</h3>
           </div>
           <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Give", icon: Banknote, href: "/dashboard/giving", color: "text-emerald-500" },
                { label: "Pray", icon: Flame, href: "/dashboard/prayer-wall", color: "text-red-500" },
                { label: "Bible", icon: Book, href: "/dashboard/bible", color: "text-blue-500" },
                { label: "Learn", icon: GraduationCap, href: "/dashboard/academy", color: "text-primary" }
              ].map((action) => (
                <Card key={action.label} className="rounded-[2.5rem] border-none bg-card p-8 flex flex-col items-center justify-center gap-4 group cursor-pointer hover:bg-white/5 transition-all shadow-xl border border-white/5" onClick={() => router.push(action.href)}>
                   <div className="h-16 w-16 rounded-2xl bg-white/5 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 border border-white/10">
                      <action.icon className={cn("h-7 w-7", action.color)} />
                   </div>
                   <span className="text-[10px] font-black uppercase italic tracking-widest text-slate-500 group-hover:text-white transition-colors">{action.label}</span>
                </Card>
              ))}
           </div>
        </section>
      </div>
    </div>
  );
}