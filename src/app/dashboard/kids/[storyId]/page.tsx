"use client";

import React, { useState, useRef, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { BIBLE_STORIES } from "@/lib/kids-content";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  ChevronRight, 
  RotateCcw, 
  Trophy, 
  Volume2, 
  BookOpen, 
  Loader2, 
  Zap, 
  ShieldCheck, 
  FileText, 
  MessageCircle, 
  Lightbulb, 
  Target, 
  Layout 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { generateStoryAudio } from "@/ai/flows/generate-audio-flow";
import { useUser, useFirestore } from "@/firebase";
import { doc, setDoc, serverTimestamp, increment } from "firebase/firestore";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { usePersistentSignal } from "@/lib/persistent-signal";
import { AutoTranslate } from "@/components/auto-translate";

export default function StoryTheater() {
  const { storyId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { playSignal } = usePersistentSignal();
  
  const [step, setStep] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState("adventure");

  const story = BIBLE_STORIES.find(s => s.id === storyId);

  if (!story) return <div className="p-20 text-center uppercase font-black">Adventure Signal Lost</div>;

  const totalSteps = story.parts.length;
  const progress = ((step + 1) / totalSteps) * 100;
  const currentPart = story.parts[step];

  const handleNext = async () => {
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
      setIsFinished(true);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const playStoryAudio = async () => {
    if (loadingAudio) return;
    setLoadingAudio(true);
    try {
      const result = await generateStoryAudio({ text: currentPart.text });
      playSignal({
        id: `${story.id}_${step}`,
        title: `${story.title} - Part ${step + 1}`,
        author: "Kids Ministry HQ",
        thumbnailUrl: `https://picsum.photos/seed/${story.id}/200/200`,
        url: result.audioUri,
        type: 'AUDIO'
      });
    } catch (e) {
      console.error("Audio failed:", e);
    } finally {
      setLoadingAudio(false);
    }
  };

  const playVerseAudio = async () => {
    if (loadingAudio) return;
    setLoadingAudio(true);
    try {
      const result = await generateStoryAudio({ text: story.memoryVerse });
      playSignal({
        id: `${story.id}_verse`,
        title: "Memory Verse",
        author: story.title,
        thumbnailUrl: `https://picsum.photos/seed/${story.id}/200/200`,
        url: result.audioUri,
        type: 'AUDIO'
      });
    } catch (e) {
      console.error("Audio failed:", e);
    } finally {
      setLoadingAudio(false);
    }
  };

  if (isFinished) {
    return (
      <div className="max-w-5xl mx-auto py-12 px-4 space-y-12 animate-fade-in text-center">
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative inline-block">
          <div className="absolute inset-0 bg-yellow-400 rounded-full blur-[100px] opacity-20 animate-pulse" />
          <div className="h-40 w-40 md:h-64 md:w-64 rounded-full bg-yellow-500 border-8 border-white shadow-2xl flex items-center justify-center mx-auto relative z-10">
            <Trophy className="h-20 w-20 md:h-32 md:w-32 text-white animate-bounce" />
          </div>
        </motion.div>

        <div className="space-y-4">
          <h2 className="text-4xl md:text-7xl font-black uppercase italic text-slate-900 leading-none">Protocol <br /> Mastered!</h2>
          <p className="text-slate-500 text-lg font-medium italic">"You've completed the <AutoTranslate>{story.title}</AutoTranslate> curriculum adventure!"</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="rounded-[3rem] border-none bg-emerald-500 text-white p-8 md:p-12 shadow-xl border-b-8 border-emerald-700 relative group overflow-hidden h-full">
            <div className="absolute top-0 right-0 p-6 opacity-10"><Zap className="h-32 w-32" /></div>
            <div className="space-y-6 relative z-10">
              <div className="flex items-center justify-center gap-3">
                <BookOpen className="h-6 w-6" />
                <span className="text-xs font-black uppercase tracking-widest">Memory Verse Reward</span>
              </div>
              <h3 className="text-2xl md:text-4xl font-black uppercase italic leading-tight">
                "<AutoTranslate>{story.memoryVerse}</AutoTranslate>"
              </h3>
              <Badge className="bg-white/20 text-white border-none font-black text-[10px] uppercase px-4 py-1.5 rounded-full">{story.reference}</Badge>
            </div>
            <Button variant="ghost" size="icon" className="absolute top-4 right-4 h-12 w-12 rounded-2xl text-white hover:bg-white/10" onClick={playVerseAudio} disabled={loadingAudio}>
              {loadingAudio ? <Loader2 className="h-6 w-6 animate-spin" /> : <Volume2 className="h-6 w-6" />}
            </Button>
          </Card>

          <Card className="rounded-[3rem] border-none bg-primary text-white p-8 md:p-12 shadow-xl border-b-8 border-slate-900 relative group overflow-hidden h-full">
            <div className="absolute top-0 right-0 p-6 opacity-10"><Target className="h-32 w-32" /></div>
            <div className="space-y-6 relative z-10">
              <div className="flex items-center justify-center gap-3">
                <ShieldCheck className="h-6 w-6" />
                <span className="text-xs font-black uppercase tracking-widest">Mastery Application</span>
              </div>
              <div className="text-lg md:text-xl font-medium leading-relaxed italic">
                "<AutoTranslate>{story.lifeApplication}</AutoTranslate>"
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Button onClick={() => { setStep(0); setIsFinished(false); setActiveTab("adventure"); }} variant="outline" className="h-16 rounded-2xl border-2 border-slate-200 font-black uppercase italic text-xs flex items-center justify-center gap-2">
            <RotateCcw className="h-5 w-5" /> Re-Sync Lesson
          </Button>
          <Button onClick={() => router.push('/dashboard/kids')} className="h-16 rounded-2xl bg-primary text-white font-black uppercase italic text-xs shadow-xl flex items-center justify-center gap-2">
            Back to Grid <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="max-w-6xl mx-auto h-[calc(100vh-140px)] flex flex-col animate-fade-in bg-white shadow-2xl rounded-[3rem] overflow-hidden border border-slate-100">
      <header className="p-6 border-b border-slate-100 bg-white flex flex-col md:flex-row md:items-center justify-between shrink-0 gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
            <ChevronLeft className="h-6 w-6 text-slate-400" />
          </Button>
          <div className="space-y-0.5">
            <h3 className="text-lg font-black uppercase italic leading-none">
              <AutoTranslate>{story.title}</AutoTranslate>
            </h3>
            <div className="flex items-center gap-2">
              <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className={cn("h-full transition-all duration-500", story.color)} style={{ width: `${progress}%` }} />
              </div>
              <span className="text-[8px] font-black text-slate-400 uppercase">{step + 1} / {totalSteps}</span>
            </div>
          </div>
        </div>

        <TabsList className="bg-slate-100 p-1 rounded-2xl h-12 grid grid-cols-3 w-full md:w-80">
          <TabsTrigger value="adventure" className="rounded-xl font-black uppercase italic text-[9px]">Adventure</TabsTrigger>
          <TabsTrigger value="briefing" className="rounded-xl font-black uppercase italic text-[9px]">Briefing</TabsTrigger>
          <TabsTrigger value="engagement" className="rounded-xl font-black uppercase italic text-[9px]">Engagement</TabsTrigger>
        </TabsList>
      </header>

      <main className="flex-1 overflow-hidden relative bg-slate-50/50">
        <TabsContent value="adventure" className="h-full m-0 p-6 md:p-12 animate-fade-in flex flex-col gap-8">
          <div className="flex-1 rounded-[3rem] bg-slate-100 overflow-hidden relative shadow-inner border-4 border-slate-200">
            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="absolute inset-0 flex items-center justify-center p-12">
                <img src={`https://picsum.photos/seed/${story.id}_${step}/1200/800`} className="w-full h-full object-cover rounded-[2rem] shadow-2xl border-4 border-white" alt="Lesson Illustration" />
              </motion.div>
            </AnimatePresence>
            <Button variant="ghost" size="icon" className="absolute top-6 right-6 h-14 w-14 rounded-2xl text-primary bg-white shadow-xl hover:bg-slate-50 z-30" onClick={playStoryAudio} disabled={loadingAudio}>
              {loadingAudio ? <Loader2 className="h-6 w-6 animate-spin" /> : <Volume2 className="h-6 w-6" />}
            </Button>
          </div>
          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 md:p-10 relative z-10 shrink-0 border border-slate-100">
            <CardContent className="p-0 text-center">
              <AnimatePresence mode="wait">
                <motion.div key={step} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-xl md:text-3xl font-bold text-slate-800 leading-relaxed italic">
                  "<AutoTranslate>{currentPart.text}</AutoTranslate>"
                </motion.div>
              </AnimatePresence>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="briefing" className="h-full m-0 p-6 md:p-12 animate-fade-in">
          <ScrollArea className="h-full pr-4">
            <div className="max-w-3xl mx-auto space-y-12 pb-12">
              <section className="space-y-6">
                <div className="flex items-center gap-3">
                  <Target className="h-7 w-7 text-primary" />
                  <h4 className="text-2xl font-black uppercase italic">Lesson Objective</h4>
                </div>
                <div className="p-8 rounded-[2.5rem] bg-primary text-white shadow-xl relative overflow-hidden border-l-8 border-accent">
                   <Zap className="absolute top-1/2 right-4 -translate-y-1/2 h-24 w-24 opacity-10" />
                   <div className="text-xl font-bold italic leading-relaxed relative z-10">
                    "<AutoTranslate>{story.lessonObjective}</AutoTranslate>"
                   </div>
                </div>
              </section>

              <section className="space-y-6">
                <div className="flex items-center gap-3">
                  <FileText className="h-7 w-7 text-primary" />
                  <h4 className="text-2xl font-black uppercase italic">Study Notes</h4>
                </div>
                <div className="grid gap-4">
                  {story.studyNotes.map((note, idx) => (
                    <div key={idx} className="flex gap-6 items-start p-6 rounded-3xl bg-white border border-slate-100 shadow-sm group hover:border-primary/20 transition-all">
                      <div className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary font-black text-xs shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">{idx + 1}</div>
                      <div className="text-base font-medium text-slate-700 italic leading-relaxed">
                        <AutoTranslate>{note}</AutoTranslate>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <Card className="rounded-[3rem] border-none bg-accent/5 p-10 border-2 border-dashed border-accent/20">
                <div className="flex flex-col items-center text-center space-y-4">
                  <Badge className="bg-accent text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1">Golden Key</Badge>
                  <p className="text-slate-600 font-bold italic">"True Kingdom mastery comes from studying the Word in secret and walking it out in public."</p>
                </div>
              </Card>
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="engagement" className="h-full m-0 p-6 md:p-12 animate-fade-in">
          <ScrollArea className="h-full pr-4">
            <div className="max-w-3xl mx-auto space-y-12 pb-12">
              <section className="space-y-6">
                <div className="flex items-center gap-3">
                  <MessageCircle className="h-7 w-7 text-primary" />
                  <h4 className="text-2xl font-black uppercase italic">Reflection Inquiry</h4>
                </div>
                <div className="grid gap-4">
                  {story.reflectionQuestions.map((q, idx) => (
                    <Card key={idx} className="rounded-3xl border-none bg-white p-6 shadow-md flex gap-5 items-center group border border-slate-100">
                      <div className="h-10 w-10 rounded-2xl bg-primary/5 flex items-center justify-center text-primary shrink-0"><Lightbulb className="h-5 w-5" /></div>
                      <div className="text-sm font-black italic text-slate-900 leading-tight">
                        "<AutoTranslate>{q}</AutoTranslate>"
                      </div>
                    </Card>
                  ))}
                </div>
              </section>

              <section className="space-y-6">
                <div className="flex items-center gap-3">
                  <Layout className="h-7 w-7 text-primary" />
                  <h4 className="text-2xl font-black uppercase italic">Territorial Application</h4>
                </div>
                <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 md:p-12 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-5"><Zap className="h-48 w-48 text-accent" /></div>
                  <div className="relative z-10 space-y-6">
                    <div className="text-xl md:text-2xl font-medium leading-relaxed italic border-l-4 border-accent pl-8">
                      <AutoTranslate>{story.lifeApplication}</AutoTranslate>
                    </div>
                    <div className="pt-8 border-t border-white/5 flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Assignment Verified</span>
                      <ShieldCheck className="h-6 w-6 text-primary" />
                    </div>
                  </div>
                </Card>
              </section>
            </div>
          </ScrollArea>
        </TabsContent>
      </main>

      <footer className="p-6 md:p-10 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0">
        <Button variant="outline" onClick={handleBack} disabled={step === 0 || activeTab !== "adventure"} className="h-14 px-8 rounded-2xl border-2 border-slate-200 font-black uppercase text-[10px] disabled:opacity-30">
          Back
        </Button>
        
        <div className="hidden md:flex gap-2">
          {[...Array(totalSteps)].map((_, i) => (
            <div key={i} className={cn("h-2 w-2 rounded-full transition-all duration-300", i === step ? "w-6 " + story.color : "bg-slate-200")} />
          ))}
        </div>

        <Button onClick={handleNext} disabled={isSyncing || activeTab !== "adventure"} className={cn("h-14 px-12 rounded-2xl text-white font-black uppercase text-[10px] shadow-xl flex items-center justify-center gap-2", story.color)}>
          {isSyncing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {step === totalSteps - 1 ? "Certify Mastery!" : "Next Segment"}
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </footer>
    </Tabs>
  );
}
