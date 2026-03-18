"use client";

import React, { useState, useEffect } from "react";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, where, doc } from "firebase/firestore";
import { joinLiveSession, leaveLiveSession } from "@/lib/live";
import { LivePlayer } from "@/components/live/LivePlayer";
import { LiveChat } from "@/components/live/LiveChat";
import { Participants } from "@/components/live/Participants";
import { Reactions } from "@/components/live/Reactions";
import { RaiseHand } from "@/components/live/RaiseHand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Radio, Users, ChevronLeft, Shield, Loader2, Mic, MicOff, Video as VideoIcon, VideoOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function ViewerSideLive() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isJoined, setIsJoined] = useState(false);
  const [stageStream, setStageStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  // Scan for active global sessions
  const sessionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "live_sessions"), where("status", "==", "LIVE")),
    [firestore]
  );
  const { data: sessions, isLoading } = useCollection(sessionsQuery);
  const currentSession = sessions?.[0];

  const myParticipantRef = useMemoFirebase(() => 
    (currentSession && user) ? doc(firestore, "live_sessions", currentSession.id, "participants", user.uid) : null,
    [firestore, currentSession, user]
  );
  const { data: myStatus } = useDoc(myParticipantRef);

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
      if (stageStream) {
        stageStream.getTracks().forEach(t => t.stop());
      }
    };
  }, [currentSession, user, firestore]);

  // Handle Stage Approval
  useEffect(() => {
    if (myStatus?.isApproved && !stageStream) {
      const initStage = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          setStageStream(stream);
        } catch (e) {
          console.error("Hardware access denied for stage join:", e);
        }
      };
      initStage();
    } else if (!myStatus?.isApproved && stageStream) {
      stageStream.getTracks().forEach(t => t.stop());
      setStageStream(null);
    }
  }, [myStatus?.isApproved]);

  const toggleMic = () => {
    if (stageStream) {
      const track = stageStream.getAudioTracks()[0];
      if (track) {
        track.enabled = !track.enabled;
        setIsMuted(!track.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (stageStream) {
      const track = stageStream.getVideoTracks()[0];
      if (track) {
        track.enabled = !track.enabled;
        setIsVideoOff(!track.enabled);
      }
    }
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[70vh]">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase text-slate-400 mt-4 tracking-widest">Scanning Grid Intelligence...</p>
    </div>
  );

  if (!currentSession) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-8 animate-fade-in">
        <div className="h-24 w-24 rounded-[2rem] bg-slate-900 border border-white/5 flex items-center justify-center shadow-2xl">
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
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
        <div className="flex items-center gap-6 min-w-0">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-xl shrink-0">
            <ChevronLeft className="h-6 w-6 text-slate-400" />
          </Button>
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <h2 className="text-xl md:text-3xl font-black uppercase italic tracking-tighter truncate">{currentSession.title}</h2>
              <Badge className="bg-red-600 text-white animate-pulse border-none text-[8px] md:text-[9px] font-black px-3 py-1 rounded-full shrink-0">LIVE</Badge>
            </div>
            <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate">Commanded by {currentSession.hostName}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4 shrink-0">
          <RaiseHand sessionId={currentSession.id} />
          <div className="bg-slate-100 px-4 py-2 rounded-xl flex items-center gap-2 shadow-sm border border-slate-200/50">
            <Users className="h-4 w-4 text-primary" />
            <span className="text-[10px] font-black text-primary uppercase">{currentSession.viewerCount} Joined</span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row gap-8 overflow-hidden">
        <div className="flex-1 relative min-h-[300px]">
          <LivePlayer stream={stageStream} isMirror={!!stageStream} className="h-full" />
          <Reactions sessionId={currentSession.id} />
          
          <div className="absolute top-6 left-6 flex items-center gap-3 px-4 py-2 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full z-30">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-[9px] md:text-[10px] font-black uppercase text-white tracking-widest truncate">
              {myStatus?.isApproved ? "SIGNAL ON STAGE" : "Secure Institutional Link"}
            </span>
          </div>

          {stageStream && (
            <div className="absolute bottom-6 right-6 flex items-center gap-3 bg-black/40 backdrop-blur-2xl p-2 rounded-2xl border border-white/10 pointer-events-auto z-30">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={toggleMic}
                className={cn("h-12 w-12 rounded-xl", isMuted ? 'bg-red-500/20 text-red-500' : 'bg-white/5 text-white')}
              >
                {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={toggleVideo}
                className={cn("h-12 w-12 rounded-xl", isVideoOff ? 'bg-red-500/20 text-red-500' : 'bg-white/5 text-white')}
              >
                {isVideoOff ? <VideoOff className="h-5 w-5" /> : <VideoIcon className="h-5 w-5" />}
              </Button>
            </div>
          )}
        </div>

        <div className="w-full lg:w-[400px] flex flex-col gap-8 h-full">
          <div className="flex-1 min-h-[300px]">
            <LiveChat sessionId={currentSession.id} />
          </div>
          <div className="h-[250px]">
            <Participants sessionId={currentSession.id} hostId={currentSession.hostId} />
          </div>
        </div>
      </div>
    </div>
  );
}
