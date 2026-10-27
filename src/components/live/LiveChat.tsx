
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useUser, useFirestore } from "@/firebase";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, MessageSquare, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { sendLiveMessage, listenLiveMessages, deleteLiveMessage } from "@/lib/live";
import { motion, AnimatePresence } from "framer-motion";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";

interface LiveChatProps {
  sessionId: string;
  isHost?: boolean;
  className?: string;
}

export function LiveChat({ sessionId, isHost = false, className }: LiveChatProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sessionId) return;
    const unsubscribe = listenLiveMessages(firestore, sessionId, (msgs) => {
      setMessages(msgs);
    });
    return () => unsubscribe();
  }, [firestore, sessionId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !user) return;

    try {
      await sendLiveMessage(
        firestore, 
        sessionId, 
        text, 
        user.displayName || "Citizen"
      );
      setText("");
    } catch (e) {
      console.error("Signal broadcast failed:", e);
    }
  };

  const handleDelete = async (msgId: string) => {
    if (!isHost || !sessionId) return;
    try {
      await deleteLiveMessage(firestore, sessionId, msgId);
    } catch (e) {
      console.error("Moderation error:", e);
    }
  };

  return (
    <div className={cn("flex flex-col h-full bg-[#0b0e14]/95 backdrop-blur-xl overflow-hidden", className)}>
      <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02] shrink-0">
        <div className="flex items-center gap-3">
          <MessageSquare className="h-4 w-4 text-primary" />
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Live Intelligence</h3>
        </div>
        <Badge className="bg-primary/20 text-primary border-none text-[7px] font-black uppercase">ACTIVE SIGNAL</Badge>
      </div>
      
      <ScrollArea className="flex-1 p-6">
        <div className="space-y-6">
          <AnimatePresence mode="popLayout">
            {messages.map((msg) => (
              <motion.div 
                key={msg.id} 
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: "spring", damping: 20, stiffness: 300 }}
                className="flex gap-3 group relative"
              >
                <Avatar className="h-8 w-8 shrink-0 ring-1 ring-white/10">
                  <AvatarFallback className="bg-primary/20 text-primary text-[8px] font-black">{msg.sender?.[0] || '?'}</AvatarFallback>
                </Avatar>
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{msg.sender}</p>
                    {isHost && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleDelete(msg.id)}
                        className="h-6 w-6 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                  <div className="text-sm text-slate-200 leading-relaxed italic break-words">
                    "<AutoTranslate>{msg.text}</AutoTranslate>"
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 opacity-20">
               <MessageSquare className="h-12 w-12 text-white" />
               <p className="text-[9px] font-black uppercase tracking-widest text-white">Awaiting reflections...</p>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <form onSubmit={handleSend} className="p-6 border-t border-white/5 bg-white/[0.01] shrink-0">
        <div className="relative">
          <Input 
            placeholder="Dispatch reflection..." 
            className="h-12 bg-white/5 border-white/10 rounded-xl text-white text-xs pr-12 focus-visible:ring-primary shadow-inner"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button type="submit" size="icon" disabled={!text.trim()} className="absolute right-1 top-1 h-10 w-10 rounded-lg bg-primary hover:bg-primary/90 shadow-lg">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
