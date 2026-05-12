
"use client";

import React, { useEffect, useRef, useState, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  Mic, 
  MicOff, 
  Video as VideoIcon, 
  VideoOff, 
  Monitor, 
  MessageSquare, 
  Users as UsersIcon, 
  PhoneOff, 
  Settings,
  Hand,
  ChevronLeft,
  Send,
  X,
  Signal,
  MoreHorizontal,
  Eye,
  Link2,
  AlertOctagon,
  Clock,
  Square,
  Circle,
  PenTool,
  Eraser,
  Trello
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useUser, useDoc, useFirestore } from "@/firebase";
import { doc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function BriefingRoomContent() {
  const { meetingId } = useParams();
  const searchParams = useSearchParams();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isWhiteboardActive, setIsWhiteboardActive] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [message, setMessage] = useState("");
  const [callDuration, setCallDuration] = useState(0);
  const [chatMessages, setChatMessages] = useState([
    { id: 1, sender: "Command HQ", text: "Secure link established. Waiting for other citizens to join the briefing signal.", time: "Just now" }
  ]);

  const [settings, setSettings] = useState({
    hdVideo: true,
    noiseSuppression: true,
    backgroundBlur: false,
    autoGainControl: true,
  });

  const sessionTitle = searchParams.get("title") || "Secure Briefing";

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const timer = setInterval(() => setCallDuration(d => d + 1), 1000);
    return () => {
      document.body.style.overflow = "";
      clearInterval(timer);
    };
  }, []);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const initMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      
      streamRef.current = stream;
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      setIsMuted(false);
      setIsVideoOff(false);
      
      toast({ title: "Signal Active", description: "Identity verified. Transmission active." });
    } catch (error) {
      setHasCameraPermission(false);
      setIsMuted(true);
      setIsVideoOff(true);
      toast({ 
        variant: "destructive", 
        title: "Signal Blocked", 
        description: "Manual hardware override required." 
      });
    }
  };

  useEffect(() => {
    initMedia();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const toggleWhiteboard = () => {
    const newState = !isWhiteboardActive;
    setIsWhiteboardActive(newState);
    if (newState) {
      toast({ title: "Whiteboard Active", description: "Training mode initialized." });
    }
  };

  const toggleMute = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      }
    }
  };

  const toggleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = screenStream;
        }
        setIsScreenSharing(true);
        toast({ title: "Screen Sharing Active" });
        
        screenStream.getVideoTracks()[0].onended = () => {
          if (videoRef.current && streamRef.current) {
            videoRef.current.srcObject = streamRef.current;
          }
          setIsScreenSharing(false);
        };
      } else {
        if (videoRef.current && streamRef.current) {
          videoRef.current.srcObject = streamRef.current;
        }
        setIsScreenSharing(false);
      }
    } catch (err) {
      setIsScreenSharing(false);
    }
  };

  const startRecording = () => {
    if (!streamRef.current) return;
    recordedChunksRef.current = [];
    const mimeType = 'video/webm';
    try {
      const recorder = new MediaRecorder(streamRef.current, { mimeType });
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) recordedChunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `BRIEFING-${meetingId}.webm`;
        a.click();
        toast({ title: "Archive Dispatched" });
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      toast({ title: "Recording Signal Active" });
    } catch (e) {
      toast({ variant: "destructive", title: "Archive Error" });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const newMessage = {
      id: chatMessages.length + 1,
      sender: profile?.fullName || user?.displayName || "You",
      text: message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages([...chatMessages, newMessage]);
    setMessage("");
  };

  const handleLeave = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    router.back();
    toast({ title: "Signal Terminated", description: "You have left the briefing room." });
  };

  const currentDisplayName = profile?.fullName || user?.displayName || "Citizen";
  const currentPhoto = profile?.photoURL || user?.photoURL || "";

  return (
    <div className="fixed inset-0 z-[100] bg-[#020617] flex flex-col animate-fade-in overflow-hidden">
      <header className="h-16 md:h-20 px-4 md:px-8 flex items-center justify-between border-b border-white/5 bg-[#0f172a]/80 backdrop-blur-2xl">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="text-white/40 h-9 w-9" onClick={() => router.back()}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-xs md:text-xl font-black text-white uppercase italic tracking-tighter truncate max-w-[150px] md:max-w-[400px]">
                {sessionTitle}
              </span>
              <Badge className="bg-red-600 text-white animate-pulse border-none text-[7px] md:text-[9px] font-black px-2 py-0.5 rounded-full">
                LIVE
              </Badge>
            </div>
            <span className="text-[7px] md:text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Boardroom Access Secure</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-4 py-1.5 bg-white/5 rounded-full border border-white/5">
            <Clock className="h-3 w-3 text-emerald-500" />
            <span className="text-xs font-black text-emerald-500 font-mono">{formatTime(callDuration)}</span>
          </div>
          <Button variant="ghost" size="icon" className="text-white/40 h-9 w-9" onClick={() => toast({ title: "Settings Terminal Syncing" })}>
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden p-4 md:p-8 gap-4 md:gap-8 relative">
        <div className="flex-1 relative">
          {isWhiteboardActive ? (
            <Card className="w-full h-full bg-slate-50 rounded-[2.5rem] overflow-hidden flex flex-col relative">
              <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-white">
                <div className="flex items-center gap-3">
                  <PenTool className="h-5 w-5 text-primary" />
                  <span className="text-xs font-black uppercase italic text-slate-900">Training Whiteboard</span>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="h-9 px-4 rounded-xl border-2 text-[10px] uppercase font-black">Clear</Button>
                  <Button variant="outline" size="sm" className="h-9 w-9 p-0 rounded-xl border-2"><Eraser className="h-4 w-4" /></Button>
                </div>
              </div>
              <div className="flex-1 flex items-center justify-center bg-white/50 relative overflow-hidden">
                <div className="absolute inset-0 grid grid-cols-[repeat(20,minmax(0,1fr))] grid-rows-[repeat(20,minmax(0,1fr))] opacity-[0.03] pointer-events-none">
                  {[...Array(400)].map((_, i) => <div key={i} className="border border-black" />)}
                </div>
                <div className="text-center space-y-4 relative z-10 opacity-30 select-none">
                  <Trello className="h-16 w-16 mx-auto text-primary" />
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Boardroom Interface Ready</p>
                </div>
                <canvas ref={canvasRef} className="absolute inset-0 cursor-crosshair" />
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 h-full auto-rows-fr">
              <Card className="relative bg-slate-900 border-none rounded-[2.5rem] overflow-hidden shadow-2xl">
                <video ref={videoRef} className="w-full h-full object-cover scale-x-[-1]" autoPlay muted playsInline />
                <div className="absolute bottom-4 left-4 z-30 flex items-center gap-2 bg-black/40 backdrop-blur-xl px-3 py-2 rounded-xl border border-white/10">
                  <Badge className="bg-primary text-white border-none text-[7px] font-black uppercase px-1.5">HOST</Badge>
                  <span className="text-[10px] font-black text-white uppercase italic truncate max-w-[120px]">{currentDisplayName}</span>
                </div>
              </Card>
              <Card className="relative bg-[#0f172a] border-2 border-dashed border-white/5 rounded-[2.5rem] flex flex-col items-center justify-center space-y-4">
                <Signal className="h-10 w-10 text-white/10 animate-pulse" />
                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em]">Awaiting Personnel Sync...</p>
              </Card>
            </div>
          )}
        </div>

        {(showChat || showParticipants) && (
          <Card className="fixed md:relative inset-y-0 right-0 z-[100] w-full md:w-[320px] lg:w-[400px] bg-[#0f172a] border-white/5 rounded-none md:rounded-[2.5rem] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-right">
            <div className="p-6 md:p-8 border-b border-white/5 flex items-center justify-between bg-[#1e293b]/30">
              <h3 className="text-xs md:text-sm font-black uppercase tracking-[0.2em] text-white italic">
                {showChat ? 'Sector Comms' : 'Personnel'}
              </h3>
              <Button variant="ghost" size="icon" onClick={() => { setShowChat(false); setShowParticipants(false); }} className="rounded-full">
                <X className="h-5 w-5 text-white/20" />
              </Button>
            </div>
            <ScrollArea className="flex-1 p-6 md:p-8">
              {showChat ? (
                <div className="space-y-6">
                  {chatMessages.map((msg) => (
                    <div key={msg.id} className="space-y-1">
                      <span className="text-[8px] font-black uppercase text-primary">{msg.sender}</span>
                      <div className="text-xs text-slate-300 leading-relaxed bg-white/[0.03] p-3 rounded-xl border border-white/[0.03]">{msg.text}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/10 border border-primary/20">
                    <Avatar className="h-8 w-8 ring-1 ring-primary"><AvatarImage src={currentPhoto} /></Avatar>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-white uppercase">{currentDisplayName}</span>
                      <span className="text-[7px] font-bold text-primary uppercase">COMMANDER</span>
                    </div>
                  </div>
                </div>
              )}
            </ScrollArea>
            {showChat && (
              <form onSubmit={handleSendMessage} className="p-6 md:p-8 border-t border-white/5 bg-[#1e293b]/30">
                <div className="relative">
                  <Input placeholder="Dispatch message..." className="bg-white/5 border-white/10 h-12 rounded-xl text-xs pr-12 text-white" value={message} onChange={(e) => setMessage(e.target.value)} />
                  <Button type="submit" size="icon" className="absolute right-1.5 top-1.5 h-9 w-9 rounded-lg bg-primary"><Send className="h-4 w-4" /></Button>
                </div>
              </form>
            )}
          </Card>
        )}
      </div>

      <footer className="h-20 md:h-24 bg-[#0f172a]/95 backdrop-blur-3xl border-t border-white/5 flex items-center justify-between px-4 md:px-12 relative z-[60]">
        <div className="hidden lg:flex items-center gap-4 min-w-0">
          <Avatar className="h-10 w-10 rounded-xl ring-1 ring-white/10"><AvatarImage src={currentPhoto} /></Avatar>
          <div className="flex flex-col leading-none truncate">
            <span className="text-[8px] font-black uppercase tracking-widest text-primary mb-1">COMMAND AUTHORIZED</span>
            <span className="text-xs font-black text-white uppercase italic truncate max-w-[120px]">{currentDisplayName}</span>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center gap-2 md:gap-4">
          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-2xl border border-white/5">
            <Button variant="ghost" size="icon" onClick={toggleMute} className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl", isMuted ? 'bg-red-500/20 text-red-500 ring-1 ring-red-500/50' : 'bg-white/5 text-white')}>
              {isMuted ? <MicOff className="h-4 w-4 md:h-5 md:w-5" /> : <Mic className="h-4 w-4 md:h-5 md:w-5" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleVideo} className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl", isVideoOff ? 'bg-red-500/20 text-red-500 ring-1 ring-red-500/50' : 'bg-white/5 text-white')}>
              {isVideoOff ? <VideoOff className="h-4 w-4 md:h-5 md:w-5" /> : <VideoIcon className="h-4 w-4 md:h-5 md:w-5" />}
            </Button>
          </div>

          <div className="flex items-center gap-1 md:gap-2">
            <Button variant="ghost" size="icon" onClick={toggleWhiteboard} className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl", isWhiteboardActive ? 'bg-primary text-white shadow-lg' : 'bg-white/5 text-white')}>
              <PenTool className="h-4 w-4 md:h-5 md:w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleScreenShare} className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl", isScreenSharing ? 'bg-primary text-white' : 'bg-white/5 text-white')}>
              <Monitor className="h-4 w-4 md:h-5 md:w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={isRecording ? stopRecording : startRecording} className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl transition-all", isRecording ? 'bg-red-600 text-white animate-pulse' : 'bg-white/5 text-white')}>
              {isRecording ? <Square className="h-4 w-4 fill-white" /> : <Circle className="h-4 w-4 text-red-500 fill-red-500" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => { setShowParticipants(!showParticipants); setShowChat(false); }} className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl", showParticipants ? 'bg-primary text-white' : 'bg-white/5 text-white')}>
              <UsersIcon className="h-4 w-4 md:h-5 md:w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => { setShowChat(!showChat); setShowParticipants(false); }} className={cn("h-10 w-10 md:h-12 md:w-12 rounded-xl", showChat ? 'bg-primary text-white' : 'bg-white/5 text-white')}>
              <MessageSquare className="h-4 w-4 md:h-5 md:w-5" />
            </Button>
          </div>
          
          <Button onClick={() => handleLeave()} className="h-10 md:h-14 px-4 md:px-8 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black uppercase text-[10px] flex items-center gap-2 shadow-xl">
            <PhoneOff className="h-4 w-4" />
            <span className="hidden sm:inline">END BRIEFING</span>
          </Button>
        </div>
      </footer>
    </div>
  );
}

export default function InternalBriefingRoom() {
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-[#020617] flex items-center justify-center text-white uppercase font-black tracking-widest">Igniting Signal...</div>}>
      <BriefingRoomContent />
    </Suspense>
  );
}

