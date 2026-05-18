"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Send, 
  ChevronLeft, 
  Phone, 
  Video, 
  BarChart2, 
  Loader2, 
  Shield, 
  Mic, 
  X,
  Play,
  Info
} from "lucide-react";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { doc, collection, query, orderBy, serverTimestamp, addDoc, updateDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { setTyping, listenTyping, setUserOnline } from "@/lib/presence";
import { storeMedia, getMediaUrl } from "@/lib/media-vault";

export default function CommunityChatroom() {
  const { communityId } = useParams();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [newMessage, setNewMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isCreatingPoll, setIsCreatingPoll] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [typingStatus, setTypingStatus] = useState<any>(null);
  const [pollForm, setPollForm] = useState({ question: "", options: ["", ""] });
  
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const recordingInterval = useRef<NodeJS.Timeout | null>(null);

  const communityRef = useMemoFirebase(() => 
    user ? doc(firestore, "communities", communityId as string) : null, 
    [firestore, communityId, user]
  );
  const { data: community, isLoading: commLoading } = useDoc(communityRef);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const messagesQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "communities", communityId as string, "messages"), orderBy("createdAt", "asc")) : null,
    [firestore, communityId, user]
  );
  const { data: messages } = useCollection(messagesQuery);

  useEffect(() => {
    if (user && firestore) {
      setUserOnline(firestore, user.uid);
      const unsubTyping = listenTyping(firestore, communityId as string, (data) => {
        if (data?.userId !== user.uid) setTypingStatus(data);
        else setTypingStatus(null);
      });
      return () => {
        unsubTyping();
        setTyping(firestore, communityId as string, user.uid, false);
      };
    }
  }, [user, communityId, firestore]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, typingStatus]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newMessage.trim() || !user || !communityRef) return;

    try {
      await addDoc(collection(firestore, "communities", communityId as string, "messages"), {
        senderId: user.uid,
        senderName: profile?.fullName || user.displayName || "Citizen",
        text: newMessage,
        type: "TEXT",
        createdAt: serverTimestamp()
      });
      await updateDoc(communityRef, { lastMessage: newMessage, lastMessageAt: serverTimestamp() });
      setNewMessage("");
      setTyping(firestore, communityId as string, user.uid, false);
    } catch (e) {
      toast({ variant: "destructive", title: "Dispatch Failed" });
    }
  };

  const startVoiceNote = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      mediaRecorder.current.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.current.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const signalId = `voice_${Date.now()}`;
        
        // TACTICAL DEVICE STORAGE: Archive blob locally
        await storeMedia(signalId, blob);

        await addDoc(collection(firestore, "communities", communityId as string, "messages"), {
          senderId: user?.uid,
          senderName: profile?.fullName || user?.displayName || "Citizen",
          type: "VOICE",
          text: `Voice dispatch archived: ${signalId}`,
          mediaId: signalId,
          duration: recordingTime,
          createdAt: serverTimestamp()
        });
      };

      mediaRecorder.current.start();
      setIsRecording(true);
      setRecordingTime(0);
      recordingInterval.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
    } catch (e) {
      toast({ variant: "destructive", title: "Microphone Denied" });
    }
  };

  const stopVoiceNote = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      if (recordingInterval.current) clearInterval(recordingInterval.current);
    }
  };

  const playVoiceNote = async (mediaId: string) => {
    const url = await getMediaUrl(mediaId);
    if (url) {
      const audio = new Audio(url);
      audio.play();
    } else {
      toast({ variant: "destructive", title: "Signal Lost", description: "This media coordinate is not available on this device." });
    }
  };

  const handleCreatePoll = async () => {
    if (!pollForm.question.trim() || pollForm.options.some(o => !o.trim())) return;
    try {
      await addDoc(collection(firestore, "communities", communityId as string, "messages"), {
        senderId: user?.uid,
        senderName: profile?.fullName || user?.displayName || "Citizen",
        type: "POLL",
        poll: {
          question: pollForm.question,
          options: pollForm.options.map(o => ({ text: o, votes: [] }))
        },
        createdAt: serverTimestamp()
      });
      setIsCreatingPoll(false);
      setPollForm({ question: "", options: ["", ""] });
      toast({ title: "Poll Dispatched" });
    } catch (e) {
      toast({ variant: "destructive", title: "Poll Failed" });
    }
  };

  const handleGroupCall = (type: 'VOICE' | 'VIDEO') => {
    const title = `${community?.name} Group ${type === 'VIDEO' ? 'Conference' : 'Briefing'}`;
    router.push(`/dashboard/meetings/${communityId}?title=${encodeURIComponent(title)}`, { scroll: false });
  };

  if (commLoading || !user) return (
    <div className="flex flex-col items-center justify-center py-32 opacity-20">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-140px)] flex flex-col animate-fade-in bg-white shadow-2xl rounded-[3rem] overflow-hidden border border-slate-100">
      <header className="p-4 md:p-6 bg-[#0b0e14] border-b border-white/10 flex items-center justify-between shrink-0 text-white">
        <div className="flex items-center gap-3 md:gap-4 min-w-0 flex-1">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full shrink-0 text-white/60 hover:text-white hover:bg-white/5">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3 md:gap-4 min-w-0 flex-1">
            <div className="relative shrink-0">
              <Avatar className="h-10 w-10 md:h-12 md:w-12 ring-2 ring-primary/10">
                <AvatarFallback className="bg-white/5 text-primary font-bold text-xs">{community?.name?.[0]}</AvatarFallback>
              </Avatar>
              <div className="absolute bottom-0 right-0 h-2.5 w-2.5 md:h-3 md:w-3 bg-emerald-500 rounded-full border-2 border-[#0b0e14]" />
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <h3 className="text-sm md:text-base font-black uppercase italic tracking-tight text-white leading-none whitespace-nowrap overflow-hidden text-ellipsis">
                {community?.name}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[8px] md:text-[9px] font-bold text-slate-500 uppercase tracking-widest">{community?.memberIds?.length} Aligned Citizens</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 md:gap-2 shrink-0 ml-4">
          <Button onClick={() => handleGroupCall('VOICE')} variant="ghost" size="icon" className="h-9 w-9 md:h-11 md:w-11 rounded-xl text-primary hover:bg-white/5 transition-all active:scale-90">
            <Phone className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
          <Button onClick={() => handleGroupCall('VIDEO')} variant="ghost" size="icon" className="h-9 w-9 md:h-11 md:w-11 rounded-xl text-primary hover:bg-white/5 transition-all active:scale-90">
            <Video className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9 md:h-11 md:w-11 rounded-xl text-white/20 hover:text-white hover:bg-white/5">
                <Info className="h-4 w-4 md:h-5 md:w-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-3xl font-black uppercase italic">Community Intelligence</DialogTitle>
              </DialogHeader>
              <div className="space-y-8 pt-6">
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-500">Mission Details</span>
                  <p className="text-base font-medium italic text-slate-300 leading-relaxed">"{community?.description || 'No detailed intelligence established.'}"</p>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <ScrollArea className="flex-1 p-4 md:p-8 bg-slate-50/50">
        <div className="space-y-8">
          <div className="flex flex-col items-center justify-center py-10 opacity-30">
            <Shield className="h-8 w-8 text-primary mb-2" />
            <p className="text-[9px] font-black uppercase tracking-[0.4em] text-center">Secure Institutional Coordinate</p>
          </div>

          {messages?.map((msg) => {
            const isMe = msg.senderId === user?.uid;
            
            return (
              <div key={msg.id} className={cn("flex flex-col max-w-[85%] md:max-w-[80%] animate-in fade-in slide-in-from-bottom-3 duration-500", isMe ? "ml-auto items-end" : "mr-auto items-start")}>
                {!isMe && <span className="text-[8px] font-black uppercase text-slate-400 mb-1 px-4">{msg.senderName}</span>}
                <div className={cn(
                  "p-4 md:p-5 rounded-[1.5rem] md:rounded-[2rem] shadow-sm relative",
                  isMe ? "bg-slate-900 text-white rounded-tr-none" : "bg-white text-slate-900 rounded-tl-none border border-slate-100"
                )}>
                  {msg.type === "TEXT" && <p className="text-sm font-medium leading-relaxed break-words">{msg.text}</p>}
                  
                  {msg.type === "VOICE" && (
                    <div className="flex items-center gap-4 min-w-[180px] md:min-w-[200px] cursor-pointer" onClick={() => playVoiceNote(msg.mediaId)}>
                      <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                        <Play className="h-4 w-4 fill-primary" />
                      </div>
                      <div className="flex-1 h-1 bg-primary/10 rounded-full overflow-hidden">
                        <div className="h-full bg-primary w-1/3" />
                      </div>
                      <span className="text-[10px] font-mono whitespace-nowrap">{msg.duration}s</span>
                    </div>
                  )}

                  {msg.type === "POLL" && (
                    <div className="space-y-4 min-w-[220px] md:min-w-[240px]">
                      <div className="flex items-center gap-2 text-primary font-black uppercase italic text-xs">
                        <BarChart2 className="h-4 w-4" /> Tactical Inquiry
                      </div>
                      <h4 className="font-bold text-sm leading-tight break-words">{msg.poll.question}</h4>
                      <div className="space-y-2">
                        {msg.poll.options.map((opt: any, oIdx: number) => (
                          <Button key={oIdx} variant="outline" className="w-full justify-between h-10 rounded-xl bg-slate-50/50 border-slate-100 text-[10px] font-bold">
                            <span className="truncate pr-2">{opt.text}</span>
                            <span className="opacity-40 shrink-0">{opt.votes?.length || 0} Votes</span>
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  <span className="text-[7px] font-black uppercase opacity-30 mt-2 block">
                    {msg.createdAt?.toDate?.()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || "Transmitting"}
                  </span>
                </div>
              </div>
            );
          })}
          
          {typingStatus && (
            <div className="flex items-center gap-2 text-slate-400 animate-pulse px-4 animate-in fade-in duration-300">
              <span className="text-[10px] font-black uppercase italic">{typingStatus.userName || 'Citizen'} is typing signal...</span>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <footer className="p-4 md:p-6 bg-white border-t border-slate-100 shrink-0">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2 md:gap-3">
          <Dialog open={isCreatingPoll} onOpenChange={setIsCreatingPoll}>
            <DialogTrigger asChild>
              <Button type="button" variant="ghost" size="icon" className="h-10 w-10 md:h-12 md:w-12 rounded-2xl text-slate-400 hover:text-primary">
                <BarChart2 className="h-5 w-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black uppercase italic">Establish Poll</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 pt-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black text-slate-500 uppercase">Strategic Question</Label>
                  <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={pollForm.question} onChange={e => setPollForm({...pollForm, question: e.target.value})} />
                </div>
                <div className="space-y-4">
                  <Label className="text-[10px] font-black text-slate-500 uppercase">Tactical Options</Label>
                  {pollForm.options.map((opt, idx) => (
                    <Input key={idx} className="bg-white/5 border-white/10 h-11 rounded-xl text-white" placeholder={`Option ${idx+1}`} value={opt} onChange={e => {
                      const next = [...pollForm.options];
                      next[idx] = e.target.value;
                      setPollForm({...pollForm, options: next});
                    }} />
                  ))}
                  <Button variant="ghost" onClick={() => setPollForm({...pollForm, options: [...pollForm.options, ""]})} className="text-primary text-[10px] font-black uppercase p-0">+ Add Coordinate</Button>
                </div>
                <Button onClick={handleCreatePoll} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">Dispatch Poll</Button>
              </div>
            </DialogContent>
          </Dialog>

          <div className="flex-1 relative">
            <Input 
              placeholder={isRecording ? "Capture Active..." : "Dispatch signal..."} 
              className="h-12 md:h-14 rounded-2xl border-none ring-1 ring-slate-100 bg-slate-50/50 pr-16 shadow-inner text-slate-900 text-sm"
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                if (user) setTyping(firestore, communityId as string, user.uid, e.target.value.length > 0, profile?.fullName || "Citizen");
              }}
              disabled={isRecording}
            />
            <div className="absolute right-1.5 md:right-2 top-1.5 md:top-2 flex items-center gap-1">
              {!newMessage.trim() ? (
                <Button type="button" onMouseDown={startVoiceNote} onMouseUp={stopVoiceNote} className={cn("h-9 w-9 md:h-10 md:w-10 rounded-xl", isRecording ? 'bg-red-500' : 'bg-primary')}>
                  <Mic className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" className="h-9 w-9 md:h-10 md:w-10 rounded-xl bg-primary">
                  <Send className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </form>
      </footer>
    </div>
  );
}
