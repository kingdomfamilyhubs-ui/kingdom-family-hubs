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
      limit(50)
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

    await addDoc(collection(firestore, "live_sessions", sessionId, "messages"), {
      userId: user.uid,
      userName: user.displayName || "Citizen",
      text,
      createdAt: serverTimestamp()
    });
    setText("");
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/50 backdrop-blur-xl border border-white/5 rounded-[2rem] overflow-hidden">
      <div className="p-6 border-b border-white/5 flex items-center gap-3">
        <MessageSquare className="h-4 w-4 text-primary" />
        <h3 className="text-xs font-black uppercase tracking-widest text-white">Live Intel</h3>
      </div>
      
      <ScrollArea className="flex-1 p-6">
        <div className="space-y-6">
          {messages?.map((msg) => (
            <div key={msg.id} className="flex gap-3">
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarFallback className="bg-primary/20 text-primary text-[8px] font-black">{msg.userName[0]}</AvatarFallback>
              </Avatar>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-500 uppercase">{msg.userName}</p>
                <p className="text-sm text-slate-200 leading-relaxed italic">"{msg.text}"</p>
              </div>
            </div>
          ))}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <form onSubmit={handleSend} className="p-6 border-t border-white/5">
        <div className="relative">
          <Input 
            placeholder="Dispatch signal..." 
            className="h-12 bg-white/5 border-white/10 rounded-xl text-white text-xs pr-12 focus-visible:ring-primary"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button type="submit" size="icon" className="absolute right-1 top-1 h-10 w-10 rounded-lg bg-primary">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
