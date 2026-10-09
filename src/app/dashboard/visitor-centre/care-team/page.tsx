
"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  MessageSquare, 
  Phone, 
  Heart,
  ChevronLeft,
  ShieldCheck
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getConversationId } from "@/lib/chat";
import { useUser } from "@/firebase";

const TEAM = [
  { id: "leader-sarah", name: "Sarah Banda", role: "Visitor Care Worker", phone: "+260 97 111 2222", photo: "https://picsum.photos/seed/sarah/200/200" },
  { id: "pastor-james", name: "Pastor James Chisenga", role: "Pastoral Contact", phone: "+260 97 333 4444", photo: "https://picsum.photos/seed/james/200/200" },
  { id: "mentor-grace", name: "Grace Mumba", role: "Institutional Mentor", phone: "+260 97 555 6666", photo: "https://picsum.photos/seed/grace/200/200" }
];

/**
 * CARE TEAM ROSTER
 * High-fidelity interface for direct chat handshake with assigned leaders.
 */
export default function MyCareTeam() {
  const router = useRouter();
  const { user } = useUser();

  const handleMessage = (targetId: string) => {
    if (!user) return;
    const chatId = getConversationId(user.uid, targetId);
    router.push(`/dashboard/communications/chat/${chatId}`);
  };

  return (
    <div className="max-w-xl mx-auto space-y-12 animate-fade-in pb-32 pt-6 px-4">
      <header className="space-y-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 border border-slate-100" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Badge className="bg-[#0b0e14] text-accent border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Support Squad</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-rose-500 font-black uppercase tracking-[0.3em] text-[10px]">
            <Heart className="h-4 w-4" />
            Care Oversight
          </div>
          <h2 className="text-3xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">My Care Team</h2>
        </div>
      </header>

      <div className="space-y-6">
        {TEAM.map((member) => (
          <Card key={member.id} className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-xl overflow-hidden group">
            <CardContent className="p-6 md:p-8 flex items-center gap-6">
               <Avatar className="h-16 w-16 md:h-20 md:w-20 rounded-[1.8rem] ring-4 ring-white/5 shadow-lg">
                  <AvatarImage src={member.photo} className="object-cover" />
                  <AvatarFallback className="bg-primary text-white font-black text-xl">{member.name[0]}</AvatarFallback>
               </Avatar>
               
               <div className="flex-1 min-w-0 space-y-4">
                  <div className="space-y-1">
                     <h4 className="text-lg font-black uppercase italic text-white leading-none truncate">{member.name}</h4>
                     <p className="text-[10px] font-black text-accent uppercase tracking-widest">{member.role}</p>
                     <p className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.2em]">{member.phone}</p>
                  </div>
                  
                  <div className="flex gap-3">
                     <Button 
                        onClick={() => handleMessage(member.id)}
                        size="sm" 
                        className="h-11 rounded-xl bg-accent text-primary font-black uppercase text-[9px] gap-2 flex-1 shadow-lg hover:brightness-110"
                     >
                        <MessageSquare className="h-3.5 w-3.5" /> Message
                     </Button>
                     <Button variant="outline" size="sm" className="h-11 rounded-xl border-white/10 bg-white/5 text-white font-black uppercase text-[9px] gap-2 flex-1 hover:bg-white/10">
                        <Phone className="h-3.5 w-3.5 text-accent" /> Call
                     </Button>
                  </div>
               </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center space-y-6 pt-10">
         <div className="flex items-center justify-center gap-3 py-4 bg-slate-50 rounded-2xl border border-slate-100">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            <span className="text-[9px] font-black uppercase text-slate-400 tracking-[0.4em]">Authorized Care Grid Active</span>
         </div>
         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic leading-relaxed px-10">
           "Our care workers and pastors are standing by to guide your synchronization with the mandate."
         </p>
      </div>
    </div>
  );
}
