"use client";

import React, { useState, useEffect, useRef } from "react";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { createLiveSession, endLiveSession } from "@/lib/live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { LiveKitPlayer } from "@/components/live/LiveKitPlayer";

/**
 * Institutional Live Studio Terminal (V2 - LiveKit Ready)
 * Authorized environment for high-fidelity broadcasts.
 * UPDATED: Optimized with non-blocking signal ignition.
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
  const [token, setToken] = useState<string | null>(null);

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
      
      // 1. Fetch secure LiveKit token
      const res = await fetch(`/api/livekit/token?room=${id}&username=${encodeURIComponent(profile?.fullName || user.displayName || "Admin")}`);
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);
      
      // 2. Establish Firestore session (Non-Blocking Ignition)
      createLiveSession(firestore, id, {
        hostId: user.uid,
        hostName: profile?.fullName || user.displayName || "Admin",
        title: title,
        status: "LIVE",
        targetNetwork: "GLOBAL"
      });

      setToken(data.token);
      setSessionId(id);
      setIsLive(true);
      toast({ title: "Broadcast Active" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Launch Failed", description: e.message });
    } finally {
      setStarting(false);
    }
  };

  const handleEnd = () => {
    if (sessionId && firestore) {
      endLiveSession(firestore, sessionId);
      setIsLive(false);
      setSessionId(null);
      setToken(null);
      toast({ title: "Signal Terminated" });
    }
  };

  if (!isAdmin) return <div className="p-20 text-center uppercase font-black opacity-20">Unauthorized Access</div>;

  return (
    <div className="flex flex-col lg:flex-row bg-white -m-6 md:-m-12 lg:-m-16 h-[calc(100vh-64px)] md:h-[calc(94vh-80px)] animate-fade-in overflow-hidden relative z-10">
      
      <div className="flex-1 flex flex-col bg-[#0b0e14] text-white overflow-hidden relative border-r border-white/5">
        
        <div className="h-16 flex items-center justify-between px-6 border-b border-white/5 shrink-0 bg-black/40 backdrop-blur-md z-30">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full text-white/40 hover:text-white">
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

        <div className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
          <div className="w-full h-full relative z-10">
            {isLive && sessionId && <Reactions sessionId={sessionId} />}
            
            {!isLive ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center space-y-8 z-30">
                 <div className="h-24 w-24 rounded-[2.5rem] bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl relative">
                    <MonitorPlay className="h-10 w-10 text-primary" />
                 </div>
                 <div className="space-y-4 max-w-sm">
                    <h3 className="text-3xl font-black uppercase italic leading-none">Initialize Briefing</h3>
                    <div className="space-y-2 text-left">
                       <Label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.4em]">Briefing Title</Label>
                       <Input 
                        value={title} 
                        onChange={e => setTitle(e.target.value)}
                        className="h-14 bg-white/5 border-white/10 text-center font-black uppercase italic text-lg rounded-2xl text-white"
                        placeholder="Briefing Title..."
                      />
                    </div>
                    <Button 
                      onClick={handleGoLive} 
                      disabled={starting}
                      className="w-full h-16 bg-primary text-white rounded-full font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105"
                    >
                      {starting ? <Loader2 className="h-5 w-5 animate-spin mr-3" /> : <Play className="h-5 w-5 mr-3" />}
                      Ignite Global Signal
                    </Button>
                 </div>
              </div>
            ) : token ? (
              <LiveKitPlayer token={token} onDisconnected={handleEnd} />
            ) : (
              <div className="flex flex-col items-center justify-center h-full">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </div>
            )}
          </div>
        </div>

        {isLive && (
          <div className="h-20 flex items-center justify-center px-6 bg-black/40 backdrop-blur-md border-t border-white/5 shrink-0 z-30">
            <Button 
              onClick={handleEnd}
              className="h-14 px-10 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black uppercase italic text-xs shadow-2xl transition-all active:scale-95"
            >
              <PhoneOff className="h-5 w-5 mr-3" /> Terminate Signal
            </Button>
          </div>
        )}
      </div>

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
                   <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed text-slate-900">Intelligence signal idle.</p>
                </div>
              )}
            </TabsContent>
            <TabsContent value="presence" className="m-0 h-full">
              {isLive && sessionId ? (
                <Participants sessionId={sessionId} hostId={user?.uid || ""} />
              ) : (
                <div className="flex flex-col items-center justify-center h-full p-10 text-center opacity-20">
                   <Users className="h-12 w-12 mb-4" />
                   <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed text-slate-900">Personnel roster clear.</p>
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </div>

    </div>
  );
}
