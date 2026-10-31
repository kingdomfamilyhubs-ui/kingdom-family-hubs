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
  Info,
  Edit3,
  Trash2,
  MoreVertical,
  ImageIcon,
  Paperclip,
  Download,
  Users,
  Square,
  Pause
} from "lucide-react";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { doc, collection, query, orderBy, serverTimestamp, addDoc, updateDoc } from "firebase/firestore";
import { deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { setTyping, listenTyping, setUserOnline } from "@/lib/presence";
import { storeMedia, getMediaUrl, useResolvedMedia } from "@/lib/media-vault";
import { usePersistentSignal } from "@/lib/persistent-signal";
import { AutoTranslate } from "@/components/auto-translate";

function VoiceWaveform() {
  const bars = [4, 6, 8, 12, 16, 24, 20, 16, 12, 8, 6, 4];
  return (
    <div className="flex items-center gap-1 h-8 px-2">
      {bars.map((h, i) => (
        <div 
          key={i} 
          className="w-1 rounded-full bg-emerald-400 transition-all duration-300 animate-pulse"
          style={{ 
            height: `${h}px`, 
            animationDelay: `${i * 0.1}s`,
            opacity: 0.6 + (h / 30)
          }} 
        />
      ))}
    </div>
  );
}

function CommunityHeaderImage({ src, communityId }: { src?: string, communityId: string }) {
  const resolved = useResolvedMedia(src);
  return (
    <div className="absolute inset-0 z-0">
      {resolved ? (
        <img src={resolved} className="w-full h-full object-cover opacity-30" alt="" />
      ) : (
        <img src={`https://picsum.photos/seed/comm_header_${communityId}/1200/400`} className="w-full h-full object-cover opacity-20" alt="" />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b0e14]/60 to-[#0b0e14]" />
    </div>
  );
}

function MessageMedia({ mediaId, type }: { mediaId: string, type: 'IMAGE' | 'VIDEO' }) {
  const url = useResolvedMedia(mediaId);

  if (!url) return <div className="aspect-video bg-white/5 rounded-2xl flex items-center justify-center animate-pulse"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div>;

  return (
    <div className="rounded-xl overflow-hidden mt-2 border border-white/5 shadow-md max-w-sm relative group aspect-video w-full bg-black">
      {type === 'VIDEO' ? (
        <video src={url} controls playsInline className="w-full h-full object-contain" />
      ) : (
        <img src={url} className="w-full h-full object-cover" alt="Chat media" />
      )}
    </div>
  );
}

export default function CommunityChatroom() {
  const { communityId } = useParams();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { playSignal } = usePersistentSignal();
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [newMessage, setNewMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isCreatingPoll, setIsCreatingPoll] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [typingStatus, setTypingStatus] = useState<any>(null);
  const [pollForm, setPollForm] = useState({ question: "", options: ["", ""] });
  const [isUploading, setIsUploading] = useState(false);
  
  const [editingMessage, setEditingMessage] = useState<any>(null);
  const [editValue, setEditValue] = useState("");
  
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
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        const signalId = `voice_${Date.now()}`;
        
        setIsUploading(true);
        try {
          await storeMedia(signalId, audioBlob);

          await addDoc(collection(firestore, "communities", communityId as string, "messages"), {
            senderId: user?.uid,
            senderName: profile?.fullName || user?.displayName || "Citizen",
            type: "VOICE",
            text: `Voice Note`,
            mediaId: signalId,
            duration: recordingTime,
            createdAt: serverTimestamp()
          });
        } finally {
          setIsUploading(false);
          stream.getTracks().forEach(t => t.stop());
        }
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
      playSignal({
        id: mediaId,
        url: url,
        title: "Community Voice Note",
        author: community?.name || "Hub Dispatch",
        type: 'AUDIO'
      });
    } else {
      toast({ variant: "destructive", title: "Signal Lost", description: "This media coordinate is not available on this device." });
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !communityId) return;

    setIsUploading(true);
    try {
      const type = file.type.startsWith('video') ? 'VIDEO' : 'IMAGE';
      const signalId = `${type.toLowerCase()}_comm_${Date.now()}`;
      
      await storeMedia(signalId, file);

      await addDoc(collection(firestore, "communities", communityId as string, "messages"), {
        senderId: user.uid,
        senderName: profile?.fullName || user.displayName || "Citizen",
        text: type === 'VIDEO' ? "Video Signal" : "Image Signal",
        type: type === 'VIDEO' ? 'VIDEO' : 'IMAGE',
        mediaId: signalId,
        createdAt: serverTimestamp()
      });
      
      if (communityRef) {
        await updateDoc(communityRef, { 
          lastMessage: type === 'VIDEO' ? "Video 📹" : "Photo 🖼️",
          lastMessageAt: serverTimestamp()
        });
      }
      toast({ title: "Media Dispatched", description: "Signal archived in local vault." });
    } catch (err) {
      toast({ variant: "destructive", title: "Transmission Error" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownloadMedia = async (mediaId: string, type: 'IMAGE' | 'VIDEO' | 'VOICE') => {
    const url = await getMediaUrl(mediaId);
    if (!url) {
      toast({ variant: "destructive", title: "Signal Lost", description: "Media coordinate not available." });
      return;
    }
    const link = document.createElement('a');
    link.href = url;
    const ext = type === 'VIDEO' ? 'mp4' : type === 'VOICE' ? 'webm' : 'jpg';
    link.setAttribute('download', `Community_Signal_${mediaId}.${ext}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: "Signal Captured" });
  };

  const handleDeleteMessage = (msgId: string) => {
    if (!communityId) return;
    const msgRef = doc(firestore, "communities", communityId as string, "messages", msgId);
    deleteDocumentNonBlocking(msgRef);
    toast({ title: "Signal Terminated", description: "Message removed from the grid." });
  };

  const handleStartEdit = (msg: any) => {
    setEditingMessage(msg);
    setEditValue(msg.text);
  };

  const handleSaveEdit = () => {
    if (!editingMessage || !communityId) return;
    const msgRef = doc(firestore, "communities", communityId as string, "messages", editingMessage.id);
    updateDocumentNonBlocking(msgRef, {
      text: editValue,
      isEdited: true,
      updatedAt: serverTimestamp()
    });
    setEditingMessage(null);
    toast({ title: "Signal Corrected", description: "Message updated." });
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
    <div className="flex flex-col h-[calc(100vh-64px)] md:h-[calc(94vh-80px)] -m-6 md:-m-12 lg:-m-16 bg-white animate-fade-in relative z-10 overflow-hidden">
      {/* LOCKED HEADER */}
      <header className="p-4 md:p-8 bg-[#0b0e14] border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between shrink-0 text-white relative overflow-hidden shadow-xl z-30">
        <CommunityHeaderImage src={community?.headerURL} communityId={communityId as string} />
        
        <div className="flex items-center gap-3 md:gap-6 min-w-0 flex-1 relative z-10">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full shrink-0 text-white/60 hover:text-white hover:bg-white/5">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-4 md:gap-6 min-w-0 flex-1">
            <div className="relative shrink-0">
              <Avatar className="h-12 w-12 md:h-16 md:w-16 rounded-2xl ring-4 ring-white/10 shadow-2xl">
                <AvatarFallback className="bg-primary text-white font-black text-lg">{community?.name?.[0]}</AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-emerald-500 rounded-full border-2 border-[#0b0e14]" />
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h3 className="text-xl md:text-3xl font-black uppercase italic tracking-tighter text-white leading-none whitespace-nowrap overflow-hidden text-ellipsis">
                  {community?.name}
                </h3>
                <Badge className="bg-primary/50 backdrop-blur-md text-white border-none text-[8px] font-black uppercase px-2 py-0.5 rounded-full">{community?.type}</Badge>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <Users className="h-3 w-3 text-primary" />
                <span className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">{community?.memberIds?.length} Aligned Citizens</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 md:ml-4 relative z-10 mt-4 md:mt-0">
          <Button onClick={() => handleGroupCall('VOICE')} variant="ghost" size="icon" className="h-10 w-10 md:h-12 md:w-12 rounded-xl text-white bg-white/5 hover:bg-white/10 backdrop-blur-md transition-all active:scale-90">
            <Phone className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
          <Button onClick={() => handleGroupCall('VIDEO')} variant="ghost" size="icon" className="h-10 w-10 md:h-12 md:w-12 rounded-xl text-white bg-white/5 hover:bg-white/10 backdrop-blur-md transition-all active:scale-90">
            <Video className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-10 w-10 md:h-12 md:w-12 rounded-xl text-white/40 hover:text-white bg-white/5 hover:bg-white/10 backdrop-blur-md">
                <Info className="h-4 w-4 md:h-5 md:w-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-3xl font-black uppercase italic">Sector Intelligence</DialogTitle>
              </DialogHeader>
              <div className="space-y-8 pt-6">
                <div className="space-y-3">
                  <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em]">Operational Details</span>
                  <p className="text-base font-medium italic text-slate-300 leading-relaxed border-l-4 border-primary pl-6">"<AutoTranslate>{community?.description}</AutoTranslate>"</p>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/5">
                   <div className="space-y-1">
                      <span className="text-[8px] font-black uppercase text-slate-600">Category</span>
                      <p className="text-xs font-bold uppercase">{community?.type}</p>
                   </div>
                   <div className="space-y-1">
                      <span className="text-[8px] font-black uppercase text-slate-600">Established</span>
                      <p className="text-xs font-bold uppercase">{community?.createdAt?.toDate()?.toLocaleDateString()}</p>
                   </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      {/* SCROLLABLE MESSAGE GRID */}
      <div className="flex-1 overflow-hidden relative bg-slate-50/50">
        <ScrollArea className="h-full w-full">
          <div className="p-4 md:p-8 space-y-8 max-w-5xl mx-auto pb-32">
            <div className="flex flex-col items-center justify-center py-10 opacity-30">
              <Shield className="h-8 w-8 text-primary mb-2" />
              <p className="text-[9px] font-black uppercase tracking-[0.4em] text-center">Secure Institutional Coordinate</p>
            </div>

            {messages?.map((msg) => {
              const isMe = msg.senderId === user?.uid;
              
              return (
                <div key={msg.id} className={cn("flex flex-col max-w-[85%] md:max-w-[80%] animate-in fade-in slide-in-from-bottom-3 duration-500 group", isMe ? "ml-auto items-end" : "mr-auto items-start")}>
                  {!isMe && <span className="text-[8px] font-black uppercase text-slate-400 mb-1 px-4">{msg.senderName}</span>}
                  <div className={cn(
                    "p-4 md:p-5 rounded-[1.5rem] md:rounded-[2rem] shadow-sm relative",
                    isMe ? "bg-slate-900 text-white rounded-tr-none" : "bg-white text-slate-900 rounded-bl-none border border-slate-100"
                  )}>
                    <div className={cn("absolute top-2 opacity-0 group-hover:opacity-100 transition-opacity", isMe ? "-left-10" : "-right-10")}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-slate-400 hover:text-primary">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align={isMe ? "end" : "start"} className="bg-[#0b0e14] text-white border-white/10 rounded-xl p-1 shadow-2xl">
                          {msg.mediaId && (
                            <DropdownMenuItem onClick={() => handleDownloadMedia(msg.mediaId, msg.type)} className="text-[10px] font-black uppercase gap-2 focus:bg-white/5 cursor-pointer py-2 px-3">
                              <Download className="h-3.5 w-3.5 text-accent" /> Download Signal
                            </DropdownMenuItem>
                          )}
                          {isMe && msg.type === 'TEXT' && (
                            <DropdownMenuItem onClick={() => handleStartEdit(msg)} className="text-[10px] font-black uppercase gap-2 focus:bg-white/5 cursor-pointer py-2 px-3">
                              <Edit3 className="h-3.5 w-3.5 text-primary" /> Edit Signal
                            </DropdownMenuItem>
                          )}
                          {isMe && (
                            <DropdownMenuItem onClick={() => handleDeleteMessage(msg.id)} className="text-[10px] font-black uppercase gap-2 text-red-500 focus:bg-red-500/10 cursor-pointer py-2 px-3">
                              <Trash2 className="h-3.5 w-3.5" /> Terminate Signal
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {msg.type === "TEXT" && <p className="text-sm font-medium leading-relaxed break-words"><AutoTranslate>{msg.text}</AutoTranslate></p>}
                    
                    {msg.type === "VOICE" && (
                      <div className="flex flex-col gap-2 min-w-[200px] cursor-pointer" onClick={() => playVoiceNote(msg.mediaId)}>
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-lg">
                            <Play className="h-4 w-4 fill-current" />
                          </div>
                          <div className="flex-1">
                            <VoiceWaveform />
                          </div>
                        </div>
                        <div className="flex justify-between items-center px-1">
                          <span className="text-[9px] font-black uppercase text-emerald-500 tracking-widest">Acoustic Dispatch</span>
                          <span className="text-[9px] font-bold text-slate-500 uppercase">{msg.duration}s</span>
                        </div>
                      </div>
                    )}

                    {msg.type === "IMAGE" || msg.type === "VIDEO" ? (
                      <div className="space-y-2">
                        <MessageMedia mediaId={msg.mediaId} type={msg.type === 'VIDEO' ? 'VIDEO' : 'IMAGE'} />
                        {msg.text && msg.text !== "Image Signal" && msg.text !== "Video Signal" && (
                          <p className="text-sm font-medium leading-relaxed break-words"><AutoTranslate>{msg.text}</AutoTranslate></p>
                        )}
                      </div>
                    ) : null}

                    {msg.type === "POLL" && (
                      <div className="space-y-4 min-w-[220px] md:min-w-[240px]">
                        <div className="flex items-center gap-2 text-primary font-black uppercase italic text-xs">
                          <BarChart2 className="h-4 w-4" /> Tactical Inquiry
                        </div>
                        <h4 className="font-bold text-sm leading-tight break-words"><AutoTranslate>{msg.poll.question}</AutoTranslate></h4>
                        <div className="space-y-2">
                          {msg.poll.options.map((opt: any, oIdx: number) => (
                            <Button key={oIdx} variant="outline" className="w-full justify-between h-10 rounded-xl bg-slate-50/50 border-slate-100 text-[10px] font-bold">
                              <span className="truncate pr-2"><AutoTranslate>{opt.text}</AutoTranslate></span>
                              <span className="opacity-40 shrink-0">{opt.votes?.length || 0} Votes</span>
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className={cn("flex items-center gap-1.5 mt-2 opacity-30", isMe ? 'justify-end' : 'justify-start')}>
                      {msg.isEdited && <span className="text-[7px] font-black uppercase text-primary">Corrected</span>}
                      <span className="text-[7px] font-black uppercase">
                        {msg.createdAt?.toDate?.()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || "Transmitting"}
                      </span>
                    </div>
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
      </div>

      {/* LOCKED FOOTER */}
      <footer className="p-4 md:p-6 bg-white border-t border-slate-100 shrink-0 z-30 shadow-[0_-4px_20px_rgba(0,0,0,0.02)]">
        <div className="max-w-5xl mx-auto">
          {isRecording ? (
            <div className="flex items-center justify-between bg-red-50 p-4 rounded-[2rem] border-2 border-red-100 animate-in slide-in-from-bottom-2">
              <div className="flex items-center gap-3">
                <div className="h-3 w-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                <span className="text-xs font-black uppercase text-red-600 italic tracking-widest">Recording Briefing: {recordingTime}s</span>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => { setIsRecording(false); if (recordingInterval.current) clearInterval(recordingInterval.current); }} variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-red-100 text-red-500">
                  <X className="h-5 w-5" />
                </Button>
                <Button onClick={stopVoiceNote} className="h-10 w-10 rounded-full bg-red-500 text-white shadow-lg">
                  <Square className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSendMessage} className="flex items-center gap-2 md:gap-3">
              <div className="flex gap-1 md:gap-2">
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
                <Button type="button" variant="ghost" size="icon" className="h-10 w-10 md:h-12 md:w-12 rounded-xl text-slate-400 hover:text-primary" onClick={() => fileInputRef.current?.click()}>
                  <ImageIcon className="h-5 w-5" />
                </Button>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*,video/*" onChange={handleFileSelect} />
              </div>

              <div className="flex-1 relative">
                <Input 
                  placeholder={isRecording ? "Capture Active..." : isUploading ? "Transmitting Media..." : "Dispatch signal..."} 
                  className="h-12 md:h-14 rounded-2xl border-none ring-1 ring-slate-100 bg-slate-50/50 pr-16 shadow-inner text-slate-900 text-sm"
                  value={newMessage}
                  onChange={(e) => {
                    setNewMessage(e.target.value);
                    if (user) setTyping(firestore, communityId as string, user.uid, e.target.value.length > 0, profile?.fullName || "Citizen");
                  }}
                  disabled={isRecording || isUploading}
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
          )}
        </div>
      </footer>

      {/* EDIT DIALOG */}
      <Dialog open={!!editingMessage} onOpenChange={(v) => !v && setEditingMessage(null)}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-8 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase italic">Correct Dispatch</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 pt-4">
            <Textarea 
              className="bg-white/5 border-white/10 rounded-xl min-h-[120px] text-white text-sm"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
            />
            <Button onClick={handleSaveEdit} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
              Authorize Correction
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}