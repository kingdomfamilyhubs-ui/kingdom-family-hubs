
"use client";

import React, { useState, useEffect } from "react";
import { useUser, useAuth, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { joinLiveSession, leaveLiveSession, toggleLikeBroadcast, getEmbedUrl, sendLiveReaction } from "@/lib/live";
import { LivePlayer } from "@/components/live/LivePlayer";
import { LiveChat } from "@/components/live/LiveChat";
import { Participants } from "@/components/live/Participants";
import { Reactions } from "@/components/live/Reactions";
import { RaiseHand } from "@/components/live/RaiseHand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Radio, 
  Users, 
  ChevronLeft, 
  Shield, 
  Loader2, 
  Mic, 
  Heart, 
  Calendar, 
  Signal, 
  Flame, 
  ChevronRight, 
  Globe, 
  Clock,
  Zap,
  Star,
  Sparkles,
  Bird
} from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Card } from "@/components/ui/card";

const REACTION_EMOJIS = [
  { char: "🔥", icon: Flame, color: "text-orange-500" },
  { char: "❤️", icon: Heart, color: "text-red-500" },
  { char: "⚡", icon: Zap, color: "text-yellow-500" },
  { char: "🦅", icon: Bird, color: "text-primary" },
  { char: "✨", icon: Sparkles, color: "text-emerald-500" }
];

export default function GlobalLiveHub() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [isJoined, setIsJoined] = useState(false);

  // Index-Free Protocol: Fetch all recent signals and filter by targetNetwork client-side
  const sessionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), orderBy("createdAt", "desc"), limit(20)),
    [firestore]
  );
  const { data: allRawSessions, isLoading } = useCollection(sessionsQuery);

  const globalSessions = (allRawSessions || []).filter(s => s.targetNetwork === "GLOBAL" || !s.targetNetwork);
  const liveSessions = globalSessions.filter(s => s.status === "LIVE");
  const scheduledSessions = globalSessions.filter(s => s.status === "SCHEDULED");
  const allSessions = [...liveSessions, ...scheduledSessions];

  useEffect(() => {
    if (!selectedSessionId && allSessions.length > 0) {
      if (liveSessions.length > 0) {
        setSelectedSessionId(liveSessions[0].id);
      } else {
        setSelectedSessionId(scheduledSessions[0].id);
      }
    }
  }, [allRawSessions, selectedSessionId, allSessions.length, liveSessions.length]);

  const currentSession = allSessions?.find(s => s.id === selectedSessionId);

  useEffect(() => {
    if (currentSession?.status === "LIVE" && user && !isJoined) {
      joinLiveSession(firestore, currentSession.id, user.uid, user.displayName || "Citizen");
      setIsJoined(true);
    }
    
    return () => {
      if (selectedSessionId && user && isJoined) {
        leaveLiveSession(firestore, selectedSessionId, user.uid);
      }
    };
  }, [currentSession?.id, currentSession?.status, user, firestore, selectedSessionId, isJoined]);

  const handleLike = () => {
    if (!user || !selectedSessionId || !currentSession) return;
    const hasLiked = currentSession.likes?.includes(user.uid);
    toggleLikeBroadcast(firestore, selectedSessionId, user.uid, !!hasLiked);
  };

  const handleReaction = (emoji: string) => {
    if (!selectedSessionId) return;
    sendLiveReaction(firestore, selectedSessionId, emoji);
  };

  const handleSwitchSignal = (id: string) => {
    if (id === selectedSessionId) return;
    if (isJoined && selectedSessionId && user) {
      leaveLiveSession(firestore, selectedSessionId, user.uid);
      setIsJoined(false);
    }
    setSelectedSessionId(id);
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[70vh]">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase text-slate-400 mt-4 tracking-widest">Scanning Grid Intelligence...</p>
    </div>
  );

  return (
    <div className="max-w-full min-h-screen flex flex-col gap-10 animate-fade-in pb-20">
      <header className="space-y-4 px-2">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <Radio className="h-4 w-4 animate-pulse" />
              Global Hub
            </div>
            <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900">Live Services</h2>
          </div>
          <Badge className="bg-primary text-white border-none px-6 py-2 font-black text-[10px] uppercase rounded-full shadow-lg">Network Feed Active</Badge>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-1">
        <div className="lg:col-span-8 space-y-10">
          {!currentSession ? (
            <div className="aspect-video bg-[#0b0e14] rounded-none shadow-2xl flex flex-col items-center justify-center text-center p-12 relative overflow-hidden border-2 border-white/5">
              <div className="absolute top-0 right-0 p-10 opacity-5"><Signal className="h-48 w-48 text-slate-700" /></div>
              <div className="h-24 w-24 rounded-[2rem] bg-white/5 flex items-center justify-center mb-8">
                <Radio className="h-10 w-10 text-slate-600" />
              </div>
              <h3 className="text-3xl font-black uppercase italic text-white mb-2">No Active Signal</h3>
              <p className="text-slate-500 font-medium italic max-w-sm">"Establish a global broadcast in the admin terminal to ignite the network grid."</p>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
              <div className="flex items-center justify-between px-4">
                {currentSession.status === "LIVE" ? (
                  <div className="flex items-center gap-3 px-4 py-1.5 bg-red-600 text-white rounded-full shadow-lg animate-pulse">
                    <div className="h-1.5 w-1.5 bg-white rounded-full animate-ping" />
                    <span className="text-[9px] font-black uppercase tracking-widest">Live Global Transmission</span>
                  </div>
                ) : (
                  <Badge className="bg-slate-100 text-slate-500 border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full">
                    <Clock className="h-3 w-3 mr-2" /> Upcoming Briefing
                  </Badge>
                )}
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Signal ID: {currentSession.id.substring(0, 8)}</span>
              </div>

              <div className="relative aspect-video rounded-none overflow-hidden shadow-2xl border-4 border-[#0b0e14] bg-black">
                {currentSession.status === "SCHEDULED" ? (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-12 space-y-6">
                    <div className="h-20 w-20 rounded-3xl bg-primary/10 flex items-center justify-center border border-primary/20">
                      <Clock className="h-10 w-10 text-primary animate-pulse" />
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-2xl font-black uppercase italic text-white">Transmission Scheduled</h4>
                      <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">
                        {currentSession.scheduledAt ? format(new Date(currentSession.scheduledAt), "PPP p") : "Ignition Time TBA"}
                      </p>
                    </div>
                  </div>
                ) : currentSession.type === 'EXTERNAL' ? (
                  <>
                    <iframe 
                      key={currentSession.id + currentSession.externalUrl}
                      src={getEmbedUrl(currentSession.externalUrl)}
                      className="w-full h-full border-none"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                    {/* Professional Broadcast Overlay: Blocks interaction with iframe while allowing view */}
                    <div className="absolute inset-0 z-20 pointer-events-auto bg-transparent cursor-default" />
                  </>
                ) : (
                  <LivePlayer stream={null} className="h-full" />
                )}
                
                {currentSession.status === "LIVE" && <Reactions sessionId={currentSession.id} />}
              </div>

              <div className="space-y-8">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 px-4">
                  <div className="space-y-3 min-w-0 flex-1">
                    <h3 className="text-3xl md:text-5xl font-black uppercase italic text-slate-900 leading-none truncate max-w-full">
                      {currentSession.title}
                    </h3>
                    <div className="flex items-center gap-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <span className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> {currentSession.viewerCount || 0} Citizens</span>
                      <span className="flex items-center gap-2"><Globe className="h-4 w-4 text-primary" /> {currentSession.hostName || 'Leadership HQ'}</span>
                    </div>
                  </div>
                </div>

                <Card className="rounded-[2.5rem] bg-[#0b0e14] p-6 border-none shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 mx-2 border-t-2 border-accent/20">
                  <div className="flex items-center gap-4 bg-white/5 p-3 rounded-2xl border border-white/5">
                    {REACTION_EMOJIS.map((e) => (
                      <Button 
                        key={e.char} 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 md:h-12 md:w-12 rounded-full hover:bg-white/10 transition-all active:scale-90"
                        onClick={() => handleReaction(e.char)}
                        disabled={currentSession.status !== "LIVE"}
                      >
                        <e.icon className={cn("h-5 w-5 md:h-6 md:w-6", e.color)} />
                      </Button>
                    ))}
                  </div>

                  <div className="flex items-center gap-4 w-full md:w-auto">
                    {currentSession.status === "LIVE" && currentSession.type === 'WEBRTC' && <RaiseHand sessionId={currentSession.id} />}
                    <Button 
                      onClick={handleLike}
                      className={cn(
                        "flex-1 md:flex-none h-14 px-12 rounded-2xl font-black uppercase italic text-xs shadow-2xl transition-all active:scale-95 border-none",
                        currentSession.likes?.includes(user?.uid) ? 'bg-primary text-accent' : 'bg-white text-black hover:bg-slate-100'
                      )}
                    >
                      <Flame className={cn("h-5 w-5 mr-3", currentSession.likes?.includes(user?.uid) && "fill-current")} />
                      Ignite ({currentSession.likes?.length || 0})
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
          )}

          <div className="space-y-4 pt-12 border-t border-slate-100">
            <div className="flex items-center gap-3 px-2">
              <Signal className="h-5 w-5 text-primary" />
              <h3 className="text-xl font-black uppercase italic">Available Signals</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {allSessions.map(session => (
                <Card 
                  key={session.id} 
                  className={cn(
                    "rounded-[1.5rem] border-none shadow-md p-5 cursor-pointer transition-all hover:scale-105",
                    selectedSessionId === session.id ? "bg-[#0b0e14] text-white" : "bg-white hover:bg-slate-50 border border-slate-50"
                  )}
                  onClick={() => handleSwitchSignal(session.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn("h-2 w-2 rounded-full", session.status === 'LIVE' ? 'bg-red-500 animate-pulse' : 'bg-slate-300')} />
                    <span className="text-[10px] font-black uppercase truncate">{session.title}</span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <div className="h-[600px]">
            {selectedSessionId ? (
              <LiveChat sessionId={selectedSessionId} />
            ) : (
              <Card className="h-full rounded-[2.5rem] bg-slate-100 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-12 text-center gap-6">
                <Loader2 className="h-8 w-8 text-slate-300 animate-spin" />
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Select a signal to join the discussion.</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
