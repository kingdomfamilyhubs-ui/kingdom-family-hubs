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
  Maximize,
  Wifi
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { doc, collection, query, orderBy, limit } from "firebase/firestore";
import { joinLiveSession, leaveLiveSession, sendLiveReaction } from "@/lib/live";
import { LiveChat } from "@/components/live/LiveChat";
import { Participants } from "@/components/live/Participants";
import { Reactions } from "@/components/live/Reactions";
import { RaiseHand } from "@/components/live/RaiseHand";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LiveKitPlayer } from "@/components/live/LiveKitPlayer";

/**
 * Sovereign Watch Room Terminal (V2 - LiveKit Ready)
 */
export default function WatchRoom() {
  const { sessionId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const [activeTab, setActiveTab] = useState("chat");
  const [isJoined, setIsJoined] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  const sessionRef = useMemoFirebase(() => 
    sessionId ? doc(firestore, "liveSessions", sessionId as string) : null,
    [firestore, sessionId]
  );
  const { data: session, isLoading } = useDoc(sessionRef);

  useEffect(() => {
    if (session?.status === "LIVE" && user && !isJoined) {
      const initWatcher = async () => {
        try {
          const res = await fetch(`/api/livekit/token?room=${sessionId}&username=${encodeURIComponent(user.displayName || "Citizen")}`);
          const data = await res.json();
          if (data.token) {
            setToken(data.token);
            joinLiveSession(firestore, sessionId as string, user.uid, user.displayName || "Citizen");
            setIsJoined(true);
          }
        } catch (e) {
          console.error("Failed to establish watcher signal.");
        }
      };
      initWatcher();
    }
    return () => {
      if (sessionId && user && isJoined) {
        leaveLiveSession(firestore, sessionId as string, user.uid);
      }
    };
  }, [session?.status, user, firestore, sessionId, isJoined]);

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
       <p className="text-slate-500 italic max-w-sm">This session has concluded.</p>
       <Button onClick={() => router.push('/dashboard/live')} variant="ghost" className="uppercase text-[10px] font-black">Back to Feed</Button>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row bg-white -m-6 md:-m-12 lg:-m-16 h-[calc(100vh-64px)] md:h-[calc(94vh-80px)] animate-fade-in overflow-hidden relative z-10">
      
      <div className="flex-1 flex flex-col bg-[#0b0e14] text-white overflow-hidden relative border-r border-white/5">
        
        <div className="h-16 flex items-center justify-between px-6 border-b border-white/5 shrink-0 bg-black/40 backdrop-blur-md z-30">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full text-white/60 hover:text-white">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div className="flex flex-col min-w-0">
               <h2 className="text-sm md:text-base font-black uppercase italic tracking-tighter truncate text-white">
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

        <div className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
          <div className="w-full h-full relative z-10">
            <Reactions sessionId={session.id} />
            {token ? (
              <LiveKitPlayer token={token} onDisconnected={() => router.back()} />
            ) : (
              <div className="flex flex-col items-center justify-center h-full">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-4">Synchronizing Signal...</p>
              </div>
            )}
          </div>
        </div>

        <div className="h-20 flex items-center justify-between px-6 bg-black/40 backdrop-blur-md border-t border-white/5 shrink-0 z-30">
          <div className="flex items-center gap-3">
             <RaiseHand sessionId={session.id} />
          </div>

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

          <div className="w-[100px]" />
        </div>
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
