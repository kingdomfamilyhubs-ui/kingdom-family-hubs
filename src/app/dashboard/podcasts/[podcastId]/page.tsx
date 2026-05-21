
"use client";

import React, { useState, useRef, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  Clock, 
  Loader2, 
  Download, 
  Share2, 
  Zap,
  Mic,
  Calendar,
  ShieldCheck,
  Headphones,
  FileText
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useDoc, useFirestore, useCollection, useUser } from "@/firebase";
import { doc, query, collection, orderBy } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";

/**
 * Institutional Podcast Player Terminal
 * High-fidelity playback for spiritual briefings.
 */
export default function PodcastTerminal() {
  const { podcastId } = useParams();
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [currentEpisode, setCurrentEpisode] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const podcastRef = useMemoFirebase(() => doc(firestore, "podcasts", podcastId as string), [firestore, podcastId]);
  const { data: podcast, isLoading: podcastLoading } = useDoc(podcastRef);

  const episodesQuery = useMemoFirebase(() => 
    query(collection(firestore, "podcasts", podcastId as string, "episodes"), orderBy("order", "asc")),
    [firestore, podcastId]
  );
  const { data: episodes, isLoading: episodesLoading } = useCollection(episodesQuery);

  const resolvedAudioUrl = useResolvedMedia(currentEpisode?.audioUrl);

  useEffect(() => {
    if (audioRef.current) {
      const audio = audioRef.current;
      const updateProgress = () => setProgress((audio.currentTime / audio.duration) * 100 || 0);
      const setAudioDuration = () => setDuration(audio.duration);
      const handleEnded = () => setIsPlaying(false);

      audio.addEventListener('timeupdate', updateProgress);
      audio.addEventListener('loadedmetadata', setAudioDuration);
      audio.addEventListener('ended', handleEnded);
      
      return () => {
        audio.removeEventListener('timeupdate', updateProgress);
        audio.removeEventListener('loadedmetadata', setAudioDuration);
        audio.removeEventListener('ended', handleEnded);
      };
    }
  }, [resolvedAudioUrl]);

  const togglePlay = () => {
    if (!audioRef.current || !resolvedAudioUrl) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => {
        toast({ variant: "destructive", title: "Acoustic Interference", description: "Signal failed to play." });
      });
    }
    setIsPlaying(!isPlaying);
  };

  const handleSelectEpisode = (ep: any) => {
    if (currentEpisode?.id === ep.id) {
      togglePlay();
      return;
    }
    setCurrentEpisode(ep);
    setIsPlaying(false);
    setProgress(0);
    // Auto-play will happen once audioRef updates
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }, 100);
  };

  const formatTime = (s: number) => {
    if (isNaN(s)) return "0:00";
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (podcastLoading) return <div className="p-40 text-center"><Loader2 className="animate-spin mx-auto h-12 w-12 text-primary opacity-20" /></div>;
  if (!podcast) return <div className="p-20 text-center font-black uppercase">Series Coordinate Missing</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-fade-in pb-40">
      <header className="flex items-center gap-4 px-2">
        <Button variant="ghost" size="icon" className="rounded-full bg-slate-50" onClick={() => router.push('/dashboard/podcasts')}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <Badge className="bg-primary text-white border-none font-black text-[8px] uppercase tracking-widest px-4 py-1.5 rounded-full">Podcast Terminal</Badge>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 px-2">
        {/* PODCAST SIDEBAR */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative border-t-4 border-accent">
            <div className="aspect-square relative overflow-hidden">
               <img src={podcast.thumbnailUrl || `https://picsum.photos/seed/pod_${podcast.id}/600/600`} className="w-full h-full object-cover" alt="" />
               <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-transparent to-transparent" />
            </div>
            <CardContent className="p-8 space-y-6 relative z-10">
              <div className="space-y-2">
                <h2 className="text-3xl font-black uppercase italic leading-none">{podcast.title}</h2>
                <p className="text-[10px] font-bold text-accent uppercase tracking-[0.3em]">{podcast.author}</p>
              </div>
              <p className="text-sm text-slate-400 italic leading-relaxed">"{podcast.description}"</p>
              <div className="pt-6 border-t border-white/5 flex items-center justify-between">
                 <div className="flex items-center gap-2">
                   <ShieldCheck className="h-4 w-4 text-emerald-500" />
                   <span className="text-[9px] font-black uppercase text-slate-500">Authorized Signal</span>
                 </div>
                 <Button variant="ghost" size="icon" className="text-white/20 hover:text-white"><Share2 className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* EPISODE ROSTER */}
        <div className="lg:col-span-8 space-y-8">
          <div className="flex items-center justify-between px-2">
             <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
               <Headphones className="h-6 w-6 text-primary" />
               Briefing Roster
             </h3>
             <Badge variant="ghost" className="text-[9px] font-black uppercase text-slate-400">{episodes?.length || 0} Episodes</Badge>
          </div>

          <ScrollArea className="h-[600px] pr-4">
            <div className="space-y-4">
              {episodesLoading ? (
                <div className="py-20 text-center opacity-20"><Loader2 className="animate-spin mx-auto h-8 w-8" /></div>
              ) : (!episodes || episodes.length === 0) ? (
                <div className="py-20 text-center bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                  <p className="text-[10px] font-black uppercase text-slate-400">No episodes dispatched yet.</p>
                </div>
              ) : episodes.map((ep, idx) => {
                const isActive = currentEpisode?.id === ep.id;
                return (
                  <Card 
                    key={ep.id} 
                    className={cn(
                      "rounded-3xl border-none shadow-sm transition-all cursor-pointer group hover:bg-slate-50 border border-slate-100",
                      isActive ? "bg-primary/[0.02] border-primary/20 ring-1 ring-primary/10" : "bg-white"
                    )}
                    onClick={() => handleSelectEpisode(ep)}
                  >
                    <CardContent className="p-6 flex items-center justify-between gap-6">
                      <div className="flex items-center gap-5 min-w-0 flex-1">
                         <div className={cn(
                           "h-12 w-12 rounded-2xl flex items-center justify-center transition-all shadow-lg shrink-0",
                           isActive ? "bg-primary text-white" : "bg-slate-100 text-slate-400 group-hover:bg-primary group-hover:text-white"
                         )}>
                            {isActive && isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
                         </div>
                         <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                               <span className="text-[8px] font-black text-primary uppercase">EPISODE 0{idx + 1}</span>
                               {isActive && <div className="h-1.5 w-1.5 bg-accent rounded-full animate-pulse" />}
                            </div>
                            <h4 className={cn("text-base font-black uppercase italic leading-none truncate", isActive ? "text-primary" : "text-slate-900")}>
                              {ep.title}
                            </h4>
                            <div className="flex items-center gap-4 mt-2 text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                               <span className="flex items-center gap-1"><Clock className="h-2.5 w-2.5" /> {ep.duration || '15:00'}</span>
                               <span className="flex items-center gap-1"><Calendar className="h-2.5 w-2.5" /> {new Date(ep.createdAt?.toDate ? ep.createdAt.toDate() : ep.createdAt).toLocaleDateString()}</span>
                            </div>
                         </div>
                      </div>
                      <div className="flex gap-2">
                         <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-slate-100"><Download className="h-4 w-4 text-slate-300" /></Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </ScrollArea>
        </div>
      </div>

      {/* PERSISTENT PLAYER ANCHOR */}
      {currentEpisode && (
        <div className="fixed bottom-24 md:bottom-10 left-1/2 -translate-x-1/2 w-full max-w-4xl px-4 z-[100] animate-in slide-in-from-bottom-10 duration-700">
          <Card className="rounded-[2.5rem] bg-[#0b0e14] text-white p-4 md:p-6 shadow-[0_30px_60px_-12px_rgba(0,0,0,0.5)] border-t-2 border-white/10 backdrop-blur-3xl bg-opacity-95">
             <audio ref={audioRef} src={resolvedAudioUrl} autoPlay={isPlaying} />
             <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="flex items-center gap-5 min-w-0 w-full md:w-1/3">
                   <div className="h-16 w-16 rounded-2xl overflow-hidden shrink-0 border border-white/10 shadow-2xl">
                      <img src={podcast?.thumbnailUrl || `https://picsum.photos/seed/pod_${podcast?.id}/200/200`} className="w-full h-full object-cover" alt="" />
                   </div>
                   <div className="min-w-0">
                      <h5 className="font-black uppercase italic text-sm truncate">{currentEpisode.title}</h5>
                      <p className="text-[10px] font-bold text-accent uppercase tracking-widest truncate">{podcast?.author}</p>
                   </div>
                </div>

                <div className="flex-1 w-full space-y-3">
                   <div className="flex items-center justify-center gap-8">
                      <Button variant="ghost" size="icon" className="text-white/40 hover:text-white"><SkipBack className="h-5 w-5 fill-current" /></Button>
                      <Button onClick={togglePlay} className="h-14 w-14 rounded-2xl bg-white text-black hover:bg-accent hover:text-white transition-all shadow-xl active:scale-95">
                         {isPlaying ? <Pause className="h-6 w-6 fill-current" /> : <Play className="h-6 w-6 fill-current ml-1" />}
                      </Button>
                      <Button variant="ghost" size="icon" className="text-white/40 hover:text-white"><SkipForward className="h-5 w-5 fill-current" /></Button>
                   </div>
                   <div className="flex items-center gap-4">
                      <span className="text-[8px] font-black text-slate-500 w-10 text-right">{formatTime(audioRef.current?.currentTime || 0)}</span>
                      <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden relative cursor-pointer" onClick={(e) => {
                        if (!audioRef.current) return;
                        const rect = e.currentTarget.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        const pct = x / rect.width;
                        audioRef.current.currentTime = pct * audioRef.current.duration;
                      }}>
                         <div className="h-full bg-accent" style={{ width: `${progress}%` }} />
                      </div>
                      <span className="text-[8px] font-black text-slate-500 w-10">{formatTime(duration)}</span>
                   </div>
                </div>

                <div className="hidden md:flex items-center justify-end gap-6 w-1/3">
                   <div className="flex items-center gap-3">
                      <Volume2 className="h-4 w-4 text-slate-500" />
                      <div className="w-24 h-1 bg-white/10 rounded-full" />
                   </div>
                   <Button onClick={() => setCurrentEpisode(null)} variant="ghost" size="icon" className="text-white/20 hover:text-red-500"><X className="h-5 w-5" /></Button>
                </div>
             </div>
          </Card>
        </div>
      )}
    </div>
  );
}

const X = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);
