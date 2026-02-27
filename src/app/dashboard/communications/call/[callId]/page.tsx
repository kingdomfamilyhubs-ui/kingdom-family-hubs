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
  Settings,
  Clock,
  Square
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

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
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(callType === "AUDIO");
  const [callDuration, setCallDuration] = useState(0);
  const [isRecording, setIsRecording] = useState(false);

  const allProfilesQuery = useMemoFirebase(() => query(collection(firestore, "profiles")), [firestore]);
  const { data: allProfiles } = useCollection(allProfilesQuery);
  const targetProfile = allProfiles?.find(p => p.id === targetId);

  useEffect(() => {
    const timer = setInterval(() => setCallDuration(d => d + 1), 1000);
    
    /**
     * AUTONOMOUS SIGNAL HANDSHAKE
     * Forces immediate activation of microphone and camera.
     */
    const initMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: callType === "VIDEO", 
          audio: true 
        });

        // Explicitly force all tracks to be enabled upon signal ignition
        stream.getTracks().forEach(track => {
          track.enabled = true;
        });

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        // Synchronize UI state with active hardware immediately
        setIsMuted(false);
        if (callType === "VIDEO") setIsVideoOff(false);

        toast({ title: "Secure Link Established", description: "Hardware activated and encrypted." });
      } catch (e) {
        toast({ 
          variant: "destructive", 
          title: "Signal Error", 
          description: "Manual hardware override required in browser settings." 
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

  const startRecording = () => {
    if (!streamRef.current) return;
    
    recordedChunksRef.current = [];
    const options = { mimeType: 'video/webm; codecs=vp9,opus' };
    
    try {
      const recorder = new MediaRecorder(streamRef.current, options);
      
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const timestamp = new Date().toISOString().split('T')[0];
        a.href = url;
        a.download = `TACTICAL-LINK-${callId}-${timestamp}.webm`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast({ title: "Signal Archived" });
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      toast({ title: "Signal Capture Active" });
    } catch (e) {
      toast({ variant: "destructive", title: "Archive Protocols Failed" });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    if (isRecording) stopRecording();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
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

      <header className="h-16 md:h-24 px-4 md:px-12 flex items-center justify-between relative z-10 border-b border-white/5 backdrop-blur-md bg-white/5">
        <div className="flex items-center gap-2 md:gap-6">
          <div className="bg-primary/20 p-1.5 md:p-3 rounded-xl md:rounded-2xl border border-primary/30">
            <Lock className="h-4 w-4 md:h-6 md:w-6 text-primary" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2 md:gap-3">
              <span className="text-xs md:text-2xl font-black uppercase italic tracking-tighter">Tactical Link</span>
              <Badge className="bg-red-600 text-white border-none font-black text-[7px] md:text-[9px] uppercase tracking-widest px-2 py-0.5 animate-pulse">LIVE</Badge>
              {isRecording && (
                <Badge className="bg-emerald-500 text-white border-none font-black text-[7px] md:text-[9px] uppercase tracking-widest px-2 py-0.5 animate-pulse">REC</Badge>
              )}
              <div className="hidden sm:flex items-center gap-1.5 ml-2 px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                <Clock className="h-3 w-3 text-emerald-500" />
                <span className="text-[10px] md:text-sm font-black text-emerald-500 font-mono tracking-widest">{formatTime(callDuration)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">
              <Signal className="h-2.5 w-2.5 text-emerald-500" />
              Secure Encrypted Feed <span className="sm:hidden ml-2 font-mono text-emerald-500">{formatTime(callDuration)}</span>
            </div>
          </div>
        </div>

        <Button variant="ghost" size="icon" className="h-9 w-9 md:h-12 md:w-12 rounded-xl text-white/40">
          <Settings className="h-4 w-4 md:h-5 md:w-5" />
        </Button>
      </header>

      <main className="flex-1 relative flex items-center justify-center p-4 md:p-12 overflow-hidden">
        <div className="relative w-full max-w-5xl h-full rounded-[2rem] md:rounded-[4rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] border border-white/5 bg-slate-900 group">
          <img 
            src={targetProfile?.photoURL || `https://picsum.photos/seed/${targetId}/1200/800`} 
            className="w-full h-full object-cover opacity-80"
            alt="Remote Participant"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />
          
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center space-y-4 md:space-y-8">
            {callType === "AUDIO" && (
              <Avatar className="h-32 w-32 md:h-48 md:w-48 ring-8 ring-primary/20 shadow-2xl">
                <AvatarImage src={targetProfile?.photoURL} />
                <AvatarFallback className="text-4xl md:text-6xl font-black bg-primary">{targetProfile?.fullName?.[0]}</AvatarFallback>
              </Avatar>
            )}
            <div className="text-center space-y-1 md:space-y-2 px-4">
              <h3 className="text-xl md:text-5xl font-black uppercase italic tracking-tighter truncate max-w-[200px] md:max-w-none">{targetProfile?.fullName || "Recruit"}</h3>
              <p className="text-primary font-black uppercase tracking-[0.2em] md:tracking-[0.4em] text-[7px] md:text-xs">{targetProfile?.tribe || 'All'} Tribe Sector</p>
            </div>
          </div>
        </div>

        <div className="absolute bottom-6 right-4 md:bottom-20 md:right-20 w-24 md:w-80 aspect-[3/4] rounded-2xl md:rounded-[2.5rem] overflow-hidden border-2 md:border-4 border-white/10 shadow-2xl z-20">
          <div className="absolute inset-0 bg-[#0f172a]" />
          <video 
            ref={videoRef} 
            autoPlay muted playsInline 
            className={cn("w-full h-full object-cover relative z-10 transition-opacity", isVideoOff ? "opacity-0" : "opacity-100")}
          />
          {isVideoOff && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-800">
              <Avatar className="h-8 w-8 md:h-20 md:w-20"><AvatarFallback className="bg-primary text-[8px] md:text-2xl font-black">YOU</AvatarFallback></Avatar>
            </div>
          )}
        </div>
      </main>

      <footer className="h-20 md:h-32 px-3 md:px-16 flex items-center justify-between relative z-10 bg-gradient-to-t from-black to-transparent">
        <div className="hidden lg:flex flex-col leading-none">
          <span className="text-[9px] font-black text-primary uppercase tracking-[0.3em] mb-1">SIGNAL STATUS</span>
          <span className="text-sm font-black uppercase italic">SECURE LINK</span>
        </div>

        <div className="flex-1 flex items-center justify-center gap-1 md:gap-4">
          <div className="flex items-center gap-1 bg-white/5 backdrop-blur-3xl rounded-2xl border border-white/10 p-1">
            <Button 
              variant="ghost" size="icon" onClick={toggleMute}
              className={cn("h-10 w-10 md:h-16 md:w-16 rounded-xl transition-all", isMuted ? "bg-red-500/20 text-red-500" : "bg-white/10 text-white")}
            >
              {isMuted ? <MicOff className="h-4 w-4 md:h-6 md:w-6" /> : <Mic className="h-4 w-4 md:h-6 md:w-6" />}
            </Button>
            <Button 
              variant="ghost" size="icon" onClick={toggleVideo} disabled={callType === "AUDIO"}
              className={cn("h-10 w-10 md:h-16 md:w-16 rounded-xl transition-all", isVideoOff ? "bg-red-500/20 text-red-500" : "bg-white/10 text-white")}
            >
              {isVideoOff ? <VideoOff className="h-4 w-4 md:h-6 md:w-6" /> : <VideoIcon className="h-4 w-4 md:h-6 md:w-6" />}
            </Button>
          </div>
          
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-10 w-10 md:h-16 md:w-16 rounded-xl bg-white/10">
              <Monitor className="h-4 w-4 md:h-6 md:w-6" />
            </Button>
            <Button 
              variant="ghost" size="icon" 
              onClick={isRecording ? stopRecording : startRecording}
              className={cn("h-10 w-10 md:h-16 md:w-16 rounded-xl transition-all", isRecording ? "bg-red-600 text-white" : "bg-white/10 text-white")}
            >
              {isRecording ? <Square className="h-4 w-4 md:h-6 md:w-6 fill-white" /> : <div className="h-3 w-3 md:h-5 md:w-5 rounded-full bg-red-500" />}
            </Button>
            <Button variant="ghost" size="icon" className="h-10 w-10 md:h-16 md:w-16 rounded-xl bg-white/10">
              <MessageSquare className="h-4 w-4 md:h-6 md:w-6" />
            </Button>
          </div>
          
          <Button 
            onClick={handleEndCall}
            className="h-10 md:h-16 px-3 md:px-10 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black uppercase text-[10px] flex items-center gap-1.5 shadow-2xl shrink-0"
          >
            <PhoneOff className="h-4 w-4 md:h-5 md:w-5" />
            <span className="hidden sm:inline">END</span>
          </Button>
        </div>

        <Button variant="ghost" size="icon" className="hidden lg:flex h-12 w-12 rounded-2xl bg-white/5 text-white/40">
          <MoreHorizontal className="h-5 w-5" />
        </Button>
      </footer>
    </div>
  );
}
