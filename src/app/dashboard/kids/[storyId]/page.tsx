
"use client";

import React, { useState, useRef, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { BIBLE_STORIES } from "@/lib/kids-content";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  ChevronLeft, 
  ChevronRight, 
  RotateCcw, 
  Star, 
  Sparkles, 
  Trophy, 
  CheckCircle2, 
  Volume2,
  Gamepad2,
  BookOpen,
  Loader2,
  Zap
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { generateStoryAudio } from "@/ai/flows/generate-audio-flow";
import { useUser, useFirestore } from "@/firebase";
import { doc, setDoc, serverTimestamp, increment } from "firebase/firestore";

export default function StoryTheater() {
  const { storyId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  
  const [step, setStep] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const story = BIBLE_STORIES.find(s => s.id === storyId);

  if (!story) return <div className="p-20 text-center uppercase font-black">Adventure Signal Lost</div>;

  const totalSteps = story.parts.length;
  const progress = ((step + 1) / totalSteps) * 100;
  const currentPart = story.parts[step];

  const handleNext = async () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      await handleCompleteAdventure();
    }
  };

  const handleCompleteAdventure = async () => {
    if (!user) return;
    setIsSyncing(true);
    try {
      const profileRef = doc(firestore, "profiles", user.uid);
      await setDoc(profileRef, { 
        kidsAdventuresCount: increment(1),
        updatedAt: serverTimestamp() 
      }, { merge: true });
      
      setIsFinished(true);
    } catch (e) {
      console.error("Adventure sync failed", e);
      setIsFinished(true); // Still finish even if sync fails for better UX
    } finally {
      setIsSyncing(false);
    }
  };

  const handleBack = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (step > 0) setStep(step - 1);
  };

  const playStoryAudio = async () => {
    if (loadingAudio) return;
    
    setLoadingAudio(true);
    try {
      const result = await generateStoryAudio({ text: currentPart.text });
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(result.audioUri);
      audioRef.current = audio;
      audio.play();
    } catch (e) {
      console.error("Audio generation failed:", e);
    } finally {
      setLoadingAudio(false);
    }
  };

  const playVerseAudio = async () => {
    if (loadingAudio) return;
    
    setLoadingAudio(true);
    try {
      const result = await generateStoryAudio({ text: story.memoryVerse });
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(result.audioUri);
      audioRef.current = audio;
      audio.play();
    } catch (e) {
      console.error("Audio generation failed:", e);
    } finally {
      setLoadingAudio(false);
    }
  };

  if (isFinished) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 space-y-12 animate-fade-in text-center">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative inline-block"
        >
          <div className="absolute inset-0 bg-yellow-400 rounded-full blur-[100px] opacity-20 animate-pulse" />
          <div className="h-40 w-40 md:h-64 md:w-64 rounded-full bg-yellow-500 border-8 border-white shadow-2xl flex items-center justify-center mx-auto relative z-10">
            <Trophy className="h-20 w-20 md:h-32 md:w-32 text-white animate-bounce" />
          </div>
        </motion.div>

        <div className="space-y-4">
          <h2 className="text-4xl md:text-7xl font-black uppercase italic text-slate-900 leading-none">Adventure <br /> Mastered!</h2>
          <p className="text-slate-500 text-lg font-medium italic">"You've completed the {story.title} adventure!"</p>
        </div>

        <Card className="rounded-[3rem] border-none bg-emerald-500 text-white p-8 md:p-12 shadow-xl border-b-8 border-emerald-700 relative group overflow-hidden">
           <div className="absolute top-0 right-0 p-6 opacity-10"><Zap className="h-32 w-32" /></div>
           <div className="space-y-6 relative z-10">
             <div className="flex items-center justify-center gap-3">
               <BookOpen className="h-6 w-6" />
               <span className="text-xs font-black uppercase tracking-widest">Memory Verse Reward</span>
             </div>
             <h3 className="text-2xl md:text-4xl font-black uppercase italic leading-tight">
               "{story.memoryVerse}"
             </h3>
             <Badge className="bg-white/20 text-white border-none font-black text-[10px] uppercase px-4 py-1.5 rounded-full">{story.reference}</Badge>
           </div>
           <Button 
             variant="ghost" 
             size="icon" 
             className="absolute top-4 right-4 h-12 w-12 rounded-2xl text-white hover:bg-white/10"
             onClick={playVerseAudio}
             disabled={loadingAudio}
           >
             {loadingAudio ? <Loader2 className="h-6 w-6 animate-spin" /> : <Volume2 className="h-6 w-6" />}
           </Button>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Button 
            onClick={() => { setStep(0); setIsFinished(false); }}
            variant="outline"
            className="h-16 rounded-2xl border-2 border-slate-200 font-black uppercase italic text-xs flex items-center justify-center gap-2"
          >
            <RotateCcw className="h-5 w-5" /> Re-Play Story
          </Button>
          <Button 
            onClick={() => router.push('/dashboard/kids')}
            className="h-16 rounded-2xl bg-primary text-white font-black uppercase italic text-xs shadow-xl flex items-center justify-center gap-2"
          >
            Back to Map <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-140px)] flex flex-col animate-fade-in bg-white shadow-2xl rounded-[3rem] overflow-hidden border border-slate-100">
      <header className="p-6 border-b border-slate-100 bg-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
            <ChevronLeft className="h-6 w-6 text-slate-400" />
          </Button>
          <div className="space-y-0.5">
            <h3 className="text-lg font-black uppercase italic leading-none">{story.title}</h3>
            <div className="flex items-center gap-2">
              <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className={cn("h-full transition-all duration-500", story.color)} style={{ width: `${progress}%` }} />
              </div>
              <span className="text-[8px] font-black text-slate-400 uppercase">{step + 1} / {totalSteps}</span>
            </div>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-12 w-12 rounded-2xl text-primary bg-slate-50"
          onClick={playStoryAudio}
          disabled={loadingAudio}
        >
          {loadingAudio ? <Loader2 className="h-6 w-6 animate-spin" /> : <Volume2 className="h-6 w-6" />}
        </Button>
      </header>

      <main className="flex-1 flex flex-col p-6 md:p-12 gap-8 overflow-hidden relative">
        <div className="flex-1 rounded-[3rem] bg-slate-100 overflow-hidden relative shadow-inner border-4 border-slate-200">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="absolute inset-0 flex items-center justify-center p-12"
            >
              <img 
                src={`https://picsum.photos/seed/${story.id}_${step}/1200/800`} 
                className="w-full h-full object-cover rounded-[2rem] shadow-2xl border-4 border-white"
                alt="Story Illustration"
              />
            </motion.div>
          </AnimatePresence>
          
          <div className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full z-30">
            <Sparkles className="h-4 w-4 text-yellow-400 animate-pulse" />
            <span className="text-[9px] font-black uppercase text-white tracking-widest">Active Adventure</span>
          </div>
        </div>

        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 md:p-12 relative z-10 shrink-0">
          <CardContent className="p-0 text-center space-y-6">
            <AnimatePresence mode="wait">
              <motion.p 
                key={step}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xl md:text-3xl font-bold text-slate-800 leading-relaxed italic"
              >
                "{currentPart.text}"
              </motion.p>
            </AnimatePresence>
          </CardContent>
        </Card>
      </main>

      <footer className="p-6 md:p-10 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0">
        <Button 
          variant="outline"
          onClick={handleBack}
          disabled={step === 0}
          className="h-14 px-8 rounded-2xl border-2 border-slate-200 font-black uppercase text-[10px] disabled:opacity-30"
        >
          Back
        </Button>
        
        <div className="flex gap-2">
          {[...Array(totalSteps)].map((_, i) => (
            <div key={i} className={cn(
              "h-2 w-2 rounded-full transition-all duration-300",
              i === step ? "w-6 " + story.color : "bg-slate-200"
            )} />
          ))}
        </div>

        <Button 
          onClick={handleNext}
          disabled={isSyncing}
          className={cn(
            "h-14 px-12 rounded-2xl text-white font-black uppercase text-[10px] shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2",
            story.color
          )}
        >
          {isSyncing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {step === totalSteps - 1 ? "Finish!" : "Next Page"}
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </footer>
    </div>
  );
}
