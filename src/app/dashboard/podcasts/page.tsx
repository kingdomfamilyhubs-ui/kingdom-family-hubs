"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Mic, 
  Search, 
  Play, 
  Clock, 
  Radio, 
  ChevronRight, 
  Loader2, 
  Volume2, 
  Sparkles,
  Headphones,
  Signal,
  Flame,
  ShieldCheck,
  BookOpen,
  Target,
  Wifi,
  ArrowRight,
  Settings
} from "lucide-react";
import { useFirestore, useCollection, useUser, useDoc, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, where, limit, doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";

function PodcastCoverImage({ src, id }: { src?: string, id: string }) {
  const resolved = useResolvedMedia(src);
  if (!resolved && !src) return <div className="w-full h-full bg-[#0b0e14] flex items-center justify-center"><Headphones className="h-12 w-12 text-white/5" /></div>;
  return (
    <img 
      src={resolved || src} 
      className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" 
      alt="Podcast Cover" 
    />
  );
}

function LivePodcastAlerter() {
  const firestore = useFirestore();
  const router = useRouter();
  
  const liveSessionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), where("targetNetwork", "==", "PODCAST"), where("status", "==", "LIVE"), limit(1)),
    [firestore]
  );
  const { data: liveSessions } = useCollection(liveSessionsQuery);

  if (!liveSessions || liveSessions.length === 0) return null;

  const session = liveSessions[0];

  return (
    <motion.div 
      initial={{ scale: 0.95, opacity: 0, y: -20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      className="w-full max-w-2xl mb-12"
    >
      <Card className="bg-amber-600/5 border-2 border-amber-600/20 rounded-[2.5rem] overflow-hidden backdrop-blur-xl relative group transition-all hover:border-amber-600/40 shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-600/10 via-transparent to-transparent pointer-events-none" />
        <CardContent className="p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-8 relative z-10">
          <div className="flex items-center gap-6 w-full sm:w-auto">
            <div className="relative shrink-0">
              <div className="h-16 w-16 rounded-[1.8rem] bg-amber-600 flex items-center justify-center shadow-lg animate-pulse">
                <Wifi className="h-8 w-8 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 h-5 w-5 bg-white rounded-full flex items-center justify-center border-2 border-amber-600">
                <div className="h-2 w-2 bg-amber-600 rounded-full animate-ping" />
              </div>
            </div>
            <div className="space-y-1.5 min-w-0 flex-1">
              <span className="text-[10px] font-black uppercase text-amber-600 tracking-[0.4em]">Live Broadcast</span>
              <h4 className="text-xl md:text-2xl font-black uppercase italic text-slate-900 leading-none truncate w-full">
                <AutoTranslate>{session.title}</AutoTranslate>
              </h4>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Authorized Acoustic Impartation in Progress</p>
            </div>
          </div>
          <Button 
            onClick={() => router.push('/dashboard/live')}
            className="w-full sm:w-auto h-16 px-10 bg-[#0b0e14] text-white hover:bg-black rounded-2xl font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95 group/btn"
          >
            Join Station <ArrowRight className="ml-2 h-4 w-4 text-primary transition-transform group-hover/btn:translate-x-1" />
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function PodcastLibrary() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const [searchTerm, setSearchTerm] = useState("");

  const podcastsQuery = useMemoFirebase(() => 
    query(collection(firestore, "podcasts"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: podcasts, isLoading } = useCollection(podcastsQuery);

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);
  const isAdmin = ["High Command", "Admin", "Coordinator"].includes(profile?.roleId || "");

  const filteredPodcasts = (podcasts || []).filter(p => 
    p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-6 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <Headphones className="h-4 w-4" />
              Acoustic Intelligence
            </div>
            <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Prophetic Pods</h2>
            <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
              "Deep instructional briefings and prophetic dispatches for your spiritual journey."
            </p>
          </div>
          
          <div className="flex items-center gap-3">
             {isAdmin && (
               <Button 
                onClick={() => router.push('/dashboard/admin/podcasts')}
                variant="outline"
                className="h-10 px-6 rounded-xl border-2 font-black uppercase text-[9px] gap-2"
               >
                 <Settings className="h-3.5 w-3.5" /> Manage Station
               </Button>
             )}
             <div className="bg-primary/5 px-6 py-2 rounded-full border border-primary/10 flex items-center gap-2">
                <Radio className="h-4 w-4 text-red-500 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Signal: BROADCASTING</span>
             </div>
          </div>
        </div>
        
        <div className="relative group pt-4">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan podcast coordinates..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm focus-visible:ring-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="px-1">
        <LivePodcastAlerter />
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Scanning Signal...</p>
        </div>
      ) : filteredPodcasts.length === 0 ? (
        <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 mx-1">
          <Mic className="h-12 w-12 mx-auto text-slate-200 mb-4" />
          <h3 className="text-lg font-black uppercase italic text-slate-300">No broadcasts found.</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-2">
          {filteredPodcasts.map((podcast) => (
            <Card key={podcast.id} className="rounded-[3rem] border-none bg-white shadow-xl hover:shadow-2xl transition-all overflow-hidden flex flex-col group h-full border border-slate-100">
              <div className="aspect-video relative overflow-hidden bg-slate-900 shrink-0">
                <PodcastCoverImage src={podcast.thumbnailUrl} id={podcast.id} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                   <Badge className="bg-primary text-white border-none font-black text-[7px] uppercase px-3 py-1 rounded-full mb-2">{podcast.category || 'General'}</Badge>
                   <h4 className="text-white font-black uppercase italic text-xl leading-none truncate drop-shadow-xl">
                      <AutoTranslate>{podcast.title}</AutoTranslate>
                   </h4>
                </div>
              </div>

              <CardContent className="p-8 flex-1 flex flex-col justify-between space-y-6">
                <p className="text-xs text-slate-500 italic leading-relaxed line-clamp-2">"<AutoTranslate>{podcast.description}</AutoTranslate>"</p>
                
                <div className="pt-6 border-t border-slate-50 space-y-4">
                  <div className="flex items-center justify-between text-[8px] font-black uppercase text-slate-400 tracking-widest">
                    <span className="flex items-center gap-1.5"><Mic className="h-3 w-3 text-primary" /> {podcast.author}</span>
                    <span className="flex items-center gap-1.5"><Volume2 className="h-3 w-3 text-primary" /> {podcast.episodeCount || 0} Briefings</span>
                  </div>
                  <Button 
                    onClick={() => router.push(`/dashboard/podcasts/${podcast.id}`)}
                    className="w-full h-12 bg-slate-900 text-white rounded-xl font-black uppercase text-[10px] hover:bg-black transition-all shadow-xl"
                  >
                    Open Station <ChevronRight className="ml-2 h-4 w-4 text-primary" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="rounded-[4rem] border-none bg-primary text-white p-12 overflow-hidden relative mx-2 shadow-2xl group text-center md:text-left border-l-8 border-accent">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <Signal className="h-96 w-96 text-accent" />
        </div>
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10 relative z-10">
          <div className="space-y-4 flex-1">
            <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full">Global Sync</Badge>
            <h3 className="text-4xl font-black uppercase italic leading-tight">Continuous <br /> Revelation</h3>
            <p className="text-white/60 text-lg font-medium italic leading-relaxed">
              "Synchronize your daily rhythm with authoritative Kingdom voices. The sound that shifts territories."
            </p>
          </div>
          <Button 
            className="h-16 px-12 bg-white text-primary hover:bg-accent hover:text-white rounded-2xl font-black uppercase text-xs shadow-2xl transition-all"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Explore Series
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
