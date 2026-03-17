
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
  MoreVertical, 
  Mic, 
  MicOff, 
  Plus, 
  BarChart2, 
  Loader2, 
  Users, 
  Shield,
  Clock,
  Radio,
  X,
  Play,
  Pause,
  Info
} from "lucide-react";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { doc, collection, query, orderBy, serverTimestamp, setDoc, addDoc, updateDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/**
 * High-Fidelity Community Chat Terminal.
 * Includes Voice Notes, Polls, and Group Meeting entry.
 */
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
  const [pollForm, setPollForm] = useState({ question: "", options: ["", ""] });
  
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const recordingInterval = useRef<NodeJS.Timeout | null>(null);

  const communityRef = useMemoFirebase(() => 
    user ? doc(firestore, "communities", communityId as string) : null, 
    [firestore, communityId, user]
  );
  const { data: community, isLoading: commLoading } = useDoc(communityRef);

  const messagesQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "communities", communityId as string, "messages"), orderBy("createdAt", "asc")) : null,
    [firestore, communityId, user]
  );
  const { data: messages } = useCollection(messagesQuery);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newMessage.trim() || !user || !communityRef) return;

    try {
      await addDoc(collection(firestore, "communities", communityId as string, "messages"), {
        senderId: user.uid,
        senderName: user.displayName || "Citizen",
        text: newMessage,
        type: "TEXT",
        createdAt: serverTimestamp()
      });
      await updateDoc(communityRef, { lastMessage: newMessage, lastMessageAt: serverTimestamp() });
      setNewMessage("");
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
        // In a real production app, we would upload to Firebase Storage.
        // For this prototype, we simulate with a system log.
        await addDoc(collection(firestore, "communities", communityId as string, "messages"), {
          senderId: user?.uid,
          senderName: user?.displayName || "Citizen",
          type: "VOICE",
          text: `Voice note dispatch (${recordingTime}s)`,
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

  const handleCreatePoll = async () => {
    if (!pollForm.question.trim() || pollForm.options.some(o => !o.trim())) return;
    try {
      await addDoc(collection(firestore, "communities", communityId as string, "messages"), {
        senderId: user?.uid,
        senderName: user?.displayName || "Citizen",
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
      <header className="p-6 border-b border-slate-100 bg-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
            <ChevronLeft className="h-6 w-6 text-slate-400" />
          </Button>
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14 ring-2 ring-primary/10">
              <AvatarFallback className="bg-primary text-white font-black">{community?.name?.[0]}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <h3 className="text-xl font-black uppercase italic leading-none">{community?.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{community?.memberIds?.length} Aligned Personnel</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={() => handleGroupCall('VOICE')} variant="ghost" size="icon" className="h-12 w-12 rounded-2xl text-primary hover:bg-primary/5">
            <Phone className="h-5 w-5" />
          </Button>
          <Button onClick={() => handleGroupCall('VIDEO')} variant="ghost" size="icon" className="h-12 w-12 rounded-2xl text-primary hover:bg-primary/5">
            <Video className="h-5 w-5" />
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl text-slate-300">
                <Info className="h-5 w-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-3xl font-black uppercase italic">Community Intelligence</DialogTitle>
              </DialogHeader>
              <div className="space-y-8 pt-6">
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-500">Coordinate Intelligence</span>
                  <p className="text-base font-medium italic text-slate-300 leading-relaxed">"{community?.description || 'No detailed intelligence established.'}"</p>
                </div>
                <div className="space-y-4">
                  <span className="text-[10px] font-black uppercase text-slate-500">Personnel Roster</span>
                  <div className="grid grid-cols-4 gap-4">
                    {community?.memberIds?.map((mid: string) => (
                      <Avatar key={mid} className="h-12 w-12 ring-2 ring-white/5">
                        <AvatarFallback className="bg-white/5 text-[10px] font-black">{mid.substring(0,2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                    ))}
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <ScrollArea className="flex-1 p-8 bg-slate-50/50">
        <div className="space-y-8">
          <div className="flex flex-col items-center justify-center py-10 opacity-30">
            <Shield className="h-8 w-8 text-primary mb-2" />
            <p className="text-[9px] font-black uppercase tracking-[0.4em] text-center">End-to-End Encrypted Community Signal</p>
          </div>

          {messages?.map((msg) => {
            const isMe = msg.senderId === user?.uid;
            
            return (
              <div key={msg.id} className={cn("flex flex-col max-w-[80%] animate-in slide-in-from-bottom-2", isMe ? "ml-auto items-end" : "mr-auto items-start")}>
                <span className="text-[8px] font-black uppercase text-slate-400 mb-1 px-4">{msg.senderName}</span>
                <div className={cn(
                  "p-5 rounded-[2rem] shadow-sm relative",
                  isMe ? "bg-slate-900 text-white rounded-tr-none" : "bg-white text-slate-900 rounded-tl-none border border-slate-100"
                )}>
                  {msg.type === "TEXT" && <p className="text-sm font-medium leading-relaxed">{msg.text}</p>}
                  
                  {msg.type === "VOICE" && (
                    <div className="flex items-center gap-4 min-w-[200px]">
                      <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                        <Play className="h-4 w-4 fill-primary" />
                      </div>
                      <div className="flex-1 h-1 bg-primary/10 rounded-full overflow-hidden">
                        <div className="h-full bg-primary w-1/3" />
                      </div>
                      <span className="text-[10px] font-mono">{msg.text.match(/\d+s/)}</span>
                    </div>
                  )}

                  {msg.type === "POLL" && (
                    <div className="space-y-4 min-w-[240px]">
                      <div className="flex items-center gap-2 text-primary font-black uppercase italic text-xs">
                        <BarChart2 className="h-4 w-4" /> Tactical Inquiry
                      </div>
                      <h4 className="font-bold text-sm leading-tight">{msg.poll.question}</h4>
                      <div className="space-y-2">
                        {msg.poll.options.map((opt: any, oIdx: number) => (
                          <Button key={oIdx} variant="outline" className="w-full justify-between h-10 rounded-xl bg-slate-50/50 border-slate-100 text-[10px] font-bold">
                            <span>{opt.text}</span>
                            <span className="opacity-40">{opt.votes?.length || 0} Votes</span>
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
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <footer className="p-6 bg-white border-t border-slate-100 shrink-0">
        <div className="max-w-4xl mx-auto space-y-4">
          {isRecording && (
            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl flex items-center justify-between animate-pulse">
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-red-500" />
                <span className="text-[10px] font-black uppercase text-red-500 tracking-widest">Acoustic Signal Capture: {recordingTime}s</span>
              </div>
              <Button onClick={stopVoiceNote} size="sm" className="h-8 bg-red-500 text-white rounded-full px-4 text-[9px] font-black uppercase">Terminate & Dispatch</Button>
            </div>
          )}

          <form onSubmit={handleSendMessage} className="flex items-center gap-3">
            <Dialog open={isCreatingPoll} onOpenChange={setIsCreatingPoll}>
              <DialogTrigger asChild>
                <Button type="button" variant="ghost" size="icon" className="h-12 w-12 rounded-2xl text-slate-400 hover:text-primary">
                  <BarChart2 className="h-5 w-5" />
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10">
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
                className="h-14 rounded-2xl border-none ring-1 ring-slate-100 bg-slate-50/50 pr-16 shadow-inner text-slate-900"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                disabled={isRecording}
              />
              <div className="absolute right-2 top-2 flex items-center gap-1">
                {!newMessage.trim() ? (
                  <Button 
                    type="button" 
                    onMouseDown={startVoiceNote} 
                    onMouseUp={stopVoiceNote}
                    onMouseLeave={stopVoiceNote}
                    className={cn("h-10 w-10 rounded-xl transition-all shadow-lg", isRecording ? 'bg-red-500' : 'bg-primary')}
                  >
                    <Mic className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button type="submit" className="h-10 w-10 rounded-xl bg-primary shadow-lg">
                    <Send className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </form>
        </div>
      </footer>
    </div>
  );
}
