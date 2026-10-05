"use client";

import React, { useState, useRef, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  Play, 
  Pause, 
  Loader2, 
  Headphones,
  Activity,
  X
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useDoc, useFirestore, useCollection } from "@/firebase";
import { doc, query, collection, orderBy } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { usePersistentSignal } from "@/lib/persistent-signal";
import { cn } from "@/lib/utils";
import { useResolvedMedia, getMediaUrl } from "@/lib/media-vault";
import { AutoTranslate } from "@/components/auto-translate";

function PodcastBannerImage({ src, id }: { src?: string, id: string }) {
  const resolved = useResolvedMedia(src);
  return (
    <img 
      src={resolved || `https://picsum.photos/seed/pod_${id}/600/600`} 
      className="w-full h-full object-cover" 
      alt="Series Banner" 
    />
  );
}

function MiniPlayerThumb({ src, id }: { src?: string, id: string }) {
  const resolved = useResolvedMedia(src);
  return (
    <img 
      src={resolved || `https://picsum.photos/seed/pod_${id}/200/200`} 
      className="w-full h-full object-cover" 
      alt="" 
    />
  );
}

/**
 * Tactical Acoustic Waveform
 */
function DynamicAcousticWaveform({ isPlaying }: { isPlaying: boolean }) {
  const { analyser } = usePersistentSignal();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (!analyser || !isPlaying) {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      return;
    }

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;

      animationRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, width, height);

      const barCount = 40;
      const barWidth = (width / barCount);
      let x = 0;

      for (let i = 0; i < barCount; i++) {
        const dataIndex = Math.floor(i * (bufferLength / barCount));
        const barHeight = (dataArray[dataIndex] / 255) * height * 0.8;
        const y = (height - barHeight) / 2;
        
        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        gradient.addColorStop(0, '#d4af37'); 
        gradient.addColorStop(0.5, '#f9e27d'); 
        gradient.addColorStop(1, '#d4af37');
        ctx.fillStyle = gradient;
        
        const radius = 4;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x + 2, y, barWidth - 4, Math.max(4, barHeight), radius);
        } else {
          ctx.rect(x + 2, y, barWidth - 4, Math.max(4, barHeight));
        }
        ctx.fill();
        x += barWidth;
      }
    };

    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying, analyser]);

  return (
    <div className="w-full flex items-center justify-center py-4">
      <canvas 
        ref={canvasRef} 
        width={600} 
        height={150} 
        className="max-w-full h-32 md:h-40 opacity-90 drop-shadow-[0_0_15px_rgba(212,175,55,0.3)]"
      />
    </div>
  );
}

export default function PodcastTerminal() {
  const { podcastId } = useParams();
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [resolving, setResolving] = useState<string | null>(null);
  
  const { 
    activeSignal, 
    isPlaying, 
    setIsPlaying, 
    playSignal,
    progress, 
    duration,
    audioRef,
    setActiveSignal
  } = usePersistentSignal();

  const podcastRef = useMemoFirebase(() => doc(firestore, "podcasts", podcastId as string), [firestore, podcastId]);
  const { data: podcast, isLoading: podcastLoading } = useDoc(podcastRef);

  const episodesQuery = useMemoFirebase(() => 
    query(collection(firestore, "podcasts", podcastId as string, "episodes"), orderBy("order", "asc")),
    [firestore, podcastId]
  );
  const { data: episodes, isLoading: episodesLoading } = useCollection(episodesQuery);

  const formatTime = (s: number) => {
    if (isNaN(s)) return "0:00";
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlayEpisode = async (ep: any) => {
    if (!ep.audioUrl) {
      toast({ variant: "destructive", title: "Signal Lost", description: "Audio coordinate not established." });
      return;
    }

    if (activeSignal?.id === ep.id) {
      playSignal(activeSignal);
      return;
    }

    setResolving(ep.id);
    try {
      const url = await getMediaUrl(ep.audioUrl);
      if (!url) {
        throw new Error("Resolution failed");
      }

      playSignal({
        id: ep.id,
        title: ep.title,
        author: podcast?.author || "HQ Briefing",
        thumbnailUrl: podcast?.thumbnailUrl,
        url,
        type: 'AUDIO'
      });
    } catch (err) {
      toast({ variant: "destructive", title: "Protocol Error", description: "Failed to resolve acoustic signal." });
    } finally {
      setResolving(null);
    }
  };

  if (podcastLoading) return <div className="p-40 text-center"><Loader2 className="animate-spin mx-auto h-12 w-12 text-accent opacity-20" /></div>;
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
        <div className="lg:col-span-4 space-y-8">
          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative border-t-4 border-accent">
            <div className="aspect-square relative overflow-hidden">
               <PodcastBannerImage src={podcast.thumbnailUrl} id={podcast.id} />
               <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-transparent to-transparent" />
            </div>
            <CardContent className="p-8 space-y-6 relative z-10">
              <div className="space-y-2">
                <h2 className="text-3xl font-black uppercase italic leading-none"><AutoTranslate>{podcast.title}</AutoTranslate></h2>
                <p className="text-[10px] font-bold text-accent uppercase tracking-[0.3em]">{podcast.author}</p>
              </div>
              <p className="text-sm text-slate-400 italic leading-relaxed">"<AutoTranslate>{podcast.description}</AutoTranslate>"</p>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-8 space-y-8">
          <div className="flex items-center justify-between px-2">
             <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
               <Headphones className="h-6 w-6 text-primary" />
               Briefing Roster
             </h3>
             <Badge variant="ghost" className="text-[9px] font-black uppercase text-slate-400">{episodes?.length || 0} Episodes</Badge>
          </div>

          {activeSignal && isPlaying && episodes?.some(e => e.id === activeSignal.id) && (
            <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] p-10 shadow-2xl animate-in fade-in zoom-in-95 duration-500 overflow-hidden relative">
               <div className="absolute inset-0 bg-accent/5 blur-3xl pointer-events-none" />
               <div className="text-center space-y-4 mb-6 relative z-10">
                 <div className="inline-flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[8px]">
                   <Activity className="h-3 w-3 animate-pulse" /> Signal Visualizer Active
                 </div>
                 <h4 className="text-white text-xl font-black uppercase italic leading-none truncate"><AutoTranslate>{activeSignal.title}</AutoTranslate></h4>
               </div>
               <div className="relative z-10">
                 <DynamicAcousticWaveform isPlaying={isPlaying} />
               </div>
            </Card>
          )}

          <ScrollArea className="h-[600px] pr-4">
            <div className="space-y-4">
              {episodesLoading ? (
                <div className="py-20 text-center opacity-20"><Loader2 className="animate-spin mx-auto h-8 w-8 text-accent" /></div>
              ) : (!episodes || episodes.length === 0) ? (
                <div className="py-20 text-center bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                  <p className="text-[10px] font-black uppercase text-slate-400">No episodes dispatched yet.</p>
                </div>
              ) : episodes.map((ep) => {
                const isActive = activeSignal?.id === ep.id;
                const isLoading = resolving === ep.id;

                return (
                  <Card 
                    key={ep.id} 
                    className={cn(
                      "rounded-3xl border-none shadow-sm transition-all cursor-pointer group hover:bg-slate-50 border border-slate-100",
                      isActive ? "bg-primary/[0.02] border-primary/20 ring-1 ring-primary/10" : "bg-white"
                    )}
                    onClick={() => handlePlayEpisode(ep)}
                  >
                    <CardContent className="p-6 flex items-center justify-between gap-6">
                      <div className="flex items-center gap-5 min-w-0 flex-1">
                         <div className={cn(
                           "h-12 w-12 rounded-2xl flex items-center justify-center transition-all shadow-lg shrink-0",
                           isActive && isPlaying ? "bg-primary text-white" : "bg-slate-100 text-slate-400 group-hover:bg-primary group-hover:text-white"
                         )}>
                            {isLoading ? (
                              <Loader2 className="h-5 w-5 animate-spin text-accent" />
                            ) : (isActive && isPlaying) ? (
                              <Pause className="h-5 w-5 fill-current" />
                            ) : (
                              <Play className="h-5 w-5 fill-current ml-1" />
                            )}
                         </div>
                         <div className="min-w-0 flex-1">
                            <h4 className={cn("text-base font-black uppercase italic leading-none truncate", isActive ? "text-primary" : "text-slate-900")}>
                              <AutoTranslate>{ep.title}</AutoTranslate>
                            </h4>
                            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-2">{ep.duration || '15:00'}</p>
                         </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </ScrollArea>
        </div>
      </div>

      {activeSignal && activeSignal.type === 'AUDIO' && (
        <div className="fixed bottom-24 md:bottom-10 left-1/2 -translate-x-1/2 w-full max-w-4xl px-4 z-[100] animate-in slide-in-from-bottom-10 duration-700">
          <Card className="rounded-[2.5rem] bg-[#0b0e14] text-white p-4 md:p-6 shadow-2xl border-t-2 border-white/10 backdrop-blur-3xl bg-opacity-95">
             <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="flex items-center gap-5 min-w-0 w-full md:w-1/3">
                   <div className="h-16 w-16 rounded-2xl overflow-hidden shrink-0 border border-white/10 shadow-2xl">
                      <MiniPlayerThumb src={activeSignal.thumbnailUrl} id={activeSignal.id} />
                   </div>
                   <div className="min-w-0">
                      <h5 className="font-black uppercase italic text-sm truncate"><AutoTranslate>{activeSignal.title}</AutoTranslate></h5>
                      <p className="text-[10px] font-bold text-accent uppercase tracking-widest truncate">{activeSignal.author}</p>
                   </div>
                </div>

                <div className="flex-1 w-full space-y-3">
                   <div className="flex items-center justify-center gap-8">
                      <Button onClick={() => setIsPlaying(!isPlaying)} className="h-14 w-14 rounded-2xl bg-white text-black hover:bg-accent hover:text-white transition-all shadow-xl active:scale-95">
                         {isPlaying ? <Pause className="h-6 w-6 fill-current" /> : <Play className="h-6 w-6 fill-current ml-1" />}
                      </Button>
                   </div>
                   <div className="flex items-center gap-4">
                      <span className="text-[8px] font-black text-slate-500 w-10 text-right">{formatTime(audioRef.current?.currentTime || 0)}</span>
                      <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                         <div className="h-full bg-accent" style={{ width: `${progress}%` }} />
                      </div>
                      <span className="text-[8px] font-black text-slate-500 w-10">{formatTime(duration)}</span>
                   </div>
                </div>

                <div className="hidden md:flex items-center justify-end w-1/3">
                   <Button onClick={() => { setIsPlaying(false); setActiveSignal(null); }} variant="ghost" size="icon" className="text-white/20 hover:text-red-500"><X className="h-5 w-5" /></Button>
                </div>
             </div>
          </Card>
        </div>
      )}
    </div>
  );
}
