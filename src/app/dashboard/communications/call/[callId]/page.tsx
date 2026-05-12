
"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { 
  Mic, 
  MicOff, 
  Video as VideoIcon, 
  VideoOff, 
  PhoneOff, 
  Volume2,
  Lock,
  Loader2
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
  addDoc,
  onSnapshot,
  getDoc
} from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const servers = {
  iceServers: [
    {
      urls: ["stun:stun1.l.google.com:19302", "stun:stun2.l.google.com:19302"],
    },
  ],
  iceCandidatePoolSize: 10,
};

function CallInterfaceContent() {
  const { callId } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const targetId = searchParams.get("to");
  const callType = searchParams.get("type")?.toUpperCase() || "VIDEO";
  const isIncoming = searchParams.get("incoming") === "true";

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const pc = useRef<RTCPeerConnection | null>(null);
  const localStream = useRef<MediaStream | null>(null);
  const remoteStream = useRef<MediaStream | null>(null);
  const outgoingAudioRef = useRef<HTMLAudioElement>(null);
  const ringingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // SIGNALING STATE
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(callType === "AUDIO");
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const [status, setStatus] = useState<string>("RINGING");
  const [remoteStreamActive, setRemoteStreamActive] = useState(false);
  const candidateQueue = useRef<any[]>([]);

  const callRef = useMemoFirebase(() => doc(firestore, "calls", callId as string), [firestore, callId]);
  const { data: callData } = useDoc(callRef);

  const targetProfileRef = useMemoFirebase(() => targetId ? doc(firestore, "profiles", targetId) : null, [firestore, targetId]);
  const { data: targetProfile } = useDoc(targetProfileRef);

  // 1. LIFECYCLE: Body Scroll Lock
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      terminateSession();
    };
  }, []);

  // 2. INITIALIZE PEER CONNECTION
  useEffect(() => {
    if (!pc.current) {
      pc.current = new RTCPeerConnection(servers);
      remoteStream.current = new MediaStream();

      pc.current.ontrack = (event) => {
        event.streams[0].getTracks().forEach((track) => {
          remoteStream.current?.addTrack(track);
        });
        setRemoteStreamActive(true);
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = remoteStream.current;
        }
      };

      pc.current.onicecandidate = (event) => {
        if (event.candidate && callRef) {
          const colName = isIncoming ? "receiverCandidates" : "callerCandidates";
          addDoc(collection(callRef, colName), event.candidate.toJSON());
        }
      };
    }
  }, [callRef, isIncoming]);

  // 3. CALLER: Initialize Call Record
  useEffect(() => {
    if (!user || isIncoming || !targetId || !callRef) return;

    const startCall = async () => {
      await setDoc(callRef, {
        id: callId,
        callerId: user.uid,
        callerName: user.displayName || "Citizen",
        receiverId: targetId,
        status: "RINGING",
        type: callType,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      if (outgoingAudioRef.current) {
        outgoingAudioRef.current.play().catch(() => {});
      }

      ringingTimeoutRef.current = setTimeout(() => {
        handleMissedCall();
      }, 30000);
    };

    startCall();

    return () => {
      if (ringingTimeoutRef.current) clearTimeout(ringingTimeoutRef.current);
    };
  }, [user, isIncoming, targetId, callRef]);

  // 4. MAIN SYNC: Handle Status Transitions
  useEffect(() => {
    if (!callData) return;
    setStatus(callData.status);

    if (callData.status === "CONNECTED" && status !== "CONNECTED") {
      cleanupRinging();
      initMedia();
    } else if (["REJECTED", "ENDED", "MISSED"].includes(callData.status)) {
      terminateSession();
    }
  }, [callData]);

  const cleanupRinging = () => {
    if (ringingTimeoutRef.current) {
      clearTimeout(ringingTimeoutRef.current);
      ringingTimeoutRef.current = null;
    }
    if (outgoingAudioRef.current) {
      outgoingAudioRef.current.pause();
      outgoingAudioRef.current.currentTime = 0;
    }
  };

  // 5. SIGNALING: Listen for Offer/Answer and ICE Candidates
  useEffect(() => {
    if (!callRef || !pc.current) return;

    const unsub = onSnapshot(callRef, async (snapshot) => {
      const data = snapshot.data();
      if (!data) return;

      // Caller: Listen for Answer
      if (!isIncoming && data.answer && !pc.current?.currentRemoteDescription) {
        const answerDescription = new RTCSessionDescription(data.answer);
        await pc.current?.setRemoteDescription(answerDescription);
        processQueuedCandidates();
      }
      
      // Receiver: Listen for Offer (in case initMedia hasn't handled it)
      if (isIncoming && data.offer && !pc.current?.currentRemoteDescription && status === "CONNECTED") {
        await pc.current?.setRemoteDescription(new RTCSessionDescription(data.offer));
        processQueuedCandidates();
        const answerDescription = await pc.current?.createAnswer();
        await pc.current?.setLocalDescription(answerDescription);
        await updateDoc(callRef, { 
          answer: { type: answerDescription?.type, sdp: answerDescription?.sdp } 
        });
      }
    });

    const candidatesCol = collection(callRef, isIncoming ? "callerCandidates" : "receiverCandidates");
    const unsubIce = onSnapshot(candidatesCol, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const candidateData = change.doc.data();
          if (pc.current?.remoteDescription) {
            pc.current.addIceCandidate(new RTCIceCandidate(candidateData)).catch(e => console.error("ICE sync failed", e));
          } else {
            candidateQueue.current.push(candidateData);
          }
        }
      });
    });

    return () => {
      unsub();
      unsubIce();
    };
  }, [callRef, isIncoming, status]);

  const processQueuedCandidates = () => {
    if (pc.current) {
      candidateQueue.current.forEach(candidate => {
        pc.current?.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
      });
      candidateQueue.current = [];
    }
  };

  // 6. MEDIA: Get User Tracks
  const initMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: callType === "VIDEO", 
        audio: true 
      });
      localStream.current = stream;
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      stream.getTracks().forEach((track) => {
        pc.current?.addTrack(track, stream);
      });

      if (isIncoming) {
        // Receiver Flow
        const snapshot = await getDoc(callRef);
        const data = snapshot.data();
        if (data?.offer) {
          await pc.current?.setRemoteDescription(new RTCSessionDescription(data.offer));
          processQueuedCandidates();
          const answerDescription = await pc.current?.createAnswer();
          await pc.current?.setLocalDescription(answerDescription);
          await updateDoc(callRef, { 
            answer: { type: answerDescription?.type, sdp: answerDescription?.sdp } 
          });
        }
      } else {
        // Caller Flow
        const offerDescription = await pc.current?.createOffer();
        await pc.current?.setLocalDescription(offerDescription);
        await updateDoc(callRef, { 
          offer: { type: offerDescription?.type, sdp: offerDescription?.sdp } 
        });
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Hardware Access Denied", description: "Signal blocked. Check permissions." });
      handleEndCall();
    }
  };

  const handleMissedCall = () => {
    if (!callRef || !user || status === "CONNECTED") return;
    updateDoc(callRef, { status: "MISSED", updatedAt: serverTimestamp() });
    
    const chatId = [user.uid, targetId].sort().join("_");
    addDoc(collection(firestore, "conversations", chatId, "messages"), {
      senderId: user.uid,
      text: `Missed ${callType.toLowerCase()} call`,
      type: "SYSTEM",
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
    cleanupRinging();
    if (localStream.current) {
      localStream.current.getTracks().forEach(track => track.stop());
    }
    if (pc.current) {
      pc.current.close();
      pc.current = null;
    }
    router.back();
  };

  const toggleMute = () => {
    if (localStream.current) {
      const track = localStream.current.getAudioTracks()[0];
      if (track) {
        track.enabled = !track.enabled;
        setIsMuted(!track.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (localStream.current && callType === "VIDEO") {
      const track = localStream.current.getVideoTracks()[0];
      if (track) {
        track.enabled = !track.enabled;
        setIsVideoOff(!track.enabled);
      }
    }
  };

  useEffect(() => {
    let interval: any;
    if (status === "CONNECTED") {
      interval = setInterval(() => setCallDuration(d => d + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [status]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const targetName = targetProfile?.fullName || "Citizen";
  const targetPhoto = targetProfile?.photoURL || `https://picsum.photos/seed/${targetId}/400/400`;

  return (
    <div className="fixed inset-0 z-[100] bg-[#075E54] flex flex-col animate-fade-in overflow-hidden font-body text-white">
      {/* Professional Digital Pulse Waiting Audio */}
      <audio ref={outgoingAudioRef} src="https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3" loop />

      <div className="absolute inset-0 z-0">
        <img src={targetPhoto} className="w-full h-full object-cover opacity-40 blur-[100px] scale-125" alt="" />
        <div className="absolute inset-0 bg-black/20" />
      </div>

      <header className="relative z-10 px-6 pt-12 pb-4 flex flex-col items-center text-center space-y-2">
        <div className="flex items-center gap-1 text-[10px] font-medium opacity-80 uppercase tracking-widest">
          <Lock className="h-3 w-3" /> End-to-end encrypted
        </div>
        <h2 className="text-3xl font-black uppercase italic tracking-tighter">{targetName}</h2>
        <span className="text-sm font-medium opacity-90 animate-pulse">
          {status === "RINGING" ? "Ringing..." : status === "CONNECTED" ? (remoteStreamActive ? formatTime(callDuration) : "Connecting Signal...") : "Ending Protocol..."}
        </span>
      </header>

      <main className="flex-1 relative z-10 flex flex-col items-center justify-center p-8">
        {(!remoteStreamActive || isVideoOff) ? (
          <div className="relative animate-in zoom-in-95 duration-500">
            <Avatar className="h-48 w-48 border-4 border-white/10 shadow-2xl">
              <AvatarImage src={targetPhoto} className="object-cover" />
              <AvatarFallback className="bg-[#128C7E] text-5xl font-bold">{targetName[0]}</AvatarFallback>
            </Avatar>
          </div>
        ) : (
          <div className="absolute inset-0 z-0 bg-black">
             <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
          </div>
        )}

        {status === "CONNECTED" && (
          <div className={cn(
            "absolute transition-all duration-500 overflow-hidden shadow-2xl border-2 border-white/10 z-20 bg-black",
            remoteStreamActive ? "bottom-32 right-6 w-32 aspect-[3/4] rounded-2xl" : "inset-0 rounded-none"
          )}>
            <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover mirror" />
            {isVideoOff && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#075E54]">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-[#128C7E]">{user?.displayName?.[0]}</AvatarFallback>
                </Avatar>
              </div>
            )}
          </div>
        )}
      </main>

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

export default function WhatsAppCallClone() {
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-[#075E54] flex flex-col items-center justify-center p-6 text-white uppercase font-black tracking-widest">Initialising Secure Line...</div>}>
      <CallInterfaceContent />
    </Suspense>
  );
}
