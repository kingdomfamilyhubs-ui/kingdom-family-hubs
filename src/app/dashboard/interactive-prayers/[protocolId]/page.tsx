"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { PRAYER_PROTOCOLS } from "@/lib/prayer-protocols";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  ChevronRight, 
  RotateCcw, 
  Volume2, 
  ShieldCheck, 
  Flame,
  Loader2,
  Zap,
  Target,
  Quote,
  Shield,
  Square,
  Sparkles,
  Activity,
  Cpu,
  BookOpen
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useUser, useFirestore } from "@/firebase";
import { doc, setDoc, serverTimestamp, increment } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { usePersistentSignal } from "@/lib/persistent-signal";
import { generateStoryAudio } from "@/ai/flows/generate-audio-flow";

export default function PrayerTrackExperience() {
  const { protocolId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { playSignal } = usePersistentSignal();
  
  const [step, setStep] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const protocol = PRAYER_PROTOCOLS.find(p => p.id === protocolId);

  if (!protocol) return <div className="p-20 text-center uppercase font-black">Protocol Coordinate Lost</div>;

  const totalSteps = protocol.steps.length;
  const progress = ((step + 1) / totalSteps) * 100;
  const currentStep = protocol.steps[step];

  const handleNext = async () => {
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      await handleCompleteProtocol();
    }
  };

  const handleCompleteProtocol = async () => {
    if (!user) return;
    setIsSyncing(true);
    try {
      // Logic for growth impact
      const profileRef = doc(firestore, "profiles", user.uid);
      await setDoc(profileRef, { 
        intercessionCount: increment(1),
        updatedAt: serverTimestamp() 
      }, { merge: true });
      
      setIsFinished(true);
      toast({ title: "Signal Locked", description: "Your intercession has been synchronized with the grid." });
    } catch (e) {
      setIsFinished(true);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const playDecreeAudio = async () => {
    if (loadingAudio) return;
    setLoadingAudio(true);
    try {
      const text = `${currentStep.title}. Scripture: ${currentStep.scripture}. My Decree: ${currentStep.decree}`;
      const result = await generateStoryAudio({ text });
      
      playSignal({
        id: `prayer_${protocol.id}_${step}`,
        title: currentStep.title,
        author: protocol.title,
        thumbnailUrl: `https://picsum.photos/seed/${protocol.id}/200/200`,
        url: result.audioUri,
        type: 'AUDIO'
      });
    } catch (e) {
      console.error("Audio failed", e);
    } finally {
      setLoadingAudio(false);
    }
  };

  if (isFinished) {
    return (
      <div className="max-w-5xl mx-auto py-12 px-4 space-y-12 animate-fade-in text-center">
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative inline-block">
          <div className="absolute inset-0 bg-primary rounded-full blur-[100px] opacity-20 animate-pulse" />
          <div className="h-40 w-40 md:h-64 md:w-64 rounded-full bg-[#0b0e14] border-8 border-primary shadow-2xl flex items-center justify-center mx-auto relative z-10">
            <ShieldCheck className="h-20 w-20 md:h-32 md:w-32 text-primary animate-bounce" />
          </div>
        </motion.div>

        <div className="space-y-4">
          <h2 className="text-4xl md:text-7xl font-black uppercase italic text-slate-900 leading-none">Mantle <br /> Synchronized</h2>
          <p className="text-slate-500 text-lg font-medium italic">"You've completed the {protocol.title} intercessory mandate!"</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="rounded-[3rem] border-none bg-primary text-white p-8 md:p-12 shadow-xl relative group overflow-hidden h-full border-l-8 border-accent">
            <div className="absolute top-0 right-0 p-6 opacity-10"><Zap className="h-32 w-32" /></div>
            <div className="space-y-6 relative z-10 text-left">
              <div className="flex items-center gap-3">
                <Flame className="h-6 w-6 text-accent" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em]">Warfare Impact</span>
              </div>
              <p className="text-xl md:text-2xl font-black uppercase italic leading-tight">"A major spiritual coordinate has been secured in your territory."</p>
            </div>
          </Card>

          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-8 md:p-12 shadow-xl relative group overflow-hidden h-full">
            <div className="absolute top-0 right-0 p-6 opacity-10"><Sparkles className="h-32 w-32" /></div>
            <div className="space-y-6 relative z-10 text-left">
              <div className="flex items-center gap-3">
                <Target className="h-6 w-6 text-primary" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em]">Next Mission</span>
              </div>
              <p className="text-lg md:text-xl font-medium leading-relaxed italic text-slate-400">"Maintain this signal for the next 7 global cycles to anchor the breakthrough."</p>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Button onClick={() => { setStep(0); setIsFinished(false); }} variant="outline" className="h-16 rounded-2xl border-2 border-slate-200 font-black uppercase italic text-xs flex items-center justify-center gap-2">
            <RotateCcw className="h-5 w-5" /> Re-Sync Mandate
          </Button>
          <Button onClick={() => router.push('/dashboard/interactive-prayers')} className="h-16 rounded-2xl bg-primary text-white font-black uppercase italic text-xs shadow-xl flex items-center justify-center gap-2">
            Return to HQ <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-140px)] flex flex-col animate-fade-in bg-white shadow-2xl rounded-[3rem] overflow-hidden border border-slate-100">
      <header className="p-6 md:p-8 border-b border-slate-100 bg-[#0b0e14] flex items-center justify-between shrink-0 text-white">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full text-white/40 hover:text-white">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
              <h3 className="text-lg font-black uppercase italic leading-none">{protocol.title}</h3>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className={cn("h-full transition-all duration-500", protocol.color)} style={{ width: `${progress}%` }} />
              </div>
              <span className="text-[8px] font-black text-slate-500 uppercase">{step + 1} / {totalSteps} Command Points</span>
            </div>
          </div>
        </div>
        <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg">
          War Room Active
        </Badge>
      </header>

      <main className="flex-1 overflow-hidden relative bg-slate-50/30 flex flex-col items-center justify-center p-6 md:p-12">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
           <svg viewBox="0 0 1000 1000" className="w-full h-full fill-primary">
              <pattern id="grid-prayer" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
              </pattern>
              <rect width="100%" height="100%" fill="url(#grid-prayer)" />
           </svg>
        </div>

        <div className="w-full max-w-4xl space-y-12 relative z-10">
          <AnimatePresence mode="wait">
            <motion.div 
              key={step} 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 1.05, y: -20 }}
              className="space-y-10"
            >
              <div className="text-center space-y-4">
                 <Badge variant="outline" className="border-primary/20 text-primary font-black uppercase text-[10px] tracking-[0.4em] px-6 py-2 rounded-full">
                    Point {step + 1}: {currentStep.title}
                 </Badge>
              </div>

              <Card className="rounded-[3.5rem] border-none bg-white shadow-2xl p-10 md:p-16 relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                    <Quote className="h-48 w-48 rotate-180" />
                 </div>
                 <div className="space-y-10 relative z-10">
                    <div className="space-y-6">
                       <div className="flex items-center gap-3">
                          <BookOpen className="h-5 w-5 text-primary" />
                          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Scriptural Anchor</span>
                       </div>
                       <p className="text-2xl md:text-4xl font-black italic text-slate-900 leading-tight">
                         "{currentStep.scripture}"
                       </p>
                       <Badge className="bg-slate-100 text-slate-500 border-none font-bold uppercase text-[10px] px-4 py-1.5 rounded-full">
                         {currentStep.reference}
                       </Badge>
                    </div>

                    <div className="h-px w-full bg-slate-100" />

                    <div className="space-y-6">
                       <div className="flex items-center gap-3">
                          <Flame className="h-5 w-5 text-red-500" />
                          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Prophetic Decree</span>
                       </div>
                       <p className="text-lg md:text-2xl font-bold italic text-primary leading-relaxed border-l-4 border-primary pl-8">
                         "{currentStep.decree}"
                       </p>
                    </div>
                 </div>
              </Card>

              <div className="flex justify-center">
                 <Button 
                  onClick={playDecreeAudio} 
                  disabled={loadingAudio}
                  className="h-16 px-10 bg-[#0b0e14] hover:bg-black text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105"
                 >
                   {loadingAudio ? <Loader2 className="h-5 w-5 animate-spin mr-3" /> : <Volume2 className="h-5 w-5 mr-3" />}
                   Acoustic Dispatch
                 </Button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <footer className="p-8 md:p-12 bg-white border-t border-slate-100 flex items-center justify-between shrink-0">
        <Button variant="outline" onClick={handleBack} disabled={step === 0} className="h-14 px-8 rounded-2xl border-2 border-slate-200 font-black uppercase text-[10px] disabled:opacity-30">
          Back
        </Button>
        
        <div className="hidden md:flex gap-3">
          {[...Array(totalSteps)].map((_, i) => (
            <div key={i} className={cn("h-3 w-3 rounded-full transition-all duration-500", i === step ? "w-10 " + protocol.color : "bg-slate-100")} />
          ))}
        </div>

        <Button onClick={handleNext} disabled={isSyncing} className={cn("h-14 px-12 rounded-2xl text-white font-black uppercase text-[10px] shadow-xl flex items-center justify-center gap-3", protocol.color)}>
          {isSyncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4 fill-current" />}
          {step === totalSteps - 1 ? "Complete Protocol" : "Next Command"}
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </footer>
    </div>
  );
}
