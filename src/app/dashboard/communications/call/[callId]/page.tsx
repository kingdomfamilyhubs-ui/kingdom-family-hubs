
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
  Lock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { 
  doc, 
  setDoc, 
  updateDoc, 
  serverTimestamp, 
  collection,
  addDoc
} from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

/**
 * WhatsApp Clone Call Interface
 * Handles Ringing, Connecting, Connected, and Missed Call states.
 * Includes Outgoing Ringing Sound.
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
  const isIncoming = searchParams.get("incoming") === "true";

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const outgoingAudioRef = useRef<HTMLAudioElement>(null);
  
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(callType === "AUDIO");
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const [status, setStatus] = useState<string>("RINGING");

  // Call Document State
  const callRef = useMemoFirebase(() => doc(firestore, "calls", callId as string), [firestore, callId]);
  const { data: callData } = useDoc(callRef);

  // Target Profile Data
  const targetProfileRef = useMemoFirebase(() => targetId ? doc(firestore, "profiles", targetId) : null, [firestore, targetId]);
  const { data: targetProfile } = useDoc(targetProfileRef);

  // 1. Initialize Call in Firestore (If Caller)
  useEffect(() => {
    if (!user || isIncoming || !targetId) return;

    setDoc(callRef, {
      id: callId,
      callerId: user.uid,
      callerName: user.displayName || "Citizen",
      receiverId: targetId,
      status: "RINGING",
      type: callType,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    // Ringing Timeout (30 seconds)
    const timeout = setTimeout(async () => {
      if (status === "RINGING") {
        handleMissedCall();
      }
    }, 30000);

    return () => clearTimeout(timeout);
  }, [user, isIncoming, targetId]);

  // 2. Outgoing Audio Logic
  useEffect(() => {
    if (status === "RINGING" && !isIncoming && outgoingAudioRef.current) {
      outgoingAudioRef.current.play().catch(() => {
        // Autoplay policy might block until user interaction
      });
    } else if (outgoingAudioRef.current) {
      outgoingAudioRef.current.pause();
      outgoingAudioRef.current.currentTime = 0;
    }
  }, [status, isIncoming]);

  // 3. Listen for Status Changes
  useEffect(() => {
    if (!callData) return;
    setStatus(callData.status);

    if (callData.status === "CONNECTED") {
      initMedia();
    } else if (callData.status === "REJECTED" || callData.status === "ENDED" || callData.status === "MISSED") {
      terminateSession();
    }
  }, [callData]);

  // 4. Timer for active call
  useEffect(() => {
    let interval: any;
    if (status === "CONNECTED") {
      interval = setInterval(() => setCallDuration(d => d + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [status]);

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
      toast({ variant: "destructive", title: "Hardware Access Denied" });
    }
  };

  const handleMissedCall = () => {
    if (!callRef || !user) return;
    updateDoc(callRef, { status: "MISSED", updatedAt: serverTimestamp() });
    
    // Log to chat
    const chatId = [user.uid, targetId].sort().join("_");
    addDoc(collection(firestore, "conversations", chatId, "messages"), {
      senderId: user.uid,
      text: `Missed ${callType.toLowerCase()} call`,
      type: "SYSTEM",
      createdAt: serverTimestamp()
    });

    // Notify receiver
    addDoc(collection(firestore, "users", targetId!, "notifications"), {
      title: "Missed Call",
      message: `You missed a ${callType.toLowerCase()} call from ${user.displayName || 'a citizen'}.`,
      type: "ALERT",
      read: false,
      createdAt: serverTimestamp()
    });

    terminateSession();
  };

  const handleEndCall = () => {
    if (callRef) {
      updateDoc(callRef, { status: "ENDED", updatedAt: serverTimestamp() });
    }
    terminateSession();
  };

  const terminateSession = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    router.back();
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
    if (streamRef.current && callType === "VIDEO") {
      const track = streamRef.current.getVideoTracks()[0];
      if (track) {
        track.enabled = !track.enabled;
        setIsVideoOff(!track.enabled);
      }
    }
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const targetName = targetProfile?.fullName || "Citizen";
  const targetPhoto = targetProfile?.photoURL || `https://picsum.photos/seed/${targetId}/400/400`;

  const getStatusText = () => {
    if (status === "RINGING") return "Ringing...";
    if (status === "CONNECTING") return "Connecting...";
    if (status === "CONNECTED") return formatTime(callDuration);
    return "Disconnected";
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#075E54] flex flex-col animate-fade-in overflow-hidden font-body text-white">
      {/* Outgoing Ring Sound */}
      <audio ref={outgoingAudioRef} src="https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3" loop />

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
        <h2 className="text-3xl font-black uppercase italic tracking-tighter">{targetName}</h2>
        <span className="text-sm font-medium opacity-90 animate-pulse">
          {getStatusText()}
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative z-10 flex flex-col items-center justify-center p-8">
        {(callType === "AUDIO" || isVideoOff || status !== "CONNECTED") ? (
          <div className="relative animate-in zoom-in-95 duration-500">
            <Avatar className="h-48 w-48 border-4 border-white/10 shadow-2xl">
              <AvatarImage src={targetPhoto} className="object-cover" />
              <AvatarFallback className="bg-[#128C7E] text-5xl font-bold">{targetName[0]}</AvatarFallback>
            </Avatar>
          </div>
        ) : (
          <div className="absolute inset-0 z-0 bg-black">
             <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
          </div>
        )}

        {/* Local Video Preview (PiP) */}
        {callType === "VIDEO" && status === "CONNECTED" && !isVideoOff && (
          <div className="absolute bottom-32 right-6 w-32 aspect-[3/4] bg-black rounded-2xl overflow-hidden shadow-2xl border-2 border-white/10 z-20">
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
            disabled={callType === "AUDIO" || status !== "CONNECTED"}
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
      </footer>

      <style jsx global>{`
        .mirror { transform: scaleX(-1); }
      `}</style>
    </div>
  );
}
