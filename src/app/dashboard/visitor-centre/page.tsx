"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, where, limit, doc } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  UserPlus, 
  MapPin, 
  Heart, 
  Zap, 
  ChevronRight, 
  Users, 
  BookOpen, 
  History, 
  ShieldCheck, 
  MessageSquare,
  Flame,
  Globe,
  Waypoints,
  Sparkles,
  Loader2,
  Calendar,
  Home,
  ArrowRight,
  Crown,
  CheckCircle2,
  Shield,
  QrCode,
  UserCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { JOURNEY_STAGES } from "@/lib/visitor-centre";

export default function VisitorCentreHome() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  
  const visitorQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "visitors"), where("userId", "==", user.uid), limit(1)) : null,
    [firestore, user]
  );
  const { data: visitors, isLoading } = useCollection(visitorQuery);
  const activeVisitor = visitors?.[0];

  if (isLoading) return <div className="p-40 text-center"><Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" /></div>;

  const displayName = activeVisitor?.firstName || user?.displayName?.split(' ')[0] || "Citizen";

  // SCREEN 7: VISITOR DASHBOARD
  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fade-in pb-24 px-4">
      <header className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')} className="rounded-full">
          <ChevronLeft className="h-6 w-6 text-slate-400" />
        </Button>
        <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center p-1">
               <Users className="h-full w-auto text-primary" />
            </div>
            <span className="font-headline text-sm font-black uppercase italic text-slate-900">Family Hubs</span>
        </div>
        <Button variant="ghost" size="icon" className="rounded-full opacity-0">
          <Menu className="h-6 w-6" />
        </Button>
      </header>

      <div className="space-y-4">
        <h1 className="text-3xl font-black uppercase italic text-slate-900">Welcome, {displayName}</h1>
        <Badge className="bg-emerald-500 text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full flex items-center gap-2 w-fit">
           <CheckCircle2 className="h-3 w-3" /> CONNECTED VISITOR
        </Badge>
      </div>

      <Card className="rounded-[2.5rem] border border-slate-100 bg-white shadow-2xl p-8 text-center space-y-8">
         <div className="space-y-2">
            <span className="text-[10px] font-black uppercase text-[#0047ab] tracking-widest">Your Next Step</span>
            <h3 className="text-xl font-black uppercase italic text-slate-900">Connect with a Family Hub</h3>
         </div>

         <Button 
          onClick={() => router.push('/dashboard/hubs')}
          className="h-14 px-10 bg-[#ff8c00] hover:bg-[#e67e00] text-white rounded-full font-black uppercase italic text-xs shadow-xl gap-3 w-full"
         >
           Continue Journey <ArrowRight className="h-4 w-4" />
         </Button>

         <div className="p-6 bg-slate-50 rounded-3xl inline-block mx-auto border-2 border-dashed border-slate-100">
            <QrCode className="h-32 w-32 text-slate-900" strokeWidth={1.5} />
         </div>

         <p className="text-[10px] font-medium text-slate-400 italic max-w-[280px] mx-auto leading-relaxed">
            "A member of our visitor care team will connect with you."
         </p>
      </Card>

      <div className="grid grid-cols-1 gap-4">
         <Button onClick={() => router.push('/dashboard/visitor-centre/journey')} className="h-14 bg-[#0047ab] text-white font-black uppercase italic text-[10px] rounded-xl shadow-lg justify-start px-6 gap-3">
            <Waypoints className="h-4 w-4 text-[#ff8c00]" /> View My Journey
         </Button>
         <Button onClick={() => router.push('/dashboard/prayer-wall')} className="h-14 bg-[#ff8c00] text-white font-black uppercase italic text-[10px] rounded-xl shadow-lg justify-start px-6 gap-3">
            <Flame className="h-4 w-4 text-white" /> Request Prayer
         </Button>
         <Button onClick={() => router.push('/dashboard/hubs')} variant="outline" className="h-14 border-2 border-slate-100 text-slate-600 font-black uppercase italic text-[10px] rounded-xl shadow-sm justify-start px-6 gap-3">
            <Globe className="h-4 w-4 text-[#0047ab]" /> Explore Family Hubs
         </Button>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 h-20 flex items-center justify-around px-6 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
         {[
           { icon: Home, label: "Home", href: "/dashboard/visitor-centre" },
           { icon: Waypoints, label: "Journey", href: "/dashboard/visitor-centre/journey" },
           { icon: Heart, label: "Prayer", href: "/dashboard/prayer-wall" },
           { icon: Users, label: "Family Hub", href: "/dashboard/hubs" },
           { icon: User, label: "Profile", href: "/dashboard/profile" }
         ].map((t) => (
           <button key={t.label} onClick={() => router.push(t.href)} className="flex flex-col items-center gap-1.5 text-slate-300 hover:text-primary transition-colors">
              <t.icon className="h-5 w-5" />
              <span className="text-[8px] font-black uppercase tracking-widest">{t.label}</span>
           </button>
         ))}
      </nav>
    </div>
  );
}

function ChevronLeft({ className }: { className?: string }) {
  return <ChevronLeft className={className} />;
}
function Menu({ className }: { className?: string }) {
  return <LayoutGrid className={className} />;
}
