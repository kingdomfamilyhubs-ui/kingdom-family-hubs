
"use client";

import React, { useEffect, useRef, useState, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  Mic, 
  MicOff, 
  Video as VideoIcon, 
  VideoOff, 
  Users as UsersIcon, 
  PhoneOff, 
  Settings,
  ChevronLeft,
  X,
  Signal,
  Clock,
  Wifi,
  MessageSquare,
  ShieldCheck,
  Loader2,
  Maximize
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { useUser, useDoc, useFirestore, useCollection } from "@/firebase";
import { doc, collection, setDoc, deleteDoc, serverTimestamp, query } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";

/**
 * Institutional Briefing Room
 * A high-fidelity terminal for multi-party synchronization.
 * RE-ENGINEERED: Robust presence and professional theater layout.
 */
function BriefingRoomContent() {
  const { meetingId } = useParams();
  const searchParams = useSearchParams();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  
  const sessionTitle = searchParams.get("title") || "Secure Briefing";

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const participantsQuery = useMemoFirebase(() => 
    query(collection(firestore, "meetings", meetingId as string, "participants")),
    [firestore, meetingId]
  );
  const { data: participants } = useCollection(participantsQuery);

  const isHost = React.useMemo(() => {
    if (!profile) return false;
    const role = profile.roleId || "";
    return ["High Command", "Admin", "Coordinator"].includes(role);
  }, [profile]);

  useEffect(() => {
    if (!user || !profile || !meetingId) return;

    const presenceRef = doc(firestore, "meetings", meetingId as string, "participants", user.uid);
    setDoc(presenceRef, {
      id: user.uid,
      userId: user.uid,
      name: profile.fullName || user.displayName || "Citizen",
      photo: profile.photoURL || "",
      role: isHost ? "HOST" : "PERSONNEL",
      isMuted,
      isVideoOff,
      joinedAt: serverTimestamp(),
      lastSeen: serverTimestamp()
    }, { merge: true });

    const heartbeat = setInterval(() => {
      setDoc(presenceRef, { lastSeen: serverTimestamp() }, { merge: true });
    }, 10000);

    return () => {
      clearInterval(heartbeat);
      deleteDoc(presenceRef).catch(() => {});
    };
  }, [user, profile, meetingId, isHost, isMuted, isVideoOff, firestore]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const timer = setInterval(() => setCallDuration(d => d + 1), 1000);

    const initMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1280, height: 720 }, 
          audio: { echoCancellation: true, noiseSuppression: true }
        });
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        toast({ title: "Signal Synchronized" });
      } catch (e) {
        setIsVideoOff(true);
        setIsMuted(true);
        toast({ variant: "destructive", title: "Hardware Obstruction", description: "Camera/Mic access restricted." });
      }
    };

    initMedia();

    return () => {
      document.body.style.overflow = "";
      clearInterval(timer);
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, [toast]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleMute = () => {
    if (streamRef.current) {
      const track = streamRef.current.getAudioTracks()[0];
      if (track) {
        track.enabled = !track.enabled;
        setIsMuted(!track.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (streamRef.current) {
      const track = streamRef.current.getVideoTracks()[0];
      if (track) {
        track.enabled = !track.enabled;
        setIsVideoOff(!track.enabled);
      }
    }
  };

  const handleLeave = () => {
    router.back();
    toast({ title: "Session Disconnected" });
  };

  const otherPersonnel = (participants || []).filter(p => p.id !== user?.uid);

  return (
    <div className="fixed inset-0 z-[200] bg-[#020617] flex flex-col animate-fade-in overflow-hidden font-body">
      <header className="h-16 md:h-20 px-4 md:px-8 flex items-center justify-between border-b border-white/5 bg-[#0f172a]/80 backdrop-blur-2xl shrink-0 gap-4">
        <div className="flex items-center gap-2 md:gap-4 min-w-0">
          <Button 
            variant="ghost" 
            className="rounded-full h-10 px-3 md:px-4 text-[9px] md:text-[10px] font-black uppercase text-white/40 hover:text-white hover:bg-white/5 bg-white/5 border border-white/10 shrink-0" 
            onClick={() => router.back()}
          >
            <ChevronLeft className="h-4 w-4 md:mr-1" /> <span className="hidden sm:inline">Back to Hub</span>
          </Button>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm md:text-xl font-black text-white uppercase italic tracking-tighter truncate max-w-[180px] md:max-w-[500px]">
                <AutoTranslate>{sessionTitle}</AutoTranslate>
              </span>
              <Badge className="bg-red-600 text-white animate-pulse border-none text-[6px] md:text-[9px] font-black px-1.5 py-0.5 rounded-full shrink-0">
                LIVE ROOM
              </Badge>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 md:gap-4 shrink-0">
          <div className="hidden sm:flex items-center gap-2 px-4 py-1.5 bg-white/5 rounded-full border border-white/5">
            <Clock className="h-3 w-3 text-emerald-500" />
            <span className="text-xs font-black text-emerald-500 font-mono">{formatTime(callDuration)}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full">
            <UsersIcon className="h-3 w-3 text-primary" />
            <span className="text-[10px] font-black text-white">{participants?.length || 1}</span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden p-3 md:p-8 gap-4 md:gap-8 relative">
        <div className="flex-1 relative flex flex-col">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6 flex-1 auto-rows-fr h-full">
            <Card className="relative bg-[#0b0e14] border-none rounded-[1.5rem] md:rounded-[2rem] overflow-hidden shadow-2xl transition-all border-2 border-white/5 flex flex-col h-full">
              <video ref={videoRef} className="w-full h-full object-cover scale-x-[-1] flex-1" autoPlay muted playsInline />
              {isVideoOff && (
                <div className="absolute inset-0 bg-[#0b0e14] flex flex-col items-center justify-center gap-4">
                   <Avatar className="h-16 w-16 md:h-24 md:w-24 ring-4 ring-white/5">
                     <AvatarFallback className="bg-primary text-white font-black text-xl md:text-3xl">{(profile?.fullName || "C")[0]}</AvatarFallback>
                   </Avatar>
                </div>
              )}
              <div className="absolute bottom-3 left-3 md:bottom-4 md:left-4 z-30 flex items-center gap-2 bg-black/60 backdrop-blur-xl px-2 py-1 md:px-3 md:py-1.5 rounded-xl border border-white/10">
                <Badge className={cn("text-white border-none text-[6px] md:text-[7px] font-black uppercase px-1 md:px-1.5", isHost ? "bg-primary" : "bg-slate-600")}>
                  {isHost ? "HOST" : "PERSONNEL"}
                </Badge>
                <span className="text-[9px] md:text-[10px] font-black text-white uppercase italic truncate max-w-[80px]">You</span>
                {isMuted && <MicOff className="h-3 w-3 text-red-500 ml-1 shrink-0" />}
              </div>
            </Card>

            {otherPersonnel.map((p) => (
              <Card key={p.id} className="relative bg-[#0b0e14] border-none rounded-[1.5rem] md:rounded-[2rem] overflow-hidden shadow-xl border border-white/5 flex flex-col h-full">
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-4 text-center">
                   <Avatar className="h-20 w-20 md:h-28 md:w-28 ring-4 ring-white/5">
                     <AvatarImage src={p.photo} />
                     <AvatarFallback className="bg-primary text-white font-black text-xl md:text-3xl">{p.name?.[0] || '?'}</AvatarFallback>
                   </Avatar>
                   <div className="flex flex-col items-center gap-1 min-w-0 w-full">
                      <p className="text-[10px] md:text-sm font-black text-white uppercase italic truncate w-full">{p.name}</p>
                      <Badge variant="ghost" className="p-0 h-auto text-[6px] md:text-[7px] font-black text-primary uppercase tracking-widest truncate">{p.role}</Badge>
                   </div>
                </div>
                <div className="absolute bottom-3 left-3 md:bottom-4 md:left-4 z-30 flex items-center gap-2 bg-black/40 backdrop-blur-xl px-2 py-1 md:px-3 md:py-1.5 rounded-xl border border-white/10">
                   <Wifi className="h-3 w-3 text-emerald-500 shrink-0" />
                   <span className="text-[7px] md:text-[8px] font-black text-emerald-500 uppercase tracking-widest">Active Signal</span>
                </div>
              </Card>
            ))}

            {[...Array(Math.max(0, 3 - (otherPersonnel.length + 1)))].map((_, i) => (
              <Card key={`empty-${i}`} className="relative bg-white/5 border-2 border-dashed border-white/5 rounded-[1.5rem] md:rounded-[2rem] flex flex-col items-center justify-center space-y-4 hidden md:flex h-full">
                <Signal className="h-8 w-8 text-white/5" />
                <p className="text-white/10 text-[8px] font-bold uppercase tracking-[0.2em]">Awaiting Peer Connection...</p>
              </Card>
            ))}
          </div>
        </div>

        {(showChat || showParticipants) && (
          <Card className="fixed md:relative inset-y-0 right-0 z-[210] w-full md:w-[320px] lg:w-[400px] bg-[#0f172a] border-white/5 rounded-none md:rounded-[2.5rem] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-right">
            <div className="p-6 md:p-8 border-b border-white/5 flex items-center justify-between bg-black/20 shrink-0">
              <h3 className="text-xs md:text-sm font-black uppercase tracking-[0.2em] text-white italic">
                {showChat ? 'Sector Comms' : 'Personnel'}
              </h3>
              <Button variant="ghost" size="icon" onClick={() => { setShowChat(false); setShowParticipants(false); }} className="rounded-full text-white/40 hover:text-white hover:bg-white/10">
                <X className="h-5 w-5" />
              </Button>
            </div>
            <ScrollArea className="flex-1 p-6 md:p-8">
              {showChat ? (
                <div className="space-y-6">
                  <div className="text-[10px] text-slate-300 leading-relaxed bg-white/[0.03] p-4 rounded-2xl border border-white/[0.05] italic">
                    "Secure link established. Coordinate with your sector personnel below. All transmissions are logged at HQ."
                  </div>
                  <div className="py-20 text-center opacity-10 flex flex-col items-center gap-4">
                    <MessageSquare className="h-10 w-10" />
                    <p className="text-[8px] font-black uppercase tracking-[0.3em]">Channel Idle</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {(participants || []).map(p => (
                    <div key={p.id} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 ring-1 ring-white/10">
                          <AvatarImage src={p.photo} />
                          <AvatarFallback className="bg-primary text-white font-bold text-[10px]">{p.name?.[0] || '?'}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col flex-1 min-w-0">
                          <span className="text-[11px] font-black text-white uppercase truncate">{p.name}</span>
                          <span className="text-[8px] font-bold text-primary uppercase">{p.role}</span>
                        </div>
                      </div>
                      {p.isMuted && <MicOff className="h-3 w-3 text-red-500/50" />}
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </Card>
        )}
      </div>

      <footer className="h-20 md:h-24 bg-[#0f172a]/95 backdrop-blur-3xl border-t border-white/5 flex items-center justify-center px-4 md:px-12 relative z-[220] gap-3 md:gap-8">
        <div className="flex items-center gap-1 bg-black/40 p-1 rounded-2xl border border-white/5">
          <Button variant="ghost" size="icon" onClick={toggleMute} className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl transition-all", isMuted ? 'bg-red-500/20 text-red-500' : 'bg-white/5 text-white hover:bg-white/10')}>
            {isMuted ? <MicOff className="h-4 w-4 md:h-5 md:w-5" /> : <Mic className="h-4 w-4 md:h-5 md:w-5" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleVideo} className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl transition-all", isVideoOff ? 'bg-red-500/20 text-red-500' : 'bg-white/5 text-white hover:bg-white/10')}>
            {isVideoOff ? <VideoOff className="h-4 w-4 md:h-5 md:w-5" /> : <VideoIcon className="h-4 w-4 md:h-5 md:w-5" />}
          </Button>
        </div>

        <div className="flex items-center gap-1 md:gap-2">
          <Button variant="ghost" size="icon" onClick={() => { setShowParticipants(!showParticipants); setShowChat(false); }} className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl transition-all", showParticipants ? 'bg-primary text-white shadow-lg' : 'bg-white/5 text-white hover:bg-white/10')}>
            <UsersIcon className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => { setShowChat(!showChat); setShowParticipants(false); }} className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl transition-all", showChat ? 'bg-primary text-white shadow-lg' : 'bg-white/5 text-white hover:bg-white/10')}>
            <MessageSquare className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-10 w-10 md:h-12 md:w-12 rounded-xl bg-white/5 text-white/40 hover:text-white hover:bg-white/10">
            <Settings className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
        </div>
        
        <Button onClick={handleLeave} className="h-10 md:h-14 px-4 md:px-8 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black uppercase text-[10px] flex items-center gap-2 shadow-xl shadow-red-600/20 transition-all active:scale-95">
          <PhoneOff className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">END SIGNAL</span>
        </Button>
      </footer>
    </div>
  );
}

export default function InternalBriefingRoom() {
  return (
    <Suspense fallback={
      <div className="fixed inset-0 bg-[#020617] flex flex-col items-center justify-center p-6 text-white text-center gap-6">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <div className="space-y-2">
          <p className="uppercase font-black tracking-[0.5em] animate-pulse">Initializing Secure Signal</p>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Growing In Faith Global Church</p>
        </div>
      </div>
    }>
      <BriefingRoomContent />
    </Suspense>
  );
}
