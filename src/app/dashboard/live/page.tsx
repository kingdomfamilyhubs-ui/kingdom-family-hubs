"use client";

import React, { useState, useEffect } from "react";
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from "@/firebase";
import { collection, query, where, doc, onSnapshot } from "firebase/firestore";
import { joinLiveSession, leaveLiveSession } from "@/lib/live";
import { LivePlayer } from "@/components/live/LivePlayer";
import { LiveChat } from "@/components/live/LiveChat";
import { Participants } from "@/components/live/Participants";
import { Reactions } from "@/components/live/Reactions";
import { RaiseHand } from "@/components/live/RaiseHand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Radio, Users, ChevronLeft, Shield } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ViewerSideLive() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isJoined, setIsJoined] = useState(false);

  // Scan for active sessions
  const sessionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "live_sessions"), where("status", "==", "LIVE")),
    [firestore]
  );
  const { data: sessions } = useCollection(sessionsQuery);
  const currentSession = sessions?.[0];

  useEffect(() => {
    if (currentSession && user && !isJoined) {
      joinLiveSession(firestore, currentSession.id, user.uid, user.displayName || "Citizen");
      setIsJoined(true);
      setActiveSessionId(currentSession.id);
    }
    
    return () => {
      if (activeSessionId && user) {
        leaveLiveSession(firestore, activeSessionId, user.uid);
      }
    };
  }, [currentSession, user, firestore]);

  if (!currentSession) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-8">
        <div className="h-24 w-24 rounded-[2rem] bg-slate-900 border border-white/5 flex items-center justify-center">
          <Radio className="h-10 w-10 text-slate-700" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-black uppercase italic text-slate-900">Briefing Shield Active</h2>
          <p className="text-slate-500 font-medium italic">"No live broadcast signal detected in your sector."</p>
        </div>
        <Button onClick={() => router.back()} variant="outline" className="rounded-full h-12 px-10 border-2 uppercase font-black text-[10px]">
          Return to Hub
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-full h-[calc(100vh-140px)] flex flex-col gap-8 animate-fade-in">
      <header className="flex items-center justify-between px-2">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-xl">
            <ChevronLeft className="h-6 w-6 text-slate-400" />
          </Button>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-black uppercase italic tracking-tighter">{currentSession.title}</h2>
              <Badge className="bg-red-600 text-white animate-pulse border-none text-[8px] font-black px-2">LIVE</Badge>
            </div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Commanded by {currentSession.hostName}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <RaiseHand sessionId={currentSession.id} />
          <div className="bg-slate-100 px-4 py-2 rounded-xl flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            <span className="text-xs font-black text-primary uppercase">{currentSession.viewerCount} Joined</span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex gap-8 overflow-hidden">
        <div className="flex-1 relative">
          <LivePlayer stream={null} className="h-full" />
          <Reactions sessionId={currentSession.id} />
          
          <div className="absolute top-8 left-8 flex items-center gap-3 px-4 py-2 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-[10px] font-black uppercase text-white tracking-widest">Secure Institutional Link</span>
          </div>
        </div>

        <div className="w-[400px] flex flex-col gap-8">
          <div className="h-1/2">
            <LiveChat sessionId={currentSession.id} />
          </div>
          <div className="h-1/2">
            <Participants sessionId={currentSession.id} hostId={currentSession.hostId} />
          </div>
        </div>
      </div>
    </div>
  );
}
