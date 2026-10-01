"use client";

import React, { useState, useEffect, useRef } from "react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { joinLiveSession, leaveLiveSession, getEmbedUrl, sendLiveReaction } from "@/lib/live";
import { LiveChat } from "@/components/live/LiveChat";
import { Participants } from "@/components/live/Participants";
import { Reactions } from "@/components/live/Reactions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Radio, 
  Loader2, 
  ChevronRight, 
  Clock,
  Zap,
  Menu,
  ChevronDown,
  BookOpen,
  ChevronLeft,
  Download,
  Maximize,
  FileText,
  Calendar,
  MessageSquare,
  Activity,
  Mic2,
  ShieldCheck,
  Crown,
  Users,
  Heart,
  Wifi,
  Flame,
  Volume2,
  Signal,
  X
} from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import SpiritLifeBible from "@/app/dashboard/bible/page";
import { useToast } from "@/hooks/use-toast";
import { AutoTranslate } from "@/components/auto-translate";
import { motion, AnimatePresence } from "framer-motion";
import { usePersistentSignal } from "@/lib/persistent-signal";

/**
 * Global Live Hub
 * Optimized for professional 16:9 grid alignment and engagement visibility.
 * Enhanced with elite "Acoustic mode" for live audio prayers.
 */
export default function GlobalLiveHub() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("chat");
  const [notes, setNotes] = useState("");
  const [isJoined, setIsJoined] = useState(false);
  const [hasStartedAcoustic, setHasStartedAcoustic] = useState(false);
  const videoContainerRef = useRef<HTMLDivElement>(null);

  const { playSignal, activeSignal, isPlaying } = usePersistentSignal();

  const sessionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), orderBy("createdAt", "desc"), limit(20)),
    [firestore]
  );
  const { data: allRawSessions, isLoading } = useCollection(sessionsQuery);

  const allSessions = (allRawSessions || [])
    .filter(s => s.targetNetwork === "GLOBAL" || s.targetNetwork === "AUDIO_IMPARTATION" || !s.targetNetwork);

  const activeSession = allSessions.find(s => s.status === "LIVE");

  useEffect(() => {
    if (activeSession && user && !isJoined) {
      joinLiveSession(firestore, activeSession.id, user.uid, user.displayName || "Citizen");
      setIsJoined(true);
      setActiveTab("chat"); // Default to chat for engagement
    }
    return () => {
      if (activeSession?.id && user && isJoined) {
        leaveLiveSession(firestore, activeSession.id, user.uid);
      }
    };
  }, [activeSession?.id, user, firestore, isJoined]);

  const toggleFullScreen = () => {
    if (!videoContainerRef.current) return;
    if (!document.fullscreenElement) {
      videoContainerRef.current.requestFullscreen().catch(() => {
        toast({ variant: "destructive", title: "Theater Protocol Blocked" });
      });
    } else {
      document.exitFullscreen();
    }
  };

  const handleHeart = async () => {
    if (!activeSession) return;
    await sendLiveReaction(firestore, activeSession.id, "❤️");
  };

  const handleConnectAcoustic = () => {
    if (!activeSession) return;
    setHasStartedAcoustic(true);
    playSignal({
      id: activeSession.id,
      url: activeSession.externalUrl,
      title: activeSession.title,
      author: activeSession.hostName || "Leadership HQ",
      type: 'AUDIO',
      targetNetwork: 'GLOBAL'
    });
  };

  const downloadNotes = () => {
    if (!notes.trim()) return;
    const element = document.createElement("a");
    const file = new Blob([notes], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${activeSession?.title || 'Live'}_Notes_${format(new Date(), 'yyyy-MM-dd')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast({ title: "Briefing Notes Exported" });
  };

  if (isLoading) return <div className="h-full flex items-center justify-center py-40"><Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" /></div>;

  const isAudioMode = activeSession?.targetNetwork === "AUDIO_IMPARTATION";
  const isAcousticPlaying = activeSession && activeSignal?.id === activeSession.id && isPlaying;

  return (
    <div className="flex flex-col lg:flex-row bg-white -m-6 md:-m-12 lg:-m-16 h-[calc(100vh-64px)] md:h-[calc(94vh-80px)] animate-fade-in overflow-hidden relative z-10">
      {/* PRIMARY BROADCAST SECTOR */}
      <div className="flex-1 flex flex-col bg-[#0b0e14] text-white overflow-hidden relative border-r border-white/5">
        <div className="h-14 md:h-16 flex items-center justify-between px-4 md:px-6 border-b border-white/5 shrink-0 bg-black/40 backdrop-blur-md z-30">
          <div className="flex items-center gap-3 md:gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')} className="h-9 w-9 text-white/40 hover:text-white hover:bg-white/5 rounded-full">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-1.5 md:p-2 rounded-xl border border-primary/20">
                {isAudioMode ? <Mic2 className="h-4 w-4 md:h-5 md:w-5 text-accent animate-pulse" /> : <Radio className="h-4 w-4 md:h-5 md:w-5 text-primary animate-pulse" />}
              </div>
              <div className="flex flex-col leading-none">
                <h2 className="text-xs md:text-sm font-black uppercase italic tracking-tight text-primary leading-none">
                  {isAudioMode ? 'Acoustic Hub' : 'Live Hub'}
                </h2>
                <span className="text-[7px] md:text-[8px] font-black uppercase text-white/40 tracking-[0.2em] mt-1">
                  {isAudioMode ? 'Audio Impartation' : 'Visual Signal'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-3">
            <Button onClick={toggleFullScreen} variant="ghost" size="icon" className="h-9 w-9 text-white/40 hover:text-white hover:bg-white/5 rounded-full hidden sm:flex">
              <Maximize className="h-4 w-4" />
            </Button>
            {activeSession && <Badge className="bg-red-600 text-white border-none text-[7px] md:text-[8px] font-black uppercase animate-pulse px-3 py-1 rounded-full shadow-lg">On Air</Badge>}
          </div>
        </div>

        <div ref={videoContainerRef} className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
          {activeSession ? (
            isAudioMode ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-10 relative">
                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(250,204,21,0.05)_0%,transparent_70%)] animate-pulse" />
                 
                 <Reactions sessionId={activeSession.id} />

                 <div className="relative z-10 flex flex-col items-center gap-10 text-center w-full max-w-2xl">
                    {!hasStartedAcoustic ? (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="space-y-8"
                      >
                         <div className="h-32 w-32 md:h-48 md:h-48 rounded-[3rem] bg-white/5 border-2 border-dashed border-white/10 flex items-center justify-center mx-auto">
                            <Volume2 className="h-12 w-12 text-slate-700" />
                         </div>
                         <div className="space-y-3">
                            <h3 className="text-2xl font-black uppercase italic">Acoustic Signal Detected</h3>
                            <p className="text-sm text-slate-500 font-medium italic">"Join the prophetic frequency to hear the impartation."</p>
                         </div>
                         <Button 
                          onClick={handleConnectAcoustic}
                          className="h-16 px-12 bg-primary text-white rounded-2xl font-black uppercase italic text-sm shadow-[0_0_40px_rgba(30,108,49,0.3)] animate-bounce"
                         >
                           Connect Signal
                         </Button>
                      </motion.div>
                    ) : (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center gap-10 w-full"
                      >
                        <div className="relative">
                           <div className="absolute inset-0 bg-primary/20 rounded-full blur-[100px] animate-pulse scale-150" />
                           <div className="absolute inset-[-20px] border-2 border-primary/20 rounded-full animate-ping opacity-20" />
                           <div className="absolute inset-[-40px] border border-primary/10 rounded-full animate-ping opacity-10 [animation-delay:0.5s]" />
                           <Avatar className="h-48 w-48 md:h-64 md:w-64 rounded-[3.5rem] border-4 border-white/5 shadow-2xl relative z-10">
                              <AvatarFallback className="bg-primary text-6xl font-black italic">{activeSession.hostName?.[0] || 'H'}</AvatarFallback>
                           </Avatar>
                        </div>

                        <div className="space-y-4">
                           <Badge variant="outline" className="border-accent/20 text-accent font-black uppercase tracking-[0.4em] text-[10px] px-6 py-2 rounded-full">
                              Live Audio Session
                           </Badge>
                           <h3 className="text-3xl md:text-6xl font-black uppercase italic leading-none tracking-tighter drop-shadow-2xl">
                              <AutoTranslate>{activeSession.title}</AutoTranslate>
                           </h3>
                           <div className="flex items-center justify-center gap-6 pt-2">
                              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                <Crown className="h-4 w-4 text-primary" />
                                <span>Mantle: {activeSession.hostName}</span>
                              </div>
                              <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                                <Users className="h-4 w-4" />
                                <span>{activeSession.viewerCount || 1} Personnel Joined</span>
                              </div>
                           </div>
                        </div>

                        <div className="flex items-center gap-1.5 h-16">
                           {[...Array(24)].map((_, i) => (
                             <motion.div 
                              key={i}
                              animate={{ height: isAcousticPlaying ? [10, 50, 20, 45, 10] : 10 }}
                              transition={{ repeat: Infinity, duration: 0.4 + Math.random() * 0.8, ease: "easeInOut" }}
                              className="w-1.5 rounded-full bg-accent/30 shadow-[0_0_10px_rgba(212,175,55,0.2)]"
                             />
                           ))}
                        </div>

                        <Button 
                          onClick={handleHeart}
                          className="h-16 w-16 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-red-500 shadow-2xl"
                        >
                          <Heart className="h-8 w-8 fill-current" />
                        </Button>
                      </motion.div>
                    )}
                 </div>
              </div>
            ) : (
              <div className="w-full aspect-video relative z-10 max-h-full">
                <div className="absolute inset-0 z-30 bg-transparent cursor-default" />
                <iframe
                  src={getEmbedUrl(activeSession.externalUrl)}
                  className="w-full h-full border-none pointer-events-none"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 space-y-4 bg-black/80 z-20 pointer-events-none backdrop-blur-[2px]">
              <Radio className="h-14 w-14 text-white/10 animate-pulse" />
              <p className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.6em] text-slate-500 italic">Global Signal Syncing • Check Schedule Below</p>
            </div>
          )}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(30,108,49,0.05)_0%,transparent_70%)] pointer-events-none" />
        </div>
      </div>

      {/* INTERACTION SIDEBAR */}
      <div className="w-full lg:w-[380px] xl:w-[440px] flex flex-col bg-white shrink-0 h-[50vh] lg:h-auto overflow-hidden shadow-2xl relative z-30">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <TabsList className="h-14 md:h-16 bg-slate-50 w-full rounded-none p-1 flex border-b border-slate-100 shrink-0">
            {[
              { id: "chat", label: "Chat", icon: MessageSquare },
              { id: "personnel", label: "Personnel", icon: Users },
              { id: "schedule", label: "Schedule", icon: Calendar },
              { id: "notes", label: "Notes", icon: FileText },
              { id: "bible", label: "Bible", icon: BookOpen }
            ].map((tab) => (
              <TabsTrigger 
                key={tab.id} 
                value={tab.id} 
                className="flex-1 rounded-xl h-full data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-primary text-[9px] font-black uppercase text-slate-400 transition-all gap-2"
              >
                <tab.icon className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="flex-1 overflow-hidden relative">
            <TabsContent value="chat" className="m-0 h-full animate-fade-in border-none p-0">
               <LiveChat sessionId={activeSession?.id || "GLOBAL_LIVE_HUB_CHANNEL"} />
            </TabsContent>

            <TabsContent value="personnel" className="m-0 h-full animate-fade-in">
               {activeSession ? (
                 <Participants sessionId={activeSession.id} hostId={activeSession.hostId || ""} />
               ) : (
                 <div className="h-full flex flex-col items-center justify-center p-10 text-center opacity-20">
                    <Users className="h-12 w-12 mb-4" />
                    <p className="text-[10px] font-black uppercase tracking-widest">Personnel Scan Offline</p>
                 </div>
               )}
            </TabsContent>
            
            <TabsContent value="schedule" className="m-0 h-full">
              <ScrollArea className="h-full">
                <div className="p-4 md:p-6 lg:p-8 space-y-6">
                  <div className="flex items-center justify-between px-2">
                     <h4 className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">Signal Roster</h4>
                     <ChevronDown className="h-4 w-4 text-slate-400" />
                  </div>
                  <div className="space-y-4">
                    {allSessions.filter(s => s.status === "SCHEDULED").map((s) => (
                      <Card key={s.id} className="rounded-2xl border border-slate-100 p-5 flex flex-col gap-4 bg-white shadow-sm hover:border-primary transition-all group">
                         <div className="flex flex-col gap-1.5">
                           <span className="text-[7px] font-black text-primary uppercase tracking-[0.2em] opacity-40">
                             {s.scheduledAt ? format(new Date(s.scheduledAt), "EEEE, MMM d").toUpperCase() : "DATE TBA"}
                           </span>
                           <h5 className="text-xs md:text-sm font-black uppercase italic text-slate-900 leading-none group-hover:text-primary transition-colors"><AutoTranslate>{s.title}</AutoTranslate></h5>
                         </div>
                         <div className="bg-slate-50 p-3 rounded-xl flex items-center justify-between group-hover:bg-primary/5 transition-colors">
                           <span className="text-[10px] font-black italic">{s.scheduledAt ? format(new Date(s.scheduledAt), "h:mm a") : "TBA"}</span>
                           <ChevronRight className="h-4 w-4 text-slate-300" />
                         </div>
                      </Card>
                    ))}
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="notes" className="m-0 h-full">
              <ScrollArea className="h-full">
                <div className="p-4 md:p-6 lg:p-8 space-y-6 md:space-y-8">
                  <div className="flex items-center justify-between px-2">
                    <h4 className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">Prophetic Briefing</h4>
                    <Button variant="ghost" onClick={downloadNotes} disabled={!notes.trim()} className="h-9 px-3 text-[8px] font-black uppercase tracking-widest gap-2 bg-slate-100 rounded-xl hover:bg-primary hover:text-white transition-all">
                       <Download className="h-3.5 w-3.5" /> Export
                    </Button>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-[2rem] border border-slate-100 shadow-inner">
                    <Textarea 
                      placeholder="Capture the word of the Lord..." 
                      className="min-h-[300px] md:min-h-[450px] border-none shadow-none focus-visible:ring-0 p-6 md:p-8 text-sm md:text-base leading-relaxed italic text-slate-700 bg-transparent scrollbar-hide"
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                    />
                  </div>
                  <Button className="w-full h-12 md:h-14 bg-primary text-white rounded-2xl font-black uppercase text-[9px] md:text-[10px] shadow-xl hover:brightness-110 transition-all">
                    Archive Briefing Intel
                  </Button>
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="bible" className="m-0 h-full">
              <ScrollArea className="h-full">
                <div className="p-4 md:p-6 lg:p-8">
                  <div className="relative">
                    <SpiritLifeBible />
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
