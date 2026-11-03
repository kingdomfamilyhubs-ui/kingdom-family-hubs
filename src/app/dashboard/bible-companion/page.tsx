"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, 
  Search, 
  BookOpen, 
  Zap, 
  Flame, 
  Target, 
  Users, 
  ArrowRight, 
  Loader2, 
  History, 
  Star, 
  Heart,
  ChevronRight,
  MessageCircle,
  MessageSquare,
  FileText,
  Bookmark,
  LayoutGrid,
  Settings,
  ShieldCheck,
  Award,
  Crown,
  Library
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, orderBy, limit, doc } from "firebase/firestore";
import { createCompanionConversation, getMaturityProgress } from "@/lib/bible-companion";
import { useToast } from "@/hooks/use-toast";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

const QUICK_ACTIONS = [
  { id: "CHAT", label: "Ask the Bible", desc: "Ask any Bible-related question.", icon: MessageSquare, color: "bg-blue-500" },
  { id: "SEARCH", label: "Scripture Search", desc: "Find verses using natural language.", icon: Search, color: "bg-purple-500" },
  { id: "EXPLAIN", label: "Explain a Verse", desc: "Passage context and meaning.", icon: FileText, color: "bg-emerald-500" },
  { id: "DEVOTIONAL", label: "Daily Devotional", desc: "Today's personalized signal.", icon: Zap, color: "bg-amber-500" },
  { id: "STUDY", label: "Study a Topic", desc: "Deep biblical explorations.", icon: BookOpen, color: "bg-primary" },
  { id: "GROWTH", label: "Spiritual Growth", desc: "Toward biblical maturity.", icon: Target, color: "bg-accent" },
  { id: "FAMILY", label: "Family Study", desc: "God's word for the household.", icon: Users, color: "bg-indigo-600" },
  { id: "PRAYER", label: "Prayer & Reflection", desc: "Spiritual guidance protocols.", icon: Flame, color: "bg-red-500" }
];

const SUGGESTIONS = [
  "What does it mean to walk by faith?",
  "Explain Romans 8:1",
  "Scriptures for forgiveness",
  "Difference between grace and mercy"
];

export default function BibleCompanionDashboard() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [maturity, setMaturity] = useState<any>(null);

  const profileRef = useMemoFirebase(() => 
    (user && firestore) ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  const historyQuery = useMemoFirebase(() => 
    (user && firestore) ? query(
      collection(firestore, "users", user.uid, "bible_conversations"),
      orderBy("updatedAt", "desc"),
      limit(4)
    ) : null,
    [firestore, user]
  );
  const { data: conversations, isLoading: historyLoading } = useCollection(historyQuery);

  useEffect(() => {
    if (user && firestore) {
      getMaturityProgress(firestore, user.uid).then(setMaturity);
    }
  }, [user, firestore]);

  const handleStartConversation = async (initialPrompt: string, mode: string = "CHAT") => {
    if (!user || !firestore || !initialPrompt.trim()) return;
    setLoading(true);
    try {
      const chatId = await createCompanionConversation(firestore, user.uid, initialPrompt);
      router.push(`/dashboard/bible-companion/chat/${chatId}?prompt=${encodeURIComponent(initialPrompt)}&mode=${mode}`);
    } catch (e) {
      toast({ variant: "destructive", title: "Signal Error" });
      setLoading(false);
    }
  };

  const displayName = profile?.fullName?.split(' ')[0] || user?.displayName?.split(' ')[0] || "Citizen";

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-6 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-3 min-w-0 flex-1">
            <div className="flex items-center gap-3">
              <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full">Bible Companion Hub</Badge>
              <div className="flex items-center gap-1 text-emerald-500 animate-pulse">
                <ShieldCheck className="h-3 w-3" />
                <span className="text-[8px] font-black uppercase">Secure Link Active</span>
              </div>
            </div>
            <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">
              Welcome back, {displayName}
            </h2>
            <p className="text-muted-foreground text-sm md:text-lg font-medium italic max-w-2xl leading-relaxed">
              "Explore Scripture, ask questions, receive personalized devotionals and continue growing in your understanding of God's Word."
            </p>
          </div>
          
          <div className="flex items-center gap-6 bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100 shadow-sm shrink-0">
             <div className="flex flex-col items-center gap-1">
                <span className="text-2xl">🔥</span>
                <span className="text-[10px] font-black text-slate-900">7 DAY</span>
                <span className="text-[7px] font-bold text-slate-400 uppercase">Streak</span>
             </div>
             <div className="w-px h-10 bg-slate-200" />
             <div className="flex flex-col items-center gap-1">
                <span className="text-2xl">🏆</span>
                <span className="text-[10px] font-black text-slate-900">12 UNIT</span>
                <span className="text-[7px] font-bold text-slate-400 uppercase">Mastery</span>
             </div>
          </div>
        </div>
        
        <div className="relative group pt-4">
          <Search className="absolute left-6 top-[65%] -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Ask anything about the Bible..." 
            className="h-16 md:h-20 rounded-[2.5rem] border-none ring-2 ring-slate-100 bg-white shadow-2xl pl-16 pr-40 text-base md:text-lg font-medium focus-visible:ring-primary"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleStartConversation(prompt)}
          />
          <Button 
            onClick={() => handleStartConversation(prompt)}
            disabled={loading || !prompt.trim()}
            className="absolute right-3 top-[65%] -translate-y-1/2 h-10 md:h-14 px-8 md:px-12 rounded-full bg-primary text-white font-black uppercase text-[10px] md:text-xs"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Consult"}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 justify-center md:justify-start">
           {SUGGESTIONS.map(s => (
             <Button key={s} variant="ghost" onClick={() => handleStartConversation(s)} className="h-8 rounded-full bg-slate-50 hover:bg-primary/5 text-[8px] md:text-[9px] font-black uppercase text-slate-500 border border-slate-100">
               {s}
             </Button>
           ))}
        </div>
      </header>

      {/* TACTICAL PROGRESS RADIUS */}
      <section className="px-1">
        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-8 md:p-12 shadow-2xl relative overflow-hidden group border-t-8 border-accent">
           <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
             <Target className="h-64 w-64 text-accent" />
           </div>
           <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
              <div className="space-y-6">
                 <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase text-accent tracking-[0.4em]">Current Alignment</span>
                    <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Stage 2: Growth</h3>
                 </div>
                 <div className="space-y-4 max-w-sm">
                    <div className="flex justify-between items-center text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                       <span>Topic Mastery</span>
                       <span className="text-primary">64%</span>
                    </div>
                    <Progress value={64} className="h-2 bg-white/5" />
                 </div>
                 <div className="flex items-center gap-4 pt-4">
                    <Button onClick={() => router.push('/dashboard/bible-companion/growth')} className="h-12 px-8 bg-white text-black rounded-xl font-black uppercase text-[10px] shadow-xl">
                      Resume Journey <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                 </div>
              </div>
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] space-y-6">
                 <div className="flex items-center gap-3">
                    <Award className="h-6 w-6 text-accent" />
                    <h4 className="text-lg font-black uppercase italic">Next Objective</h4>
                 </div>
                 <div className="space-y-2">
                    <p className="text-sm font-bold text-slate-300 italic">"Understanding Your Identity in Christ Jesus"</p>
                    <p className="text-[9px] text-slate-500 uppercase tracking-widest font-black">Level 2 — Unit 03</p>
                 </div>
              </div>
           </div>
        </Card>
      </section>

      {/* QUICK MISSION GRID */}
      <section className="px-1 space-y-10">
        <div className="flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Zap className="h-6 w-6 text-primary" />
            <h3 className="text-2xl font-black uppercase italic text-slate-900">Quick Missions</h3>
          </div>
          <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest text-slate-400">Tactical Deployments</Badge>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {QUICK_ACTIONS.map((action) => (
            <Card 
              key={action.id} 
              className="rounded-[2.5rem] border-none bg-white shadow-md hover:shadow-2xl transition-all cursor-pointer group flex flex-col items-center text-center p-8 border border-slate-100 h-full justify-between"
              onClick={() => handleStartConversation(action.label, action.id)}
            >
              <div className={cn("h-14 w-14 rounded-3xl flex items-center justify-center text-white shadow-xl mb-4 group-hover:scale-110 transition-transform", action.color)}>
                <action.icon className="h-7 w-7" />
              </div>
              <div className="space-y-2">
                <h4 className="text-[11px] font-black uppercase italic text-slate-900 leading-tight">{action.label}</h4>
                <p className="text-[7px] font-bold text-slate-400 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Deploy</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-1 pt-6">
        {/* RECENT SYNC HISTORY */}
        <div className="lg:col-span-8 space-y-8">
           <div className="flex items-center justify-between px-4">
              <h3 className="text-2xl font-black uppercase italic flex items-center gap-3">
                <History className="h-6 w-6 text-primary" />
                Recent Synchs
              </h3>
              <Button onClick={() => router.push('/dashboard/bible-companion/history')} variant="ghost" className="text-[10px] font-black uppercase text-slate-400 hover:text-primary tracking-widest">
                 View Dispatch Log
              </Button>
           </div>
           
           <div className="space-y-4">
             {historyLoading ? (
               <div className="py-20 text-center opacity-20"><Loader2 className="animate-spin h-8 w-8 mx-auto text-accent" /></div>
             ) : (!conversations || conversations.length === 0) ? (
               <div className="py-24 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                  <BookOpen className="h-12 w-12 mx-auto text-slate-100 mb-4" />
                  <p className="text-[11px] font-black uppercase text-slate-300 tracking-[0.4em]">No active signals archived</p>
               </div>
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {conversations.map(convo => (
                    <Card 
                      key={convo.id} 
                      className="rounded-[2.5rem] border-none shadow-sm bg-white p-6 hover:shadow-xl transition-all cursor-pointer border border-slate-50 group overflow-hidden"
                      onClick={() => router.push(`/dashboard/bible-companion/chat/${convo.id}`)}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="h-10 w-10 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shrink-0">
                          <MessageCircle className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <h4 className="text-sm font-black uppercase italic text-slate-900 truncate">{convo.title}</h4>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{formatDate(convo.updatedAt)}</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-200 mt-1" />
                      </div>
                    </Card>
                  ))}
               </div>
             )}
           </div>
        </div>

        {/* SIDEBAR INTELLIGENCE */}
        <div className="lg:col-span-4 space-y-8">
           <Card className="rounded-[3rem] border-none bg-white shadow-2xl p-10 space-y-10 border border-slate-100 group">
              <div className="flex items-center justify-between">
                 <h4 className="text-xl font-black uppercase italic flex items-center gap-3">
                   <Library className="h-6 w-6 text-primary" />
                   Vault Sync
                 </h4>
                 <LayoutGrid className="h-5 w-5 text-slate-100" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 {[
                   { label: "Scriptures", count: 24, icon: Bookmark, color: "text-blue-500" },
                   { label: "Journal", count: 8, icon: FileText, color: "text-emerald-500" },
                   { label: "Studies", count: 5, icon: BookOpen, color: "text-amber-500" },
                   { label: "Reflections", count: 31, icon: Heart, color: "text-rose-500" }
                 ].map(stat => (
                   <div key={stat.label} className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 flex flex-col items-center text-center gap-2 group-hover:bg-white transition-colors">
                      <stat.icon className={cn("h-5 w-5 mb-1", stat.color)} />
                      <span className="text-xl font-black italic">{stat.count}</span>
                      <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">{stat.label}</span>
                   </div>
                 ))}
              </div>
              <Button onClick={() => router.push('/dashboard/bible-companion/library')} className="w-full h-14 bg-[#0b0e14] text-white hover:bg-black rounded-2xl font-black uppercase text-[10px] shadow-lg">
                Enter My Library
              </Button>
           </Card>

           <Card className="rounded-[3rem] border-none bg-accent text-white p-10 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform"><Crown className="h-32 w-32" /></div>
              <div className="relative z-10 space-y-6">
                <div className="space-y-1">
                   <span className="text-[9px] font-black uppercase text-white/60 tracking-[0.4em]">Mantle Alignment</span>
                   <h3 className="text-2xl font-black uppercase italic">Maturity Pathway</h3>
                </div>
                <p className="text-xs font-bold text-white/80 leading-relaxed italic">"From biblical foundations toward maturity, purpose, and multiplication."</p>
                <Button onClick={() => router.push('/dashboard/bible-companion/growth')} variant="ghost" className="p-0 text-white font-black uppercase text-[10px] tracking-widest border-b border-white/20 rounded-none h-auto pb-1">
                  View Stages <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
           </Card>
        </div>
      </div>
    </div>
  );
}

function formatDate(date: any) {
  if (!date) return "...";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  } catch (e) { return "..."; }
}
