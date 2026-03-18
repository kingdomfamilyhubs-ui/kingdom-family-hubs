"use client";

import React from "react";
import { useFirestore, useCollection, useMemoFirebase, useUser } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, Hand, Shield, CheckCircle2, XCircle } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { approveToSpeak } from "@/lib/live";

interface ParticipantsProps {
  sessionId: string;
  hostId: string;
}

export function Participants({ sessionId, hostId }: ParticipantsProps) {
  const firestore = useFirestore();
  const { user } = useUser();

  const participantsQuery = useMemoFirebase(() => 
    query(collection(firestore, "live_sessions", sessionId, "participants"), orderBy("joinedAt", "desc")),
    [firestore, sessionId]
  );

  const { data: participants } = useCollection(participantsQuery);
  const isHost = user?.uid === hostId;

  const handleToggleApproval = async (userId: string, currentStatus: boolean) => {
    await approveToSpeak(firestore, sessionId, userId, !currentStatus);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-[2rem] overflow-hidden">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="h-4 w-4 text-primary" />
          <h3 className="text-xs font-black uppercase tracking-widest text-white">Personnel</h3>
        </div>
        <Badge className="bg-primary/20 text-primary border-none text-[8px] font-black">{participants?.length || 0} Joined</Badge>
      </div>

      <ScrollArea className="flex-1 p-6">
        <div className="space-y-4">
          {participants?.map((p) => (
            <div key={p.userId} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary/10 text-primary text-[8px] font-black">{p.userName[0]}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-white uppercase">{p.userName}</span>
                  {p.userId === hostId && <span className="text-[7px] font-bold text-primary uppercase">Commander</span>}
                  {p.isApproved && <span className="text-[7px] font-bold text-emerald-500 uppercase">On Stage</span>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {p.handRaised && <Hand className="h-3 w-3 text-yellow-500 animate-pulse" />}
                
                {isHost && p.userId !== hostId && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className={cn("h-8 w-8 rounded-lg", p.isApproved ? "text-red-500 hover:bg-red-500/10" : "text-emerald-500 hover:bg-emerald-500/10")}
                    onClick={() => handleToggleApproval(p.userId, !!p.isApproved)}
                  >
                    {p.isApproved ? <XCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                  </Button>
                )}

                {p.userId === hostId && <Shield className="h-3 w-3 text-primary" />}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
