"use client";

import React, { useState } from "react";
import { useUser, useFirestore } from "@/firebase";
import { raiseHandSignal } from "@/lib/live";
import { Button } from "@/components/ui/button";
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
        "h-10 px-4 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all shadow-lg border-none",
        isRaised ? "bg-yellow-500 text-white animate-pulse" : "bg-white/5 text-white/40 hover:bg-white/10"
      )}
    >
      <span className="mr-2">✋</span>
      {isRaised ? "Hand Raised" : "Raise Hand"}
    </Button>
  );
}
