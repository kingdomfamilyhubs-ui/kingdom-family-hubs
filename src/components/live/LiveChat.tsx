
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit, serverTimestamp, addDoc } from "firebase/firestore";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, MessageSquare } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface LiveChatProps {
  sessionId: string;
}

export function LiveChat({ sessionId }: LiveChatProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const messagesQuery = useMemoFirebase(() => 
    query(
      collection(firestore, "live_sessions", sessionId, "messages"),
      orderBy("createdAt", "asc"),
      limit(100)
    ), [firestore, sessionId]);

  const { data: messages } = useCollection(messagesQuery);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !user) return;

    try {
      await addDoc(collection(firestore, "live_sessions", sessionId, "messages"), {
        userId: user.uid,
        userName: user.displayName || "Citizen",
        text,
        createdAt: serverTimestamp()
      });
      setText("");
    } catch (e) {
      console.error("Signal broadcast failed:", e);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0b0e14] backdrop-blur-xl border border-white/5 rounded-[2rem] overflow-hidden shadow-2xl">
      <div className="p-6 border-b border-white/5 flex items-center gap-3 bg-white/[0.02]">
        <MessageSquare className="h-4 w-4 text-primary" />
        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Live Intelligence</h3>
      </div>
      
      <ScrollArea className="flex-1 p-6">
        <div className="space-y-6">
          {messages?.map((msg) => (
            <div key={msg.id} className="flex gap-3 group animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Avatar className="h-8 w-8 shrink-0 ring-1 ring-white/10">
                <AvatarFallback className="bg-primary/20 text-primary text-[8px] font-black">{msg.userName[0]}</AvatarFallback>
              </Avatar>
              <div className="space-y-1 min-w-0 flex-1">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{msg.userName}</p>
                <p className="text-sm text-slate-200 leading-relaxed italic break-words">"{msg.text}"</p>
              </div>
            </div>
          ))}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <form onSubmit={handleSend} className="p-6 border-t border-white/5 bg-white/[0.01]">
        <div className="relative">
          <Input 
            placeholder="Type your signal..." 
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
