
"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
  MoreVertical, 
  ShieldCheck, 
  Settings,
  Smile,
  Hand,
  ChevronRight,
  Send,
  X
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useUser, useDoc, useFirestore } from "@/firebase";
import { doc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";

const PARTICIPANTS = [
  { id: '1', name: 'Samuel O\'Neill', role: 'Global Lead', avatar: 'https://picsum.photos/seed/user1/100/100', isSpeaking: true },
  { id: '2', name: 'Evelyn Tan', role: 'Coordinator', avatar: 'https://picsum.photos/seed/user2/100/100', isSpeaking: false },
  { id: '3', name: 'Dr. Thomas Reed', role: 'Elder', avatar: 'https://picsum.photos/seed/user3/100/100', isSpeaking: false },
];

export default function InternalBriefingRoom() {
  const { meetingId } = useParams();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [message, setMessage] = useState("");
  const [chatMessages, setChatMessages] = useState([
    { id: 1, sender: "Samuel O'Neill", text: "Welcome to the briefing room.", time: "09:01" },
    { id: 2, sender: "Evelyn Tan", text: "Ready for the strategy update.", time: "09:02" }
  ]);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "users", user.uid, "profile", "UserProfile") : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing media devices:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Media Access Denied',
          description: 'Please enable camera and microphone permissions to join the briefing.',
        });
      }
    };
    getCameraPermission();

    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const toggleMute = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getAudioTracks().forEach(track => track.enabled = !track.enabled);
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getVideoTracks().forEach(track => track.enabled = !track.enabled);
      setIsVideoOff(!isVideoOff);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const newMessage = {
      id: chatMessages.length + 1,
      sender: profile?.username || user?.displayName || "You",
      text: message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages([...chatMessages, newMessage]);
    setMessage("");
  };

  const handleLeave = () => {
    toast({ title: "Signal Terminated", description: "You have left the briefing room." });
    router.push('/dashboard/meetings');
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#0b0e14] flex flex-col animate-fade-in overflow-hidden">
      {/* Header Info */}
      <div className="h-16 px-6 flex items-center justify-between border-b border-white/5 bg-black/40 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <div className="flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Secure Signal Room</span>
            <span className="text-sm font-black text-white uppercase italic">{meetingId}</span>
          </div>
          <Badge className="bg-red-500/20 text-red-500 border-none font-black text-[9px] uppercase tracking-widest animate-pulse ml-4">
            Encrypted Feed
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="border-white/10 text-slate-400 font-bold">
            00:45:12
          </Badge>
          <Button variant="ghost" size="icon" className="text-white/40 hover:text-white">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="flex-1 flex overflow-hidden p-6 gap-6">
        {/* Video Area */}
        <div className="flex-1 relative flex flex-col gap-6">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 auto-rows-fr">
            {/* Local User */}
            <Card className="relative bg-slate-900 border-none rounded-[2rem] overflow-hidden group shadow-2xl">
              <video 
                ref={videoRef} 
                className={`w-full h-full object-cover transition-opacity duration-500 ${isVideoOff ? 'opacity-0' : 'opacity-100'}`} 
                autoPlay 
                muted 
                playsInline
              />
              {isVideoOff && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#0b0e14]">
                   <Avatar className="h-24 w-24 ring-4 ring-primary/20 shadow-2xl">
                    <AvatarImage src={profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/200/200`} />
                    <AvatarFallback className="bg-primary text-white text-3xl font-black">{user?.email?.[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                </div>
              )}
              <div className="absolute bottom-6 left-6 flex items-center gap-3">
                <Badge className="bg-black/60 backdrop-blur-md border-white/10 px-3 font-bold uppercase text-[10px]">
                  You (Citizen Admin)
                </Badge>
                {isMuted && <MicOff className="h-4 w-4 text-red-500" />}
              </div>
            </Card>

            {/* Remote Participants */}
            {PARTICIPANTS.map((p) => (
              <Card key={p.id} className="relative bg-slate-900 border-none rounded-[2rem] overflow-hidden group shadow-2xl">
                <img 
                  src={`https://picsum.photos/seed/participant${p.id}/1200/800`} 
                  className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-[10s]" 
                  alt={p.name}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 flex items-center gap-3">
                  <Badge className={`border-none px-3 font-bold uppercase text-[10px] ${p.isSpeaking ? 'bg-primary text-white' : 'bg-black/60 text-white/70'}`}>
                    {p.name} • {p.role}
                  </Badge>
                  {p.isSpeaking && <div className="flex gap-0.5"><div className="w-1 h-3 bg-primary animate-pulse"/><div className="w-1 h-4 bg-primary animate-pulse delay-75"/><div className="w-1 h-2 bg-primary animate-pulse delay-150"/></div>}
                </div>
              </Card>
            ))}
          </div>

          {hasCameraPermission === false && (
            <Alert variant="destructive" className="absolute top-4 left-4 right-4 bg-red-500/10 border-red-500/20 text-red-500 backdrop-blur-md">
              <AlertTitle className="font-black uppercase italic">Camera Access Required</AlertTitle>
              <AlertDescription>Please enable camera and microphone access to fully engage in the briefing.</AlertDescription>
            </Alert>
          )}
        </div>

        {/* Side Panels */}
        {(showChat || showParticipants) && (
          <Card className="w-96 bg-[#0b0e14] border-white/5 rounded-[2.5rem] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-widest text-primary italic">
                {showChat ? 'Strategic Chat' : 'Intelligence Personnel'}
              </h3>
              <Button variant="ghost" size="icon" onClick={() => { setShowChat(false); setShowParticipants(false); }} className="rounded-full hover:bg-white/5">
                <X className="h-4 w-4 text-white/40" />
              </Button>
            </div>

            <ScrollArea className="flex-1 p-6">
              {showChat ? (
                <div className="space-y-6">
                  {chatMessages.map((msg) => (
                    <div key={msg.id} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase text-primary">{msg.sender}</span>
                        <span className="text-[9px] font-bold text-white/20">{msg.time}</span>
                      </div>
                      <p className="text-sm text-white/70 leading-relaxed bg-white/5 p-3 rounded-2xl rounded-tl-none">{msg.text}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {PARTICIPANTS.map((p) => (
                    <div key={p.id} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                          <AvatarImage src={p.avatar} />
                          <AvatarFallback>{p.name[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="text-xs font-black text-white uppercase">{p.name}</span>
                          <span className="text-[9px] font-bold text-primary uppercase">{p.role}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Mic className="h-3 w-3 text-white/20" />
                        <VideoIcon className="h-3 w-3 text-white/20" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            {showChat && (
              <form onSubmit={handleSendMessage} className="p-6 border-t border-white/5 flex gap-2">
                <Input 
                  placeholder="Send signal..." 
                  className="bg-white/5 border-none h-12 rounded-xl focus-visible:ring-primary text-white"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <Button type="submit" size="icon" className="h-12 w-12 rounded-xl bg-primary hover:bg-primary/80 shrink-0">
                  <Send className="h-4 w-4 text-white" />
                </Button>
              </form>
            )}
          </Card>
        )}
      </div>

      {/* Control Bar */}
      <div className="h-24 bg-black/80 backdrop-blur-xl border-t border-white/10 flex items-center justify-between px-10 relative">
        <div className="flex items-center gap-6">
           <div className="hidden md:flex flex-col">
             <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Citizen Level 10</span>
             <span className="text-sm font-bold text-white uppercase italic">{profile?.username || user?.displayName || 'Citizen Admin'}</span>
           </div>
        </div>

        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleMute}
            className={`h-14 w-14 rounded-2xl transition-all ${isMuted ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-white/5 text-white hover:bg-white/10'}`}
          >
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleVideo}
            className={`h-14 w-14 rounded-2xl transition-all ${isVideoOff ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-white/5 text-white hover:bg-white/10'}`}
          >
            {isVideoOff ? <VideoOff className="h-6 w-6" /> : <VideoIcon className="h-6 w-6" />}
          </Button>
          <Separator orientation="vertical" className="h-10 bg-white/10 mx-2" />
          <Button variant="ghost" size="icon" className="h-14 w-14 rounded-2xl bg-white/5 text-white hover:bg-white/10">
            <Monitor className="h-6 w-6" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => { setShowParticipants(!showParticipants); setShowChat(false); }}
            className={`h-14 w-14 rounded-2xl transition-all ${showParticipants ? 'bg-primary text-white' : 'bg-white/5 text-white hover:bg-white/10'}`}
          >
            <UsersIcon className="h-6 w-6" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => { setShowChat(!showChat); setShowParticipants(false); }}
            className={`h-14 w-14 rounded-2xl transition-all ${showChat ? 'bg-primary text-white' : 'bg-white/5 text-white hover:bg-white/10'}`}
          >
            <MessageSquare className="h-6 w-6" />
          </Button>
          <Button variant="ghost" size="icon" className="h-14 w-14 rounded-2xl bg-white/5 text-white hover:bg-white/10">
            <Hand className="h-6 w-6" />
          </Button>
          <Button variant="ghost" size="icon" className="h-14 w-14 rounded-2xl bg-white/5 text-white hover:bg-white/10">
            <Smile className="h-6 w-6" />
          </Button>
          <Button variant="ghost" size="icon" className="h-14 w-14 rounded-2xl bg-white/5 text-white hover:bg-white/10">
            <MoreVertical className="h-6 w-6" />
          </Button>
        </div>

        <Button 
          onClick={handleLeave}
          className="bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest text-xs h-14 px-10 rounded-2xl flex items-center gap-2 shadow-2xl shadow-red-600/20"
        >
          <PhoneOff className="h-4 w-4" />
          Terminate
        </Button>
      </div>
    </div>
  );
}
