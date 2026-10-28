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
  ClipboardList,
  Building
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SmartAvatar } from "@/components/smart-avatar";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { usePerspective } from "@/context/PerspectiveContext";
import { useResolvedMedia } from "@/lib/media-vault";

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

  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);
  
  const churchHeroUrl = useResolvedMedia(landingSettings?.churchHeroImageUrl);

  if (profileLoading) return (
    <div className="h-full flex flex-col items-center justify-center py-40">
      <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
    </div>
  );

  const displayName = profile?.fullName || user?.displayName || "Member";
  const role = profile?.roleId === "High Command" ? "Admin" : (profile?.roleId || "Kingdom Citizen");

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fade-in pb-32 px-4 md:px-10">
      
      {/* HERO SECTOR (CHURCH ONLY) */}
      {perspective === 'CHURCH' && (
        <section className="px-2">
          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative group border-t-4 border-primary aspect-video w-full">
            <div className="absolute inset-0 z-0">
               {churchHeroUrl ? (
                 <img src={churchHeroUrl} className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-1000" alt="Church Hero" />
               ) : (
                 <div className="w-full h-full bg-gradient-to-br from-slate-900 to-black flex items-center justify-center">
                    <Building className="h-20 w-20 text-white/5" />
                 </div>
               )}
               <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-transparent to-transparent opacity-60" />
            </div>
            
            <div className="absolute bottom-8 left-8 right-8 z-10 space-y-2">
               <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase tracking-[0.4em] px-3 py-1 rounded-full w-fit">
                  Citizen Terminal
               </Badge>
               <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none tracking-tighter drop-shadow-xl">
                  Kingdom <br /> <span className="text-primary">Citizenship</span>
               </h3>
            </div>
          </Card>
        </section>
      )}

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
          <Card className="h-full rounded-[2.5rem] border-none bg-white p-8 md:p-12 relative overflow-hidden group shadow-2xl">
             <div className="flex justify-between items-start mb-10 relative z-10">
                <div className="flex items-center gap-4">
                   <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center border border-slate-200">
                      <FileText className="h-6 w-6 text-slate-900" />
                   </div>
                   <h4 className="text-lg font-black uppercase italic text-slate-900">Tasks</h4>
                </div>
                <MoreHorizontal className="h-6 w-6 text-slate-300" />
             </div>

             <div className="space-y-6 relative z-10">
                <div className="flex items-end justify-between">
                   <h3 className="text-6xl md:text-8xl font-black italic tracking-tighter leading-none text-slate-900">72%</h3>
                   <div className="flex items-center gap-1.5 text-[10px] font-black text-primary mb-3">
                      <TrendingUp className="h-3 w-3" /> ↑ +5%
                   </div>
                </div>
                
                <div className="h-6 w-full bg-slate-100 rounded-full overflow-hidden p-1 border border-slate-100 shadow-inner">
                   <div 
                     className="h-full bg-primary rounded-full transition-all duration-1000 ease-out relative overflow-hidden striped-progress shadow-lg" 
                     style={{ width: '72%' }}
                   />
                </div>
             </div>
          </Card>
        </div>

        {/* 3. BIFURCATED METRICS */}
        <div className="lg:col-span-4 flex flex-col gap-6 md:gap-8">
           <Card className="flex-1 rounded-[2.5rem] border-none bg-white p-8 space-y-8 shadow-xl relative overflow-hidden group">
              <div className="flex justify-between items-start">
                 <div className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors border border-slate-100">
                    <Clock className="h-5 w-5" />
                 </div>
                 <MoreHorizontal className="h-5 w-5 text-slate-200" />
              </div>
              <div className="space-y-1">
                 <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Hours</span>
                 <div className="flex items-end justify-between">
                    <h4 className="text-5xl font-black italic leading-none text-slate-900">29</h4>
                    <div className="flex items-center gap-0.5 text-[10px] font-black text-red-500 mb-1">
                      <ChevronDown className="h-3 w-3" /> -2%
                    </div>
                 </div>
              </div>
           </Card>

           <Card className="flex-1 rounded-[2.5rem] border-none bg-white p-8 space-y-8 shadow-xl relative overflow-hidden group">
              <div className="flex justify-between items-start">
                 <div className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors border border-slate-100">
                    <Users className="h-5 w-5" />
                 </div>
                 <MoreHorizontal className="h-5 w-5 text-slate-200" />
              </div>
              <div className="space-y-1">
                 <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Members</span>
                 <div className="flex items-end justify-between">
                    <h4 className="text-5xl font-black italic leading-none text-slate-900">142</h4>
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
                <Card key={i} className="rounded-[1.8rem] border-none bg-white p-5 flex items-center justify-between shadow-lg group hover:bg-slate-50 transition-all border border-slate-100">
                   <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 group-hover:bg-primary group-hover:text-white transition-colors">
                         <event.icon className={cn("h-5 w-5", event.color)} />
                      </div>
                      <div className="space-y-1">
                         <h4 className="text-sm font-black uppercase italic text-slate-900 truncate max-w-[200px]"><AutoTranslate>{event.title}</AutoTranslate></h4>
                         <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{event.date}</p>
                      </div>
                   </div>
                   <MoreHorizontal className="h-5 w-5 text-slate-200" />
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
                <Card key={action.label} className="rounded-[2.5rem] border-none bg-white p-8 flex flex-col items-center justify-center gap-4 group cursor-pointer hover:shadow-2xl transition-all shadow-xl border border-slate-100" onClick={() => router.push(action.href)}>
                   <div className="h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 border border-slate-100">
                      <action.icon className={cn("h-7 w-7", action.color)} />
                   </div>
                   <span className="text-[10px] font-black uppercase italic tracking-widest text-slate-500 group-hover:text-primary transition-colors">{action.label}</span>
                </Card>
              ))}
           </div>
        </section>
      </div>
    </div>
  );
}
