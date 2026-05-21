"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Zap, 
  Sparkles, 
  ChevronLeft, 
  Volume2, 
  ShieldCheck, 
  Quote,
  Flame,
  Loader2,
  BookOpen,
  Sun,
  CloudSun,
  Moon,
  Target,
  ArrowRight,
  Square
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null) => {
  return email && ADMIN_EMAILS.includes(email.toLowerCase());
};

/**
 * Realm of Daily Bread
 * High-fidelity atmospheric terminal for time-sensitive intercession.
 * Optimized with Device-Native Acoustic Engine for zero-latency briefings.
 */
export default function DailyDevotionalTerminal() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const [activeTab, setActiveTab] = useState("morning");
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const devotionalsQuery = useMemoFirebase(() => 
    query(collection(firestore, "devotionals")),
    [firestore]
  );
  const { data: remoteDevotionals, isLoading } = useCollection(devotionalsQuery);

  useEffect(() => {
    const loadVoices = () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        try {
          setVoices(window.speechSynthesis.getVoices());
        } catch (e) {
          console.warn("[ACOUSTIC] Failed to load device voices.");
        }
      }
    };

    loadVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    const hour = new Date().getHours();
    if (hour >= 18 || hour < 5) setActiveTab("evening");
    else if (hour >= 12) setActiveTab("afternoon");
    else setActiveTab("morning");

    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopAudio = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    setIsPlaying(null);
  };

  const playDevotionalAudio = (devId: string, text: string) => {
    if (isPlaying === devId) {
      stopAudio();
      return;
    }

    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    
    stopAudio();
    setIsPlaying(devId);
    
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      
      const preferredVoice = voices.find(v => 
        (v.lang.startsWith('en') && v.name.includes('Male')) || 
        v.name.includes('Google UK English') ||
        v.name.includes('Daniel')
      ) || voices[0];

      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.rate = 0.85; 

      utterance.onend = () => setIsPlaying(null);
      utterance.onerror = () => setIsPlaying(null);
      
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      setIsPlaying(null);
    }
  };

  if (isLoading) return (
    <div className="p-40 text-center flex flex-col items-center gap-6">
      <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
      <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">Synchronizing Mandate...</p>
    </div>
  );

  const isOfficial = checkIsAdmin(user?.email);

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 border border-slate-100" onClick={() => router.push('/dashboard')}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <div className="flex items-center gap-2">
             {isOfficial && (
               <Badge className="bg-accent text-primary border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full flex items-center gap-2">
                 <ShieldCheck className="h-3.5 w-3.5" /> OFFICIAL ACCOUNT
               </Badge>
             )}
             <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full">
               Daily Bread
             </Badge>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-accent font-black uppercase tracking-[0.3em] text-[10px]">
            <Sparkles className="h-4 w-4" />
            Prophetic Synchronization
          </div>
          <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900">Daily Devotional</h2>
          <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
            "Three specific coordinates of intelligence to maintain your spiritual frequency from sunrise to sunset."
          </p>
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={(v) => { stopAudio(); setActiveTab(v); }} className="w-full space-y-10">
        <TabsList className="bg-slate-100 p-1.5 rounded-[2.5rem] h-20 w-full flex overflow-x-auto scrollbar-hide shadow-inner max-w-2xl mx-auto">
          <TabsTrigger value="morning" className="flex-1 rounded-[1.8rem] font-black uppercase italic text-[10px] gap-2 data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-lg transition-all">
            <Sun className="h-4 w-4" /> Morning
          </TabsTrigger>
          <TabsTrigger value="afternoon" className="flex-1 rounded-[1.8rem] font-black uppercase italic text-[10px] gap-2 data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-lg transition-all">
            <CloudSun className="h-4 w-4" /> Afternoon
          </TabsTrigger>
          <TabsTrigger value="evening" className="flex-1 rounded-[1.8rem] font-black uppercase italic text-[10px] gap-2 data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-lg transition-all">
            <Moon className="h-4 w-4" /> Evening
          </TabsTrigger>
        </TabsList>

        {["morning", "afternoon", "evening"].map((slotId) => {
          const dev = remoteDevotionals?.find(d => d.id === slotId);
          if (!dev) return null;
          
          return (
            <TabsContent key={slotId} value={slotId} className="animate-fade-in outline-none m-0">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-2">
                <div className="lg:col-span-8">
                  <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-10 md:p-16 relative overflow-hidden shadow-2xl min-h-[500px] flex flex-col group border-t-4 border-accent/20">
                    <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity duration-1000">
                      <Target className="h-64 w-64 text-accent" />
                    </div>
                    
                    <div className="relative z-10 space-y-10 h-full flex flex-col">
                      <div className="space-y-4">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-primary shadow-xl">
                            <Zap className="h-6 w-6 text-accent fill-accent" />
                          </div>
                          <div className="space-y-1 min-w-0 flex-1">
                            <span className="text-[10px] font-black uppercase text-accent tracking-[0.4em]">{dev.subtitle}</span>
                            <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none tracking-tighter truncate">{dev.title}</h3>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="relative py-6">
                          <Quote className="absolute top-0 left-0 h-10 w-10 text-accent/10 -translate-x-4 -translate-y-4 rotate-180" />
                          <p className="text-2xl md:text-4xl font-black italic text-white leading-tight break-words drop-shadow-lg">
                            "{dev.verse}"
                          </p>
                          <Badge variant="outline" className="mt-4 border-accent/30 text-accent font-black uppercase text-[10px] tracking-widest px-4 py-1">
                            {dev.reference}
                          </Badge>
                        </div>

                        <p className="text-sm md:text-lg text-slate-300 leading-relaxed font-medium italic border-l-4 border-accent/20 pl-8">
                          {dev.message}
                        </p>
                      </div>

                      <div className="mt-auto pt-10 flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-white/5">
                        <div className="flex items-center gap-4">
                          <Button 
                            onClick={() => playDevotionalAudio(slotId, `${dev.title}. ${dev.verse}. ${dev.message}`)}
                            className={cn(
                              "h-14 px-8 rounded-2xl font-black uppercase italic text-[10px] shadow-2xl transition-all",
                              isPlaying === slotId ? "bg-red-500 text-white" : "bg-white text-black hover:bg-accent hover:text-white"
                            )}
                          >
                            {isPlaying === slotId ? (
                              <Square className="h-4 w-4 mr-2 fill-current" />
                            ) : (
                              <Volume2 className="h-4 w-4 mr-2" />
                            )}
                            {isPlaying === slotId ? "Stop Signal" : "Spoken Signal"}
                          </Button>
                          <Badge className="bg-emerald-500/20 text-emerald-500 border-none px-4 py-1.5 font-black text-[8px] uppercase tracking-widest rounded-full flex items-center gap-2">
                            <ShieldCheck className="h-3 w-3" /> Encrypted Coordinate
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>

                <div className="lg:col-span-4 space-y-8">
                  <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-8 border border-slate-50 relative overflow-hidden group">
                    <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform"><Target className="h-32 w-32" /></div>
                    <div className="space-y-4 relative z-10">
                      <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-accent shadow-lg">
                        <Target className="h-6 w-6" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xl font-black uppercase italic text-slate-900 leading-none">Focus Area</h4>
                        <p className="text-[10px] font-black uppercase text-accent tracking-widest">{dev.focus}</p>
                      </div>
                    </div>
                    <p className="text-sm text-slate-500 font-medium italic leading-relaxed relative z-10">
                      "This signal is designed to activate specific sectors of your spiritual armor today. Ensure full focus during this synchronization cycle."
                    </p>
                  </Card>

                  <Card className="rounded-[3rem] border-none bg-primary text-white p-10 space-y-8 shadow-2xl relative overflow-hidden group border-l-8 border-accent">
                    <div className="absolute top-0 right-0 p-6 opacity-10"><Flame className="h-24 w-24" /></div>
                    <div className="space-y-4 relative z-10">
                        <h4 className="text-xl font-black uppercase italic">Action Protocol</h4>
                        <p className="text-white/60 text-sm font-medium italic leading-relaxed">
                          "Do not merely listen to the word, but walk it out. Establish this truth in your local sector today."
                        </p>
                        <Button variant="ghost" onClick={() => router.push('/dashboard/feed')} className="p-0 text-white font-black uppercase text-[9px] tracking-widest flex items-center gap-2 hover:text-accent hover:bg-transparent">
                          Share Insight to Feed <ArrowRight className="h-3 w-3" />
                        </Button>
                    </div>
                  </Card>
                </div>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>

      <footer className="text-center pt-10">
        <div className="inline-flex flex-col items-center gap-4 px-10 py-6 bg-slate-100 rounded-[2.5rem] border border-slate-200">
          <div className="flex items-center gap-4">
            <BookOpen className="h-5 w-5 text-primary shrink-0" />
            <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">Unbroken Daily Signal</span>
          </div>
          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Growing In Faith Global Church • 2026</p>
        </div>
      </footer>
    </div>
  );
}
