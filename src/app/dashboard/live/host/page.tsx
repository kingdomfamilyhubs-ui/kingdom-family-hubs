"use client";

import React, { useState, useEffect } from "react";
import { useUser, useFirestore } from "@/firebase";
import { createLiveSession, endLiveSession } from "@/lib/live";
import { startLocalStream } from "@/lib/webrtc";
import { LivePlayer } from "@/components/live/LivePlayer";
import { LiveChat } from "@/components/live/LiveChat";
import { Participants } from "@/components/live/Participants";
import { Reactions } from "@/components/live/Reactions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Mic, 
  MicOff, 
  Video as VideoIcon, 
  VideoOff, 
  PhoneOff, 
  Play, 
  Loader2, 
  Settings,
  Shield,
  MonitorPlay,
  Signal
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { collection, doc, getDocs } from "firebase/firestore";
import { sendNotification } from "@/lib/notifications";
import { motion } from "framer-motion";

export default function HostControlPanel() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isLive, setIsLive] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [title, setTitle] = useState("Instructional Webinar");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [starting, setStarting] = useState(false);

  const initHost = async () => {
    try {
      const localStream = await startLocalStream();
      setStream(localStream);
    } catch (e) {
      toast({ 
        variant: "destructive", 
        title: "Hardware Error", 
        description: "Camera and Microphone access are mandatory for institutional broadcasts." 
      });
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
      const id = doc(collection(firestore, "liveSessions")).id;
      await createLiveSession(firestore, id, {
        hostId: user.uid,
        hostName: user.displayName || "Joseph Tryson",
        title: title
      });
      setSessionId(id);
      setIsLive(true);

      // Notify all citizens about the new live teaching signal
      const profilesSnap = await getDocs(collection(firestore, "profiles"));
      profilesSnap.forEach(profileDoc => {
        sendNotification(firestore, profileDoc.id, {
          title: "Live Teaching Started",
          message: `${user.displayName || 'A leader'} is now live: ${title}. Join the webinar terminal to receive impartation.`,
          type: "ANNOUNCEMENT"
        });
      });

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
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-full h-[calc(100vh-140px)] flex flex-col gap-8 animate-fade-in"
    >
      <header className="shrink-0 space-y-4 px-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg shrink-0">
              <MonitorPlay className="h-6 w-6" />
            </div>
            <div className="space-y-1 min-w-0">
              <h2 className="text-3xl font-black uppercase italic tracking-tighter truncate">Webinar Terminal</h2>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Institutional Teaching Oversight</p>
            </div>
          </div>

          {!isLive ? (
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
              <Input 
                value={title} 
                onChange={e => setTitle(e.target.value)} 
                placeholder="Session Title..." 
                className="h-14 w-full md:w-80 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm"
              />
              <Button 
                onClick={handleGoLive} 
                disabled={starting}
                className="h-14 px-10 bg-primary text-white font-black uppercase text-xs rounded-2xl shadow-2xl w-full sm:w-auto"
              >
                {starting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Play className="h-4 w-4 mr-2" />}
                Dispatch Live Teaching
              </Button>
            </div>
          ) : (
            <Button 
              onClick={handleEndSession}
              className="h-14 px-10 bg-red-600 hover:bg-red-700 text-white font-black uppercase text-xs rounded-2xl shadow-2xl w-full md:w-auto"
            >
              <PhoneOff className="h-4 w-4 mr-2" />
              Terminate Signal
            </Button>
          )}
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row gap-8 overflow-hidden px-2">
        <div className="flex-1 relative min-h-[300px]">
          <LivePlayer stream={stream} isMuted={true} isMirror={true} className="h-full" />
          {isLive && sessionId && <Reactions sessionId={sessionId} />}
          
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 md:left-auto md:right-10 md:translate-x-0 flex items-center gap-3 bg-black/40 backdrop-blur-2xl p-2 rounded-2xl border border-white/10 pointer-events-auto z-30">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleMic}
              className={cn("h-12 w-12 md:h-14 md:w-14 rounded-xl", isMuted ? 'bg-red-500/20 text-red-500' : 'bg-white/5 text-white')}
            >
              {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
            </Button>
            <Button 
              variant="ghost" size="icon" 
              onClick={toggleVideo}
              className={cn("h-12 w-12 md:h-14 md:w-14 rounded-xl", isVideoOff ? 'bg-red-500/20 text-red-500' : 'bg-white/5 text-white')}
            >
              {isVideoOff ? <VideoOff className="h-6 w-6" /> : <VideoIcon className="h-6 w-6" />}
            </Button>
            <Button variant="ghost" size="icon" className="h-12 w-12 md:h-14 md:w-14 rounded-xl bg-white/5 text-white">
              <Settings className="h-6 w-6" />
            </Button>
          </div>

          <div className="absolute top-6 left-6 flex items-center gap-3 px-4 md:px-6 py-2 md:py-3 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full z-30">
            <Shield className="h-4 w-4 md:h-5 md:w-5 text-primary" />
            <span className="text-[9px] md:text-[11px] font-black uppercase text-white tracking-[0.3em] truncate">Command Authorization: ACTIVE</span>
          </div>
        </div>

        <div className="w-full lg:w-[400px] flex flex-col gap-8 h-full overflow-hidden">
          <div className="flex-1 min-h-[300px] overflow-hidden">
            {isLive && sessionId ? (
              <LiveChat sessionId={sessionId} />
            ) : (
              <div className="h-full bg-slate-100 rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-10 text-center gap-4">
                <Signal className="h-8 w-8 text-slate-300 animate-pulse" />
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Awaiting Signal Activation</p>
              </div>
            )}
          </div>
          <div className="h-[250px] shrink-0">
            {isLive && sessionId ? (
              <Participants sessionId={sessionId} hostId={user?.uid || ""} />
            ) : (
              <div className="h-full bg-slate-100 rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-10 text-center gap-4">
                <Shield className="h-8 w-8 text-slate-300" />
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Personnel Scan Off-line</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
