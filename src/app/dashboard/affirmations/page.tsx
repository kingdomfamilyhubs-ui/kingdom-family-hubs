"use client";

import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Zap, 
  Sparkles, 
  ChevronLeft, 
  RotateCcw, 
  ShieldCheck, 
  Quote,
  Flame,
  Crown,
  Loader2,
  BookMarked,
  Volume2,
  Square
} from "lucide-react";
import { useRouter } from "next/navigation";
import { AFFIRMATIONS, type Affirmation } from "@/lib/affirmations";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Realm of Affirmation
 * A high-fidelity atmospheric terminal for prophetic identity alignment.
 * UPDATED: Hardened against WebView environments missing speech engines.
 */
export default function AffirmationRealm() {
  const router = useRouter();
  const [current, setCurrent] = useState<Affirmation | null>(null);
  const [isRotating, setIsRotating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const loadVoices = () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        try {
          setVoices(window.speechSynthesis.getVoices());
        } catch (e) {
          console.warn("[ACOUSTIC] Failed to retrieve device voices.");
        }
      }
    };

    loadVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    
    handleNewDeclaration();

    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleNewDeclaration = () => {
    stopSpeech();
    setIsRotating(true);
    
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * AFFIRMATIONS.length);
      setCurrent(AFFIRMATIONS[randomIndex]);
      setIsRotating(false);
    }, 500);
  };

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    setIsPlaying(false);
  };

  const playDecreeAudio = () => {
    if (isPlaying) {
      stopSpeech();
      return;
    }

    if (!current || typeof window === 'undefined' || !window.speechSynthesis) {
      return;
    }
    
    try {
      const text = `${current.text}. ${current.reference}.`;
      const utterance = new SpeechSynthesisUtterance(text);
      
      const preferredVoice = voices.find(v => 
        (v.lang.startsWith('en') && v.name.includes('Male')) || 
        v.name.includes('Google UK English')
      ) || voices[0];

      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.rate = 0.85;

      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      setIsPlaying(false);
    }
  };

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50" onClick={() => router.push('/dashboard')}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full">
            Prophetic Realm
          </Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-accent font-black uppercase tracking-[0.3em] text-[10px]">
            <Sparkles className="h-4 w-4" />
            Canonical Synchronization
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900">Prophetic Decrees</h2>
          <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
            "Direct access to {AFFIRMATIONS.length}+ biblically anchored prophetic decrees covering Genesis to Revelation."
          </p>
        </div>
      </header>

      <section className="px-2">
        <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-10 md:p-20 relative overflow-hidden shadow-2xl min-h-[550px] flex flex-col items-center justify-center text-center group">
          <div className="absolute inset-0 bg-gold-gradient opacity-[0.03] pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
            <Crown className="h-[500px] w-[500px] text-accent" />
          </div>

          <AnimatePresence mode="wait">
            {current && (
              <motion.div 
                key={current.text}
                initial={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="relative z-10 space-y-10 w-full max-w-4xl"
              >
                <div className="flex flex-col items-center gap-6 mb-8">
                  <div className="h-16 w-16 rounded-[1.5rem] bg-accent/20 flex items-center justify-center border border-accent/20 shadow-[0_0_30px_rgba(212,175,55,0.2)]">
                    <Quote className="h-8 w-8 text-accent" />
                  </div>
                  <Badge variant="outline" className="border-accent/20 text-accent font-black uppercase text-[8px] tracking-[0.4em] px-4 py-1 flex items-center gap-2">
                    <BookMarked className="h-3 w-3" />
                    {current.category}
                  </Badge>
                </div>

                <div className="space-y-8">
                  <h3 className="text-3xl md:text-5xl lg:text-7xl font-black uppercase italic leading-[1] tracking-tighter text-white drop-shadow-2xl">
                    {current.text}
                  </h3>
                  <div className="flex items-center justify-center gap-4">
                    <div className="h-px w-12 bg-accent/30" />
                    <span className="text-accent font-black text-xs md:text-sm uppercase tracking-[0.2em]">
                      {current.reference}
                    </span>
                    <div className="h-px w-12 bg-accent/30" />
                  </div>
                </div>

                <div className="pt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button 
                    onClick={handleNewDeclaration}
                    disabled={isRotating}
                    className="h-16 px-12 bg-white text-black hover:bg-accent hover:text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95 group w-full sm:w-auto"
                  >
                    {isRotating ? (
                      <Loader2 className="h-5 w-5 animate-spin mr-3" />
                    ) : (
                      <RotateCcw className="h-5 w-5 mr-3 group-hover:rotate-180 transition-transform duration-500" />
                    )}
                    Next Signal
                  </Button>

                  <Button 
                    onClick={playDecreeAudio}
                    disabled={isRotating}
                    className={cn(
                      "h-16 px-12 rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95 w-full sm:w-auto",
                      isPlaying ? "bg-accent text-white" : "bg-white/10 text-white hover:bg-white/20"
                    )}
                  >
                    {isPlaying ? (
                      <Square className="h-5 w-5 mr-3 fill-current" />
                    ) : (
                      <Volume2 className="h-5 w-5 mr-3" />
                    )}
                    {isPlaying ? "Stop Signal" : "Spoken Signal"}
                  </Button>
                </div>
                
                <div className="flex items-center justify-center gap-3 text-emerald-500 bg-emerald-500/10 px-6 py-2 rounded-full border border-emerald-500/20 w-fit mx-auto mt-6">
                  <ShieldCheck className="h-4 w-4" />
                  <span className="text-[9px] font-black uppercase tracking-[0.3em]">Institutional Anchor Verified</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </section>

      <section className="px-2 grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-[2.5rem] border-none bg-white p-8 shadow-xl border border-slate-100 group">
          <div className="space-y-4">
             <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
               <Flame className="h-6 w-6" />
             </div>
             <h4 className="text-xl font-black uppercase italic leading-none text-slate-900">The Living Word</h4>
             <p className="text-xs text-slate-500 font-medium italic leading-relaxed">
               "These prophetic decrees are extracted from the 66 books of the Word of God to stabilize your identity."
             </p>
          </div>
        </Card>
        
        <Card className="rounded-[2.5rem] border-none bg-white p-8 shadow-xl border border-slate-100 group">
          <div className="space-y-4">
             <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
               <Zap className="h-6 w-6" />
             </div>
             <h4 className="text-xl font-black uppercase italic leading-none text-slate-900">Identity Sync</h4>
             <p className="text-xs text-slate-500 font-medium italic leading-relaxed">
               "Man shall not live by bread alone, but by every word that proceeds from the mouth of God."
             </p>
          </div>
        </Card>

        <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-8 shadow-xl border border-white/5 group">
          <div className="space-y-4">
             <div className="h-12 w-12 rounded-2xl bg-accent flex items-center justify-center text-primary shadow-lg group-hover:scale-110 transition-transform">
               <ShieldCheck className="h-6 w-6" />
             </div>
             <h4 className="text-xl font-black uppercase italic leading-none">Grid Security</h4>
             <p className="text-slate-400 text-xs font-medium italic leading-relaxed">
               "Daily prophetic decrees ensure your spiritual coordinates remain aligned with the Kingdom mandate."
             </p>
          </div>
        </Card>
      </section>

      <footer className="text-center pt-10">
        <div className="inline-flex flex-col items-center gap-4 px-10 py-6 bg-slate-100 rounded-[2.5rem] border border-slate-200">
          <div className="flex items-center gap-4">
            <Sparkles className="h-5 w-5 text-accent shrink-0" />
            <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">66 Books • 1 Signal</span>
          </div>
          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Growing In Faith Global Church • 2026</p>
        </div>
      </footer>
    </div>
  );
}
