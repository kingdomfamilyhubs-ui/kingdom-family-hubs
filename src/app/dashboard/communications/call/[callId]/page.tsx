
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
  Loader2,
  Wifi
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

  // 1. TACTICAL LIFECYCLE: Body Scroll Lock
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      terminateSession();
    };
  }, []);

  // 2. PEER INITIALIZATION
  useEffect(() => {
    if (!pc.current) {
      pc.current = new RTCPeerConnection(servers);
      remoteStream.current = new MediaStream();

      pc.current.ontrack = (event) => {
        console.log("[PEER] Remote track received:", event.track.kind);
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

  // 3. CALLER STARTUP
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
      }, 45000); // 45s ringing cycle
    };

    startCall();

    return () => {
      if (ringingTimeoutRef.current) clearTimeout(ringingTimeoutRef.current);
    };
  }, [user, isIncoming, targetId, callRef]);

  // 4. STATUS & HANDSHAKE SYNC
  useEffect(() => {
    if (!callData) return;
    setStatus(callData.status);

    if (callData.status === "CONNECTED" && status !== "CONNECTED") {
      cleanupRinging();
      initMediaAndSignal();
    } else if (["REJECTED", "ENDED", "MISSED"].includes(callData.status)) {
      terminateSession();
    }
  }, [callData]);

  // 5. SIGNALING OBSERVER
  useEffect(() => {
    if (!callRef || !pc.current) return;

    const unsub = onSnapshot(callRef, async (snapshot) => {
      const data = snapshot.data();
      if (!data) return;

      // Caller: Handle Answer
      if (!isIncoming && data.answer && !pc.current?.currentRemoteDescription) {
        console.log("[SIGNAL] Setting remote answer...");
        await pc.current?.setRemoteDescription(new RTCSessionDescription(data.answer));
        processQueuedCandidates();
      }
      
      // Receiver: Handle Offer (if not done in init)
      if (isIncoming && data.offer && !pc.current?.currentRemoteDescription && status === "CONNECTED") {
        console.log("[SIGNAL] Setting remote offer (passive sync)...");
        await pc.current?.setRemoteDescription(new RTCSessionDescription(data.offer));
        processQueuedCandidates();
        const answer = await pc.current?.createAnswer();
        await pc.current?.setLocalDescription(answer);
        await updateDoc(callRef, { 
          answer: { type: answer?.type, sdp: answer?.sdp } 
        });
      }
    });

    // CANDIDATE MONITOR
    const candidatesCol = collection(callRef, isIncoming ? "callerCandidates" : "receiverCandidates");
    const unsubIce = onSnapshot(candidatesCol, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const candidateData = change.doc.data();
          if (pc.current?.remoteDescription) {
            pc.current.addIceCandidate(new RTCIceCandidate(candidateData)).catch(e => console.error("ICE injection failed", e));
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

  const processQueuedCandidates = () => {
    if (pc.current && pc.current.remoteDescription) {
      console.log(`[SIGNAL] Processing ${candidateQueue.current.length} queued candidates...`);
      candidateQueue.current.forEach(candidate => {
        pc.current?.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
      });
      candidateQueue.current = [];
    }
  };

  const initMediaAndSignal = async () => {
    try {
      console.log("[MEDIA] Initializing hardware...");
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: callType === "VIDEO" ? { width: 1280, height: 720 } : false, 
        audio: { echoCancellation: true, noiseSuppression: true }
      });
      
      localStream.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      stream.getTracks().forEach((track) => {
        pc.current?.addTrack(track, stream);
      });

      if (isIncoming) {
        // RECEIVER SIGNALING
        const snapshot = await getDoc(callRef);
        const data = snapshot.data();
        if (data?.offer) {
          console.log("[SIGNAL] Setting offer as receiver...");
          await pc.current?.setRemoteDescription(new RTCSessionDescription(data.offer));
          processQueuedCandidates();
          const answer = await pc.current?.createAnswer();
          await pc.current?.setLocalDescription(answer);
          await updateDoc(callRef, { 
            answer: { type: answer?.type, sdp: answer?.sdp } 
          });
        }
      } else {
        // CALLER SIGNALING
        console.log("[SIGNAL] Generating offer as caller...");
        const offer = await pc.current?.createOffer();
        await pc.current?.setLocalDescription(offer);
        await updateDoc(callRef, { 
          offer: { type: offer?.type, sdp: offer?.sdp } 
        });
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Signal Interference", description: "Hardware access is required for real-time connection." });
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
    <div className="fixed inset-0 z-[100] bg-[#020617] flex flex-col animate-fade-in overflow-hidden font-body text-white">
      {/* PROFESSIONAL SIGNAL RINGBACK */}
      <audio ref={outgoingAudioRef} src="https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3" loop />

      <div className="absolute inset-0 z-0">
        <img src={targetPhoto} className="w-full h-full object-cover opacity-30 blur-[60px] scale-125" alt="" />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      <header className="relative z-50 px-6 pt-12 pb-4 flex flex-col items-center text-center space-y-4">
        <div className="flex items-center gap-2 px-4 py-1 bg-white/5 backdrop-blur-xl rounded-full border border-white/10 text-[9px] font-black uppercase tracking-[0.3em] text-white/60">
          <Lock className="h-3 w-3" /> 
          Secure Institutional Line
        </div>
        <div className="space-y-1">
          <h2 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter drop-shadow-2xl">{targetName}</h2>
          <div className="flex items-center justify-center gap-3">
             <span className="text-sm font-medium opacity-90">
                {status === "RINGING" ? "Establishing connection..." : status === "CONNECTED" ? (remoteStreamActive ? formatTime(callDuration) : "Synchronizing signal...") : "Signal cut."}
             </span>
             {status === "CONNECTED" && remoteStreamActive && (
               <div className="flex items-center gap-1 text-emerald-500">
                  <Wifi className="h-4 w-4" />
                  <span className="text-[9px] font-black uppercase tracking-widest">Active</span>
               </div>
             )}
          </div>
        </div>
      </header>

      <main className="flex-1 relative z-10 flex flex-col items-center justify-center p-8">
        {/* REMOTE COMMAND SIGNAL (FULL SCREEN) */}
        <div className="absolute inset-0 z-0 bg-black flex items-center justify-center overflow-hidden">
          {(!remoteStreamActive || isVideoOff) ? (
            <div className="relative animate-in zoom-in-95 duration-700">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl animate-pulse" />
              <Avatar className="h-48 w-48 md:h-64 md:w-64 border-4 border-white/10 shadow-2xl relative z-10">
                <AvatarImage src={targetPhoto} className="object-cover" />
                <AvatarFallback className="bg-primary text-6xl font-black italic">{targetName[0]}</AvatarFallback>
              </Avatar>
            </div>
          ) : (
            <video 
              ref={remoteVideoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover animate-in fade-in duration-1000" 
            />
          )}
        </div>

        {/* LOCAL COMMAND SIGNAL (PIP) */}
        {status === "CONNECTED" && (
          <div className={cn(
            "absolute transition-all duration-700 overflow-hidden shadow-2xl border-2 border-white/10 z-40 bg-[#0b0e14]",
            remoteStreamActive ? "bottom-36 right-6 w-32 md:w-48 aspect-[3/4] rounded-2xl md:rounded-3xl" : "inset-0 rounded-none"
          )}>
            <video 
              ref={localVideoRef} 
              autoPlay 
              muted 
              playsInline 
              className="w-full h-full object-cover scale-x-[-1]" 
            />
            {isVideoOff && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#0b0e14]">
                <Avatar className="h-16 w-16 md:h-20 md:w-20">
                  <AvatarFallback className="bg-primary text-white font-black">{user?.displayName?.[0] || "C"}</AvatarFallback>
                </Avatar>
              </div>
            )}
            <div className="absolute bottom-3 left-3 px-2 py-1 bg-black/40 backdrop-blur-md rounded-lg border border-white/10 text-[8px] font-black uppercase tracking-widest">
              You
            </div>
          </div>
        )}
      </main>

      <footer className="relative z-50 pb-16 px-8 flex justify-center">
        <div className="bg-white/10 backdrop-blur-3xl rounded-[3rem] p-4 flex items-center gap-6 md:gap-10 border border-white/10 shadow-2xl">
          <Button 
            variant="ghost" size="icon" 
            onClick={() => setIsSpeakerOn(!isSpeakerOn)}
            className={cn("h-14 w-14 md:h-16 md:w-16 rounded-full transition-all duration-300", isSpeakerOn ? "bg-white/10 text-white" : "text-white/30")}
          >
            <Volume2 className="h-6 w-6 md:h-7 md:w-7" />
          </Button>

          <Button 
            variant="ghost" size="icon" 
            onClick={toggleVideo}
            disabled={callType === "AUDIO" || status !== "CONNECTED"}
            className={cn("h-14 w-14 md:h-16 md:w-16 rounded-full transition-all duration-300", isVideoOff ? "bg-red-500/20 text-red-500" : "bg-white/10 text-white")}
          >
            {isVideoOff ? <VideoOff className="h-6 w-6 md:h-7 md:w-7" /> : <VideoIcon className="h-6 w-6 md:h-7 md:w-7" />}
          </Button>

          <Button 
            variant="ghost" size="icon" 
            onClick={toggleMute}
            className={cn("h-14 w-14 md:h-16 md:w-16 rounded-full transition-all duration-300", isMuted ? "bg-red-500 text-white shadow-lg" : "bg-white/10 text-white")}
          >
            {isMuted ? <MicOff className="h-6 w-6 md:h-7 md:w-7" /> : <Mic className="h-6 w-6 md:h-7 md:w-7" />}
          </Button>

          <Button 
            onClick={handleEndCall}
            className="h-14 w-14 md:h-16 md:w-16 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-[0_0_30px_rgba(220,38,38,0.5)] transition-all hover:scale-110 active:scale-90 border-none p-0"
          >
            <PhoneOff className="h-6 w-6 md:h-7 md:w-7 fill-white" />
          </Button>
        </div>
      </footer>
    </div>
  );
}

export default function RealTimeCallTerminal() {
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-[#020617] flex flex-col items-center justify-center p-6 text-white uppercase font-black tracking-[0.5em] animate-pulse">Initializing Secure Signal...</div>}>
      <CallInterfaceContent />
    </Suspense>
  );
}
