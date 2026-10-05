"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Phone, PhoneOff, Video, ShieldAlert, Wifi } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useFirestore, useUser, useCollection, useMemoFirebase } from "@/firebase";
import { 
  query, 
  collection, 
  where, 
  doc, 
  updateDoc, 
  serverTimestamp,
  orderBy,
  limit
} from "firebase/firestore";
import { cn } from "@/lib/utils";

/**
 * Global listener for incoming calls.
 * Displays an immersive, high-fidelity WhatsApp-style interface.
 */
export function IncomingCallOverlay() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const ringtoneAudioRef = useRef<HTMLAudioElement>(null);
  const [activeCall, setActiveCall] = useState<any>(null);

  const incomingQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(firestore, "calls"),
      where("receiverId", "==", user.uid),
      where("status", "==", "RINGING"),
      orderBy("createdAt", "desc"),
      limit(1)
    );
  }, [firestore, user]);

  const { data: calls } = useCollection(incomingQuery);

  useEffect(() => {
    const call = calls?.[0];
    if (call && (!activeCall || activeCall.id !== call.id)) {
      setActiveCall(call);
      document.body.style.overflow = "hidden";
      
      // Ignite Professional Ringtone
      if (ringtoneAudioRef.current) {
        ringtoneAudioRef.current.play().catch(() => {
          console.warn("[AUDIO] Autoplay blocked by browser. User gesture required.");
        });
      }

      // Haptic Pulse
      if ("vibrate" in navigator) {
        navigator.vibrate([500, 500, 500]);
      }
    } else if (!call && activeCall) {
      setActiveCall(null);
      document.body.style.overflow = "";
      if (ringtoneAudioRef.current) {
        ringtoneAudioRef.current.pause();
        ringtoneAudioRef.current.currentTime = 0;
      }
    }
  }, [calls, activeCall]);

  if (!activeCall) return null;

  const handleAnswer = () => {
    const callRef = doc(firestore, "calls", activeCall.id);
    updateDoc(callRef, { 
      status: "CONNECTED", 
      answeredAt: serverTimestamp(),
      updatedAt: serverTimestamp() 
    });
    router.push(`/dashboard/communications/call/${activeCall.id}?incoming=true&to=${activeCall.callerId}&type=${activeCall.type}`, { scroll: false });
  };

  const handleDecline = () => {
    const callRef = doc(firestore, "calls", activeCall.id);
    updateDoc(callRef, { 
      status: "REJECTED", 
      endedAt: serverTimestamp(),
      endReason: "DECLINED"
    });
  };

  return (
    <div className="fixed inset-0 z-[200] bg-[#075E54] flex flex-col items-center justify-between py-24 px-8 text-white animate-in fade-in zoom-in duration-500 overflow-hidden font-body">
      <audio 
        ref={ringtoneAudioRef} 
        src="https://assets.mixkit.co/music/preview/mixkit-spiritual-awakening-134.mp3" 
        loop 
        preload="auto"
      />

      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40 pointer-events-none" />

      <div className="flex flex-col items-center text-center space-y-4 relative z-10 w-full max-w-xs">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="h-1.5 w-1.5 bg-emerald-400 rounded-full animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/80">Incoming Secure Signal</span>
        </div>
        <h2 className="text-4xl md:text-5xl font-black uppercase italic tracking-tighter drop-shadow-lg truncate w-full">
          {activeCall.callerName}
        </h2>
        <div className="flex items-center gap-2 px-3 py-1 bg-black/20 rounded-full border border-white/10">
           <Wifi className="h-3 w-3 text-emerald-400" />
           <span className="text-[9px] font-black uppercase tracking-widest">{activeCall.type} Call</span>
        </div>
      </div>

      <div className="relative z-10">
        <div className="absolute inset-0 bg-white/10 rounded-full animate-ping scale-125 opacity-20" />
        <Avatar className="h-48 w-48 border-4 border-white/20 shadow-2xl relative z-10 scale-110">
          <AvatarFallback className="bg-[#128C7E] text-6xl font-black italic">
            {activeCall.callerName?.[0] || "C"}
          </AvatarFallback>
        </Avatar>
      </div>

      <div className="w-full max-w-xs flex items-center justify-around relative z-10 mb-8">
        <div className="flex flex-col items-center gap-4 group">
          <Button 
            onClick={handleDecline}
            className="h-20 w-20 bg-red-500 hover:bg-red-600 rounded-full shadow-2xl flex items-center justify-center transition-all group-hover:scale-110 active:scale-90 border-none p-0"
          >
            <PhoneOff className="h-8 w-8 text-white fill-white" />
          </Button>
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60">Decline</span>
        </div>

        <div className="flex flex-col items-center gap-4 group">
          <Button 
            onClick={handleAnswer}
            className="h-20 w-20 bg-emerald-500 hover:bg-emerald-600 rounded-full shadow-2xl flex items-center justify-center transition-all group-hover:scale-110 active:scale-90 border-none p-0"
          >
            {activeCall.type === 'VIDEO' ? <Video className="h-8 w-8 text-white fill-white" /> : <Phone className="h-8 w-8 text-white fill-white" />}
          </Button>
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60">Answer</span>
        </div>
      </div>
      
      <div className="flex items-center gap-2 text-[8px] font-black uppercase tracking-[0.5em] text-white/20 relative z-10">
         <ShieldAlert className="h-3 w-3" />
         Encrypted GIFGC Protocol
      </div>
    </div>
  );
}