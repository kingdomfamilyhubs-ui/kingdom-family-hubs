"use client";

import React, { useState, useEffect } from "react";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { sendLiveReaction } from "@/lib/live";
import { Button } from "@/components/ui/button";
import { Heart, Flame, Zap, Star, Sparkles } from "lucide-react";

interface ReactionsProps {
  sessionId: string;
}

const EMOJIS = [
  { char: "❤️", icon: Heart, color: "text-red-500" },
  { char: "🔥", icon: Flame, color: "text-orange-500" },
  { char: "⚡", icon: Zap, color: "text-yellow-500" },
  { char: "⭐", icon: Star, color: "text-blue-500" },
  { char: "✨", icon: Sparkles, color: "text-emerald-500" }
];

export function Reactions({ sessionId }: ReactionsProps) {
  const firestore = useFirestore();
  const [localReactions, setLocalReactions] = useState<{id: number, emoji: string, left: number}[]>([]);

  const reactionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "live_sessions", sessionId, "reactions"), orderBy("createdAt", "desc"), limit(10)),
    [firestore, sessionId]
  );

  const { data: reactions } = useCollection(reactionsQuery);

  // Trigger floating animation when new reaction arrives from Firestore
  useEffect(() => {
    if (reactions && reactions.length > 0) {
      const latest = reactions[0];
      const newReaction = {
        id: Date.now(),
        emoji: latest.emoji,
        left: Math.random() * 80 + 10 // random horizontal position
      };
      setLocalReactions(prev => [...prev.slice(-20), newReaction]);
    }
  }, [reactions]);

  const handleSend = (emoji: string) => {
    sendLiveReaction(firestore, sessionId, emoji);
  };

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      {/* Floating Replays */}
      {localReactions.map((r) => (
        <div 
          key={r.id}
          className="absolute bottom-0 text-3xl animate-reaction-float opacity-0"
          style={{ left: `${r.left}%` }}
        >
          {r.emoji}
        </div>
      ))}

      {/* Control Buttons */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3 p-3 bg-black/40 backdrop-blur-2xl border border-white/10 rounded-full pointer-events-auto shadow-2xl">
        {EMOJIS.map((e) => (
          <Button 
            key={e.char} 
            variant="ghost" 
            size="icon" 
            className="h-12 w-12 rounded-full hover:bg-white/10 transition-all active:scale-90"
            onClick={() => handleSend(e.char)}
          >
            <e.icon className={cn("h-6 w-6", e.color)} />
          </Button>
        ))}
      </div>

      <style jsx global>{`
        @keyframes reaction-float {
          0% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-400px); opacity: 0; }
        }
        .animate-reaction-float {
          animation: reaction-float 3s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
