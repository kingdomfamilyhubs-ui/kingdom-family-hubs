"use client";

import React from "react";
import { useRouter, usePathname } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  MessageSquare, 
  Calendar, 
  ChevronLeft, 
  ShieldCheck, 
  Users, 
  Heart, 
  User, 
  Home, 
  Waypoints,
  Menu,
  ChevronRight,
  Target
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

/**
 * SCREEN 10: MY MENTOR
 */
export default function MyMentorTerminal() {
  const router = useRouter();
  const pathname = usePathname();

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

  const currentPath = (href: string) => pathname === href;

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fade-in pb-32 px-4 pt-6">
      <header className="flex items-center justify-between">
        <div className="h-10 w-10 bg-slate-50 rounded-full flex items-center justify-center">
           <ChevronLeft className="h-6 w-6 text-slate-400" />
        </div>
        <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center p-1.5">
               <Users className="h-full w-auto text-primary" />
            </div>
            <span className="font-headline text-sm font-black uppercase italic text-slate-900">My Mentor</span>
        </div>
        <div className="h-10 w-10 bg-slate-50 rounded-full flex items-center justify-center">
           <Menu className="h-6 w-6 text-slate-400" />
        </div>
      </header>

      <Card className="rounded-[3rem] border-none bg-white shadow-2xl overflow-hidden text-center relative group border border-slate-50">
         <div className="absolute top-0 right-0 p-8 opacity-5"><ShieldCheck className="h-24 w-24" /></div>
         <CardContent className="p-10 space-y-10">
            <div className="relative inline-block">
               <Avatar className="h-32 w-32 md:h-40 md:w-40 rounded-[2.5rem] border-4 border-slate-50 shadow-2xl">
                  <AvatarImage src={mentor.photo} className="object-cover" />
                  <AvatarFallback className="bg-primary text-white text-4xl font-black">{mentor.name[0]}</AvatarFallback>
               </Avatar>
               <div className="absolute -bottom-2 -right-2 h-10 w-10 bg-emerald-500 rounded-2xl border-4 border-white flex items-center justify-center text-white shadow-lg">
                  <ShieldCheck className="h-5 w-5" />
               </div>
            </div>
            
            <div className="space-y-2">
               <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">{mentor.name}</h3>
               <p className="text-[10px] font-black text-[#0047ab] uppercase tracking-widest">{mentor.role}</p>
               <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{mentor.track}</p>
            </div>

            <div className="space-y-4 pt-8 border-t border-slate-50">
               <div className="flex justify-between items-center text-[9px] font-black uppercase text-slate-400 tracking-widest">
                  <span>Mentorship Progress</span>
                  <span className="text-[#0047ab]">{mentor.progress}%</span>
               </div>
               <Progress value={mentor.progress} className="h-2 bg-slate-100" />
               <p className="text-[9px] font-bold text-slate-400 uppercase">{mentor.sessionsDone} of {mentor.sessionsTotal} sessions completed</p>
            </div>

            <Card className="p-6 bg-slate-50 border-none rounded-2xl space-y-1 text-left shadow-inner">
               <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Next Scheduled Meeting</span>
               <p className="text-sm font-black text-slate-900 uppercase italic">{mentor.nextMeeting}</p>
            </Card>

            <div className="space-y-4">
               <Button className="w-full h-16 bg-[#0047ab] text-white rounded-2xl font-black uppercase italic text-[10px] shadow-lg gap-2">
                  <MessageSquare className="h-4 w-4" /> Message Mentor
               </Button>
               <div className="grid grid-cols-2 gap-4">
                  <Button variant="outline" className="h-14 border-2 border-slate-100 text-slate-600 rounded-2xl font-black uppercase italic text-[9px] shadow-sm gap-2">
                    <Calendar className="h-4 w-4" /> Schedule
                  </Button>
                  <Button variant="ghost" className="h-14 bg-slate-50 text-[9px] font-black uppercase text-slate-400 tracking-widest gap-2 rounded-2xl">
                    <Target className="h-4 w-4" /> Progress
                  </Button>
               </div>
            </div>
         </CardContent>
      </Card>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 h-24 flex items-center justify-around px-8 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] rounded-t-[2.5rem]">
         {[
           { icon: Home, label: "Home", href: "/dashboard/visitor-centre" },
           { icon: Waypoints, label: "Journey", href: "/dashboard/visitor-centre/journey" },
           { icon: Heart, label: "Prayer", href: "/dashboard/prayer-wall" },
           { icon: Users, label: "Family Hub", href: "/dashboard/hubs" },
           { icon: User, label: "Profile", href: "/dashboard/profile" }
         ].map((t) => (
           <button key={t.label} onClick={() => router.push(t.href)} className={cn("flex flex-col items-center gap-1.5 transition-all duration-300", currentPath(t.href) ? "text-[#0047ab] scale-110" : "text-slate-300")}>
              <t.icon className={cn("h-6 w-6", currentPath(t.href) && "fill-[#0047ab]")} />
              <span className="text-[8px] font-black uppercase tracking-widest">{t.label}</span>
           </button>
         ))}
      </nav>
    </div>
  );
}
