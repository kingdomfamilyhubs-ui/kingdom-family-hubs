
"use client";

import React, { useState, useEffect } from "react";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, where, doc, orderBy, serverTimestamp, updateDoc } from "firebase/firestore";
import { joinLiveSession, leaveLiveSession, toggleLikeBroadcast, getEmbedUrl } from "@/lib/live";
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
  MicOff, 
  Video as VideoIcon, 
  VideoOff, 
  Heart, 
  Calendar, 
  ExternalLink,
  Signal,
  Flame,
  ArrowRight,
  Globe,
  Clock,
  PlayCircle,
  Activity,
  Tv
} from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";

export default function GlobalLiveHub() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [isJoined, setIsJoined] = useState(false);
  const [stageStream, setStageStream] = useState<MediaStream | null>(null);

  // PROTOCOL: Fetch all sessions and sort by creation to avoid composite index requirements in the prototype stage.
  const sessionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: allRawSessions, isLoading } = useCollection(sessionsQuery);

  // TACTICAL FILTERING: Separate LIVE and SCHEDULED signals in-memory.
  const liveSessions = (allRawSessions || []).filter(s => s.status === "LIVE");
  const scheduledSessions = (allRawSessions || []).filter(s => s.status === "SCHEDULED");
  const allSessions = [...liveSessions, ...scheduledSessions];

  // Default selection intelligence - Prioritize the latest LIVE signal
  useEffect(() => {
    if (liveSessions.length > 0) {
      // If there's a live session and we haven't selected one, or we're on a scheduled one, switch to live.
      const currentSession = allSessions.find(s => s.id === selectedSessionId);
      if (!selectedSessionId || currentSession?.status !== "LIVE") {
        setSelectedSessionId(liveSessions[0].id);
      }
    } else if (scheduledSessions.length > 0 && !selectedSessionId) {
      setSelectedSessionId(scheduledSessions[0].id);
    }
  }, [allRawSessions, selectedSessionId]);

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

  const handleSwitchSignal = (id: string) => {
    if (id === selectedSessionId) return;
    
    // Cleanup old signal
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
              Live Hub
            </div>
            <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900">Broadcasts</h2>
          </div>
          <div className="flex items-center gap-3">
             <Badge className="bg-primary text-white border-none px-6 py-2 font-black text-[10px] uppercase rounded-full shadow-lg">Network Feed Active</Badge>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-1">
        {/* MAIN BROADCAST SECTOR */}
        <div className="lg:col-span-8 space-y-10">
          {!currentSession ? (
            <div className="aspect-video bg-[#0b0e14] rounded-[3rem] shadow-2xl flex flex-col items-center justify-center text-center p-12 relative overflow-hidden border-2 border-white/5">
              <div className="absolute top-0 right-0 p-10 opacity-5"><Signal className="h-48 w-48 text-slate-700" /></div>
              <div className="h-24 w-24 rounded-[2rem] bg-white/5 flex items-center justify-center mb-8">
                <Radio className="h-10 w-10 text-slate-600" />
              </div>
              <h3 className="text-3xl font-black uppercase italic text-white mb-2">No Signal Detected</h3>
              <p className="text-slate-500 font-medium italic max-w-sm">"Establish a broadcast in the admin terminal to ignite the global grid."</p>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
              <div className="relative aspect-video rounded-[3rem] overflow-hidden shadow-2xl border-4 border-[#0b0e14] bg-black">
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
                  <iframe 
                    key={currentSession.id + (currentSession.externalUrl || '')}
                    src={getEmbedUrl(currentSession.externalUrl)}
                    className="w-full h-full border-none"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <LivePlayer stream={stageStream} isMirror={!!stageStream} className="h-full" />
                )}
                
                {currentSession.status === "LIVE" && (
                  <div className="absolute top-8 left-8 flex items-center gap-3 px-6 py-2.5 bg-red-600/90 backdrop-blur-xl text-white rounded-full z-30 shadow-2xl border border-red-500/50 animate-pulse">
                    <div className="h-2 w-2 bg-white rounded-full animate-ping" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">LIVE GLOBAL TRANSMISSION</span>
                  </div>
                )}

                <div className="absolute bottom-8 right-8 z-30">
                  <Button 
                    onClick={handleLike}
                    className={cn(
                      "h-14 px-10 rounded-2xl font-black uppercase text-xs shadow-2xl transition-all active:scale-90",
                      currentSession.likes?.includes(user?.uid) ? 'bg-red-600 text-white' : 'bg-white text-black hover:bg-red-50 hover:text-red-600'
                    )}
                  >
                    <Flame className={cn("h-5 w-5 mr-3", currentSession.likes?.includes(user?.uid) && "fill-current")} />
                    Ignite Signal ({currentSession.likes?.length || 0})
                  </Button>
                </div>

                {currentSession.status === "LIVE" && currentSession.type === 'WEBRTC' && <Reactions sessionId={currentSession.id} />}
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-4">
                <div className="space-y-2 min-w-0 flex-1">
                  <h3 className="text-3xl font-black uppercase italic text-slate-900 leading-none truncate">{currentSession.title}</h3>
                  <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <span className="flex items-center gap-2"><Users className="h-3.5 w-3.5 text-primary" /> {currentSession.viewerCount || 0} Citizens</span>
                    <span>•</span>
                    <span className="flex items-center gap-2"><Globe className="h-3.5 w-3.5 text-primary" /> {currentSession.hostName || 'Sector HQ'}</span>
                  </div>
                </div>
                {currentSession.status === "LIVE" && currentSession.type === 'WEBRTC' && <RaiseHand sessionId={currentSession.id} />}
              </div>
            </div>
          )}

          {/* ACTIVE SIGNAL SELECTOR */}
          {liveSessions.length > 1 && (
            <div className="space-y-4 pt-10 border-t border-slate-100">
              <div className="flex items-center gap-3 px-2">
                <Signal className="h-5 w-5 text-red-500" />
                <h3 className="text-xl font-black uppercase italic">Switch Signal</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {liveSessions.map(session => (
                  <Card 
                    key={session.id} 
                    className={cn(
                      "rounded-2xl border-none shadow-md p-5 cursor-pointer transition-all hover:scale-105",
                      selectedSessionId === session.id ? "bg-primary text-white" : "bg-white hover:bg-slate-50"
                    )}
                    onClick={() => handleSwitchSignal(session.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                      <span className="text-[10px] font-black uppercase truncate">{session.title}</span>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* SCHEDULED SECTOR */}
          <div className="space-y-8 pt-10 border-t border-slate-100">
            <div className="flex items-center gap-3 px-2">
              <Calendar className="h-6 w-6 text-primary" />
              <h3 className="text-2xl font-black uppercase italic">Scheduled Briefings</h3>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              {scheduledSessions.length === 0 ? (
                <div className="p-10 text-center bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">No upcoming coordinates dispatched.</p>
                </div>
              ) : scheduledSessions.map((s) => (
                <Card key={s.id} className={cn(
                  "rounded-[2rem] border-none shadow-md p-8 group transition-all border border-slate-50 relative overflow-hidden",
                  selectedSessionId === s.id ? "bg-primary/5 border-primary/20" : "bg-white hover:shadow-xl"
                )}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="flex items-center gap-6 min-w-0 flex-1">
                      <div className="h-16 w-16 rounded-[1.5rem] bg-slate-900 flex items-center justify-center text-primary shadow-lg shrink-0 group-hover:scale-110 transition-transform">
                        <Clock className="h-8 w-8" />
                      </div>
                      <div className="space-y-2 min-w-0">
                        <div className="flex items-center gap-3">
                          <Badge className="bg-primary/5 text-primary border-none px-3 py-1 text-[8px] font-black uppercase tracking-widest">Upcoming</Badge>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.type} PROTOCOL</span>
                        </div>
                        <h4 className="text-xl font-black uppercase italic text-slate-900 leading-none truncate">{s.title}</h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{s.scheduledAt ? format(new Date(s.scheduledAt), "PPP p") : "Time TBA"}</p>
                      </div>
                    </div>
                    <Button 
                      variant={selectedSessionId === s.id ? "default" : "outline"}
                      className="h-12 px-8 rounded-xl border-2 font-black uppercase text-[10px] transition-all shadow-xl"
                      onClick={() => handleSwitchSignal(s.id)}
                    >
                      {selectedSessionId === s.id ? "Syncing..." : "View Details"}
                      <ChevronRight className="ml-2 h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* INTERACTIVE SECTOR */}
        <div className="lg:col-span-4 space-y-8">
          <div className="h-[600px]">
            {selectedSessionId ? (
              <LiveChat sessionId={selectedSessionId} />
            ) : (
              <Card className="h-full rounded-[2.5rem] bg-slate-100 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-12 text-center gap-6">
                <div className="h-16 w-16 bg-white rounded-2xl shadow-sm flex items-center justify-center">
                  <Loader2 className="h-8 w-8 text-slate-300 animate-spin" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-black uppercase italic text-slate-400">Comms Offline</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">"Select a broadcast to synchronize with the community frequency."</p>
                </div>
              </Card>
            )}
          </div>
          
          <div className="h-[300px]">
            {selectedSessionId ? (
              <Participants sessionId={selectedSessionId} hostId={currentSession?.hostId || "HQ"} />
            ) : (
              <Card className="h-full rounded-[2.5rem] bg-[#0b0e14] p-10 flex flex-col items-center justify-center text-center gap-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-5"><Shield className="h-24 w-24 text-primary" /></div>
                <Users className="h-10 w-10 text-slate-800" />
                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-600">Personnel Roster Off-line</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
