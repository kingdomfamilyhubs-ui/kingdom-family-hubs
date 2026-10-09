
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
  ShieldCheck,
  Zap,
  Loader2,
  Users,
  Clock,
  ShieldAlert
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getConversationId } from "@/lib/chat";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, limit } from "firebase/firestore";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";

/**
 * CARE TEAM ROSTER
 * Dynamically resolves the assigned leader for the visitor.
 */
export default function MyCareTeam() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();

  // 1. Resolve current visitor state to detect assigned leader
  const visitorQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "visitors"), where("userId", "==", user.uid), limit(1)) : null,
    [firestore, user]
  );
  const { data: visitors, isLoading } = useCollection(visitorQuery);
  const visitor = visitors?.[0];

  const handleMessage = (targetId: string) => {
    if (!user) return;
    const chatId = getConversationId(user.uid, targetId);
    router.push(`/dashboard/communications/chat/${chatId}`);
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center py-40 opacity-20">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="max-w-xl mx-auto space-y-12 animate-fade-in pb-32 pt-6 px-4 bg-white min-h-screen">
      <header className="space-y-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 border border-slate-100" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Badge className="bg-[#0b0e14] text-accent border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Support Squad</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[#0b0e14] font-black uppercase tracking-[0.3em] text-[10px]">
            <Heart className="h-4 w-4 text-accent" />
            Care Oversight
          </div>
          <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">My Care Lead</h2>
          <p className="text-slate-500 text-sm italic font-medium">"Your assigned spiritual sentinel and primary link to High Command."</p>
        </div>
      </header>

      <div className="space-y-6">
        {visitor?.assignedLeaderId ? (
          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden group">
            <CardContent className="p-8 md:p-12 flex flex-col items-center text-center gap-8 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform"><ShieldCheck className="h-32 w-32" /></div>
               
               <div className="relative">
                  <Avatar className="h-32 w-32 md:h-40 md:w-40 rounded-[3rem] ring-8 ring-white/5 shadow-2xl transition-transform duration-700 group-hover:rotate-3">
                    <AvatarImage src={visitor.assignedLeaderPhoto} className="object-cover" />
                    <AvatarFallback className="bg-primary text-white font-black text-4xl italic">{visitor.assignedLeaderName[0]}</AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-2 -right-2 h-10 w-10 bg-emerald-500 rounded-2xl border-4 border-[#0b0e14] flex items-center justify-center shadow-xl">
                    <ShieldCheck className="h-6 w-6 text-white" />
                  </div>
               </div>
               
               <div className="space-y-3 min-w-0">
                  <div className="space-y-1">
                     <span className="text-[10px] font-black text-accent uppercase tracking-[0.4em]">Personal Lead</span>
                     <h4 className="text-2xl md:text-4xl font-black uppercase italic leading-none">{visitor.assignedLeaderName}</h4>
                     <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{visitor.assignedLeaderRole}</p>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4 w-full pt-4">
                  <Button 
                    onClick={() => handleMessage(visitor.assignedLeaderId)}
                    className="h-16 bg-accent hover:brightness-110 text-primary font-black uppercase italic text-xs rounded-2xl shadow-xl transition-all active:scale-95 flex-1"
                  >
                    <MessageSquare className="h-5 w-5 mr-2" /> Message
                  </Button>
                  <Button variant="outline" className="h-16 border-white/10 bg-white/5 text-white font-black uppercase italic text-xs rounded-2xl hover:bg-white/10 flex-1">
                    <Phone className="h-5 w-5 mr-2" /> Signal
                  </Button>
               </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="rounded-[3rem] border-none bg-slate-50 p-12 md:p-20 text-center space-y-6 border-2 border-dashed border-slate-100">
             <div className="h-20 w-20 rounded-[2.2rem] bg-white flex items-center justify-center mx-auto shadow-sm">
                <Users className="h-10 w-10 text-slate-200 animate-pulse" />
             </div>
             <div className="space-y-2">
                <h3 className="text-xl font-black uppercase italic text-slate-400">Awaiting Assignment</h3>
                <p className="text-[10px] text-slate-500 font-medium italic leading-relaxed px-10">
                  "High Command is currently matching your identity coordinates with an authorized Care Lead. Please stand by."
                </p>
             </div>
             <div className="flex items-center justify-center gap-3 pt-4">
                <Clock className="h-4 w-4 text-primary animate-spin" />
                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">Grid Search Active</span>
             </div>
          </Card>
        )}
      </div>

      <div className="text-center space-y-6 pt-10">
         <div className="flex items-center justify-center gap-3 py-4 bg-slate-50 rounded-2xl border border-slate-100">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            <span className="text-[9px] font-black uppercase text-slate-400 tracking-[0.4em]">Official Care Protocol Verified</span>
         </div>
         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic leading-relaxed px-10">
           "Our leaders are standing by to guide your synchronization with the Kingdom mandate. Every visitor is a priority signal in our grid."
         </p>
      </div>
    </div>
  );
}
