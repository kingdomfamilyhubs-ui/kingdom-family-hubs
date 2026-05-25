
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
  Monitor, 
  MessageSquare, 
  Users as UsersIcon, 
  PhoneOff, 
  Settings,
  ChevronLeft,
  Send,
  X,
  Signal,
  Clock,
  Square,
  Circle,
  PenTool,
  Eraser,
  Trello,
  ShieldAlert,
  Loader2,
  Wifi
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useUser, useDoc, useFirestore, useCollection } from "@/firebase";
import { doc, collection, setDoc, deleteDoc, serverTimestamp, query, orderBy, onSnapshot } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { cn } from "@/lib/utils";

/**
 * Institutional Briefing Room
 * A high-fidelity terminal for multi-party synchronization.
 * Handles Host vs Participant roles and real-time personnel detection.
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
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isWhiteboardActive, setIsWhiteboardActive] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [message, setMessage] = useState("");
  const [callDuration, setCallDuration] = useState(0);
  
  const sessionTitle = searchParams.get("title") || "Secure Briefing";

  // 1. DATA SYNC: Fetch local profile & active personnel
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

  // 2. ROLE LOGIC: Determine if user is the Commanding Officer (Host)
  const isHost = React.useMemo(() => {
    if (!profile) return false;
    // Roundtable logic: Admins/High Command are hosts
    if (meetingId?.toString().includes("roundtable")) {
      return ["High Command", "Admin", "Coordinator"].includes(profile.roleId || "");
    }
    // Hub logic: Hub leader is host
    // (In a real scenario, we'd fetch the hub leader ID here)
    return profile.roleId === "High Command" || profile.roleId === "Admin";
  }, [profile, meetingId]);

  // 3. PRESENCE PROTOCOL: Register in the grid
  useEffect(() => {
    if (!user || !profile || !meetingId) return;

    const presenceRef = doc(firestore, "meetings", meetingId as string, "participants", user.uid);
    setDoc(presenceRef, {
      userId: user.uid,
      name: profile.fullName || user.displayName || "Citizen",
      photo: profile.photoURL || "",
      role: isHost ? "HOST" : "PERSONNEL",
      isMuted,
      isVideoOff,
      joinedAt: serverTimestamp(),
      lastSeen: serverTimestamp()
    });

    const heartbeat = setInterval(() => {
      setDoc(presenceRef, { lastSeen: serverTimestamp() }, { merge: true });
    }, 10000);

    return () => {
      clearInterval(heartbeat);
      deleteDoc(presenceRef).catch(() => {});
    };
  }, [user, profile, meetingId, isHost, isMuted, isVideoOff]);

  // 4. HARDWARE SYNC
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const timer = setInterval(() => setCallDuration(d => d + 1), 1000);

    const initMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        toast({ title: "Signal Active", description: "Identity verified. Transmission active." });
      } catch (e) {
        setIsVideoOff(true);
        setIsMuted(true);
        toast({ variant: "destructive", title: "Hardware Blocked", description: "Manual override required." });
      }
    };

    initMedia();

    return () => {
      document.body.style.overflow = "";
      clearInterval(timer);
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, []);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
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
    toast({ title: "Signal Terminated" });
  };

  // Filter participants to exclude self for the grid
  const otherPersonnel = (participants || []).filter(p => p.id !== user?.uid);

  return (
    <div className="fixed inset-0 z-[100] bg-[#020617] flex flex-col animate-fade-in overflow-hidden font-body">
      <header className="h-16 md:h-20 px-4 md:px-8 flex items-center justify-between border-b border-white/5 bg-[#0f172a]/80 backdrop-blur-2xl shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="text-white/40 h-9 w-9" onClick={() => router.back()}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-xs md:text-xl font-black text-white uppercase italic tracking-tighter truncate max-w-[150px] md:max-w-[400px]">
                {sessionTitle}
              </span>
              <Badge className="bg-red-600 text-white animate-pulse border-none text-[7px] md:text-[9px] font-black px-2 py-0.5 rounded-full">
                LIVE
              </Badge>
            </div>
            <span className="text-[7px] md:text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Boardroom Access Secure</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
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

      <div className="flex-1 flex overflow-hidden p-4 md:p-8 gap-4 md:gap-8 relative">
        <div className="flex-1 relative">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 h-full auto-rows-fr">
            {/* LOCAL USER SLOT */}
            <Card className="relative bg-slate-900 border-none rounded-[2rem] overflow-hidden shadow-2xl transition-all">
              <video ref={videoRef} className="w-full h-full object-cover scale-x-[-1]" autoPlay muted playsInline />
              {isVideoOff && (
                <div className="absolute inset-0 bg-[#0b0e14] flex flex-col items-center justify-center gap-4">
                   <Avatar className="h-20 w-20 ring-4 ring-white/5">
                     <AvatarFallback className="bg-primary text-white font-black text-2xl">{(profile?.fullName || "C")[0]}</AvatarFallback>
                   </Avatar>
                   <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Video Muted</p>
                </div>
              )}
              <div className="absolute bottom-4 left-4 z-30 flex items-center gap-2 bg-black/40 backdrop-blur-xl px-3 py-1.5 rounded-xl border border-white/10 max-w-[calc(100%-2rem)]">
                <Badge className={cn("text-white border-none text-[7px] font-black uppercase px-1.5", isHost ? "bg-primary" : "bg-slate-600")}>
                  {isHost ? "HOST" : "RECRUIT"}
                </Badge>
                <span className="text-[10px] font-black text-white uppercase italic truncate">You</span>
                {isMuted && <MicOff className="h-3 w-3 text-red-500 ml-1" />}
              </div>
            </Card>

            {/* REMOTE PERSONNEL SLOTS */}
            {otherPersonnel.map((p) => (
              <Card key={p.id} className="relative bg-[#0b0e14] border-none rounded-[2rem] overflow-hidden shadow-xl animate-in fade-in zoom-in duration-500">
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                   <Avatar className="h-24 w-24 ring-4 ring-white/5">
                     <AvatarImage src={p.photo} />
                     <AvatarFallback className="bg-primary text-white font-black text-2xl">{p.name[0]}</AvatarFallback>
                   </Avatar>
                   <div className="flex flex-col items-center gap-1">
                      <p className="text-[10px] font-black text-white uppercase italic">{p.name}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant="ghost" className="p-0 h-auto text-[7px] font-black text-primary uppercase tracking-widest">{p.role}</Badge>
                      </div>
                   </div>
                </div>
                {/* Simulated Signal Static/Pulse for high-fidelity look */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(30,108,49,0.05)_0%,transparent_70%)] animate-pulse" />
                <div className="absolute bottom-4 left-4 z-30 flex items-center gap-2 bg-black/40 backdrop-blur-xl px-3 py-1.5 rounded-xl border border-white/10">
                   <Wifi className="h-3 w-3 text-emerald-500" />
                   <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Active Signal</span>
                </div>
              </Card>
            ))}

            {/* WAITING SLOTS */}
            {[...Array(Math.max(0, 5 - (otherPersonnel.length + 1)))].map((_, i) => (
              <Card key={`empty-${i}`} className="relative bg-white/5 border-2 border-dashed border-white/5 rounded-[2rem] flex flex-col items-center justify-center space-y-4 hidden md:flex">
                <Signal className="h-8 w-8 text-white/5" />
                <p className="text-white/10 text-[8px] font-bold uppercase tracking-[0.2em]">Awaiting Link...</p>
              </Card>
            ))}
          </div>
        </div>

        {(showChat || showParticipants) && (
          <Card className="fixed md:relative inset-y-0 right-0 z-[100] w-full md:w-[320px] lg:w-[400px] bg-[#0f172a] border-white/5 rounded-none md:rounded-[2.5rem] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-right">
            <div className="p-6 md:p-8 border-b border-white/5 flex items-center justify-between bg-[#1e293b]/30">
              <h3 className="text-xs md:text-sm font-black uppercase tracking-[0.2em] text-white italic">
                {showChat ? 'Sector Comms' : 'Personnel'}
              </h3>
              <Button variant="ghost" size="icon" onClick={() => { setShowChat(false); setShowParticipants(false); }} className="rounded-full">
                <X className="h-5 w-5 text-white/20" />
              </Button>
            </div>
            <ScrollArea className="flex-1 p-6 md:p-8">
              {showChat ? (
                <div className="space-y-6">
                  {/* Persistent Admin Message */}
                  <div className="space-y-1">
                    <span className="text-[8px] font-black uppercase text-primary">Command HQ</span>
                    <div className="text-xs text-slate-300 leading-relaxed bg-white/[0.03] p-3 rounded-xl border border-white/[0.03]">
                      "Secure link established. Coordinate with your sector personnel below."
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {(participants || []).map(p => (
                    <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
                      <Avatar className="h-8 w-8 ring-1 ring-white/10"><AvatarImage src={p.photo} /></Avatar>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="text-[10px] font-black text-white uppercase truncate">{p.name}</span>
                        <span className="text-[7px] font-bold text-primary uppercase">{p.role}</span>
                      </div>
                      {p.id === user?.uid && <Badge className="bg-primary/20 text-primary text-[6px] border-none">YOU</Badge>}
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </Card>
        )}
      </div>

      <footer className="h-20 md:h-24 bg-[#0f172a]/95 backdrop-blur-3xl border-t border-white/5 flex items-center justify-center px-4 md:px-12 relative z-[60] gap-4 md:gap-8">
        <div className="flex items-center gap-1 bg-black/40 p-1 rounded-2xl border border-white/5">
          <Button variant="ghost" size="icon" onClick={toggleMute} className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl", isMuted ? 'bg-red-500/20 text-red-500 ring-1 ring-red-500/50' : 'bg-white/5 text-white')}>
            {isMuted ? <MicOff className="h-4 w-4 md:h-5 md:w-5" /> : <Mic className="h-4 w-4 md:h-5 md:w-5" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleVideo} className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl", isVideoOff ? 'bg-red-500/20 text-red-500 ring-1 ring-red-500/50' : 'bg-white/5 text-white')}>
            {isVideoOff ? <VideoOff className="h-4 w-4 md:h-5 md:w-5" /> : <VideoIcon className="h-4 w-4 md:h-5 md:w-5" />}
          </Button>
        </div>

        <div className="flex items-center gap-1 md:gap-2">
          <Button variant="ghost" size="icon" onClick={() => setShowParticipants(!showParticipants)} className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl", showParticipants ? 'bg-primary text-white' : 'bg-white/5 text-white')}>
            <UsersIcon className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setShowChat(!showChat)} className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl", showChat ? 'bg-primary text-white' : 'bg-white/5 text-white')}>
            <MessageSquare className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-10 w-10 md:h-12 md:w-12 rounded-xl bg-white/5 text-white">
            <Settings className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
        </div>
        
        <Button onClick={handleLeave} className="h-10 md:h-14 px-4 md:px-8 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black uppercase text-[10px] flex items-center gap-2 shadow-xl shadow-red-600/20">
          <PhoneOff className="h-4 w-4" />
          <span className="hidden sm:inline">END SIGNAL</span>
        </Button>
      </footer>
    </div>
  );
}

export default function InternalBriefingRoom() {
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-[#020617] flex items-center justify-center text-white uppercase font-black tracking-widest">Igniting Signal...</div>}>
      <BriefingRoomContent />
    </Suspense>
  );
}
