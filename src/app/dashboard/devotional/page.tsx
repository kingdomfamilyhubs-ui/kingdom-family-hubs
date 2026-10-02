"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Zap, 
  Sparkles, 
  ChevronLeft, 
  Volume2, 
  ShieldCheck, 
  Quote,
  Loader2, 
  Sun,
  CloudSun,
  Moon,
  Target,
  CheckCircle2,
  Square,
  Clock,
  Shield,
  ChevronRight,
  User,
  Settings
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from "@/firebase";
import { collection, query, doc, setDoc, serverTimestamp, arrayUnion } from "firebase/firestore";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null) => email && ADMIN_EMAILS.includes(email.toLowerCase());

function DevotionalCover({ src, id }: { src?: string, id: string }) {
  const resolved = useResolvedMedia(src);
  if (!resolved && !src) return <div className="w-full h-full bg-[#0b0e14] flex items-center justify-center"><Zap className="h-10 w-10 text-white/5" /></div>;
  return (
    <img 
      src={resolved || src} 
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
      alt="Devotion Cover" 
    />
  );
}

const SLOTS = [
  { id: "morning", label: "Morning Manna", icon: Sun, color: "text-amber-500", bg: "bg-amber-50" },
  { id: "afternoon", label: "Afternoon Alignment", icon: CloudSun, color: "text-blue-500", bg: "bg-blue-50" },
  { id: "evening", label: "Evening Encounter", icon: Moon, color: "text-indigo-500", bg: "bg-indigo-50" }
];

export default function DailyDevotionalTerminal() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedDev, setSelectedDev] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);

  const devotionalsQuery = useMemoFirebase(() => 
    query(collection(firestore, "devotionals")),
    [firestore]
  );
  const { data: allDevotionals, isLoading } = useCollection(devotionalsQuery);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const handleComplete = async (dev: any) => {
    if (!user || !profileRef) return;
    setCompleting(true);
    try {
      const dayKey = `${selectedDate}_${dev.id}`;
      const completedList = profile?.completedDevotions || [];
      
      if (completedList.includes(dayKey)) {
        toast({ title: "Already Synchronized", description: "This devotion was previously recorded." });
        setCompleting(false);
        return;
      }

      await setDoc(profileRef, {
        completedDevotions: arrayUnion(dayKey),
        completedDevotionsCount: (profile?.completedDevotionsCount || 0) + 1,
        updatedAt: serverTimestamp()
      }, { merge: true });

      toast({ title: "Signal Synchronized", description: "Spiritual frequency verified for today." });
      setSelectedDev(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failure" });
    } finally {
      setCompleting(false);
    }
  };

  const playAudio = (text: string, id: string) => {
    if (isPlaying === id) {
      window.speechSynthesis.cancel();
      setIsPlaying(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setIsPlaying(null);
    window.speechSynthesis.speak(utterance);
    setIsPlaying(id);
  };

  const dayDevs = allDevotionals?.filter(d => d.id.startsWith(selectedDate)) || [];

  if (isLoading) return <div className="p-40 text-center"><Loader2 className="animate-spin h-10 w-10 mx-auto text-primary opacity-20" /></div>;

  const isAdmin = checkIsAdmin(user?.email) || profile?.roleId === "High Command" || profile?.roleId === "Admin";

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-2">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 w-full sm:w-auto" onClick={() => router.push('/dashboard')}>
            <ChevronLeft className="h-4 w-4 mr-2" /> {t('back')}
          </Button>
          <div className="flex items-center gap-4 w-full sm:w-auto">
            {isAdmin && (
              <Button 
                onClick={() => router.push('/dashboard/admin/devotionals')}
                variant="outline"
                className="h-10 px-6 rounded-xl border-2 font-black uppercase text-[9px] gap-2 hover:bg-primary hover:text-white transition-all shrink-0"
              >
                <Settings className="h-3.5 w-3.5" />
                Manage Devotions
              </Button>
            )}
            <Input 
              type="date" 
              value={selectedDate} 
              onChange={e => setSelectedDate(e.target.value)}
              className="h-10 rounded-xl bg-white border-slate-200 font-black text-[10px] flex-1 sm:w-40"
            />
            <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shrink-0">Daily Bread</Badge>
          </div>
        </div>
        <div className="space-y-2 text-center sm:text-left">
          <div className="flex items-center gap-2 text-accent font-black uppercase tracking-[0.3em] text-[10px] justify-center sm:justify-start">
            <Sparkles className="h-4 w-4" />
            Prophetic Synchronization
          </div>
          <h2 className="text-3xl md:text-6xl font-black italic uppercase leading-none text-slate-900">Daily Devotions</h2>
          <p className="text-muted-foreground text-sm font-medium italic max-w-2xl">
            "Access high-fidelity daily intelligence to maintain your spiritual frequency through our institutional devotions."
          </p>
        </div>
      </header>

      <section className="px-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {SLOTS.map((slot) => {
          const dev = dayDevs.find(d => d.id.endsWith(slot.id));
          const isDone = profile?.completedDevotions?.includes(`${selectedDate}_${slot.id}`);

          return (
            <Card 
              key={slot.id} 
              className={cn(
                "rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden flex flex-col group h-full border border-slate-100 transition-all hover:scale-[1.02] cursor-pointer",
                !dev && "opacity-50 grayscale"
              )}
              onClick={() => dev && setSelectedDev(dev)}
            >
              <div className="aspect-video relative overflow-hidden bg-slate-100 shrink-0">
                <DevotionalCover src={dev?.imageUrl} id={slot.id} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute top-4 right-4">
                  <Badge className={cn("text-white border-none font-black text-[7px] uppercase px-3 py-1 rounded-full", dev ? "bg-primary" : "bg-slate-400")}>
                    {slot.id}
                  </Badge>
                </div>
                {isDone && (
                  <div className="absolute top-4 left-4 bg-emerald-500 text-white p-2 rounded-full shadow-lg">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                )}
              </div>
              <CardContent className="p-8 flex-1 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <slot.icon className={cn("h-4 w-4", slot.color)} />
                    <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">{slot.label}</span>
                  </div>
                  <h4 className="text-xl font-black uppercase italic leading-none group-hover:text-primary transition-colors line-clamp-2 min-h-[2.5rem]">
                    {dev?.title || "Signal Pending"}
                  </h4>
                  <p className="text-xs text-slate-500 italic leading-relaxed line-clamp-2">
                    {dev ? `"${dev.subtitle}"` : "Awaiting leadership dispatch for this coordinate."}
                  </p>
                </div>
                
                <Button 
                  disabled={!dev}
                  className="w-full h-11 bg-slate-900 text-white rounded-xl font-black uppercase text-[10px] group-hover:bg-primary transition-all px-4"
                >
                  <span className="truncate">{isDone ? "Review Devotion" : "Open Devotion"}</span>
                  <ChevronRight className="ml-2 h-4 w-4 shrink-0" />
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <Dialog open={!!selectedDev} onOpenChange={(v) => !v && setSelectedDev(null)}>
        <DialogContent className="rounded-[3rem] bg-white border-none p-0 max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
          <div className="p-8 md:p-12 bg-[#0b0e14] text-white shrink-0 relative overflow-hidden">
            <div className="absolute inset-0 z-0">
               <DevotionalCover src={selectedDev?.imageUrl} id={selectedDev?.id || 'reading'} />
               <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/60 to-transparent" />
            </div>
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3 flex-wrap">
                <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full shrink-0">
                  {selectedDev?.id.split('_')[1]?.toUpperCase()} Devotion
                </Badge>
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] truncate">GROWING IN FAITH GLOBAL CHURCH</span>
              </div>
              <DialogTitle className="text-2xl md:text-5xl font-black uppercase italic leading-none break-words">{selectedDev?.title}</DialogTitle>
              <div className="flex items-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-4 flex-wrap">
                <span className="flex items-center gap-2 shrink-0"><Clock className="h-4 w-4 text-primary" /> {selectedDate}</span>
                <span className="flex items-center gap-2 shrink-0"><User className="h-4 w-4 text-primary" /> <span className="truncate max-w-[120px]">{selectedDev?.author || "High Command"}</span></span>
                <span className="flex items-center gap-2 shrink-0"><Target className="h-4 w-4 text-primary" /> <span className="truncate max-w-[120px]">{selectedDev?.focus}</span></span>
              </div>
            </div>
          </div>
          
          <ScrollArea className="flex-1 p-6 md:p-16 bg-white">
            <div className="max-w-3xl mx-auto space-y-12">
              <div className="prose prose-slate max-w-none">
                <div className="p-8 rounded-[2.5rem] bg-slate-50 border-l-8 border-primary space-y-6">
                   <div className="flex items-center gap-3">
                      <Quote className="h-6 w-6 text-primary rotate-180" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Canonical Coordinate</span>
                   </div>
                   <p className="text-xl md:text-2xl font-black italic text-slate-900 leading-tight break-words">
                     "{selectedDev?.verse}"
                   </p>
                   <Badge variant="outline" className="border-slate-200 text-slate-500 font-bold uppercase text-[9px] px-4 py-1.5 rounded-full shrink-0">
                     {selectedDev?.reference}
                   </Badge>
                </div>

                <div className="mt-12 space-y-6">
                  <h4 className="text-xl font-black uppercase italic text-slate-900 flex items-center gap-3">
                    <Zap className="h-6 w-6 text-primary" />
                    Strategic Intelligence
                  </h4>
                  <p className="text-lg text-slate-600 font-medium leading-relaxed italic border-l-4 border-slate-100 pl-4 md:pl-8 whitespace-pre-wrap break-words">
                    <AutoTranslate>{selectedDev?.message}</AutoTranslate>
                  </p>
                </div>
              </div>

              <div className="flex justify-center pt-10">
                <Button 
                  onClick={() => playAudio(selectedDev?.message, selectedDev?.id)}
                  className={cn(
                    "h-16 px-10 rounded-full font-black uppercase italic text-xs shadow-xl transition-all w-full sm:w-auto",
                    isPlaying === selectedDev?.id ? "bg-red-500 text-white" : "bg-[#0b0e14] text-white"
                  )}
                >
                  {isPlaying === selectedDev?.id ? <Square className="h-4 w-4 mr-3 fill-current shrink-0" /> : <Volume2 className="h-4 w-4 mr-3 shrink-0" />}
                  <span className="truncate">{isPlaying === selectedDev?.id ? "Stop Devotion" : "Acoustic Signal"}</span>
                </Button>
              </div>
            </div>
          </ScrollArea>
          
          <div className="p-6 md:p-8 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center shrink-0 gap-6">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0" />
              <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] truncate">Authorized Signal Verified</span>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
               <Button onClick={() => setSelectedDev(null)} variant="ghost" className="flex-1 sm:flex-none h-12 px-6 font-black uppercase text-[10px] min-w-0">Close</Button>
               <Button 
                 onClick={() => handleComplete(selectedDev)} 
                 disabled={completing}
                 className="flex-1 sm:flex-none h-12 px-8 bg-primary text-white rounded-xl font-black uppercase text-[10px] shadow-xl hover:bg-black transition-all min-w-0"
               >
                 {completing ? <Loader2 className="h-4 w-4 animate-spin shrink-0" /> : <CheckCircle2 className="h-4 w-4 mr-2 shrink-0" />}
                 <span className="truncate">Complete Sync</span>
               </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
