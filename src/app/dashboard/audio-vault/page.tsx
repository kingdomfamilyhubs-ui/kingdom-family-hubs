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
  Settings
} from "lucide-react";
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from "@/firebase";
import { collection, query, orderBy, where, doc } from "firebase/firestore";
import { usePersistentSignal } from "@/lib/persistent-signal";
import { getMediaUrl } from "@/lib/media-vault";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { useToast } from "@/hooks/use-toast";

const CATEGORIES = ["ALL", "PROPHETIC", "WARFARE", "HEALING", "DECLARATION"];

export default function AudioVaultHub() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  const { activeSignal, isPlaying, playSignal } = usePersistentSignal();

  const audioQuery = useMemoFirebase(() => 
    query(collection(firestore, "audio_vault"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: items, isLoading } = useCollection(audioQuery);

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);
  const isAdmin = ["High Command", "Admin", "Coordinator"].includes(profile?.roleId || "");

  const filteredItems = (items || []).filter(item => {
    const matchesSearch = item.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === "ALL" || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handlePlay = async (item: any) => {
    if (activeSignal?.id === item.id) {
      playSignal(activeSignal);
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
        thumbnailUrl: `https://picsum.photos/seed/audio_${item.id}/200/200`
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Signal Broken", description: "This acoustic coordinate is currently unreachable." });
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-40 overflow-x-hidden px-1">
      <header className="space-y-6 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <Volume2 className="h-4 w-4 text-accent" />
              Acoustic Impartation
            </div>
            <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Audio Vault</h2>
            <p className="text-muted-foreground text-sm font-medium italic max-w-2xl leading-relaxed">
              "Access authoritative prayers, decrees, and prophetic declarations. The unshakeable sound of the global grid."
            </p>
          </div>
          
          <div className="flex items-center gap-3">
             {isAdmin && (
               <Button 
                onClick={() => router.push('/dashboard/admin/audio-vault')}
                variant="outline"
                className="h-10 px-6 rounded-xl border-2 font-black uppercase text-[9px] gap-2 hover:bg-primary hover:text-white transition-all"
               >
                 <Settings className="h-3.5 w-3.5" /> Manage Vault
               </Button>
             )}
             <div className="bg-primary/5 px-6 py-2 rounded-full border border-primary/10 flex items-center gap-2 shadow-sm">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Frequency: STABLE</span>
             </div>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 pt-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Scan acoustic coordinates (e.g. Healing, Wealth)..." 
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

      <section className="px-1 grid grid-cols-1 gap-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase tracking-[0.4em]">Syncing Frequencies...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
            <Mic2 className="h-12 w-12 mx-auto text-slate-200 mb-4" />
            <h3 className="text-lg font-black uppercase italic text-slate-300">Vault signals silent.</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-1">
            {filteredItems.map((item) => {
              const isActive = activeSignal?.id === item.id;
              const isCurrentPlaying = isActive && isPlaying;
              const isResolving = resolvingId === item.id;

              return (
                <Card 
                  key={item.id} 
                  className={cn(
                    "rounded-[2.5rem] border-none shadow-xl hover:shadow-2xl transition-all overflow-hidden flex flex-col group h-full border border-slate-100 relative",
                    isActive && "ring-2 ring-primary bg-primary/[0.01]"
                  )}
                >
                  <div className="p-8 space-y-6 flex-1 flex flex-col">
                    <div className="flex justify-between items-start">
                       <div className="space-y-1">
                          <Badge className="bg-primary/5 text-primary border-none text-[7px] font-black uppercase tracking-widest px-3 py-1 rounded-full">{item.category}</Badge>
                          <h4 className="text-xl font-black uppercase italic leading-none group-hover:text-primary transition-colors truncate max-w-[200px]">
                            <AutoTranslate>{item.title}</AutoTranslate>
                          </h4>
                       </div>
                       <div className="h-10 w-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-300">
                          <Headphones className="h-5 w-5" />
                       </div>
                    </div>

                    <p className="text-xs text-slate-500 italic leading-relaxed line-clamp-2">
                       "<AutoTranslate>{item.description || 'Institutional acoustic dispatch for spiritual alignment.'}</AutoTranslate>"
                    </p>
                    
                    <div className="mt-auto pt-6 flex items-center justify-between border-t border-slate-50">
                       <div className="flex items-center gap-3">
                          <div className="flex flex-col">
                             <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Mantle</span>
                             <span className="text-[9px] font-bold text-slate-900 uppercase truncate max-w-[120px]">{item.author}</span>
                          </div>
                       </div>
                       <div className="flex items-center gap-3">
                          <span className="text-[8px] font-black text-slate-400 uppercase">{item.duration}</span>
                          <Button 
                            onClick={() => handlePlay(item)}
                            className={cn(
                              "h-12 w-12 rounded-2xl shadow-lg transition-all active:scale-90 flex items-center justify-center p-0",
                              isCurrentPlaying ? "bg-red-600 text-white" : "bg-[#0b0e14] text-white hover:bg-black"
                            )}
                          >
                            {isResolving ? (
                              <Loader2 className="h-5 w-5 animate-spin" />
                            ) : isCurrentPlaying ? (
                              <Pause className="h-5 w-5 fill-current" />
                            ) : (
                              <Play className="h-5 w-5 fill-current ml-1" />
                            )}
                          </Button>
                       </div>
                    </div>
                  </div>

                  {isActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/5">
                       <motion.div 
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        className="h-full bg-accent origin-left"
                       />
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-12 md:p-20 relative overflow-hidden shadow-2xl group border-l-8 border-accent">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <Activity className="h-[600px] w-[600px] text-accent" />
        </div>
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
          <div className="space-y-6 flex-1 text-center md:text-left">
            <Badge className="bg-primary text-accent border-none px-6 py-2 font-black text-[10px] uppercase tracking-[0.4em] rounded-full">Sovereign Sound</Badge>
            <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-[0.9] tracking-tighter">Atmospheric <br /> Dominion</h3>
            <p className="text-slate-400 text-base md:text-lg font-medium italic leading-relaxed border-l-4 border-accent/20 pl-8">
              "The grid is shifted by the spoken word. These acoustic briefings are engineered to stabilize your atmosphere and establish Kingdom coordinates in your physical sector."
            </p>
          </div>
          <Button 
            className="h-20 px-12 bg-white text-black hover:bg-accent hover:text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Review Vault <ChevronRight className="ml-3 h-5 w-5 text-primary" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
