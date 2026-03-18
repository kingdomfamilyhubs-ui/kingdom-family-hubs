"use client";

import React, { useState } from "react";
import { useUser, useFirestore } from "@/firebase";
import { raiseHandSignal } from "@/lib/live";
import { Button } from "@/components/ui/button";
import { Hand } from "lucide-react";
import { cn } from "@/lib/utils";

interface RaiseHandProps {
  sessionId: string;
}

export function RaiseHand({ sessionId }: RaiseHandProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [isRaised, setIsRaised] = useState(false);

  const toggle = async () => {
    if (!user) return;
    const newState = !isRaised;
    setIsRaised(newState);
    await raiseHandSignal(firestore, sessionId, user.uid, newState);
  };

  return (
    <Button 
      onClick={toggle}
      className={cn(
        "h-14 px-8 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all shadow-xl",
        isRaised ? "bg-yellow-500 text-black animate-pulse" : "bg-white/5 text-white border border-white/10 hover:bg-white/10"
      )}
    >
      <Hand className={cn("h-4 w-4 mr-2", isRaised && "fill-black")} />
      {isRaised ? "Hand Raised" : "Request Speak"}
    </Button>
  );
}
