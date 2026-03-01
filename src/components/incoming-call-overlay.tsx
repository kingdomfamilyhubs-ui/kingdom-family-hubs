
"use client";

import React, { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Phone, PhoneOff, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useFirestore, useUser, useCollection, useMemoFirebase } from "@/firebase";
import { 
  query, 
  collection, 
  where, 
  doc, 
  updateDoc, 
  serverTimestamp 
} from "firebase/firestore";

/**
 * Global listener for incoming calls.
 * Displays an absolute WhatsApp-style prompt within the institutional frame.
 * Updated with Professional Digital Ringtones and Body Scroll Lock.
 */
export function IncomingCallOverlay() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const ringtoneAudioRef = useRef<HTMLAudioElement>(null);

  const incomingQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(firestore, "calls"),
      where("receiverId", "==", user.uid),
      where("status", "==", "RINGING")
    );
  }, [firestore, user]);

  const { data: incomingCalls } = useCollection(incomingQuery);
  const activeCall = incomingCalls?.[0];

  // Ringtone, Vibration, and Body Scroll Lock
  useEffect(() => {
    if (activeCall) {
      document.body.style.overflow = "hidden";
      
      // Play Professional Ringtone
      if (ringtoneAudioRef.current) {
        ringtoneAudioRef.current.play().catch(() => {});
      }

      // Start Vibration Pattern
      const vibrateInterval = setInterval(() => {
        if ("vibrate" in navigator) {
          navigator.vibrate([500, 500]);
        }
      }, 1000);

      return () => {
        document.body.style.overflow = "";
        clearInterval(vibrateInterval);
        if (ringtoneAudioRef.current) {
          ringtoneAudioRef.current.pause();
          ringtoneAudioRef.current.currentTime = 0;
        }
        if ("vibrate" in navigator) {
          navigator.vibrate(0);
        }
      };
    }
  }, [activeCall]);

  if (!activeCall) return null;

  const handleAnswer = () => {
    const callRef = doc(firestore, "calls", activeCall.id);
    updateDoc(callRef, { 
      status: "CONNECTED", 
      updatedAt: serverTimestamp() 
    });
    router.push(`/dashboard/communications/call/${activeCall.id}?incoming=true&to=${activeCall.callerId}&type=${activeCall.type}`, { scroll: false });
  };

  const handleDecline = () => {
    const callRef = doc(firestore, "calls", activeCall.id);
    updateDoc(callRef, { 
      status: "REJECTED", 
      updatedAt: serverTimestamp() 
    });
  };

  return (
    <div className="absolute inset-0 z-[200] bg-[#075E54] flex flex-col items-center justify-between py-24 px-8 text-white animate-in fade-in duration-500">
      {/* Professional Digital Ringtone */}
      <audio ref={ringtoneAudioRef} src="https://assets.mixkit.co/active_storage/sfx/1358/1358-preview.mp3" loop />

      <div className="flex flex-col items-center text-center space-y-4">
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/60">Incoming Call Signal</span>
        <h2 className="text-4xl font-black uppercase italic tracking-tighter">{activeCall.callerName}</h2>
        <span className="text-sm font-medium opacity-80">GIFGC Secure Signal</span>
      </div>

      <div className="relative">
        <div className="absolute inset-0 bg-white/10 rounded-full animate-ping scale-150 opacity-20" />
        <Avatar className="h-48 w-48 border-4 border-white/10 shadow-2xl relative z-10">
          <AvatarFallback className="bg-[#128C7E] text-5xl font-bold">{activeCall.callerName[0]}</AvatarFallback>
        </Avatar>
      </div>

      <div className="w-full max-w-xs flex items-center justify-around">
        <div className="flex flex-col items-center gap-3">
          <Button 
            onClick={handleDecline}
            className="h-20 w-20 bg-red-500 hover:bg-red-600 rounded-full shadow-2xl flex items-center justify-center transition-transform active:scale-90"
          >
            <PhoneOff className="h-8 w-8 text-white fill-white" />
          </Button>
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60">Decline</span>
        </div>

        <div className="flex flex-col items-center gap-3">
          <Button 
            onClick={handleAnswer}
            className="h-20 w-20 bg-emerald-500 hover:bg-emerald-600 rounded-full shadow-2xl flex items-center justify-center transition-transform active:scale-90"
          >
            {activeCall.type === 'VIDEO' ? <Video className="h-8 w-8 text-white fill-white" /> : <Phone className="h-8 w-8 text-white fill-white" />}
          </Button>
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60">Answer</span>
        </div>
      </div>
    </div>
  );
}
