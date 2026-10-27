
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { createLiveSession, endLiveSession, getEmbedUrl, sendLiveReaction } from "@/lib/live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Play, 
  Loader2, 
  MonitorPlay, 
  Signal, 
  Mic, 
  MicOff, 
  Video as VideoIcon, 
  VideoOff, 
  PhoneOff,
  ShieldCheck,
  Radio,
  ChevronLeft,
  Users,
  MessageSquare,
  Zap,
  Globe,
  Wifi
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { collection, doc, serverTimestamp } from "firebase/firestore";
import { cn } from "@/lib/utils";
import { LiveChat } from "@/components/live/LiveChat";
import { Participants } from "@/components/live/Participants";
import { Reactions } from "@/components/live/Reactions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/**
 * Institutional Live Studio Terminal
 * Authorized environment for high-fidelity broadcasts.
 */
export default function LiveStudioTerminal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isLive, setIsLive] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [title, setTitle] = useState("Corporate Briefing");
  const [starting, setStarting] = useState(false);
  const [activeTab, setActiveTab] = useState("chat");
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const isAdmin = profile?.roleId === "Admin" || profile?.roleId === "High Command" || user?.email?.toLowerCase() === "kingdomfamilyhubs@gmail.com";

  const handleGoLive = async () => {
    if (!user || !title.trim() || !firestore) return;
    setStarting(true);
    try {
      const id = doc(collection(firestore, "liveSessions")).id;
      await createLiveSession(firestore, id, {
        hostId: user.uid,
        hostName: profile?.fullName || user.displayName || "Admin",
        title: title,
        status: "LIVE",
        targetNetwork: "GLOBAL"
      });
      setSessionId(id);
      setIsLive(true);
      toast({ title: "Broadcast Active" });
    } catch (e) {
      toast({ variant: "destructive", title: "Launch Failed" });
    } finally {
      setStarting(false);
    }
  };

  const handleEnd = async () => {
    if (sessionId && firestore) {
      await endLiveSession(firestore, sessionId);
      setIsLive(false);
      setSessionId(null);
      toast({ title: "Signal Terminated" });
    }
  };

  const dispatchReaction = (emoji: string) => {
    if (sessionId && firestore) sendLiveReaction(firestore, sessionId, emoji);
  };

  if (!isAdmin) return <div className="p-20 text-center uppercase font-black opacity-20">Unauthorized Access</div>;

  return (
    <div className="flex flex-col lg:flex-row bg-white -m-6 md:-m-12 lg:-m-16 h-[calc(100vh-64px)] md:h-[calc(94vh-80px)] animate-fade-in overflow-hidden relative z-10">
      
      {/* PRIMARY BROADCAST SECTOR */}
      <div className="flex-1 flex flex-col bg-[#0b0e14] text-white overflow-hidden relative border-r border-white/5">
        
        {/* TOP COMMAND BAR */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-white/5 shrink-0 bg-black/40 backdrop-blur-md z-30">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full text-white/60 hover:text-white">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div className="flex flex-col">
               <h2 className="text-sm font-black uppercase italic tracking-tighter text-white">Broadcast Studio</h2>
               <span className="text-[7px] font-black text-primary uppercase tracking-[0.4em]">ADMIN TERMINAL</span>
            </div>
          </div>
          {isLive && (
            <div className="flex items-center gap-3">
              <Badge className="bg-red-600 text-white border-none text-[8px] font-black uppercase animate-pulse px-3 py-1 rounded-full shadow-lg">ON AIR</Badge>
              <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10 text-[9px] font-black">
                <Wifi className="h-3 w-3 text-emerald-500" />
                SIGNAL ACTIVE
              </div>
            </div>
          )}
        </div>

        {/* PRODUCTION SURFACE */}
        <div className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
          <div className="w-full aspect-video relative z-10">
            {isLive && sessionId && <Reactions sessionId={sessionId} />}
            
            {!isLive ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center space-y-8 z-30">
                 <div className="h-24 w-24 rounded-[2.5rem] bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl relative">
                    <MonitorPlay className="h-10 w-10 text-primary" />
                 </div>
                 <div className="space-y-4 max-w-sm">
                    <h3 className="text-3xl font-black uppercase italic leading-none">Initialize <br /> Briefing</h3>
                    <div className="space-y-2 text-left">
                       <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Briefing Title</Label>
                       <Input 
                        value={title} 
                        onChange={e => setTitle(e.target.value)}
                        className="h-14 bg-white/5 border-white/10 text-center font-black uppercase italic text-lg rounded-2xl"
                        placeholder="Briefing Title..."
                      />
                    </div>
                    <Button 
                      onClick={handleGoLive} 
                      disabled={starting}
                      className="w-full h-16 bg-primary text-white rounded-2xl font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105"
                    >
                      {starting ? <Loader2 className="h-5 w-5 animate-spin mr-3" /> : <Play className="h-5 w-5 mr-3" />}
                      Ignite Global Signal
                    </Button>
                 </div>
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40">
                 <div className="text-center space-y-4">
                    <p className="text-[10px] font-black uppercase text-primary tracking-[0.6em] animate-pulse">Broadcasting Impartation</p>
                    <h4 className="text-2xl font-black uppercase italic">{title}</h4>
                 </div>
              </div>
            )}
          </div>
          
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(250,204,21,0.05)_0%,transparent_70%)] pointer-events-none" />
        </div>

        {/* BOTTOM QUICK CONTROLS */}
        <div className="h-20 flex items-center justify-between px-6 bg-black/40 backdrop-blur-md border-t border-white/5 shrink-0 z-30">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setIsMuted(!isMuted)} className={cn("h-12 w-12 rounded-2xl transition-all", isMuted ? "bg-red-500/20 text-red-500" : "bg-white/5 text-white")}>
              {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setIsVideoOff(!isVideoOff)} className={cn("h-12 w-12 rounded-2xl transition-all", isVideoOff ? "bg-red-500/20 text-red-500" : "bg-white/5 text-white")}>
              {isVideoOff ? <VideoOff className="h-5 w-5" /> : <VideoIcon className="h-5 w-5" />}
            </Button>
          </div>

          {/* REACTION DOCK */}
          <div className="flex items-center gap-2 bg-white/5 p-1 rounded-2xl border border-white/10">
             {["❤️", "🔥", "🙌", "🙏", "😮"].map(emoji => (
               <button 
                key={emoji} 
                onClick={() => dispatchReaction(emoji)}
                className="h-10 w-10 rounded-xl hover:bg-white/10 transition-all text-xl active:scale-125"
               >
                 {emoji}
               </button>
             ))}
          </div>
          
          {isLive ? (
            <Button 
              onClick={handleEnd}
              className="h-14 px-10 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black uppercase italic text-xs shadow-2xl transition-all active:scale-95"
            >
              <PhoneOff className="h-5 w-5 mr-3" /> Terminate Signal
            </Button>
          ) : <div className="w-[180px]" />}
        </div>
      </div>

      {/* INTERACTION SIDEBAR */}
      <div className="w-full lg:w-[400px] flex flex-col bg-white shrink-0 relative z-40 shadow-2xl">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <TabsList className="h-16 bg-slate-50 w-full rounded-none p-1 flex border-b border-slate-100 shrink-0">
            <TabsTrigger value="chat" className="flex-1 rounded-xl h-full data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-primary text-[10px] font-black uppercase text-slate-400 gap-2">
              <MessageSquare className="h-4 w-4" /> Chat
            </TabsTrigger>
            <TabsTrigger value="presence" className="flex-1 rounded-xl h-full data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-primary text-[10px] font-black uppercase text-slate-400 gap-2">
              <Users className="h-4 w-4" /> Personnel
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-hidden relative">
            <TabsContent value="chat" className="m-0 h-full">
              {isLive && sessionId ? (
                <LiveChat sessionId={sessionId} isHost={true} />
              ) : (
                <div className="flex flex-col items-center justify-center h-full p-10 text-center opacity-20">
                   <MessageSquare className="h-12 w-12 mb-4" />
                   <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">Intelligence signal idle. Start broadcast to initialize chat.</p>
                </div>
              )}
            </TabsContent>
            <TabsContent value="presence" className="m-0 h-full">
              {isLive && sessionId ? (
                <Participants sessionId={sessionId} hostId={user?.uid || ""} />
              ) : (
                <div className="flex flex-col items-center justify-center h-full p-10 text-center opacity-20">
                   <Users className="h-12 w-12 mb-4" />
                   <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">Personnel roster clear. Initialize signal to detect citizens.</p>
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </div>

    </div>
  );
}
