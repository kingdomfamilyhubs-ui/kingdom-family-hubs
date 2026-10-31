
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Volume2, 
  Search, 
  Play, 
  Pause, 
  Clock, 
  ChevronRight, 
  Loader2, 
  Sparkles,
  Headphones,
  Zap,
  Flame,
  ShieldCheck,
  Target, 
  ArrowRight,
  Activity,
  Mic2,
  Lock,
  Download,
  MoreHorizontal,
  MonitorPlay,
  Calendar,
  Settings,
  MicVocal,
  User,
  FileText,
  BookOpen
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, orderBy, where, doc } from "firebase/firestore";
import { usePersistentSignal } from "@/lib/persistent-signal";
import { getMediaUrl, useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { getEmbedUrl } from "@/lib/live";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePerspective } from "@/context/PerspectiveContext";

const CATEGORIES = ["ALL", "SUNDAY", "WEDNESDAY", "FRIDAY", "SPECIAL"];

function PreachingCover({ src, id }: { src?: string, id: string }) {
  const resolved = useResolvedMedia(src);
  if (!resolved && !src) return <div className="w-full h-full bg-[#0b0e14] flex items-center justify-center"><MicVocal className="h-12 w-12 text-white/5" /></div>;
  return (
    <img 
      src={resolved || src} 
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
      alt="Preaching Cover" 
    />
  );
}

function SermonVideo({ url }: { url: string }) {
  const resolved = useResolvedMedia(url);
  
  if (!url) return null;

  // Case 1: iFrame Embed (YouTube/Vimeo)
  if (url.includes("youtube.com") || url.includes("vimeo.com") || url.includes("youtu.be")) {
    return (
      <div className="w-full h-full bg-black relative aspect-video">
        <div className="absolute inset-0 z-30 bg-transparent cursor-default" />
        <iframe src={getEmbedUrl(url)} className="w-full h-full border-none pointer-events-none" allowFullScreen />
      </div>
    );
  }

  // Case 2: Resolved R2 Dispatch
  if (resolved) {
    return <video src={resolved} controls playsInline className="w-full h-full object-contain bg-black" />;
  }

  // Case 3: Raw R2 ID Awaiting Resolution
  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4 bg-slate-900 text-white aspect-video">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <span className="text-[10px] font-black uppercase tracking-[0.4em]">Resolving Dispatch...</span>
    </div>
  );
}

export default function PreachingArchiveTerminal() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { perspective } = usePerspective();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [selectedPreaching, setSelectedPreaching] = useState<any>(null);

  const { activeSignal, isPlaying, playSignal } = usePersistentSignal();

  // SECTOR SEGMENTATION: Filter preachings by the active mantle
  const preachingQuery = useMemoFirebase(() => 
    firestore ? query(
      collection(firestore, "preachings"), 
      where("targetAccount", "==", perspective),
      orderBy("date", "desc")
    ) : null,
    [firestore, perspective]
  );
  const { data: items, isLoading } = useCollection(preachingQuery);

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);
  const isAdmin = profile?.roleId === "High Command" || profile?.roleId === "Admin";

  const filteredItems = (items || []).filter(item => {
    const matchesSearch = item.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.author?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === "ALL" || item.serviceType === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handlePlay = async (item: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeSignal?.id === item.id) {
      playSignal(activeSignal);
      return;
    }

    if (!item.audioUrl) {
      if (item.videoUrl || item.articleContent) {
        setSelectedPreaching(item);
      } else {
        toast({ variant: "destructive", title: "Signal Lost", description: "This impartation is currently not archived." });
      }
      return;
    }

    setResolvingId(item.id);
    try {
      const url = await getMediaUrl(item.audioUrl);
      if (!url) throw new Error("Resolution failed");

      playSignal({
        id: item.id,
        url,
        title: item.title,
        author: item.author || "High Command",
        type: 'AUDIO',
        thumbnailUrl: item.imageUrl || `https://picsum.photos/seed/preach_${item.id}/200/200`
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Acoustic Interference" });
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-40 overflow-x-hidden px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <MicVocal className="h-4 w-4 text-accent" />
              {perspective} Archive
            </div>
            <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Impartation signals</h2>
            <p className="text-muted-foreground text-sm font-medium italic max-w-2xl leading-relaxed">
              "Access the corporate word released during Sunday, Wednesday, and Friday briefings. Never miss a strategic signal from High Command."
            </p>
          </div>
          
          <div className="flex items-center gap-3">
             {isAdmin && (
               <Button onClick={() => router.push('/dashboard/admin/preachings')} variant="outline" className="h-10 px-6 rounded-xl border-2 font-black uppercase text-[9px] gap-2">
                 <Settings className="h-3.5 w-3.5" /> Manage Archive
               </Button>
             )}
             <div className="bg-primary/5 px-6 py-2 rounded-full border border-primary/10 flex items-center gap-2 shadow-sm">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Repository: SYNCED</span>
             </div>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 pt-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search for messages, preachers or scriptures..." 
              className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm focus-visible:ring-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <ScrollArea className="w-full md:w-auto">
            <div className="flex gap-2 pb-2 md:pb-0">
              {CATEGORIES.map(cat => (
                <Button 
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "rounded-xl h-11 px-6 font-black uppercase italic text-[9px] transition-all",
                    activeCategory === cat ? "bg-[#0b0e14] text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  )}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </ScrollArea>
        </div>
      </header>

      <section className="px-1">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-40">
            <Loader2 className="h-12 w-12 animate-spin text-accent" />
            <p className="text-[10px] font-black uppercase tracking-[0.4em]">Accessing Roster...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
            <MicVocal className="h-12 w-12 mx-auto text-slate-200 mb-4" />
            <h3 className="text-lg font-black uppercase italic text-slate-300">No signals recorded for this sector.</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((item) => {
              const isActive = activeSignal?.id === item.id;
              const isCurrentPlaying = isActive && isPlaying;
              const isResolving = resolvingId === item.id;

              return (
                <Card 
                  key={item.id} 
                  className={cn(
                    "rounded-[3rem] border-none shadow-xl hover:shadow-2xl transition-all overflow-hidden flex flex-col h-full border border-slate-100 cursor-pointer relative",
                    isActive && "ring-2 ring-primary bg-primary/[0.01]"
                  )}
                  onClick={() => setSelectedPreaching(item)}
                >
                  <div className="aspect-video relative overflow-hidden bg-slate-900 shrink-0">
                    <PreachingCover src={item.imageUrl} id={item.id} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-primary text-white border-none font-black text-[7px] uppercase px-3 py-1 rounded-full">{item.serviceType}</Badge>
                    </div>
                    <div className="absolute bottom-4 left-6 right-6">
                       <h4 className="text-white font-black uppercase italic text-xl leading-none truncate drop-shadow-xl">
                          <AutoTranslate>{item.title}</AutoTranslate>
                       </h4>
                    </div>
                  </div>

                  <div className="p-8 space-y-6 flex-1 flex flex-col">
                    <div className="space-y-4">
                       <div className="flex items-center justify-between text-[9px] font-bold text-slate-400 uppercase">
                          <div className="flex items-center gap-2">
                             <Calendar className="h-3.5 w-3.5 text-primary" />
                             <span>{item.date}</span>
                          </div>
                          <div className="flex items-center gap-2">
                             {item.articleContent && <FileText className="h-3.5 w-3.5 text-primary" />}
                             {item.videoUrl && <MonitorPlay className="h-3.5 w-3.5 text-primary" />}
                             {item.audioUrl && <Volume2 className="h-3.5 w-3.5 text-primary" />}
                          </div>
                       </div>
                       <p className="text-xs text-slate-500 italic leading-relaxed line-clamp-2">
                          "<AutoTranslate>{item.description || 'Instructional dispatch from the throne room.'}</AutoTranslate>"
                       </p>
                    </div>
                    
                    <div className="mt-auto pt-6 flex items-center justify-between border-t border-slate-50">
                       <div className="flex items-center gap-3">
                          <User className="h-4 w-4 text-primary" />
                          <div className="flex flex-col">
                             <span className="text-[7px] font-black text-slate-400 uppercase leading-none mb-1">Mantle</span>
                             <span className="text-[9px] font-bold text-slate-900 uppercase truncate max-w-[100px]">{item.author}</span>
                          </div>
                       </div>
                       <div className="flex items-center gap-3">
                          {item.audioUrl && (
                            <Button 
                              onClick={(e) => handlePlay(item, e)}
                              className={cn(
                                "h-11 w-11 rounded-2xl shadow-lg transition-all active:scale-90 flex items-center justify-center p-0",
                                isCurrentPlaying ? "bg-red-600 text-white" : "bg-[#0b0e14] text-white hover:bg-black"
                              )}
                            >
                              {isResolving ? (
                                <Loader2 className="h-5 w-5 animate-spin text-accent" />
                              ) : isCurrentPlaying ? (
                                <Pause className="h-5 w-5 fill-current" />
                              ) : (
                                <Play className="h-5 w-5 fill-current ml-1" />
                              )}
                            </Button>
                          )}
                          {!item.audioUrl && (item.videoUrl || item.articleContent) && (
                            <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl bg-slate-50 text-slate-400">
                               <ChevronRight className="h-5 w-5" />
                            </Button>
                          )}
                       </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* DETAIL DIALOG */}
      <Dialog open={!!selectedPreaching} onOpenChange={(v) => !v && setSelectedPreaching(null)}>
        <DialogContent className="rounded-[3rem] bg-white border-none p-0 max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
          <div className="p-8 md:p-12 bg-[#0b0e14] text-white shrink-0 relative overflow-hidden">
            <div className="absolute inset-0 z-0">
               <PreachingCover src={selectedPreaching?.imageUrl} id={selectedPreaching?.id || 'reading'} />
               <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/60 to-transparent" />
            </div>
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3 flex-wrap">
                <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full shrink-0">
                  {selectedPreaching?.serviceType} Service
                </Badge>
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] truncate">GROWING IN FAITH GLOBAL CHURCH</span>
              </div>
              <DialogTitle className="text-2xl md:text-5xl font-black uppercase italic leading-none break-words">
                <AutoTranslate>{selectedPreaching?.title}</AutoTranslate>
              </DialogTitle>
              <div className="flex items-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-4 flex-wrap">
                <span className="flex items-center gap-2 shrink-0"><Calendar className="h-4 w-4 text-primary" /> {selectedPreaching?.date}</span>
                <span className="flex items-center gap-2 shrink-0"><User className="h-4 w-4 text-primary" /> <span className="truncate max-w-[150px]">{selectedPreaching?.author}</span></span>
                <span className="flex items-center gap-2 shrink-0"><ShieldCheck className="h-4 w-4 text-emerald-500" /> <span className="truncate max-w-[150px]">Verified Impartation</span></span>
              </div>
            </div>
          </div>
          
          <ScrollArea className="flex-1 p-6 md:p-16 bg-white">
            <div className="max-w-4xl mx-auto space-y-16 pb-20">
              {selectedPreaching?.videoUrl && (
                <section className="space-y-6">
                  <div className="flex items-center gap-3">
                    <MonitorPlay className="h-6 w-6 text-primary" />
                    <h4 className="text-xl font-black uppercase italic">Visual Dispatch</h4>
                  </div>
                  <div className="aspect-video rounded-[2.5rem] bg-black overflow-hidden shadow-2xl border-4 border-slate-900 relative">
                    <SermonVideo url={selectedPreaching.videoUrl} />
                  </div>
                </section>
              )}

              <div className="prose prose-slate max-w-none space-y-12">
                <div className="p-8 rounded-[2.5rem] bg-slate-50 border-l-8 border-primary space-y-6 shadow-sm">
                   <div className="flex items-center gap-3">
                      <Target className="h-6 w-6 text-primary" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Scriptural Anchor</span>
                   </div>
                   <p className="text-xl md:text-2xl font-black italic text-slate-900 leading-tight break-words">
                     "<AutoTranslate>{selectedPreaching?.reference || "Awaiting specific reference coordinate."}</AutoTranslate>"
                   </p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <FileText className="h-6 w-6 text-primary" />
                    <h4 className="text-xl font-black uppercase italic text-slate-900">Strategic Intelligence</h4>
                  </div>
                  <p className="text-lg text-slate-600 font-medium leading-relaxed italic border-l-4 border-slate-100 pl-4 md:pl-8 whitespace-pre-wrap break-words">
                    <AutoTranslate>{selectedPreaching?.description}</AutoTranslate>
                  </p>
                </div>

                {selectedPreaching?.articleContent && (
                  <div className="space-y-8 pt-10 border-t border-slate-100">
                    <div className="flex items-center gap-3">
                       <BookOpen className="h-8 w-8 text-primary" />
                       <h4 className="text-2xl md:text-3xl font-black uppercase italic text-slate-900">Written Impartation</h4>
                    </div>
                    <div className="text-lg md:text-2xl text-slate-700 leading-loose font-medium italic whitespace-pre-wrap bg-slate-50/50 p-8 md:p-12 rounded-[3rem] border border-slate-100 shadow-inner">
                      <AutoTranslate>{selectedPreaching.articleContent}</AutoTranslate>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
