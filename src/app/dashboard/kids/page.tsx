"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Star, 
  Play, 
  Map as MapIcon, 
  Sparkles, 
  ChevronRight, 
  Crown,
  Gamepad2,
  Trophy,
  Rocket,
  Bird,
  Heart,
  CheckCircle2,
  Volume2,
  Loader2,
  Zap,
  ShieldCheck,
  Tv,
  MonitorPlay,
  Wifi
} from "lucide-react";
import { BIBLE_STORIES } from "@/lib/kids-content";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { generateStoryAudio } from "@/ai/flows/generate-audio-flow";
import { useUser, useFirestore } from "@/firebase";
import { doc, serverTimestamp, increment } from "firebase/firestore";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/context/LanguageContext";
import { AutoTranslate } from "@/components/auto-translate";

export default function KidsAdventureMap() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [memorized, setMemorized] = useState(false);

  const playVerseAudio = async () => {
    if (loadingAudio) return;
    setLoadingAudio(true);
    try {
      const { audioUri } = await generateStoryAudio({ 
        text: "Children, obey your parents in the Lord, for this is right." 
      });
      const audio = new Audio(audioUri);
      audio.play();
    } catch (e) {
      console.error("Audio failed", e);
    } finally {
      setLoadingAudio(false);
    }
  };

  const handleMemorized = () => {
    if (!user || !firestore || memorized) return;
    setMemorized(true);
    
    // DISPATCH NON-BLOCKING SIGNAL
    const profileRef = doc(firestore, "profiles", user.uid);
    setDocumentNonBlocking(profileRef, { 
      kidsAdventuresCount: increment(1),
      updatedAt: serverTimestamp() 
    }, { merge: true });
    
    toast({ 
      title: "Hero Impartation!", 
      description: "You've earned a growth point for your memory verse mastery!" 
    });
  };

  return (
    <div className="max-full space-y-12 animate-fade-in pb-32 relative">
      {/* MISSION PATH SVG - BACKGROUND LAYER */}
      <div className="absolute inset-0 pointer-events-none z-0 hidden lg:block overflow-visible" style={{ top: '300px' }}>
        <svg width="100%" height="800" viewBox="0 0 1000 800" fill="none" className="opacity-10">
          <path 
            d="M 150 100 C 400 100, 600 300, 850 300 S 150 500, 150 700 S 600 900, 850 900" 
            stroke="currentColor" 
            strokeWidth="20" 
            strokeLinecap="round" 
            strokeDasharray="40 40"
            className="text-primary animate-[dash_60s_linear_infinite]"
          />
        </svg>
      </div>

      <header className="text-center space-y-4 px-2 relative z-10">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center gap-3 bg-primary/10 text-primary px-6 py-2 rounded-full border-2 border-primary/20"
        >
          <Sparkles className="h-5 w-5 text-yellow-500 animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em]">{t('kids_hq')}</span>
        </motion.div>
        <h1 className="text-4xl md:text-8xl font-black italic uppercase text-slate-900 leading-none tracking-tighter">
          <AutoTranslate>{t('adventure_map')}</AutoTranslate>
        </h1>
        <p className="text-slate-500 text-sm md:text-xl font-medium italic">
          <AutoTranslate>"Explore the Bible and become a Kingdom Hero!"</AutoTranslate>
        </p>
      </header>

      {/* ROYAL KIDS TV BROADCAST SECTOR */}
      <section className="px-2 relative z-10">
        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative group border-t-4 border-accent">
          <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:scale-125 transition-transform duration-700">
            <Tv className="h-48 w-48 text-accent" />
          </div>
          <CardContent className="p-8 md:p-16 flex flex-col lg:flex-row items-center justify-between gap-10 relative z-10">
            <div className="space-y-6 flex-1 min-w-0">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl bg-accent text-primary flex items-center justify-center shadow-lg animate-pulse">
                  <MonitorPlay className="h-7 w-7" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <Badge className="bg-red-600 text-white border-none px-4 py-1.5 font-black text-[8px] uppercase tracking-widest rounded-full animate-pulse">LIVE</Badge>
                    <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Signal Active</span>
                  </div>
                  <h2 className="text-3xl md:text-6xl font-black uppercase italic leading-none">{t('royal_kids_tv')}</h2>
                </div>
              </div>
              <p className="text-slate-400 text-base md:text-xl font-medium italic leading-relaxed max-w-xl">
                <AutoTranslate>"24/7 Kingdom adventures, cartoons, and spiritual briefings. The sound of the next generation."</AutoTranslate>
              </p>
              <Button 
                onClick={() => router.push('/dashboard/kids/tv')}
                className="h-16 px-12 bg-white text-black hover:bg-accent hover:text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95 group/btn w-full sm:w-auto"
              >
                <Wifi className="h-5 w-5 mr-3 text-primary group-hover/btn:text-white" />
                {t('watch_now')}
              </Button>
            </div>
            <div className="hidden lg:block w-[400px] h-[300px] rounded-[2.5rem] overflow-hidden border-8 border-white/5 shadow-2xl bg-black relative">
              <img 
                src="https://picsum.photos/seed/kidstv/800/600" 
                className="w-full h-full object-cover opacity-40 grayscale"
                alt="TV Preview"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                 <Play className="h-16 w-16 text-white/50" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* THE ADVENTURE GRID */}
      <section className="px-2 relative z-10">
        <div className="flex items-center gap-3 mb-10 px-4">
          <Gamepad2 className="h-6 w-6 text-primary" />
          <h3 className="text-2xl font-black uppercase italic text-slate-900"><AutoTranslate>Adventure Missions</AutoTranslate></h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {BIBLE_STORIES.map((story, idx) => (
            <motion.div
              key={story.id}
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.05, rotate: idx % 2 === 0 ? 1 : -1 }}
              whileTap={{ scale: 0.95 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card 
                className={cn(
                  "rounded-[3rem] border-none shadow-2xl overflow-hidden cursor-pointer h-full flex flex-col group relative",
                  story.color
                )}
                onClick={() => router.push(`/dashboard/kids/${story.id}`)}
              >
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-700">
                  <Star className="h-32 w-32 text-white fill-white" />
                </div>
                
                <div className="p-10 space-y-6 flex-1 text-white relative z-10">
                  <div className="flex justify-between items-start">
                    <div className="h-20 w-20 rounded-3xl bg-white/20 backdrop-blur-xl flex items-center justify-center text-4xl shadow-xl">
                      {story.icon}
                    </div>
                    <Badge className="bg-white text-slate-900 border-none font-black text-[9px] uppercase px-4 py-1.5 rounded-full">
                      Level {idx + 1}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-3xl font-black uppercase italic leading-none"><AutoTranslate>{story.title}</AutoTranslate></h3>
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-80"><AutoTranslate>{story.subtitle}</AutoTranslate></p>
                  </div>
                  
                  <p className="text-sm font-medium leading-relaxed italic opacity-90">
                    "<AutoTranslate>{story.summary}</AutoTranslate>"
                  </p>
                </div>

                <div className="p-10 pt-0 relative z-10">
                  <Button className="w-full h-16 bg-white text-slate-900 hover:bg-slate-100 rounded-2xl font-black uppercase italic text-xs shadow-xl flex items-center justify-center gap-3 group">
                    <Play className="h-5 w-5 fill-current transition-transform group-hover:scale-125" /> <AutoTranslate>Start Adventure</AutoTranslate>
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* DAILY QUEST SECTOR */}
      <section className="px-2 relative z-10">
        <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-10 md:p-20 relative overflow-hidden shadow-2xl group">
          <div className="absolute top-0 right-0 p-12 opacity-5"><Trophy className="h-64 w-64 text-yellow-500" /></div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge className="bg-yellow-500 text-black border-none px-6 py-2 font-black text-[10px] uppercase tracking-widest rounded-full">{t('daily_quest')}</Badge>
                <h2 className="text-4xl md:text-6xl font-black uppercase italic leading-none">{t('hero_training')}</h2>
                <p className="text-slate-400 text-lg italic font-medium"><AutoTranslate>"Power up your heart with today's Memory Verse!"</AutoTranslate></p>
              </div>

              <div className="bg-white/5 border-2 border-dashed border-white/10 p-10 rounded-[3rem] text-center space-y-6 relative group">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="absolute top-4 right-4 h-10 w-10 rounded-xl text-primary bg-white/5 hover:bg-white/10"
                  onClick={playVerseAudio}
                  disabled={loadingAudio}
                >
                  {loadingAudio ? <Loader2 className="h-4 w-4 animate-spin" /> : <Volume2 className="h-4 w-4" />}
                </Button>
                <motion.p 
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  className="text-2xl md:text-4xl font-black uppercase italic text-yellow-500 leading-tight"
                >
                  <AutoTranslate>"Children, obey your parents in the Lord, for this is right."</AutoTranslate>
                </motion.p>
                <div className="flex items-center justify-center gap-3">
                   <Badge variant="outline" className="text-xs font-black border-white/20 text-slate-400">Ephesians 6:1</Badge>
                </div>
              </div>

              {memorized ? (
                <div className="w-full h-16 bg-emerald-500/20 border-2 border-emerald-500/30 rounded-2xl flex items-center justify-center gap-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                  <span className="text-emerald-500 font-black uppercase italic text-xs">{t('quest_mastered')}</span>
                </div>
              ) : (
                <Button 
                  onClick={handleMemorized}
                  className="w-full h-16 bg-primary text-white rounded-2xl font-black uppercase italic text-xs shadow-2xl hover:scale-105 transition-all group"
                >
                  <ShieldCheck className="h-5 w-5 mr-3 transition-transform group-hover:scale-125" /> {t('memorized')}
                </Button>
              )}
            </div>

            <div className="hidden lg:grid grid-cols-2 gap-4">
              {[
                { label: "Wisdom", icon: Bird, color: "bg-blue-500" },
                { label: "Courage", icon: Crown, color: "bg-red-500" },
                { label: "Love", icon: Heart, color: "bg-pink-500" },
                { label: "Faith", icon: Rocket, color: "bg-purple-500" }
              ].map((attr) => (
                <motion.div 
                  key={attr.label}
                  whileHover={{ y: -5 }}
                  className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 flex flex-col items-center justify-center text-center gap-4 hover:bg-white/10 transition-all"
                >
                  <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center text-white shadow-xl", attr.color)}>
                    <attr.icon className="h-7 w-7" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.3em]">{attr.label}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </Card>
      </section>

      <footer className="text-center py-10 space-y-4">
        <div className="inline-flex items-center gap-3 px-8 py-3 bg-slate-100 rounded-full border border-slate-200">
          <Gamepad2 className="h-5 w-5 text-primary" />
          <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500"><AutoTranslate>More Adventures Coming Soon</AutoTranslate></span>
        </div>
      </footer>

      <style jsx global>{`
        @keyframes dash {
          to { stroke-dashoffset: -1000; }
        }
      `}</style>
    </div>
  );
}
