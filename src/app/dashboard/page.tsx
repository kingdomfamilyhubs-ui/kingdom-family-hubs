"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { 
  Users, 
  MessageSquare, 
  Bell, 
  Search, 
  MoreVertical, 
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
  Star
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

/**
 * ELITE DASHBOARD TERMINAL
 * Matches the reference image exactly.
 */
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
      <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
    </div>
  );

  const displayName = profile?.fullName || user?.displayName || "Daniel Carter";
  const role = profile?.roleId || "HR Manager";

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fade-in pb-32">
      {/* 1. ELITE HEADER */}
      <header className="flex items-center justify-between px-2">
        <div className="flex items-center gap-4">
           <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-12 w-12 rounded-xl ring-2 ring-slate-100 shadow-sm" />
           <div className="flex flex-col leading-none">
              <h2 className="text-sm font-black text-slate-900">{displayName}</h2>
              <span className="text-[10px] font-bold text-slate-400 mt-1">{role}</span>
           </div>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full bg-slate-100/50 relative">
              <Bell className="h-4 w-4 text-slate-900" />
              <div className="absolute top-2.5 right-2.5 h-2 w-2 bg-[#ff8c00] rounded-full border-2 border-white" />
           </Button>
           <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full bg-slate-100/50">
              <Menu className="h-4 w-4 text-slate-900" />
           </Button>
        </div>
      </header>

      {/* 2. PROGRESS CARD (TASKS) */}
      <Card className="rounded-[2.5rem] border-none bg-[#1c1c1e] text-white p-8 shadow-2xl relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:rotate-12 transition-transform">
            <Zap className="h-24 w-24 text-primary" />
         </div>
         <div className="relative z-10 space-y-10">
            <div className="flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-xl bg-white/10 flex items-center justify-center">
                    <FileText className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Tasks</span>
               </div>
               <button className="text-slate-500 hover:text-white transition-colors">
                  <MoreHorizontal className="h-5 w-5" />
               </button>
            </div>

            <div className="space-y-4">
               <div className="flex items-end justify-between">
                  <h3 className="text-6xl font-black italic tracking-tighter">72%</h3>
                  <div className="flex items-center gap-1 text-[10px] font-black text-[#ff8c00] mb-2">
                     <ArrowUpRight className="h-3 w-3" />
                     ↑ +5%
                  </div>
               </div>
               <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#ff8c00] rounded-full shadow-[0_0_15px_rgba(255,140,0,0.5)] transition-all duration-1000 ease-out" 
                    style={{ 
                      width: '72%',
                      backgroundImage: 'linear-gradient(45deg, rgba(255,255,255,0.1) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.1) 75%, transparent 75%, transparent)',
                      backgroundSize: '20px 20px'
                    }} 
                  />
               </div>
            </div>
         </div>
      </Card>

      {/* 3. METRICS GRID */}
      <div className="grid grid-cols-2 gap-6">
         {/* HOURS CARD */}
         <Card className="rounded-[2.5rem] border-none bg-white p-6 shadow-xl border border-slate-50 space-y-6">
            <div className="flex items-center justify-between">
               <div className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-900 shadow-sm">
                  <Clock className="h-5 w-5" />
               </div>
               <button className="text-slate-300">
                  <MoreHorizontal className="h-4 w-4" />
               </button>
            </div>
            <div className="space-y-1">
               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Hours</span>
               <div className="flex items-end gap-3">
                  <h4 className="text-3xl font-black italic text-slate-900">29</h4>
                  <span className="text-[8px] font-black text-slate-300 mb-1.5">↓ -2%</span>
               </div>
            </div>
         </Card>

         {/* MEMBERS CARD */}
         <Card className="rounded-[2.5rem] border-none bg-white p-6 shadow-xl border border-slate-50 space-y-6">
            <div className="flex items-center justify-between">
               <div className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-900 shadow-sm">
                  <Users className="h-5 w-5" />
               </div>
               <button className="text-slate-300">
                  <MoreHorizontal className="h-4 w-4" />
               </button>
            </div>
            <div className="space-y-1">
               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Members</span>
               <div className="flex items-end gap-3">
                  <h4 className="text-3xl font-black italic text-slate-900">7</h4>
                  <span className="text-[8px] font-black text-[#ff8c00] mb-1.5">↑ +10%</span>
               </div>
            </div>
         </Card>
      </div>

      {/* 4. UPCOMING EVENTS */}
      <section className="space-y-6 px-2">
         <div className="flex items-center justify-between">
            <h3 className="text-lg font-black uppercase italic text-slate-900 tracking-tighter">Upcoming events</h3>
            <button className="text-[10px] font-black text-[#ff8c00] uppercase tracking-widest">See all</button>
         </div>

         <div className="space-y-3">
            {[
              { title: "Project Review", date: "19 Aug, 2:30 PM", icon: Edit3 },
              { title: "Workforce Summit", date: "21 Aug, 5:00-7:00 PM", icon: Star },
              { title: "Monthly meeting", date: "21 Aug, 9:00 AM", icon: ClipboardList }
            ].map((event, i) => (
              <Card key={i} className="rounded-3xl border-none shadow-md bg-white p-5 hover:bg-slate-50 transition-all group border border-slate-50">
                 <div className="flex items-center justify-between">
                    <div className="flex items-center gap-5">
                       <div className="h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all shadow-inner">
                          <event.icon className="h-5 w-5" />
                       </div>
                       <div className="space-y-1">
                          <h4 className="text-sm font-black uppercase italic text-slate-900">{event.title}</h4>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{event.date}</p>
                       </div>
                    </div>
                    <button className="text-slate-300 hover:text-slate-600 transition-colors">
                       <MoreHorizontal className="h-5 w-5" />
                    </button>
                 </div>
              </Card>
            ))}
         </div>
      </section>
    </div>
  );
}

function ClipboardList({ className }: { className?: string }) {
  return <Badge variant="ghost" className="p-0"><Users className={className} /></Badge>;
}
