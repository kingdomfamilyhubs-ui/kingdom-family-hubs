"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageSquare, Calendar, ChevronLeft, ShieldCheck, Users, Heart, User, Trophy, Layout, Home, Waypoints } from "lucide-react";
import { useTranslation } from "@/context/LanguageContext";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

/**
 * SCREEN 10: MY MENTOR
 * Specialized terminal for tracking personal discipleship alignment.
 */
export default function MyMentorTerminal() {
  const router = useRouter();
  const { t } = useTranslation();

  const mentor = {
    name: "David Phiri",
    role: "Discipleship Mentor",
    track: "Leadership Development",
    photo: "https://picsum.photos/seed/david/200/200",
    progress: 60,
    sessionsDone: 3,
    sessionsTotal: 5,
    nextMeeting: "25 Oct 2025 • 10:00 AM"
  };

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fade-in pb-32 px-4">
      <header className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
          <ChevronLeft className="h-6 w-6 text-slate-400" />
        </Button>
        <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center p-1">
               <Users className="h-full w-auto text-primary" />
            </div>
            <span className="font-headline text-sm font-black uppercase italic text-slate-900">My Mentor</span>
        </div>
        <div className="h-8 w-8 opacity-0" />
      </header>

      <Card className="rounded-[3rem] border-none bg-white shadow-2xl overflow-hidden text-center relative group border border-slate-50">
         <CardContent className="p-10 space-y-8">
            <div className="relative inline-block">
               <Avatar className="h-32 w-32 md:h-40 md:w-40 rounded-[3rem] border-4 border-slate-50 shadow-2xl">
                  <AvatarImage src={mentor.photo} className="object-cover" />
                  <AvatarFallback className="bg-primary text-white text-4xl font-black">{mentor.name[0]}</AvatarFallback>
               </Avatar>
               <div className="absolute -bottom-2 -right-2 h-10 w-10 bg-emerald-500 rounded-2xl border-4 border-white flex items-center justify-center text-white shadow-lg">
                  <ShieldCheck className="h-5 w-5" />
               </div>
            </div>
            
            <div className="space-y-1">
               <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">{mentor.name}</h3>
               <p className="text-[10px] font-black text-[#0047ab] uppercase tracking-widest">{mentor.role}</p>
               <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em]">{mentor.track}</p>
            </div>

            <div className="space-y-4 pt-6 border-t border-slate-50">
               <div className="flex justify-between items-center text-[9px] font-black uppercase text-slate-400 tracking-widest">
                  <span>Progress</span>
                  <span className="text-primary">{mentor.progress}%</span>
               </div>
               <Progress value={mentor.progress} className="h-2 bg-slate-100" />
               <p className="text-[9px] font-bold text-slate-400 uppercase">{mentor.sessionsDone} of {mentor.sessionsTotal} sessions completed</p>
            </div>

            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-1 text-left">
               <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Next Meeting</span>
               <p className="text-sm font-black text-slate-900 uppercase italic">{mentor.nextMeeting}</p>
            </div>

            <div className="grid grid-cols-1 gap-3">
               <Button className="h-14 bg-[#0047ab] text-white rounded-2xl font-black uppercase italic text-[10px] shadow-lg gap-2">
                  <MessageSquare className="h-4 w-4" /> Message Mentor
               </Button>
               <Button variant="outline" className="h-14 border-2 border-slate-100 text-slate-600 rounded-2xl font-black uppercase italic text-[10px] shadow-sm gap-2">
                  <Calendar className="h-4 w-4" /> Schedule Meeting
               </Button>
               <Button variant="ghost" className="h-10 text-[9px] font-black uppercase text-slate-400 tracking-widest gap-2">
                  <Layout className="h-3.5 w-3.5" /> View Progress
               </Button>
            </div>
         </CardContent>
      </Card>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 h-20 flex items-center justify-around px-6 shadow-2xl">
         {[
           { icon: Home, label: "Home", href: "/dashboard/visitor-centre" },
           { icon: Waypoints, label: "Journey", href: "/dashboard/visitor-centre/journey" },
           { icon: Heart, label: "Prayer", href: "/dashboard/prayer-wall" },
           { icon: Users, label: "Family Hub", href: "/dashboard/hubs" },
           { icon: User, label: "Profile", href: "/dashboard/profile" }
         ].map((t) => (
           <button key={t.label} onClick={() => router.push(t.href)} className="flex flex-col items-center gap-1.5 text-slate-300">
              <t.icon className="h-5 w-5" />
              <span className="text-[8px] font-black uppercase tracking-widest">{t.label}</span>
           </button>
         ))}
      </nav>
    </div>
  );
}
