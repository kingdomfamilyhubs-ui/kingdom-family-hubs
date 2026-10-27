
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  Users, 
  MessageSquare, 
  Heart, 
  ShieldAlert, 
  Loader2, 
  Radio,
  Zap,
  MoreVertical,
  X,
  Volume2,
  VolumeX,
  Maximize
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { doc, collection, query, orderBy, limit } from "firebase/firestore";
import { getEmbedUrl, joinLiveSession, leaveLiveSession, sendLiveReaction } from "@/lib/live";
import { LiveChat } from "@/components/live/LiveChat";
import { Participants } from "@/components/live/Participants";
import { Reactions } from "@/components/live/Reactions";
import { RaiseHand } from "@/components/live/RaiseHand";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/**
 * Sovereign Watch Room Terminal
 * Re-engineered for high-fidelity Kingdom synchronization.
 */
export default function WatchRoom() {
  const { sessionId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const [activeTab, setActiveTab] = useState("chat");
  const [isJoined, setIsJoined] = useState(false);
  const [showInteraction, setShowInteraction] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const videoContainerRef = useRef<HTMLDivElement>(null);

  const sessionRef = useMemoFirebase(() => 
    sessionId ? doc(firestore, "liveSessions", sessionId as string) : null,
    [firestore, sessionId]
  );
  const { data: session, isLoading } = useDoc(sessionRef);

  useEffect(() => {
    if (session?.status === "LIVE" && user && !isJoined) {
      joinLiveSession(firestore, sessionId as string, user.uid, user.displayName || "Citizen");
      setIsJoined(true);
    }
    return () => {
      if (sessionId && user && isJoined) {
        leaveLiveSession(firestore, sessionId as string, user.uid);
      }
    };
  }, [session?.status, user, firestore, sessionId, isJoined]);

  const toggleFullScreen = () => {
    if (!videoContainerRef.current) return;
    if (!document.fullscreenElement) {
      videoContainerRef.current.requestFullscreen().catch(() => {
        // Fallback for hardware interference
      });
    } else {
      document.exitFullscreen();
    }
  };

  const dispatchReaction = (emoji: string) => {
    if (sessionId) sendLiveReaction(firestore, sessionId as string, emoji);
  };

  if (isLoading) return <div className="h-full flex items-center justify-center py-40"><Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" /></div>;

  if (!session || session.status === "ENDED") return (
    <div className="flex flex-col items-center justify-center py-40 gap-6 text-center">
       <div className="h-20 w-20 rounded-[2.5rem] bg-slate-50 flex items-center justify-center border-2 border-dashed border-slate-200">
         <Radio className="h-10 w-10 text-slate-200" />
       </div>
       <h3 className="text-2xl font-black uppercase italic text-slate-900">Broadcast Signal Lost</h3>
       <p className="text-slate-500 italic max-w-sm">"This session has concluded or been terminated by the host."</p>
       <Button onClick={() => router.push('/dashboard/live')} variant="ghost" className="uppercase text-[10px] font-black">Back to Feed</Button>
    </div>
  );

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
            <div className="flex flex-col min-w-0">
               <h2 className="text-sm md:text-base font-black uppercase italic tracking-tighter truncate max-w-[200px] md:max-w-[400px]">
                 <AutoTranslate>{session.title}</AutoTranslate>
               </h2>
               <div className="flex items-center gap-2">
                 <div className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
                 <span className="text-[7px] font-black uppercase text-white/40 tracking-[0.2em]">{session.hostName}</span>
               </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge className="bg-red-600 text-white border-none text-[8px] font-black uppercase animate-pulse px-3 py-1 rounded-full shadow-lg">LIVE</Badge>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10 text-[9px] font-black">
              <Users className="h-3 w-3 text-primary" />
              {session.viewerCount || 0}
            </div>
          </div>
        </div>

        {/* THEATER SURFACE */}
        <div ref={videoContainerRef} className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
          <div className="w-full aspect-video relative z-10">
            {/* INTERACTION OVERLAYS */}
            <Reactions sessionId={session.id} />
            <div className="absolute inset-0 z-20 bg-transparent cursor-default" />
            
            <iframe
              src={getEmbedUrl(session.externalUrl)}
              className="w-full h-full border-none pointer-events-none"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
          
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(250,204,21,0.05)_0%,transparent_70%)] pointer-events-none" />
        </div>

        {/* BOTTOM QUICK CONTROLS */}
        <div className="h-20 flex items-center justify-between px-6 bg-black/40 backdrop-blur-md border-t border-white/5 shrink-0 z-30">
          <div className="flex items-center gap-3">
             <RaiseHand sessionId={session.id} />
             <Button variant="ghost" size="icon" onClick={() => setIsMuted(!isMuted)} className="h-10 w-10 text-white/40 hover:text-white">
                {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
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

          <Button onClick={toggleFullScreen} variant="ghost" size="icon" className="h-10 w-10 text-white/40 hover:text-white hidden sm:flex">
             <Maximize className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* INTERACTION SIDEBAR */}
      <div className={cn(
        "w-full lg:w-[400px] flex flex-col bg-white shrink-0 transition-all duration-500 relative z-40 shadow-2xl",
        showInteraction ? "translate-x-0" : "translate-x-full lg:translate-x-0 lg:w-0"
      )}>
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
              <LiveChat sessionId={session.id} />
            </TabsContent>
            <TabsContent value="presence" className="m-0 h-full">
              <Participants sessionId={session.id} hostId={session.hostId} />
            </TabsContent>
          </div>
        </Tabs>
      </div>

    </div>
  );
}
