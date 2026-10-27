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
  ChevronDown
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

  const displayName = profile?.fullName || user?.displayName || "Member";
  const role = profile?.roleId || "Member";

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fade-in pb-32">
      {/* 1. TOP COMMAND BAR */}
      <header className="flex items-center justify-between px-2">
        <div className="flex items-center gap-4">
           <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-12 w-12 rounded-2xl shadow-xl" />
           <div className="flex flex-col">
              <h2 className="text-sm font-black text-white italic uppercase leading-none">{displayName}</h2>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">{role}</p>
           </div>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full bg-white/5 text-white/40 hover:text-white">
              <Bell className="h-4 w-4" />
           </Button>
           <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full bg-white/5 text-white/40 hover:text-white">
              <Menu className="h-4 w-4" />
           </Button>
        </div>
      </header>

      {/* 2. PRIMARY PROGRESS (TASKS) */}
      <Card className="rounded-[2.5rem] border-none bg-white/5 text-white p-8 relative overflow-hidden group shadow-2xl">
         <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-3">
               <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-white" />
               </div>
               <span className="text-xs font-black uppercase tracking-widest italic">Tasks</span>
            </div>
            <MoreHorizontal className="h-4 w-4 text-white/20" />
         </div>

         <div className="space-y-4">
            <div className="flex items-end justify-between">
               <h3 className="text-6xl font-black italic tracking-tighter">72%</h3>
               <div className="flex items-center gap-1 text-[10px] font-black text-slate-500 mb-2">
                  <TrendingUp className="h-3 w-3 text-slate-500" /> ↑ +5%
               </div>
            </div>
            
            {/* STRIPED PROGRESS RAIL - EXACT MOCKUP STYLE */}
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
         <Card className="rounded-[2.5rem] border-none bg-white/5 p-6 space-y-6 shadow-xl relative overflow-hidden group">
            <div className="flex justify-between items-start">
               <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-white" />
               </div>
               <MoreHorizontal className="h-3 w-3 text-white/20" />
            </div>
            <div className="space-y-1">
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Hours</span>
               <div className="flex items-end gap-3">
                  <h4 className="text-4xl font-black italic">29</h4>
                  <div className="flex items-center gap-0.5 text-[8px] font-black text-slate-600 mb-1.5">
                    <ChevronDown className="h-2 w-2" /> -2%
                  </div>
               </div>
            </div>
         </Card>

         <Card className="rounded-[2.5rem] border-none bg-white/5 p-6 space-y-6 shadow-xl relative overflow-hidden group">
            <div className="flex justify-between items-start">
               <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
                  <Users className="h-5 w-5" />
               </div>
               <MoreHorizontal className="h-3 w-3 text-white/20" />
            </div>
            <div className="space-y-1">
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Members</span>
               <div className="flex items-end gap-3">
                  <h4 className="text-4xl font-black italic">7</h4>
                  <div className="flex items-center gap-0.5 text-[8px] font-black text-primary mb-1.5">
                    <TrendingUp className="h-2 w-2" /> +10%
                  </div>
               </div>
            </div>
         </Card>
      </div>

      {/* 4. UPCOMING EVENTS */}
      <section className="space-y-6">
         <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black uppercase italic text-white tracking-tight">Upcoming events</h3>
            <button className="text-[10px] font-black text-primary uppercase tracking-widest">See all</button>
         </div>

         <div className="space-y-3">
            {[
              { title: "Project Review", date: "19 Aug, 2.30 PM", icon: Edit3 },
              { title: "Workforce Summit", date: "21 Aug, 5.00-7.00 PM", icon: Star },
              { title: "Monthly meeting", date: "21 Aug, 9.00 AM", icon: ClipboardList }
            ].map((event, i) => (
              <Card key={i} className="rounded-2xl border-none bg-white/5 p-4 flex items-center justify-between shadow-lg group hover:bg-white/10 transition-all">
                 <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center text-white shadow-inner">
                       <event.icon className="h-6 w-6" />
                    </div>
                    <div className="space-y-0.5">
                       <h4 className="text-sm font-black uppercase italic text-white truncate max-w-[150px]"><AutoTranslate>{event.title}</AutoTranslate></h4>
                       <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{event.date}</p>
                    </div>
                 </div>
                 <MoreHorizontal className="h-4 w-4 text-white/20 group-hover:text-white transition-colors" />
              </Card>
            ))}
         </div>
      </section>
    </div>
  );
}

function Loader2({ className }: { className?: string }) {
  return <div className={cn("h-4 w-4 rounded-full border-2 border-white/20 border-t-white animate-spin", className)} />;
}