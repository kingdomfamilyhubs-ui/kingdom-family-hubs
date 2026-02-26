
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { 
  Mic, 
  MicOff, 
  Video as VideoIcon, 
  VideoOff, 
  PhoneOff, 
  Monitor, 
  MessageSquare, 
  Signal,
  MoreHorizontal,
  Lock,
  Maximize2,
  Settings
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

export default function ProfessionalCallRoom() {
  const { callId } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const targetId = searchParams.get("to");
  const callType = searchParams.get("type")?.toUpperCase() || "VIDEO";

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(callType === "AUDIO");
  const [callDuration, setCallDuration] = useState(0);

  const allProfilesQuery = useMemoFirebase(() => query(collection(firestore, "profiles")), [firestore]);
  const { data: allProfiles } = useCollection(allProfilesQuery);
  const targetProfile = allProfiles?.find(p => p.id === targetId);

  useEffect(() => {
    const timer = setInterval(() => setCallDuration(d => d + 1), 1000);
    
    const initMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: callType === "VIDEO", 
          audio: true 
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (e) {
        toast({ 
          variant: "destructive", 
          title: "Media Protocol Failed", 
          description: "Camera and microphone access are required for high-fidelity signal. Please check your browser permissions." 
        });
      }
    };
    initMedia();

    return () => {
      clearInterval(timer);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [callType, toast]);

  const toggleMute = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (streamRef.current && callType === "VIDEO") {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      }
    }
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    toast({ title: "Signal Terminated", description: "Conversation coordinates secured." });
    router.back();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#020617] flex flex-col animate-fade-in overflow-hidden font-body text-white">
      <div className="absolute inset-0 z-0">
        <img 
          src={targetProfile?.photoURL || `https://picsum.photos/seed/${targetId}/800/800`} 
          className="w-full h-full object-cover opacity-20 blur-3xl scale-110"
          alt="Background"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/80 via-transparent to-[#020617]/95" />
      </div>

      <header className="h-24 px-12 flex items-center justify-between relative z-10 border-b border-white/5 backdrop-blur-md bg-white/5">
        <div className="flex items-center gap-6">
          <div className="bg-primary/20 p-3 rounded-2xl border border-primary/30">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              <span className="text-2xl font-black uppercase italic tracking-tighter">Tactical Link</span>
              <Badge className="bg-red-500 text-white border-none font-black text-[9px] uppercase tracking-widest px-3 py-1">ENCRYPTED</Badge>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
              <Signal className="h-3 w-3 text-emerald-500" />
              Stable Signal • {formatTime(callDuration)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-white/5 text-white/40 hover:text-white">
            <Maximize2 className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-white/5 text-white/40 hover:text-white">
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1 relative flex items-center justify-center p-12 overflow-hidden">
        <div className="relative w-full max-w-5xl h-full rounded-[4rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] border border-white/5 bg-slate-900 group">
          <img 
            src={targetProfile?.photoURL || `https://picsum.photos/seed/${targetId}/1200/800`} 
            className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-[20s] ease-out"
            alt="Remote Participant"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />
          
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center space-y-8">
            {callType === "AUDIO" && (
              <Avatar className="h-48 w-48 ring-8 ring-primary/20 shadow-[0_0_80px_rgba(67,85,184,0.4)]">
                <AvatarImage src={targetProfile?.photoURL} />
                <AvatarFallback className="text-6xl font-black bg-primary">{targetProfile?.fullName?.[0]}</AvatarFallback>
              </Avatar>
            )}
            <div className="text-center space-y-2">
              <h3 className="text-5xl font-black uppercase italic tracking-tighter">{targetProfile?.fullName || "Recruit"}</h3>
              <p className="text-primary font-black uppercase tracking-[0.4em] text-xs">Citizen Coordinator • {targetProfile?.tribe} Tribe</p>
            </div>
          </div>

          <div className="absolute bottom-12 left-12 flex items-center gap-4 bg-black/40 backdrop-blur-2xl border border-white/10 px-6 py-3 rounded-3xl">
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm font-black uppercase italic tracking-tight">{targetProfile?.fullName} is on the link</span>
          </div>
        </div>

        <div className="absolute bottom-20 right-20 w-80 aspect-[3/4] rounded-[2.5rem] overflow-hidden border-4 border-white/10 shadow-2xl z-20 group hover:scale-105 transition-all cursor-pointer">
          <div className="absolute inset-0 bg-[#0f172a]" />
          <video 
            ref={videoRef} 
            autoPlay 
            muted 
            playsInline 
            className={cn(
              "w-full h-full object-cover relative z-10 transition-opacity duration-500",
              isVideoOff ? "opacity-0" : "opacity-100"
            )}
          />
          {isVideoOff && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
              <Avatar className="h-20 w-20 ring-4 ring-primary/20">
                <AvatarFallback className="bg-primary text-2xl font-black">YOU</AvatarFallback>
              </Avatar>
              <span className="mt-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Camera Off</span>
            </div>
          )}
          <div className="absolute top-4 right-4 z-30">
            <Badge className="bg-primary/80 backdrop-blur-md border-none text-[8px] font-black uppercase">YOU</Badge>
          </div>
        </div>
      </main>

      <footer className="h-32 px-16 flex items-center justify-between relative z-10 bg-gradient-to-t from-black to-transparent">
        <div className="flex items-center gap-4">
          <div className="flex flex-col leading-none">
            <span className="text-[9px] font-black text-primary uppercase tracking-[0.3em] mb-1">Signal Status</span>
            <span className="text-sm font-black uppercase italic">High Fidelity Link</span>
          </div>
        </div>

        <div className="flex items-center gap-4 p-3 bg-white/5 backdrop-blur-3xl rounded-[2.5rem] border border-white/10 shadow-2xl">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleMute}
            className={cn(
              "h-16 w-16 rounded-[1.5rem] transition-all",
              isMuted ? "bg-red-500/20 text-red-500 ring-1 ring-red-500/50" : "bg-white/10 text-white hover:bg-white/20"
            )}
          >
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleVideo}
            disabled={callType === "AUDIO"}
            className={cn(
              "h-16 w-16 rounded-[1.5rem] transition-all",
              isVideoOff ? "bg-red-500/20 text-red-500 ring-1 ring-red-500/50" : "bg-white/10 text-white hover:bg-white/20"
            )}
          >
            {isVideoOff ? <VideoOff className="h-6 w-6" /> : <VideoIcon className="h-6 w-6" />}
          </Button>
          
          <Separator orientation="vertical" className="h-10 bg-white/10 mx-2" />

          <Button variant="ghost" size="icon" className="h-16 w-16 rounded-[1.5rem] bg-white/10 text-white hover:bg-white/20">
            <Monitor className="h-6 w-6" />
          </Button>
          <Button variant="ghost" size="icon" className="h-16 w-16 rounded-[1.5rem] bg-white/10 text-white hover:bg-white/20">
            <MessageSquare className="h-6 w-6" />
          </Button>
          
          <Separator orientation="vertical" className="h-10 bg-white/10 mx-2" />

          <Button 
            onClick={handleEndCall}
            className="h-16 px-10 rounded-[1.5rem] bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest text-xs flex items-center gap-3 shadow-2xl shadow-red-600/30 border-b-4 border-red-800 active:border-b-0 active:translate-y-1 transition-all"
          >
            <PhoneOff className="h-5 w-5" />
            Terminate
          </Button>
        </div>

        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl bg-white/5 text-white/40 hover:text-white">
            <MoreHorizontal className="h-5 w-5" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
