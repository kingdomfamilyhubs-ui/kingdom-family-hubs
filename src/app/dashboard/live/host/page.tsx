"use client";

import React, { useState, useEffect, useRef } from "react";
import { useUser, useFirestore } from "@/firebase";
import { createLiveSession, endLiveSession } from "@/lib/live";
import { startLocalStream } from "@/lib/webrtc";
import { LivePlayer } from "@/components/live/LivePlayer";
import { LiveChat } from "@/components/live/LiveChat";
import { Participants } from "@/components/live/Participants";
import { Reactions } from "@/components/live/Reactions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Radio, 
  Mic, 
  MicOff, 
  Video as VideoIcon, 
  VideoOff, 
  PhoneOff, 
  Play, 
  Loader2, 
  Settings,
  Shield,
  MonitorPlay
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

export default function HostControlPanel() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isLive, setIsLive] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [title, setTitle] = useState("GIFGC Global Briefing");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [starting, setStarting] = useState(false);

  const initHost = async () => {
    try {
      const localStream = await startLocalStream();
      setStream(localStream);
    } catch (e) {
      toast({ variant: "destructive", title: "Hardware Error", description: "Camera/Mic access is required to host." });
    }
  };

  useEffect(() => {
    initHost();
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  }, []);

  const handleGoLive = async () => {
    if (!user || !title.trim()) return;
    setStarting(true);
    try {
      const id = await createLiveSession(firestore, user.uid, user.displayName || "Commander", title);
      setSessionId(id);
      setIsLive(true);
      toast({ title: "Broadcast Active", description: "Your signal is now live on the global grid." });
    } catch (e) {
      toast({ variant: "destructive", title: "Launch Failed" });
    } finally {
      setStarting(false);
    }
  };

  const handleEndSession = async () => {
    if (sessionId) {
      await endLiveSession(firestore, sessionId);
      toast({ title: "Signal Terminated" });
      router.push("/dashboard");
    }
  };

  const toggleMic = () => {
    if (stream) {
      const track = stream.getAudioTracks()[0];
      if (track) {
        track.enabled = !track.enabled;
        setIsMuted(!track.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (stream) {
      const track = stream.getVideoTracks()[0];
      if (track) {
        track.enabled = !track.enabled;
        setIsVideoOff(!track.enabled);
      }
    }
  };

  return (
    <div className="max-w-full h-[calc(100vh-140px)] flex flex-col gap-8 animate-fade-in">
      <header className="flex items-center justify-between px-2">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg">
            <MonitorPlay className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-3xl font-black uppercase italic tracking-tighter">Host Terminal</h2>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Institutional Broadcast Oversight</p>
          </div>
        </div>

        {!isLive && (
          <div className="flex items-center gap-4">
            <Input 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              placeholder="Briefing Title..." 
              className="h-14 w-80 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm"
            />
            <Button 
              onClick={handleGoLive} 
              disabled={starting}
              className="h-14 px-10 bg-primary text-white font-black uppercase text-xs rounded-2xl shadow-2xl"
            >
              {starting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Play className="h-4 w-4 mr-2" />}
              Go Live
            </Button>
          </div>
        )}

        {isLive && (
          <Button 
            onClick={handleEndSession}
            className="h-14 px-10 bg-red-600 hover:bg-red-700 text-white font-black uppercase text-xs rounded-2xl shadow-2xl"
          >
            <PhoneOff className="h-4 w-4 mr-2" />
            Terminate Signal
          </Button>
        )}
      </header>

      <div className="flex-1 flex gap-8 overflow-hidden">
        <div className="flex-1 relative">
          <LivePlayer stream={stream} isMuted={true} isMirror={true} className="h-full" />
          {isLive && sessionId && <Reactions sessionId={sessionId} />}
          
          <div className="absolute bottom-10 right-10 flex items-center gap-3 bg-black/40 backdrop-blur-2xl p-2 rounded-2xl border border-white/10 pointer-events-auto">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleMic}
              className={cn("h-14 w-14 rounded-xl", isMuted ? 'bg-red-500/20 text-red-500' : 'bg-white/5 text-white')}
            >
              {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleVideo}
              className={cn("h-14 w-14 rounded-xl", isVideoOff ? 'bg-red-500/20 text-red-500' : 'bg-white/5 text-white')}
            >
              {isVideoOff ? <VideoOff className="h-6 w-6" /> : <VideoIcon className="h-6 w-6" />}
            </Button>
            <Button variant="ghost" size="icon" className="h-14 w-14 rounded-xl bg-white/5 text-white">
              <Settings className="h-6 w-6" />
            </Button>
          </div>

          <div className="absolute top-10 left-10 flex items-center gap-3 px-6 py-3 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full">
            <Shield className="h-5 w-5 text-primary" />
            <span className="text-[11px] font-black uppercase text-white tracking-[0.3em]">Command Authorization: ACTIVE</span>
          </div>
        </div>

        <div className="w-[400px] flex flex-col gap-8">
          <div className="h-1/2">
            {isLive && sessionId ? <LiveChat sessionId={sessionId} /> : <div className="h-full bg-slate-100 rounded-[2rem] border-2 border-dashed border-slate-200 flex items-center justify-center p-10 text-center text-[10px] font-black uppercase text-slate-400">Awaiting Signal Activation</div>}
          </div>
          <div className="h-1/2">
            {isLive && sessionId ? <Participants sessionId={sessionId} hostId={user?.uid || ""} /> : <div className="h-full bg-slate-100 rounded-[2rem] border-2 border-dashed border-slate-200 flex items-center justify-center p-10 text-center text-[10px] font-black uppercase text-slate-400">Personnel Scan Off-line</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
