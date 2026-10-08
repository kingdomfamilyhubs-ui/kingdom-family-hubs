"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageSquare, Phone, ChevronLeft, ShieldCheck, Users, Heart, User, Home, Waypoints } from "lucide-react";
import { useTranslation } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

const TEAM = [
  { name: "Sarah Banda", role: "Visitor Care Worker", phone: "+260 97 111 2222", photo: "https://picsum.photos/seed/sarah/200/200" },
  { name: "Pastor James Chisenga", role: "Pastoral Contact", phone: "+260 97 333 4444", photo: "https://picsum.photos/seed/james/200/200" },
  { name: "Grace Mumba", role: "Mentor", phone: "+260 97 555 6666", photo: "https://picsum.photos/seed/grace/200/200" }
];

/**
 * SCREEN 9: MY CARE TEAM
 * Displays the specific institutional support roster assigned to the citizen.
 */
export default function MyCareTeam() {
  const router = useRouter();
  const { t } = useTranslation();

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
            <span className="font-headline text-sm font-black uppercase italic text-slate-900">My Care Team</span>
        </div>
        <div className="h-8 w-8 opacity-0" />
      </header>

      <div className="space-y-1">
        <h2 className="text-sm font-black uppercase tracking-widest text-[#0047ab]">YOUR CARE TEAM</h2>
        <div className="h-1 w-12 bg-[#ff8c00] rounded-full" />
      </div>

      <div className="space-y-6">
        {TEAM.map((member) => (
          <Card key={member.name} className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden group">
            <CardContent className="p-8 flex items-center gap-6">
               <Avatar className="h-20 w-20 md:h-24 md:w-24 rounded-[2rem] ring-4 ring-slate-50 shadow-lg">
                  <AvatarImage src={member.photo} className="object-cover" />
                  <AvatarFallback className="bg-[#0047ab] text-white font-black text-2xl">{member.name[0]}</AvatarFallback>
               </Avatar>
               
               <div className="flex-1 min-w-0 space-y-4">
                  <div className="space-y-1">
                     <h4 className="text-lg font-black uppercase italic text-slate-900 leading-none">{member.name}</h4>
                     <p className="text-[10px] font-bold text-[#0047ab] uppercase tracking-widest">{member.role}</p>
                     <p className="text-[9px] font-medium text-slate-400">{member.phone}</p>
                  </div>
                  
                  <div className="flex gap-2">
                     <Button size="sm" className="h-9 rounded-xl bg-[#0047ab] text-white font-black uppercase text-[8px] gap-2 flex-1">
                        <MessageSquare className="h-3 w-3" /> Message
                     </Button>
                     <Button variant="outline" size="sm" className="h-9 rounded-xl border-[#0047ab] text-[#0047ab] font-black uppercase text-[8px] gap-2 flex-1">
                        <Phone className="h-3 w-3" /> Call
                     </Button>
                  </div>
               </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center space-y-6">
         <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic">"Only authorized contacts are shown."</p>
         <Button className="w-full h-14 bg-slate-100 hover:bg-slate-200 text-slate-900 font-black uppercase italic text-[10px] rounded-2xl shadow-sm border border-slate-200">
            Request Appointment
          </Button>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-100 h-20 flex items-center justify-around px-6">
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
