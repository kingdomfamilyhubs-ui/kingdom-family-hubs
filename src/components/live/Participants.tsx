
"use client";

import React from "react";
import { useFirestore, useCollection, useMemoFirebase, useUser } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, Hand, Shield, CheckCircle2, XCircle, Signal, ShieldCheck, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { approveToSpeak } from "@/lib/live";
import { cn } from "@/lib/utils";

interface ParticipantsProps {
  sessionId: string;
  hostId: string;
}

export function Participants({ sessionId, hostId }: ParticipantsProps) {
  const firestore = useFirestore();
  const { user } = useUser();

  const participantsQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions", sessionId, "participants"), orderBy("joinedAt", "desc")),
    [firestore, sessionId]
  );

  const { data: participants, isLoading } = useCollection(participantsQuery);
  const isHost = user?.uid === hostId;

  const handleToggleApproval = async (userId: string, currentStatus: boolean) => {
    if (!firestore || !sessionId) return;
    await approveToSpeak(firestore, sessionId, userId, !currentStatus);
  };

  return (
    <div className="flex flex-col h-full bg-[#0b0e14]/95 backdrop-blur-xl border border-white/5 overflow-hidden">
      <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02] shrink-0">
        <div className="flex items-center gap-3">
          <Users className="h-4 w-4 text-primary" />
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Joined Personnel</h3>
        </div>
        <Badge className="bg-primary/20 text-primary border-none text-[8px] font-black uppercase px-3 py-1 rounded-full">
          {participants?.length || 0} Synchronized
        </Badge>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3">
          {isLoading ? (
            <div className="py-10 text-center flex flex-col items-center gap-4 opacity-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : participants?.map((p) => (
            <div key={p.userId} className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.03] border border-white/5 group hover:bg-white/5 transition-all">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="relative">
                  <Avatar className="h-10 w-10 ring-1 ring-white/10">
                    <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-black">{p.userName[0]}</AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-emerald-500 rounded-full border-2 border-[#0b0e14]" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-black text-white uppercase italic truncate pr-2">{p.userName}</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {p.userId === hostId ? (
                      <span className="text-[7px] font-black text-accent uppercase tracking-widest">Commanding Host</span>
                    ) : (
                      <span className="text-[7px] font-bold text-slate-500 uppercase tracking-widest">Citizen</span>
                    )}
                    {p.isApproved && <Badge className="bg-emerald-500/20 text-emerald-500 border-none text-[6px] px-1 py-0 rounded-sm">ON STAGE</Badge>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {p.handRaised && <Hand className="h-3.5 w-3.5 text-yellow-500 animate-bounce" />}
                
                {isHost && p.userId !== hostId && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className={cn("h-9 w-9 rounded-xl", p.isApproved ? "text-red-500 hover:bg-red-500/10" : "text-emerald-500 hover:bg-emerald-500/10")}
                    onClick={() => handleToggleApproval(p.userId, !!p.isApproved)}
                  >
                    {p.isApproved ? <XCircle className="h-4.5 w-4.5" /> : <CheckCircle2 className="h-4.5 w-4.5" />}
                  </Button>
                )}

                {p.userId === hostId && <ShieldCheck className="h-4 w-4 text-primary" />}
              </div>
            </div>
          ))}
          
          {participants?.length === 0 && !isLoading && (
            <div className="py-20 text-center opacity-10">
               <Signal className="h-10 w-10 mx-auto mb-4" />
               <p className="text-[8px] font-black uppercase tracking-widest text-white">No personnel detected</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
