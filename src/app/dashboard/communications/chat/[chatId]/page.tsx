
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Card, 
  CardContent, 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Send, 
  ChevronLeft, 
  Phone, 
  Video, 
  MoreVertical, 
  ImageIcon,
  Paperclip,
  Loader2,
  Lock,
  Mic,
  MicOff,
  Square,
  Play,
  X,
  Edit3,
  Trash2,
  Download,
  Pause
} from "lucide-react";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { 
  doc, 
  collection, 
  query, 
  orderBy, 
  serverTimestamp, 
} from "firebase/firestore";
import { addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { markConversationRead } from "@/lib/chat";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { setTyping, listenTyping } from "@/lib/presence";
import { SmartAvatar } from "@/components/smart-avatar";
import { storeMedia, getMediaUrl, useResolvedMedia } from "@/lib/media-vault";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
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

function MessageMedia({ mediaId, type }: { mediaId: string, type: 'IMAGE' | 'VIDEO' }) {
  const url = useResolvedMedia(mediaId);

  if (!url) return <div className="aspect-video bg-white/5 rounded-2xl flex items-center justify-center animate-pulse"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div>;

  return (
    <div className="rounded-xl overflow-hidden mt-2 border border-white/5 shadow-md max-w-sm relative group aspect-video w-full bg-black">
      {type === 'VIDEO' ? (
        <video src={url} controls playsInline className="w-full h-full object-contain" crossOrigin="anonymous" />
      ) : (
        <img src={url} className="w-full h-full object-cover" alt="Chat media" />
      )}
    </div>
  );
}

export default function DirectMessageRoom() {
  const { chatId } = useParams();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { playSignal, activeSignal, isPlaying } = usePersistentSignal();
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [newMessage, setNewMessage] = useState("");
  const [typingStatus, setTypingStatus] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const [editingMessage, setEditingMessage] = useState<any>(null);
  const [editValue, setEditValue] = useState("");
  
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const recordingInterval = useRef<NodeJS.Timeout | null>(null);
  const chunksRef = useRef<Blob[]>([]);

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
    if (user && firestore && chatId) {
      markConversationRead(firestore, chatId as string, user.uid);
    }
  }, [user, firestore, chatId, messages?.length]);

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

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorder.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const signalId = `voice_dm_${Date.now()}`;
        
        setIsUploading(true);
        try {
          await storeMedia(signalId, audioBlob);

          const msgData = {
            senderId: user?.uid,
            type: "VOICE",
            text: "Voice Note",
            mediaId: signalId,
            duration: recordingTime,
            createdAt: serverTimestamp()
          };
          
          await addDocumentNonBlocking(collection(firestore, "conversations", chatId as string, "messages"), msgData);
          if (convoRef) {
            updateDocumentNonBlocking(convoRef, { 
              lastMessage: "Voice Note 🎙️",
              updatedAt: serverTimestamp()
            });
          }
        } finally {
          setIsUploading(false);
          stream.getTracks().forEach(t => t.stop());
        }
      };

      recorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      recordingInterval.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
    } catch (e) {
      toast({ variant: "destructive", title: "Microphone Access Denied", description: "Audio recording requires hardware permission." });
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      if (recordingInterval.current) clearInterval(recordingInterval.current);
    }
  };

  const playVoiceNote = async (mediaId: string) => {
    if (activeSignal?.id === mediaId) {
      playSignal(activeSignal);
      return;
    }

    const url = await getMediaUrl(mediaId);
    if (url) {
      playSignal({
        id: mediaId,
        url: url,
        title: "Voice Note",
        author: friendProfile?.fullName || "Citizen",
        thumbnailUrl: friendProfile?.photoURL,
        type: 'AUDIO'
      });
    } else {
      toast({ variant: "destructive", title: "Signal Lost", description: "This media coordinate is not available on this device." });
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !chatId) return;

    setIsUploading(true);
    try {
      const type = file.type.startsWith('video') ? 'VIDEO' : 'IMAGE';
      const signalId = `${type.toLowerCase()}_dm_${Date.now()}`;
      
      await storeMedia(signalId, file);

      const msgData = {
        senderId: user.uid,
        text: type === 'VIDEO' ? "Video Signal" : "Image Signal",
        type: type === 'VIDEO' ? 'VIDEO' : 'IMAGE',
        mediaId: signalId,
        createdAt: serverTimestamp()
      };
      
      addDocumentNonBlocking(collection(firestore, "conversations", chatId as string, "messages"), msgData);
      if (convoRef) {
        updateDocumentNonBlocking(convoRef, { 
          lastMessage: type === 'VIDEO' ? "Video 📹" : "Photo 🖼️",
          updatedAt: serverTimestamp()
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
    link.setAttribute('download', `Dispatch_${mediaId}.${ext}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: "Signal Captured" });
  };

  const handleDeleteMessage = (msgId: string) => {
    if (!chatId) return;
    const msgRef = doc(firestore, "conversations", chatId as string, "messages", msgId);
    deleteDocumentNonBlocking(msgRef);
    toast({ title: "Signal Terminated", description: "Message removed from the grid." });
  };

  const handleStartEdit = (msg: any) => {
    setEditingMessage(msg);
    setEditValue(msg.text);
  };

  const handleSaveEdit = () => {
    if (!editingMessage || !chatId) return;
    const msgRef = doc(firestore, "conversations", chatId as string, "messages", editingMessage.id);
    updateDocumentNonBlocking(msgRef, {
      text: editValue,
      isEdited: true,
      updatedAt: serverTimestamp()
    });
    setEditingMessage(null);
    toast({ title: "Signal Corrected", description: "Message updated." });
  };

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
    <div className="flex flex-col h-[calc(100vh-64px)] md:h-[calc(94vh-80px)] -m-6 md:-m-12 lg:-m-16 bg-white animate-fade-in relative z-10 overflow-hidden">
      {/* LOCKED HEADER */}
      <header className="flex items-center justify-between p-4 md:p-6 bg-[#0b0e14] border-b border-white/10 shrink-0 text-white z-30 shadow-xl">
        <div className="flex items-center gap-3 md:gap-4 min-w-0 flex-1">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full shrink-0 text-white/60 hover:text-white hover:bg-white/5">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3 md:gap-4 min-w-0 flex-1">
            <div className="relative shrink-0">
              <SmartAvatar src={friendProfile?.photoURL} fallback={friendProfile?.fullName?.[0]} className="h-10 w-10 md:h-12 md:w-12 ring-2 ring-primary/20" />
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
          <Button onClick={() => handleCall("AUDIO")} variant="ghost" size="icon" className="h-9 w-9 md:h-11 md:w-11 rounded-xl hover:bg-white/5 text-white transition-all active:scale-90">
            <Phone className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
          <Button onClick={() => handleCall("VIDEO")} variant="ghost" size="icon" className="h-9 w-9 md:h-11 md:w-11 rounded-xl hover:bg-white/5 text-white transition-all active:scale-90">
            <Video className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 md:h-11 md:w-11 rounded-xl hover:bg-white/5">
            <MoreVertical className="h-4 w-4 md:h-5 md:w-5 text-white/20" />
          </Button>
        </div>
      </header>

      {/* SCROLLABLE MESSAGE GRID */}
      <div className="flex-1 overflow-hidden relative bg-slate-50/50">
        <ScrollArea className="h-full w-full">
          <div className="p-4 md:p-8 space-y-8 max-w-5xl mx-auto pb-32">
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
                      <AutoTranslate>{msg.text}</AutoTranslate> • {formatMsgTime(msg.createdAt)}
                    </Badge>
                  </div>
                );
              }

              return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-3 duration-500 group`}>
                  <div className={`max-w-[85%] md:max-w-[70%] space-y-2 flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <div className={`p-4 md:p-5 rounded-[1.8rem] shadow-sm relative ${isMe ? "bg-slate-900 text-white rounded-tr-none" : "bg-white text-slate-900 rounded-bl-none border border-slate-100"}`}>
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

                      {msg.type === "VOICE" ? (
                        <div className="flex flex-col gap-2 min-w-[200px] cursor-pointer group/voice" onClick={() => playVoiceNote(msg.mediaId)}>
                          <div className="flex items-center gap-4">
                             <div className="h-10 w-10 rounded-full bg-emerald-500 flex items-center justify-center text-white group-hover/voice:scale-105 transition-transform shadow-lg">
                               {(activeSignal?.id === msg.mediaId && isPlaying) ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
                             </div>
                             <div className="flex-1">
                                <VoiceWaveform />
                             </div>
                          </div>
                          <div className="flex justify-between items-center px-1">
                            <span className="text-[9px] font-black uppercase text-emerald-500 tracking-widest">Active Frequency</span>
                            <span className="text-[9px] font-bold text-slate-500 uppercase">{msg.duration || 0}s</span>
                          </div>
                        </div>
                      ) : msg.type === "IMAGE" || msg.type === "VIDEO" ? (
                        <div className="space-y-2">
                          <MessageMedia mediaId={msg.mediaId} type={msg.type === 'VIDEO' ? 'VIDEO' : 'IMAGE'} />
                          {msg.text && msg.text !== "Image Signal" && msg.text !== "Video Signal" && (
                            <div className="text-sm font-medium leading-relaxed break-words">
                              <AutoTranslate>{msg.text}</AutoTranslate>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-sm font-medium leading-relaxed break-words">
                          <AutoTranslate>{msg.text}</AutoTranslate>
                        </div>
                      )}
                      
                      <div className={cn("flex items-center gap-1.5 mt-2 opacity-40", isMe ? 'justify-end' : 'justify-start')}>
                        {msg.isEdited && <span className="text-[7px] font-black uppercase text-primary">Corrected</span>}
                        <span className="text-[7px] font-bold uppercase tracking-tighter">
                          {formatMsgTime(msg.createdAt)}
                        </span>
                      </div>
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
                <Button onClick={stopVoiceRecording} className="h-10 w-10 rounded-full bg-red-500 text-white shadow-lg">
                  <Square className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSendMessage} className="flex items-center gap-2 md:gap-3">
              <div className="flex gap-1 md:gap-2">
                <Button type="button" variant="ghost" size="icon" className="h-10 w-10 md:h-12 md:w-12 rounded-xl hover:bg-slate-50" onClick={() => fileInputRef.current?.click()}>
                  <ImageIcon className="h-5 w-5 text-slate-400" />
                </Button>
                <Button type="button" variant="ghost" size="icon" className="h-10 w-10 md:h-12 md:w-12 rounded-xl hover:bg-slate-50" onClick={() => fileInputRef.current?.click()}>
                  <Paperclip className="h-5 w-5 text-slate-400" />
                </Button>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*,video/*" onChange={handleFileSelect} />
              </div>
              <div className="flex-1 relative">
                <Input 
                  placeholder={isUploading ? "Transmitting Signal..." : "Type encrypted message..."} 
                  className="h-12 md:h-14 rounded-2xl border-none ring-1 ring-slate-200 focus-visible:ring-primary text-sm pr-16 shadow-inner bg-slate-50/50"
                  value={newMessage}
                  disabled={isUploading}
                  onChange={(e) => {
                    setNewMessage(e.target.value);
                    setTyping(firestore, chatId as string, user.uid, e.target.value.length > 0);
                  }}
                />
                <div className="absolute right-1.5 md:right-2 top-1.5 md:top-2">
                  {newMessage.trim() ? (
                    <Button type="submit" size="icon" className="h-9 w-9 md:h-10 md:w-10 rounded-xl bg-primary hover:bg-primary/90 text-white shadow-lg">
                      <Send className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button type="button" onClick={startVoiceRecording} size="icon" className="h-9 w-9 md:h-10 md:w-10 rounded-xl bg-primary hover:bg-primary/90 text-white shadow-lg">
                      <Mic className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </form>
          )}
        </div>
      </footer>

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
