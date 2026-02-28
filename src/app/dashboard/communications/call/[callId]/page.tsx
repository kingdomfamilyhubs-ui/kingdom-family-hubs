
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { 
  Mic, 
  MicOff, 
  Video as VideoIcon, 
  VideoOff, 
  PhoneOff, 
  Volume2,
  MessageCircle,
  Lock,
  ChevronLeft,
  RotateCw,
  Camera
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

/**
 * WhatsApp Clone Call Interface
 * High-fidelity mobile-first call room with blurred backgrounds and floating controls.
 */
export default function WhatsAppCallClone() {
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
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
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

        stream.getTracks().forEach(track => {
          track.enabled = true;
        });

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        setIsMuted(false);
        if (callType === "VIDEO") setIsVideoOff(false);
      } catch (e) {
        toast({ 
          variant: "destructive", 
          title: "Hardware Access Denied", 
          description: "Please enable camera/microphone permissions in settings." 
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
    router.back();
  };

  const targetName = targetProfile?.fullName || "Recruit";
  const targetPhoto = targetProfile?.photoURL || `https://picsum.photos/seed/${targetId}/400/400`;

  return (
    <div className="fixed inset-0 z-[100] bg-[#075E54] flex flex-col animate-fade-in overflow-hidden font-body text-white">
      {/* WhatsApp Blur Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src={targetPhoto} 
          className="w-full h-full object-cover opacity-40 blur-[100px] scale-125"
          alt=""
        />
        <div className="absolute inset-0 bg-black/20" />
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 pt-12 pb-4 flex flex-col items-center text-center space-y-2">
        <div className="flex items-center gap-1 text-[10px] font-medium opacity-80 uppercase tracking-widest">
          <Lock className="h-3 w-3" /> End-to-end encrypted
        </div>
        <h2 className="text-3xl font-normal leading-tight">{targetName}</h2>
        <span className="text-sm font-medium opacity-90">
          {callDuration > 0 ? formatTime(callDuration) : "Calling..."}
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative z-10 flex flex-col items-center justify-center p-8">
        {callType === "AUDIO" || isVideoOff ? (
          <div className="relative animate-in zoom-in-95 duration-500">
            <Avatar className="h-48 w-48 border-4 border-white/10 shadow-2xl">
              <AvatarImage src={targetPhoto} className="object-cover" />
              <AvatarFallback className="bg-[#128C7E] text-5xl font-bold">{targetName[0]}</AvatarFallback>
            </Avatar>
          </div>
        ) : (
          <div className="absolute inset-0 z-0 bg-black">
             {/* Simulated Remote Video Placeholder */}
             <img src={targetPhoto} className="w-full h-full object-cover opacity-90" alt="" />
          </div>
        )}

        {/* Local Video Preview (Rounded PIP style) */}
        {callType === "VIDEO" && !isVideoOff && (
          <div className="absolute bottom-32 right-6 w-32 aspect-[3/4] bg-black rounded-2xl overflow-hidden shadow-2xl border-2 border-white/10 ring-1 ring-black/50 z-20">
            <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover mirror" />
          </div>
        )}
      </main>

      {/* WhatsApp Style Controls */}
      <footer className="relative z-20 pb-16 px-8">
        <div className="max-w-sm mx-auto bg-black/30 backdrop-blur-2xl rounded-[2.5rem] p-4 flex items-center justify-between border border-white/5 shadow-2xl">
          <Button 
            variant="ghost" size="icon" 
            onClick={() => setIsSpeakerOn(!isSpeakerOn)}
            className={cn("h-14 w-14 rounded-full transition-all", isSpeakerOn ? "bg-white/10 text-white" : "text-white/40")}
          >
            <Volume2 className="h-6 w-6" />
          </Button>

          <Button 
            variant="ghost" size="icon" 
            onClick={toggleVideo}
            disabled={callType === "AUDIO"}
            className={cn("h-14 w-14 rounded-full transition-all", isVideoOff ? "bg-white/10 text-white" : "text-white/40")}
          >
            {isVideoOff ? <VideoOff className="h-6 w-6" /> : <VideoIcon className="h-6 w-6" />}
          </Button>

          <Button 
            variant="ghost" size="icon" 
            onClick={toggleMute}
            className={cn("h-14 w-14 rounded-full transition-all", isMuted ? "bg-white text-black" : "bg-white/10 text-white")}
          >
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </Button>

          <Button 
            onClick={handleEndCall}
            className="h-14 w-14 bg-[#FF3B30] hover:bg-red-600 text-white rounded-full shadow-xl transition-transform active:scale-90"
          >
            <PhoneOff className="h-6 w-6" />
          </Button>
        </div>
        
        {/* Swipe up hint */}
        <div className="mt-6 flex flex-col items-center gap-2 opacity-40">
          <div className="h-1 w-12 bg-white rounded-full" />
        </div>
      </footer>

      <style jsx global>{`
        .mirror {
          transform: scaleX(-1);
        }
      `}</style>
    </div>
  );
}
