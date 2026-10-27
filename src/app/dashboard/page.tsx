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
  Menu,
  ChevronDown,
  ChevronRight,
  Search,
  Settings,
  Book,
  GraduationCap,
  Flame,
  Banknote,
  Target,
  Crown,
  Loader2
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

  const displayName = profile?.fullName || user?.displayName || "Daniel Carter";
  const role = profile?.roleId || "Kingdom Citizen";

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fade-in pb-32">
      {/* 1. TOP COMMAND BAR */}
      <header className="space-y-8 px-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
             <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-14 w-14 rounded-2xl shadow-2xl border border-white/5" />
             <div className="flex flex-col">
                <h2 className="text-base font-black text-white italic uppercase leading-none">{displayName}</h2>
                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">{role}</p>
             </div>
          </div>
          <div className="flex items-center gap-2">
             <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl bg-white/5 text-white/40 hover:text-white">
                <Bell className="h-4 w-4" />
             </Button>
             <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl bg-white/5 text-white/40 hover:text-white">
                <Settings className="h-4 w-4" />
             </Button>
          </div>
        </div>

        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-600" />
          <Input 
            placeholder="Search Grid Intelligence..." 
            className="h-14 pl-14 rounded-2xl border-none ring-1 ring-white/5 bg-white/5 text-white text-sm shadow-inner"
          />
        </div>
      </header>

      {/* 2. PRIMARY PROGRESS (TASKS) */}
      <Card className="rounded-[2.5rem] border-none bg-white/5 text-white p-8 relative overflow-hidden group shadow-2xl border-t border-white/5">
         <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-3">
               <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-white" />
               </div>
               <span className="text-xs font-black uppercase tracking-widest italic">Alignment Index</span>
            </div>
            <MoreHorizontal className="h-4 w-4 text-white/20" />
         </div>

         <div className="space-y-4">
            <div className="flex items-end justify-between">
               <h3 className="text-6xl font-black italic tracking-tighter leading-none">72%</h3>
               <div className="flex items-center gap-1 text-[10px] font-black text-slate-500 mb-2">
                  <TrendingUp className="h-3 w-3 text-primary" /> ↑ +5%
               </div>
            </div>
            
            <div className="h-6 w-full bg-white/5 rounded-full overflow-hidden p-1">
               <div 
                 className="h-full bg-primary rounded-full transition-all duration-1000 ease-out relative overflow-hidden" 
                 style={{ width: '72%' }}
               >
                 <div className="absolute inset-0 striped-progress opacity-40" />
               </div>
            </div>
         </div>
      </Card>

      {/* 3. BIFURCATED METRICS */}
      <div className="grid grid-cols-2 gap-4">
         <Card className="rounded-[2.5rem] border-none bg-white/5 p-6 space-y-6 shadow-xl relative overflow-hidden group border border-white/5">
            <div className="flex justify-between items-start">
               <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-white" />
               </div>
               <MoreHorizontal className="h-4 w-4 text-white/20" />
            </div>
            <div className="space-y-1">
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Intercession</span>
               <div className="flex items-end gap-3">
                  <h4 className="text-4xl font-black italic leading-none">29</h4>
                  <div className="flex items-center gap-0.5 text-[8px] font-black text-slate-600 mb-1.5">
                    <ChevronDown className="h-2 w-2" /> -2%
                  </div>
               </div>
            </div>
         </Card>

         <Card className="rounded-[2.5rem] border-none bg-white/5 p-6 space-y-6 shadow-xl relative overflow-hidden group border border-white/5">
            <div className="flex justify-between items-start">
               <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
                  <Users className="h-5 w-5" />
               </div>
               <MoreHorizontal className="h-4 w-4 text-white/20" />
            </div>
            <div className="space-y-1">
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Mastery</span>
               <div className="flex items-end gap-3">
                  <h4 className="text-4xl font-black italic leading-none">142</h4>
                  <div className="flex items-center gap-0.5 text-[8px] font-black text-primary mb-1.5">
                    <TrendingUp className="h-2 w-2" /> +10%
                  </div>
               </div>
            </div>
         </Card>
      </div>

      {/* 4. UPCOMING EVENTS */}
      <section className="space-y-6 px-1">
         <div className="flex items-center justify-between px-1">
            <h3 className="text-xl font-black uppercase italic text-white tracking-tight">Mission Roster</h3>
            <button className="text-[10px] font-black text-primary uppercase tracking-widest">See all</button>
         </div>

         <div className="space-y-3">
            {[
              { title: "Project Review", date: "19 Aug, 2.30 PM", icon: Edit3 },
              { title: "Workforce Summit", date: "21 Aug, 5.00-7.00 PM", icon: Star },
              { title: "Monthly meeting", date: "21 Aug, 9.00 AM", icon: ClipboardList }
            ].map((event, i) => (
              <Card key={i} className="rounded-[1.8rem] border-none bg-white/5 p-4 flex items-center justify-between shadow-lg group hover:bg-white/10 transition-all border border-white/5">
                 <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center text-white shadow-inner">
                       <event.icon className="h-5 w-5" />
                    </div>
                    <div className="space-y-0.5">
                       <h4 className="text-sm font-black uppercase italic text-white truncate max-w-[200px]"><AutoTranslate>{event.title}</AutoTranslate></h4>
                       <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{event.date}</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4">
                    <ChevronRight className="h-4 w-4 text-white/20 group-hover:text-white transition-colors" />
                 </div>
              </Card>
            ))}
         </div>
      </section>

      {/* 5. TACTICAL GRID (QUICK ACTIONS) */}
      <section className="space-y-6 px-1 pt-4">
         <div className="flex items-center gap-3 px-1">
            <div className="h-1 w-8 bg-primary rounded-full" />
            <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.4em]">Grid Command</h3>
         </div>
         <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Give", icon: Banknote, href: "/dashboard/giving", color: "text-emerald-500" },
              { label: "Pray", icon: Flame, href: "/dashboard/prayer-wall", color: "text-red-500" },
              { label: "Bible", icon: Book, href: "/dashboard/bible", color: "text-blue-500" },
              { label: "Learn", icon: GraduationCap, href: "/dashboard/academy", color: "text-primary" }
            ].map((action) => (
              <Card key={action.label} className="rounded-3xl border-none bg-white/5 p-6 flex flex-col items-center justify-center gap-4 group cursor-pointer hover:bg-white/10 transition-all shadow-xl" onClick={() => router.push(action.href)}>
                 <div className="h-14 w-14 rounded-2xl bg-white/5 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                    <action.icon className={cn("h-6 w-6", action.color)} />
                 </div>
                 <span className="text-[10px] font-black uppercase italic tracking-widest text-slate-400 group-hover:text-white transition-colors">{action.label}</span>
              </Card>
            ))}
         </div>
      </section>
    </div>
  );
}
