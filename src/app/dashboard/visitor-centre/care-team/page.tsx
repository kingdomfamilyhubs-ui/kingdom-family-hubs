"use client";

import React from "react";
import { useRouter, usePathname } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  MessageSquare, 
  Phone, 
  ChevronLeft, 
  Users, 
  Heart, 
  User, 
  Home, 
  Waypoints,
  Menu
} from "lucide-react";
import { cn } from "@/lib/utils";

const TEAM = [
  { name: "Sarah Banda", role: "Visitor Care Worker", phone: "+260 97 111 2222", photo: "https://picsum.photos/seed/sarah/200/200" },
  { name: "Pastor James Chisenga", role: "Pastoral Contact", phone: "+260 97 333 4444", photo: "https://picsum.photos/seed/james/200/200" },
  { name: "Grace Mumba", role: "Mentor", phone: "+260 97 555 6666", photo: "https://picsum.photos/seed/grace/200/200" }
];

/**
 * SCREEN 9: MY CARE TEAM
 */
export default function MyCareTeam() {
  const router = useRouter();
  const pathname = usePathname();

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
            <span className="font-headline text-sm font-black uppercase italic text-slate-900">My Care Team</span>
        </div>
        <div className="h-10 w-10 bg-slate-50 rounded-full flex items-center justify-center">
           <Menu className="h-6 w-6 text-slate-400" />
        </div>
      </header>

      <div className="space-y-1">
        <h2 className="text-sm font-black uppercase tracking-widest text-[#0047ab]">YOUR CARE TEAM</h2>
        <div className="h-1 w-12 bg-[#ff8c00] rounded-full" />
      </div>

      <div className="space-y-4">
        {TEAM.map((member) => (
          <Card key={member.name} className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden group">
            <CardContent className="p-6 md:p-8 flex items-center gap-6">
               <Avatar className="h-16 w-16 md:h-20 md:w-20 rounded-[1.8rem] ring-4 ring-slate-50 shadow-lg">
                  <AvatarImage src={member.photo} className="object-cover" />
                  <AvatarFallback className="bg-[#0047ab] text-white font-black text-xl">{member.name[0]}</AvatarFallback>
               </Avatar>
               
               <div className="flex-1 min-w-0 space-y-4">
                  <div className="space-y-1">
                     <h4 className="text-base font-black uppercase italic text-slate-900 leading-none truncate">{member.name}</h4>
                     <p className="text-[10px] font-bold text-[#0047ab] uppercase tracking-widest">{member.role}</p>
                     <p className="text-[9px] font-medium text-slate-400">{member.phone}</p>
                  </div>
                  
                  <div className="flex gap-2">
                     <Button size="sm" className="h-9 rounded-xl bg-[#0047ab] text-white font-black uppercase text-[8px] gap-2 flex-1">
                        <MessageSquare className="h-3.5 w-3.5" /> Message
                     </Button>
                     <Button variant="outline" size="sm" className="h-9 rounded-xl border-[#0047ab] text-[#0047ab] font-black uppercase text-[8px] gap-2 flex-1">
                        <Phone className="h-3.5 w-3.5" /> Call
                     </Button>
                  </div>
               </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center space-y-6">
         <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic">"Only authorized contacts are shown."</p>
         <Button className="w-full h-16 bg-[#0b0e14] text-white font-black uppercase italic text-[10px] rounded-2xl shadow-xl">
            Request Appointment
          </Button>
      </div>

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
