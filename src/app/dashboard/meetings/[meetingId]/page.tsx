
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
  ChevronLeft,
  ChevronRight,
  Send,
  X,
  Wifi,
  Signal,
  MoreHorizontal,
  Volume2,
  Zap,
  Eye,
  Info,
  Link2,
  AlertOctagon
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
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const PARTICIPANTS = [
  { id: '1', name: 'Samuel O\'Neill', role: 'Global Lead', avatar: 'https://picsum.photos/seed/user1/100/100', isSpeaking: true, signal: 'excellent' },
  { id: '2', name: 'Evelyn Tan', role: 'Coordinator', avatar: 'https://picsum.photos/seed/user2/100/100', isSpeaking: false, signal: 'good' },
  { id: '3', name: 'Dr. Thomas Reed', role: 'Elder', avatar: 'https://picsum.photos/seed/user3/100/100', isSpeaking: false, signal: 'excellent' },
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
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [message, setMessage] = useState("");
  const [chatMessages, setChatMessages] = useState([
    { id: 1, sender: "Samuel O'Neill", text: "Welcome to the briefing room.", time: "09:01" },
    { id: 2, sender: "Evelyn Tan", text: "Ready for the strategy update.", time: "09:02" }
  ]);

  const [settings, setSettings] = useState({
    hdVideo: true,
    noiseSuppression: true,
    backgroundBlur: false,
    autoGainControl: true,
  });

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
  }, [toast]);

  const toggleMute = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getAudioTracks().forEach(track => track.enabled = !track.enabled);
      setIsMuted(!isMuted);
      toast({
        title: !isMuted ? "Microphone Deactivated" : "Microphone Active",
        description: !isMuted ? "Your audio signal is now muted." : "Your audio signal is now live.",
      });
    }
  };

  const toggleVideo = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getVideoTracks().forEach(track => track.enabled = !track.enabled);
      setIsVideoOff(!isVideoOff);
      toast({
        title: !isVideoOff ? "Visual Feed Cut" : "Visual Feed Established",
        description: !isVideoOff ? "Your video signal has been terminated." : "Your video signal is now live.",
      });
    }
  };

  const toggleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        await navigator.mediaDevices.getDisplayMedia({ video: true });
        setIsScreenSharing(true);
        toast({ title: "Screen Sharing Active", description: "Your terminal output is being broadcast." });
      } else {
        setIsScreenSharing(false);
        toast({ title: "Screen Sharing Terminated", description: "Broadcast ended." });
      }
    } catch (err) {
      setIsScreenSharing(false);
    }
  };

  const toggleHandRaise = () => {
    setIsHandRaised(!isHandRaised);
    toast({
      title: !isHandRaised ? "Hand Raised" : "Hand Lowered",
      description: !isHandRaised ? "The moderator has been notified." : "Notification cleared.",
    });
  };

  const sendReaction = (type: string) => {
    toast({
      title: "Reaction Sent",
      description: `Dispatched ${type} signal to all participants.`,
    });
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

  const copyInviteLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: "Invite Link Copied", description: "Encrypted coordinates saved to clipboard." });
  };

  const currentDisplayName = profile?.username || user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";
  const currentPhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/200/200`;

  return (
    <div className="fixed inset-0 z-[100] bg-[#020617] flex flex-col animate-fade-in overflow-hidden font-body">
      {/* Header Info */}
      <header className="h-20 px-8 flex items-center justify-between border-b border-white/5 bg-[#0f172a]/80 backdrop-blur-2xl">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-white/40 hover:text-white rounded-xl hover:bg-white/5 transition-all mr-2"
              onClick={() => router.back()}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div className="bg-primary p-2.5 rounded-xl shadow-lg shadow-primary/20">
              <ShieldCheck className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              <span className="text-xl font-black text-white uppercase italic tracking-tighter">Command Briefing</span>
              <Badge className="bg-red-500 text-white border-none font-black text-[9px] uppercase tracking-widest px-3 py-1">
                Top Secret
              </Badge>
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mt-0.5">Room ID: {meetingId} • Sector 7-G</span>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden lg:flex items-center gap-4 bg-white/5 rounded-full px-5 py-2 border border-white/5">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-black text-white uppercase tracking-widest">Live Signal</span>
            </div>
            <Separator orientation="vertical" className="h-4 bg-white/10" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">00:45:12</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-white/40 hover:text-white rounded-xl hover:bg-white/5 transition-all">
                  <Settings className="h-5 w-5" />
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0f172a] text-white border-white/10 p-10 max-w-lg shadow-2xl">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black uppercase italic text-white">Tactical Settings</DialogTitle>
                  <DialogDescription className="text-slate-400 uppercase tracking-widest text-[10px] font-bold">Configure your briefing terminal parameters.</DialogDescription>
                </DialogHeader>
                <div className="space-y-8 pt-8">
                  <div className="space-y-6">
                    <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.3em] border-b border-white/5 pb-2">Visual Intel</h4>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="text-sm font-bold flex items-center gap-2">
                          <Eye className="h-4 w-4 text-primary" />
                          High-Fidelity Video
                        </Label>
                        <p className="text-[10px] text-slate-500">Enable 1080p encrypted broadcast.</p>
                      </div>
                      <Switch 
                        checked={settings.hdVideo} 
                        onCheckedChange={(val) => setSettings({...settings, hdVideo: val})} 
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="text-sm font-bold flex items-center gap-2">
                          <Zap className="h-4 w-4 text-primary" />
                          Background Concealment
                        </Label>
                        <p className="text-[10px] text-slate-500">Apply AI-driven background blur.</p>
                      </div>
                      <Switch 
                        checked={settings.backgroundBlur} 
                        onCheckedChange={(val) => setSettings({...settings, backgroundBlur: val})} 
                      />
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.3em] border-b border-white/5 pb-2">Audio Frequency</h4>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="text-sm font-bold flex items-center gap-2">
                          <Volume2 className="h-4 w-4 text-primary" />
                          Noise Suppression
                        </Label>
                        <p className="text-[10px] text-slate-500">Filter background interference.</p>
                      </div>
                      <Switch 
                        checked={settings.noiseSuppression} 
                        onCheckedChange={(val) => setSettings({...settings, noiseSuppression: val})} 
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-4">
                    <ShieldCheck className="h-8 w-8 text-primary opacity-50" />
                    <p className="text-[10px] font-medium text-slate-400 italic leading-relaxed">
                      All settings are synchronized with your global profile coordinates.
                    </p>
                  </div>

                  <Button className="w-full h-14 bg-white text-black font-black uppercase rounded-2xl tracking-widest text-xs" onClick={() => toast({ title: "Settings Synchronized" })}>
                    Apply Parameters
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="text-white/40 hover:text-white rounded-xl hover:bg-white/5 transition-all">
                  <MoreHorizontal className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-3xl bg-[#0f172a] text-white border-white/5 p-2 shadow-2xl">
                <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-slate-500 px-4 py-3">Room Protocols</DropdownMenuLabel>
                <DropdownMenuItem className="rounded-2xl h-11 font-bold text-xs gap-3 focus:bg-white/5" onClick={() => toast({ title: "Module Info", description: "Accessing sector intelligence..." })}>
                  <Info className="h-4 w-4 text-primary" />
                  Room Information
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-2xl h-11 font-bold text-xs gap-3 focus:bg-white/5" onClick={copyInviteLink}>
                  <Link2 className="h-4 w-4 text-primary" />
                  Copy Secure Link
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-white/5 mx-2" />
                <DropdownMenuItem className="rounded-2xl h-11 font-bold text-xs gap-3 text-red-500 focus:bg-red-500/10 focus:text-red-500" onClick={() => toast({ variant: "destructive", title: "Interference Reported", description: "Technical teams dispatched." })}>
                  <AlertOctagon className="h-4 w-4" />
                  Report Interference
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <div className="flex-1 flex overflow-hidden p-8 gap-8">
        <div className="flex-1 relative">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 h-full auto-rows-fr">
            {/* Local User Card */}
            <Card className={cn(
              "relative bg-slate-900 border-none rounded-[2.5rem] overflow-hidden group shadow-2xl transition-all duration-500",
              (!isMuted && !isVideoOff) ? "ring-2 ring-primary/20" : "ring-1 ring-white/5",
              isHandRaised && "ring-4 ring-yellow-500/50"
            )}>
              <div className="absolute inset-0 bg-[#0f172a]" />
              <video 
                ref={videoRef} 
                className={cn(
                  "w-full h-full object-cover transition-all duration-700 relative z-10",
                  isVideoOff ? "opacity-0 scale-95" : "opacity-100 scale-100"
                )} 
                autoPlay 
                muted 
                playsInline
              />
              
              {isVideoOff && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-br from-[#0f172a] to-[#020617]">
                  <Avatar className="h-32 w-32 ring-8 ring-primary/10 shadow-[0_0_50px_rgba(67,85,184,0.3)]">
                    <AvatarImage src={currentPhoto} />
                    <AvatarFallback className="bg-primary text-white text-4xl font-black">{currentDisplayName[0]}</AvatarFallback>
                  </Avatar>
                  <span className="mt-6 text-xs font-black text-white uppercase tracking-[0.4em] opacity-30">Camera Offline</span>
                </div>
              )}

              {isHandRaised && (
                <div className="absolute top-6 left-6 z-40 bg-yellow-500 text-black p-3 rounded-2xl shadow-xl animate-bounce">
                  <Hand className="h-6 w-6" />
                </div>
              )}

              <div className="absolute bottom-6 left-6 right-6 z-30 flex items-center justify-between">
                <div className="flex items-center gap-3 bg-black/40 backdrop-blur-xl border border-white/10 px-4 py-2 rounded-2xl">
                  <Badge className="bg-primary text-white border-none text-[9px] font-black uppercase tracking-widest px-2">You</Badge>
                  <span className="text-xs font-black text-white uppercase italic tracking-tight">{currentDisplayName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-2 rounded-xl">
                    {isMuted ? <MicOff className="h-4 w-4 text-red-500" /> : <Mic className="h-4 w-4 text-emerald-500" />}
                  </div>
                  <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-2 rounded-xl">
                    <Signal className="h-4 w-4 text-emerald-500" />
                  </div>
                </div>
              </div>
            </Card>

            {/* Remote Participants */}
            {PARTICIPANTS.map((p) => (
              <Card key={p.id} className={cn(
                "relative bg-slate-900 border-none rounded-[2.5rem] overflow-hidden group shadow-2xl transition-all duration-500",
                p.isSpeaking ? "ring-4 ring-primary shadow-[0_0_30px_rgba(67,85,184,0.3)]" : "ring-1 ring-white/5"
              )}>
                <img 
                  src={`https://picsum.photos/seed/participant${p.id}/1200/800`} 
                  className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-[15s] ease-out" 
                  alt={p.name}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                
                {p.isSpeaking && <div className="absolute inset-0 bg-primary/5 animate-pulse" />}

                <div className="absolute bottom-6 left-6 right-6 z-30 flex items-center justify-between">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-3 bg-black/40 backdrop-blur-xl border border-white/10 px-4 py-2 rounded-2xl">
                      <span className="text-xs font-black text-white uppercase italic tracking-tight">{p.name}</span>
                      <Separator orientation="vertical" className="h-3 bg-white/20" />
                      <span className="text-[10px] font-bold text-primary uppercase tracking-widest">{p.role}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.isSpeaking && (
                      <div className="flex gap-1 items-end h-4 mb-1">
                        <div className="w-1 bg-primary h-2 animate-pulse" />
                        <div className="w-1 bg-primary h-4 animate-pulse delay-75" />
                        <div className="w-1 bg-primary h-3 animate-pulse delay-150" />
                      </div>
                    )}
                    <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-2 rounded-xl">
                      <Signal className={cn("h-4 w-4", p.signal === 'excellent' ? 'text-emerald-500' : 'text-yellow-500')} />
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {hasCameraPermission === false && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#020617]/90 backdrop-blur-sm z-[100] rounded-[2.5rem]">
              <Alert variant="destructive" className="max-w-md bg-red-500/10 border-red-500/20 text-red-500">
                <AlertTitle className="font-black uppercase italic tracking-tighter text-2xl mb-2">Protocol Interrupted</AlertTitle>
                <AlertDescription className="text-sm font-medium">Please enable camera and microphone access in your browser settings to re-establish the connection.</AlertDescription>
              </Alert>
            </div>
          )}
        </div>

        {/* Side Panels */}
        {(showChat || showParticipants) && (
          <Card className="w-[400px] bg-[#0f172a] border-white/5 rounded-[3rem] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-right duration-500">
            <div className="p-8 border-b border-white/5 flex items-center justify-between bg-[#1e293b]/30">
              <div className="flex items-center gap-3">
                {showChat ? <MessageSquare className="h-5 w-5 text-primary" /> : <UsersIcon className="h-5 w-5 text-primary" />}
                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white italic">
                  {showChat ? 'Strategic Comms' : 'Mission Personnel'}
                </h3>
              </div>
              <Button variant="ghost" size="icon" onClick={() => { setShowChat(false); setShowParticipants(false); }} className="rounded-full hover:bg-white/5">
                <X className="h-5 w-5 text-white/20" />
              </Button>
            </div>

            <ScrollArea className="flex-1 p-8">
              {showChat ? (
                <div className="space-y-8">
                  {chatMessages.map((msg) => (
                    <div key={msg.id} className="space-y-2 group">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase text-primary tracking-widest">{msg.sender}</span>
                        <span className="text-[9px] font-bold text-white/10">{msg.time}</span>
                      </div>
                      <div className="text-sm text-slate-300 leading-relaxed bg-white/[0.03] p-4 rounded-2xl rounded-tl-none border border-white/[0.03] group-hover:border-primary/20 transition-all">
                        {msg.text}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <Avatar className="h-12 w-12 ring-2 ring-primary">
                        <AvatarImage src={currentPhoto} />
                        <AvatarFallback>{currentDisplayName[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-white uppercase">{currentDisplayName} (You)</span>
                        <span className="text-[9px] font-bold text-primary uppercase tracking-widest">Administrator</span>
                      </div>
                    </div>
                    <Badge className="bg-primary text-white text-[8px] px-2 py-0">Host</Badge>
                  </div>
                  {PARTICIPANTS.map((p) => (
                    <div key={p.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.05] transition-colors border border-transparent hover:border-white/5">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-11 w-11 ring-2 ring-white/10">
                          <AvatarImage src={p.avatar} />
                          <AvatarFallback>{p.name[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="text-xs font-black text-white uppercase">{p.name}</span>
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{p.role}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <div className="p-2 rounded-lg bg-white/5"><Mic className="h-3 w-3 text-white/20" /></div>
                        <div className="p-2 rounded-lg bg-white/5"><VideoIcon className="h-3 w-3 text-white/20" /></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            {showChat && (
              <form onSubmit={handleSendMessage} className="p-8 border-t border-white/5 bg-[#1e293b]/30">
                <div className="relative">
                  <Input 
                    placeholder="Type encrypted message..." 
                    className="bg-white/5 border-white/10 h-14 rounded-2xl focus-visible:ring-primary text-sm pr-16"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <Button type="submit" size="icon" className="absolute right-2 top-2 h-10 w-10 rounded-xl bg-primary hover:bg-primary/80 shrink-0">
                    <Send className="h-4 w-4 text-white" />
                  </Button>
                </div>
              </form>
            )}
          </Card>
        )}
      </div>

      {/* Tactical Control Bar */}
      <footer className="h-28 bg-[#0f172a]/95 backdrop-blur-3xl border-t border-white/5 flex items-center justify-between px-12 relative z-50">
        <div className="flex items-center gap-6">
           <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-white/5 border border-white/10 p-1">
                <Avatar className="h-full w-full rounded-xl">
                  <AvatarImage src={currentPhoto} />
                  <AvatarFallback>{currentDisplayName[0]}</AvatarFallback>
                </Avatar>
              </div>
              <div className="hidden xl:flex flex-col leading-none">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-1">Authenticated Citizen</span>
                <span className="text-sm font-black text-white uppercase italic">{currentDisplayName}</span>
              </div>
           </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-black/40 p-2 rounded-[2rem] border border-white/5">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleMute}
              className={cn(
                "h-14 w-14 rounded-2xl transition-all duration-300",
                isMuted ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30 ring-1 ring-red-500/50' : 'bg-white/5 text-white hover:bg-white/10'
              )}
            >
              {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleVideo}
              className={cn(
                "h-14 w-14 rounded-2xl transition-all duration-300",
                isVideoOff ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30 ring-1 ring-red-500/50' : 'bg-white/5 text-white hover:bg-white/10'
              )}
            >
              {isVideoOff ? <VideoOff className="h-6 w-6" /> : <VideoIcon className="h-6 w-6" />}
            </Button>
          </div>

          <Separator orientation="vertical" className="h-10 bg-white/10 mx-2" />
          
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleScreenShare}
              className={cn(
                "h-14 w-14 rounded-2xl transition-all",
                isScreenSharing ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white/5 text-white hover:bg-white/10'
              )}
            >
              <Monitor className="h-6 w-6" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => { setShowParticipants(!showParticipants); setShowChat(false); }}
              className={cn(
                "h-14 w-14 rounded-2xl transition-all",
                showParticipants ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white/5 text-white hover:bg-white/10'
              )}
            >
              <UsersIcon className="h-6 w-6" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => { setShowChat(!showChat); setShowParticipants(false); }}
              className={cn(
                "h-14 w-14 rounded-2xl transition-all",
                showChat ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white/5 text-white hover:bg-white/10'
              )}
            >
              <MessageSquare className="h-6 w-6" />
            </Button>
          </div>
          
          <Separator orientation="vertical" className="h-10 bg-white/10 mx-2" />
          
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleHandRaise}
              className={cn(
                "h-14 w-14 rounded-2xl transition-all",
                isHandRaised ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/30' : 'bg-white/5 text-white hover:bg-white/10'
              )}
            >
              <Hand className="h-6 w-6" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => sendReaction('Approval')}
              className="h-14 w-14 rounded-2xl bg-white/5 text-white hover:bg-white/10 group"
            >
              <Smile className="h-6 w-6 opacity-40 group-hover:opacity-100 transition-opacity" />
            </Button>
          </div>
        </div>

        <Button 
          onClick={handleLeave}
          className="bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest text-[10px] h-16 px-12 rounded-[1.5rem] flex items-center gap-3 shadow-2xl shadow-red-600/30 border-b-4 border-red-800 active:border-b-0 active:translate-y-1 transition-all"
        >
          <PhoneOff className="h-5 w-5" />
          Terminate
        </Button>
      </footer>
    </div>
  );
}
