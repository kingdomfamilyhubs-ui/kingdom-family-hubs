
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
  ShieldCheck, 
  Settings,
  Smile,
  Hand,
  ChevronLeft,
  Send,
  X,
  Signal,
  MoreHorizontal,
  Eye,
  Info,
  Link2,
  AlertOctagon,
  Loader2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useUser, useDoc, useFirestore } from "@/firebase";
import { doc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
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

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com"];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

export default function InternalBriefingRoom() {
  const { meetingId } = useParams();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [message, setMessage] = useState("");
  const [chatMessages, setChatMessages] = useState([
    { id: 1, sender: "Command HQ", text: "Secure link established. Waiting for other citizens to join the briefing signal.", time: "Just now" }
  ]);

  const [settings, setSettings] = useState({
    hdVideo: true,
    noiseSuppression: true,
    backgroundBlur: false,
    autoGainControl: true,
  });

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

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
      toast({ title: "Signal Established", description: "Camera and Microphone are now active." });
    } catch (error) {
      console.error('Error accessing media devices:', error);
      setHasCameraPermission(false);
      setIsMuted(true);
      setIsVideoOff(true);
      toast({
        variant: 'destructive',
        title: 'Media Access Deferred',
        description: 'Please enable camera and microphone permissions in your browser to broadcast your signal.',
      });
    }
  };

  useEffect(() => {
    if (user) {
      initMedia();
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [user]);

  const toggleMute = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    } else if (hasCameraPermission === false) {
      initMedia();
    }
  };

  const toggleVideo = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      }
    } else if (hasCameraPermission === false) {
      initMedia();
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
        toast({ title: "Screen Sharing Active", description: "Your terminal output is being broadcast." });
        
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
    toast({ title: "Signal Terminated", description: "You have left the briefing room." });
    router.push('/dashboard/meetings');
  };

  const copyInviteLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: "Invite Link Copied", description: "Encrypted coordinates saved to clipboard." });
  };

  const currentDisplayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";
  const currentPhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/200/200`;
  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber) || checkIsAdmin(profile?.email, profile?.phoneNumber);

  return (
    <div className="fixed inset-0 z-[100] bg-[#020617] flex flex-col animate-fade-in overflow-hidden font-body">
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
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Link</span>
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
                  <DialogDescription className="text-slate-400 uppercase tracking-widest text-[10px] font-bold">Configure briefing parameters.</DialogDescription>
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
                  <Info className="h-4 w-4 text-primary" /> Room Information
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-2xl h-11 font-bold text-xs gap-3 focus:bg-white/5" onClick={copyInviteLink}>
                  <Link2 className="h-4 w-4 text-primary" /> Copy Secure Link
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-white/5 mx-2" />
                <DropdownMenuItem className="rounded-2xl h-11 font-bold text-xs gap-3 text-red-500 focus:bg-red-500/10 focus:text-red-500" onClick={() => toast({ variant: "destructive", title: "Interference Reported" })}>
                  <AlertOctagon className="h-4 w-4" /> Report Interference
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden p-8 gap-8">
        <div className="flex-1 relative">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full auto-rows-fr">
            <Card className={cn(
              "relative bg-slate-900 border-none rounded-[2.5rem] overflow-hidden group shadow-2xl transition-all duration-500",
              (!isMuted && !isVideoOff && hasCameraPermission) ? "ring-2 ring-primary/20" : "ring-1 ring-white/5",
              isHandRaised && "ring-4 ring-yellow-500/50"
            )}>
              <div className="absolute inset-0 bg-[#0f172a]" />
              <video 
                ref={videoRef} 
                className={cn(
                  "w-full h-full object-cover transition-all duration-700 relative z-10",
                  (isVideoOff || !hasCameraPermission) ? "opacity-0 scale-95" : "opacity-100 scale-100"
                )} 
                autoPlay 
                muted 
                playsInline
              />
              
              {(isVideoOff || !hasCameraPermission) && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-br from-[#0f172a] to-[#020617]">
                  <Avatar className="h-32 w-32 ring-8 ring-primary/10 shadow-[0_0_50px_rgba(67,85,184,0.3)]">
                    <AvatarImage src={currentPhoto} />
                    <AvatarFallback className="bg-primary text-white text-4xl font-black">{currentDisplayName[0]}</AvatarFallback>
                  </Avatar>
                  <span className="mt-6 text-[10px] font-black text-white uppercase tracking-[0.4em] opacity-30">
                    {!hasCameraPermission ? 'Permissions Deferred' : 'Camera Offline'}
                  </span>
                  {!hasCameraPermission && (
                    <Button variant="outline" size="sm" onClick={initMedia} className="mt-4 border-white/10 text-white hover:bg-white/5">
                      Enable Camera
                    </Button>
                  )}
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

            <Card className="relative bg-[#0f172a] border-2 border-dashed border-white/5 rounded-[2.5rem] overflow-hidden flex flex-col items-center justify-center space-y-6">
              <div className="h-24 w-24 rounded-full bg-white/5 flex items-center justify-center animate-pulse">
                <Signal className="h-10 w-10 text-white/20" />
              </div>
              <div className="text-center space-y-2">
                <h4 className="text-white font-black uppercase italic tracking-tight">Scanning Sector...</h4>
                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em]">Waiting for real citizens to join the link</p>
              </div>
            </Card>
          </div>
        </div>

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
                        <span className="text-[10px] font-black text-white uppercase">{currentDisplayName} (You)</span>
                        <span className="text-[8px] font-bold text-primary uppercase tracking-widest">{isAdmin ? 'High Command' : 'Citizen'}</span>
                      </div>
                    </div>
                    <Badge className="bg-primary text-white text-[8px] px-2 py-0 uppercase">Host</Badge>
                  </div>
                  <div className="py-10 text-center space-y-4 opacity-20">
                    <UsersIcon className="h-10 w-10 mx-auto text-white" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-white">No other personnel on link</p>
                  </div>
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

      <footer className="h-28 bg-[#0f172a]/95 backdrop-blur-3xl border-t border-white/5 flex items-center justify-between px-12 relative z-50">
        <div className="flex items-center gap-6">
           <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-white/5 border border-white/10 p-1">
                <Avatar className="h-full w-full rounded-xl">
                  <AvatarImage src={currentPhoto} />
                  <AvatarFallback className="bg-primary text-white font-black text-xs">{currentDisplayName[0]}</AvatarFallback>
                </Avatar>
              </div>
              <div className="hidden xl:flex flex-col leading-none">
                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-primary mb-1">Authenticated Citizen</span>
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
            <Button variant="ghost" size="icon" onClick={toggleScreenShare} className={cn("h-14 w-14 rounded-2xl transition-all", isScreenSharing ? 'bg-primary text-white' : 'bg-white/5 text-white')}>
              <Monitor className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => { setShowParticipants(!showParticipants); setShowChat(false); }} className={cn("h-14 w-14 rounded-2xl transition-all", showParticipants ? 'bg-primary text-white' : 'bg-white/5 text-white')}>
              <UsersIcon className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => { setShowChat(!showChat); setShowParticipants(false); }} className={cn("h-14 w-14 rounded-2xl transition-all", showChat ? 'bg-primary text-white' : 'bg-white/5 text-white')}>
              <MessageSquare className="h-6 w-6" />
            </Button>
          </div>
          
          <Separator orientation="vertical" className="h-10 bg-white/10 mx-2" />
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleHandRaise} className={cn("h-14 w-14 rounded-2xl transition-all", isHandRaised ? 'bg-yellow-500 text-black' : 'bg-white/5 text-white')}>
              <Hand className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => sendReaction('Approval')} className="h-14 w-14 rounded-2xl bg-white/5 text-white hover:bg-white/10">
              <Smile className="h-6 w-6 opacity-40 hover:opacity-100 transition-opacity" />
            </Button>
          </div>
        </div>

        <Button 
          onClick={handleLeave}
          className="bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest text-[9px] h-16 px-12 rounded-[1.5rem] flex items-center gap-3 shadow-2xl shadow-red-600/30 border-b-4 border-red-800 active:border-b-0 active:translate-y-1 transition-all"
        >
          <PhoneOff className="h-5 w-5" /> Terminate
        </Button>
      </footer>
    </div>
  );
}
