"use client";

import React, { useState, useEffect } from "react";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { sendLiveReaction } from "@/lib/live";
import { Button } from "@/components/ui/button";
import { Heart, Flame, Zap, Star, Sparkles, Bird } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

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
    query(collection(firestore, "liveSessions", sessionId, "reactions"), orderBy("createdAt", "desc"), limit(5)),
    [firestore, sessionId]
  );

  const { data: reactions } = useCollection(reactionsQuery);

  useEffect(() => {
    if (reactions && reactions.length > 0) {
      const latest = reactions[0];
      const newReaction = {
        id: Date.now() + Math.random(),
        emoji: latest.emoji,
        left: Math.random() * 80 + 10
      };
      setLocalReactions(prev => [...prev.slice(-20), newReaction]);
    }
  }, [reactions]);

  const handleSend = (emoji: string) => {
    sendLiveReaction(firestore, sessionId, emoji);
  };

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      <AnimatePresence>
        {localReactions.map((r) => (
          <motion.div 
            key={r.id}
            initial={{ y: "100%", opacity: 0, x: `${r.left}%`, scale: 0.5 }}
            animate={{ 
              y: "-150%", 
              opacity: [0, 1, 1, 0], 
              scale: [0.5, 1.5, 1.2, 1],
              rotate: [0, -10, 10, 0]
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 4, ease: "easeOut" }}
            className="absolute bottom-0 text-4xl md:text-5xl select-none"
          >
            {r.emoji}
          </motion.div>
        ))}
      </AnimatePresence>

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
    </div>
  );
}