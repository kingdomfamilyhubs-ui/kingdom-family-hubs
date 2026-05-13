"use client";

import React, { useState, useEffect } from "react";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";

interface ReactionsProps {
  sessionId: string;
}

/**
 * Visual Reaction Layer
 * Handles the floating emoji animations over the video stream.
 * The input controls have been moved to the main page for a professional, neat layout.
 */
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
    </div>
  );
}
