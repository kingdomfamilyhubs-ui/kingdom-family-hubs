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
    <div className="max-w-xl mx-auto space-y-10 animate-fade-in pb-32">
      {/* 1. IDENTITY HEADER */}
      <header className="flex items-center justify-between px-2">
        <div className="flex items-center gap-4">
           <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-14 w-14 rounded-full border-2 border-white/10 shadow-2xl" />
           <div className="flex flex-col">
              <h2 className="text-xl font-black text-white italic uppercase leading-none">{displayName}</h2>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">{role}</p>
           </div>
        </div>
        <div className="flex items-center gap-3">
           <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-white/40 border border-white/5 relative cursor-pointer">
              <Bell className="h-5 w-5" />
              <div className="absolute top-3.5 right-3.5 h-1.5 w-1.5 bg-[#ff7a00] rounded-full" />
           </div>
           <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-white/40 border border-white/5 cursor-pointer">
              <Settings className="h-5 w-5" />
           </div>
        </div>
      </header>

      {/* 2. PRIMARY PROGRESS (TASKS) */}
      <Card className="rounded-[2.5rem] border-none bg-white/[0.03] text-white p-10 relative overflow-hidden group shadow-2xl border-t border-white/5">
         <div className="flex justify-between items-start mb-8 relative z-10">
            <div className="flex items-center gap-3">
               <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-white" />
               </div>
               <span className="text-xs font-black uppercase tracking-widest italic">Tasks</span>
            </div>
            <MoreHorizontal className="h-4 w-4 text-white/20" />
         </div>

         <div className="space-y-6 relative z-10">
            <div className="flex items-end justify-between">
               <h3 className="text-7xl font-black italic tracking-tighter leading-none">72%</h3>
               <div className="flex items-center gap-1 text-[11px] font-black text-slate-500 mb-2">
                  <TrendingUp className="h-3 w-3 text-[#ff7a00]" /> ↑ +5%
               </div>
            </div>
            
            <div className="h-8 w-full bg-white/5 rounded-full overflow-hidden p-1 border border-white/5">
               <div 
                 className="h-full bg-[#ff7a00] rounded-full transition-all duration-1000 ease-out relative overflow-hidden" 
                 style={{ width: '72%' }}
               >
                 <div className="absolute inset-0 striped-progress opacity-20" />
               </div>
            </div>
         </div>
         
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
           <Zap className="h-64 w-64 text-[#ff7a00]" />
         </div>
      </Card>

      {/* 3. BIFURCATED METRICS */}
      <div className="grid grid-cols-2 gap-6">
         <Card className="rounded-[2.5rem] border-none bg-white/[0.03] p-8 space-y-8 shadow-xl relative overflow-hidden group border border-white/5">
            <div className="flex justify-between items-start">
               <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center text-white/60">
                  <Clock className="h-5 w-5" />
               </div>
               <MoreHorizontal className="h-4 w-4 text-white/20" />
            </div>
            <div className="space-y-2">
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Hours</span>
               <div className="flex items-end gap-3">
                  <h4 className="text-5xl font-black italic leading-none">29</h4>
                  <div className="flex items-center gap-0.5 text-[10px] font-black text-red-500/60 mb-2">
                    <ChevronDown className="h-3 w-3" /> -2%
                  </div>
               </div>
            </div>
         </Card>

         <Card className="rounded-[2.5rem] border-none bg-white/[0.03] p-8 space-y-8 shadow-xl relative overflow-hidden group border border-white/5">
            <div className="flex justify-between items-start">
               <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center text-white/60">
                  <Users className="h-5 w-5" />
               </div>
               <MoreHorizontal className="h-4 w-4 text-white/20" />
            </div>
            <div className="space-y-2">
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Members</span>
               <div className="flex items-end gap-3">
                  <h4 className="text-5xl font-black italic leading-none">7</h4>
                  <div className="flex items-center gap-0.5 text-[10px] font-black text-[#ff7a00] mb-2">
                    <TrendingUp className="h-3 w-3" /> +10%
                  </div>
               </div>
            </div>
         </Card>
      </div>

      {/* 4. UPCOMING EVENTS */}
      <section className="space-y-6 px-1">
         <div className="flex items-center justify-between px-2">
            <h3 className="text-2xl font-black uppercase italic text-white tracking-tighter">Upcoming events</h3>
            <button className="text-[10px] font-black text-[#ff7a00] uppercase tracking-widest hover:underline">See all</button>
         </div>

         <div className="space-y-4">
            {[
              { title: "Project Review", date: "19 Aug, 2.30 PM", icon: Edit3 },
              { title: "Workforce Summit", date: "21 Aug, 5.00-7.00 PM", icon: Star },
              { title: "Monthly meeting", date: "21 Aug, 9.00 AM", icon: Coffee }
            ].map((event, i) => (
              <Card key={i} className="rounded-[2.2rem] border-none bg-white/[0.02] p-5 flex items-center justify-between shadow-lg group hover:bg-white/[0.05] transition-all border border-white/5">
                 <div className="flex items-center gap-6">
                    <div className="h-14 w-14 rounded-2xl bg-white/5 flex items-center justify-center text-white/60 shadow-inner group-hover:text-[#ff7a00] transition-colors">
                       <event.icon className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                       <h4 className="text-base font-black uppercase italic text-white truncate max-w-[200px]"><AutoTranslate>{event.title}</AutoTranslate></h4>
                       <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{event.date}</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-white/20 hover:text-white rounded-full">
                       <MoreHorizontal className="h-5 w-5" />
                    </Button>
                 </div>
              </Card>
            ))}
         </div>
      </section>

      {/* 5. TACTICAL GRID (QUICK ACTIONS) */}
      <section className="space-y-6 px-1 pt-6">
         <div className="flex items-center gap-3 px-2">
            <div className="h-1 w-8 bg-[#ff7a00] rounded-full" />
            <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.4em]">Grid command</h3>
         </div>
         <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Give", icon: Banknote, href: "/dashboard/giving", color: "text-emerald-500" },
              { label: "Pray", icon: Flame, href: "/dashboard/prayer-wall", color: "text-red-500" },
              { label: "Bible", icon: Book, href: "/dashboard/bible", color: "text-blue-500" },
              { label: "Learn", icon: GraduationCap, href: "/dashboard/academy", color: "text-[#ff7a00]" }
            ].map((action) => (
              <Card key={action.label} className="rounded-[2.5rem] border-none bg-white/[0.02] p-8 flex flex-col items-center justify-center gap-6 group cursor-pointer hover:bg-white/[0.05] transition-all shadow-xl border border-white/5" onClick={() => router.push(action.href)}>
                 <div className="h-16 w-16 rounded-[1.5rem] bg-white/5 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                    <action.icon className={cn("h-7 w-7", action.color)} />
                 </div>
                 <span className="text-[11px] font-black uppercase italic tracking-widest text-slate-400 group-hover:text-white transition-colors">{action.label}</span>
              </Card>
            ))}
         </div>
      </section>
    </div>
  );
}