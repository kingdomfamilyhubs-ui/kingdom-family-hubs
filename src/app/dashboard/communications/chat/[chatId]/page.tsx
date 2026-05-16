"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Card, 
  CardContent, 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Send, 
  ChevronLeft, 
  Phone, 
  Video, 
  MoreVertical, 
  Image as ImageIcon,
  Paperclip,
  Loader2,
  Lock
} from "lucide-react";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { 
  doc, 
  collection, 
  query, 
  orderBy, 
  serverTimestamp, 
} from "firebase/firestore";
import { addDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { setTyping, listenTyping } from "@/lib/presence";
import { cn } from "@/lib/utils";

export default function DirectMessageRoom() {
  const { chatId } = useParams();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [newMessage, setNewMessage] = useState("");
  const [typingStatus, setTypingStatus] = useState<any>(null);

  const convoRef = useMemoFirebase(() => 
    user ? doc(firestore, "conversations", chatId as string) : null, 
    [firestore, chatId, user]
  );
  const { data: conversation, isLoading: convoLoading } = useDoc(convoRef);

  const messagesQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "conversations", chatId as string, "messages"), orderBy("createdAt", "asc")) : null,
    [firestore, chatId, user]
  );
  const { data: messages } = useCollection(messagesQuery);

  const profilesQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "profiles")) : null, 
    [firestore, user]
  );
  const { data: allProfiles } = useCollection(profilesQuery);

  const friendId = conversation?.participantIds.find((id: string) => id !== user?.uid);
  const friendProfile = allProfiles?.find(p => p.id === friendId);

  const presenceRef = useMemoFirebase(() => 
    friendId ? doc(firestore, "presence", friendId) : null,
    [firestore, friendId]
  );
  const { data: friendPresence } = useDoc(presenceRef);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, typingStatus]);

  useEffect(() => {
    if (user && firestore && chatId) {
      const unsubscribe = listenTyping(firestore, chatId as string, (data) => {
        if (data?.userId !== user.uid) {
          setTypingStatus(data);
        } else {
          setTypingStatus(null);
        }
      });
      return () => {
        unsubscribe();
        setTyping(firestore, chatId as string, user.uid, false);
      };
    }
  }, [user, firestore, chatId]);

  if (convoLoading || !user) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">Syncing Link...</p>
    </div>
  );

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !convoRef) return;

    const msgData = {
      senderId: user.uid,
      text: newMessage,
      type: "TEXT",
      createdAt: serverTimestamp()
    };
    
    addDocumentNonBlocking(collection(firestore, "conversations", chatId as string, "messages"), msgData);
    updateDocumentNonBlocking(convoRef, { 
      lastMessage: newMessage,
      updatedAt: serverTimestamp()
    });
    
    setNewMessage("");
    setTyping(firestore, chatId as string, user.uid, false);
  };

  const handleCall = (type: "AUDIO" | "VIDEO") => {
    if (!friendId) return;
    const callId = doc(collection(firestore, "calls")).id;
    router.push(`/dashboard/communications/call/${callId}?to=${friendId}&type=${type.toLowerCase()}`, { scroll: false });
  };

  const formatMsgTime = (date: any) => {
    if (!date) return "Sending...";
    try {
      const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
      if (isNaN(d.getTime())) return "Active Signal";
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return "Active Signal";
    }
  };

  const isFriendOnline = friendPresence?.status === "online";

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-140px)] flex flex-col animate-fade-in bg-white shadow-2xl rounded-[3rem] overflow-hidden border border-slate-100">
      <header className="flex items-center justify-between p-4 md:p-6 bg-[#0b0e14] border-b border-white/10 shrink-0 text-white">
        <div className="flex items-center gap-3 md:gap-4 min-w-0 flex-1">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full shrink-0 text-white/60 hover:text-white hover:bg-white/5">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3 md:gap-4 min-w-0 flex-1">
            <div className="relative shrink-0">
              <Avatar className="h-10 w-10 md:h-12 md:w-12 ring-2 ring-primary/20">
                <AvatarImage src={friendProfile?.photoURL} className="object-cover" />
                <AvatarFallback className="bg-white/5 text-primary font-bold text-xs">{friendProfile?.fullName?.[0] || '?'}</AvatarFallback>
              </Avatar>
              <div className={cn(
                "absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#0b0e14] transition-colors duration-500",
                isFriendOnline ? "bg-emerald-500" : "bg-slate-500"
              )} />
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm md:text-base font-black uppercase italic tracking-tight text-white whitespace-nowrap overflow-hidden text-ellipsis">
                  {friendProfile?.fullName || "Citizen"}
                </span>
                {isFriendOnline && (
                  <Badge className="bg-emerald-500 text-white text-[7px] font-black border-none px-2 py-0.5 rounded-full h-4 shrink-0">
                    ACTIVE
                  </Badge>
                )}
              </div>
              <span className="text-[8px] md:text-[9px] font-bold text-slate-500 uppercase tracking-widest truncate">
                {typingStatus ? `${friendProfile?.fullName || 'Citizen'} is typing...` : `${friendProfile?.tribe || 'All'} Tribe • ${friendProfile?.city || "Global Hub"}`}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-1 md:gap-2 shrink-0 ml-4">
          <Button onClick={() => handleCall("AUDIO")} variant="ghost" size="icon" className="h-9 w-9 md:h-11 md:w-11 rounded-xl hover:bg-white/5 text-primary transition-all active:scale-90">
            <Phone className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
          <Button onClick={() => handleCall("VIDEO")} variant="ghost" size="icon" className="h-9 w-9 md:h-11 md:w-11 rounded-xl hover:bg-white/5 text-primary transition-all active:scale-90">
            <Video className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 md:h-11 md:w-11 rounded-xl hover:bg-white/5">
            <MoreVertical className="h-4 w-4 md:h-5 md:w-5 text-white/20" />
          </Button>
        </div>
      </header>

      <ScrollArea className="flex-1 p-4 md:p-8 bg-slate-50/50">
        <div className="space-y-8">
          <div className="flex flex-col items-center justify-center py-10 opacity-30">
            <div className="p-4 rounded-3xl bg-white border border-slate-100 shadow-sm flex items-center gap-3">
              <Lock className="h-4 w-4 text-emerald-500" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">End-to-End Encrypted Signal</span>
            </div>
          </div>

          {messages?.map((msg) => {
            const isMe = msg.senderId === user?.uid;
            const isSystem = msg.type === "SYSTEM";

            if (isSystem) {
              return (
                <div key={msg.id} className="flex justify-center">
                  <Badge className="bg-slate-100 text-slate-400 border-none font-bold uppercase text-[8px] py-1 px-3 rounded-full">
                    {msg.text} • {formatMsgTime(msg.createdAt)}
                  </Badge>
                </div>
              );
            }

            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-3 duration-500`}>
                <div className={`max-w-[85%] md:max-w-[70%] space-y-2`}>
                  <div className={`p-4 md:p-5 rounded-[1.8rem] shadow-sm relative ${isMe ? 'bg-slate-900 text-white rounded-tr-none' : 'bg-white text-slate-900 rounded-bl-none border border-slate-100'}`}>
                    <p className="text-sm font-medium leading-relaxed break-words">{msg.text}</p>
                    <span className={`text-[7px] font-bold uppercase tracking-tighter mt-2 block opacity-40 ${isMe ? 'text-right' : 'text-left'}`}>
                      {formatMsgTime(msg.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
          
          {typingStatus && (
            <div className="flex justify-start animate-in fade-in slide-in-from-left-2 duration-300">
              <div className="bg-slate-200/50 p-4 rounded-full flex gap-1.5 items-center">
                <div className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <div className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" />
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <footer className="p-4 md:p-6 bg-white border-t border-slate-100 shrink-0">
        <form onSubmit={handleSendMessage} className="flex items-center gap-3">
          <div className="flex gap-1 md:gap-2">
            <Button type="button" variant="ghost" size="icon" className="h-10 w-10 md:h-12 md:w-12 rounded-xl hover:bg-slate-50">
              <ImageIcon className="h-5 w-5 text-slate-400" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="h-10 w-10 md:h-12 md:w-12 rounded-xl hover:bg-slate-50">
              <Paperclip className="h-5 w-5 text-slate-400" />
            </Button>
          </div>
          <div className="flex-1 relative">
            <Input 
              placeholder="Type encrypted message..." 
              className="h-12 md:h-14 rounded-2xl border-none ring-1 ring-slate-100 focus-visible:ring-primary text-sm pr-16 shadow-inner bg-slate-50/50"
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                setTyping(firestore, chatId as string, user.uid, e.target.value.length > 0);
              }}
            />
            <Button type="submit" size="icon" disabled={!newMessage.trim()} className="absolute right-1.5 top-1.5 md:right-2 md:top-2 h-9 w-9 md:h-10 md:w-10 rounded-xl bg-primary hover:bg-primary/90 text-white shadow-lg">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </footer>
    </div>
  );
}
