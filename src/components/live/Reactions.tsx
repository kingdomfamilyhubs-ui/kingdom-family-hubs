
"use client";

import React, { useState, useEffect } from "react";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { sendLiveReaction } from "@/lib/live";
import { Button } from "@/components/ui/button";
import { Heart, Flame, Zap, Star, Sparkles, Hands, Bird } from "lucide-react";
import { cn } from "@/lib/utils";

interface ReactionsProps {
  sessionId: string;
}

const EMOJIS = [
  { char: "🔥", icon: Flame, color: "text-orange-500" },
  { char: "❤️", icon: Heart, color: "text-red-500" },
  { char: "⚡", icon: Zap, color: "text-yellow-500" },
  { char: "🦅", icon: Bird, color: "text-primary" },
  { char: "✨", icon: Sparkles, color: "text-emerald-500" }
];

export function Reactions({ sessionId }: ReactionsProps) {
  const firestore = useFirestore();
  const [localReactions, setLocalReactions] = useState<{id: number, emoji: string, left: number}[]>([]);

  const reactionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "live_sessions", sessionId, "reactions"), orderBy("createdAt", "desc"), limit(5)),
    [firestore, sessionId]
  );

  const { data: reactions } = useCollection(reactionsQuery);

  // Trigger floating animation when new reaction arrives from grid
  useEffect(() => {
    if (reactions && reactions.length > 0) {
      const latest = reactions[0];
      const newReaction = {
        id: Date.now(),
        emoji: latest.emoji,
        left: Math.random() * 80 + 10 // random horizontal position
      };
      setLocalReactions(prev => [...prev.slice(-15), newReaction]);
    }
  }, [reactions]);

  const handleSend = (emoji: string) => {
    sendLiveReaction(firestore, sessionId, emoji);
  };

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      {/* Floating Replay Sector */}
      {localReactions.map((r) => (
        <div 
          key={r.id}
          className="absolute bottom-0 text-4xl md:text-5xl animate-reaction-float opacity-0 select-none"
          style={{ left: `${r.left}%` }}
        >
          {r.emoji}
        </div>
      ))}

      {/* Grid Control Protocol */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-2 md:gap-4 p-3 bg-black/40 backdrop-blur-2xl border border-white/10 rounded-full pointer-events-auto shadow-2xl">
        {EMOJIS.map((e) => (
          <Button 
            key={e.char} 
            variant="ghost" 
            size="icon" 
            className="h-10 w-10 md:h-12 md:w-12 rounded-full hover:bg-white/10 transition-all active:scale-90 shrink-0"
            onClick={() => handleSend(e.char)}
          >
            <e.icon className={cn("h-5 w-5 md:h-6 md:w-6", e.color)} />
          </Button>
        ))}
      </div>

      <style jsx global>{`
        @keyframes reaction-float {
          0% { transform: translateY(0) scale(0.5); opacity: 1; }
          20% { transform: translateY(-100px) scale(1.2); opacity: 1; }
          100% { transform: translateY(-600px) scale(1); opacity: 0; }
        }
        .animate-reaction-float {
          animation: reaction-float 4s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }
      `}</style>
    </div>
  );
}
