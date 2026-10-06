"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
  FileText
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { createCompanionConversation } from "@/lib/bible-companion";
import { useToast } from "@/hooks/use-toast";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";

const QUICK_ACTIONS = [
  { id: "CHAT", label: "Ask the Bible", desc: "Ask any Bible-related question.", icon: MessageSquare, color: "bg-blue-500" },
  { id: "DEVOTIONAL", label: "Daily Devotional", desc: "Generate a personal devotional.", icon: Zap, color: "bg-amber-500" },
  { id: "EXPLAIN", label: "Explain a Verse", desc: "Unlock deeper context and meaning.", icon: FileText, color: "bg-emerald-500" },
  { id: "STUDY", label: "Bible Study", desc: "Structured topical study plans.", icon: BookOpen, color: "bg-primary" },
  { id: "GROWTH", label: "Spiritual Growth", desc: "Maturity pathway training.", icon: Target, color: "bg-accent" },
  { id: "FAMILY", label: "Family Study", desc: "Studies for the whole household.", icon: Users, color: "bg-indigo-600" }
];

const SUGGESTIONS = [
  "What does it mean to be born again?",
  "Show me Scriptures about faith.",
  "Explain Romans 8.",
  "Help me understand spiritual maturity."
];

export default function BibleCompanionDashboard() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);

  const historyQuery = useMemoFirebase(() => 
    user ? query(
      collection(firestore, "users", user.uid, "bible_conversations"),
      orderBy("updatedAt", "desc"),
      limit(5)
    ) : null,
    [firestore, user]
  );
  const { data: conversations, isLoading: historyLoading } = useCollection(historyQuery);

  const handleStartConversation = async (initialPrompt: string, mode: string = "CHAT") => {
    if (!user || !initialPrompt.trim()) return;
    setLoading(true);
    try {
      const chatId = await createCompanionConversation(firestore, user.uid, initialPrompt);
      router.push(`/dashboard/bible-companion/chat/${chatId}?prompt=${encodeURIComponent(initialPrompt)}&mode=${mode}`);
    } catch (e) {
      toast({ variant: "destructive", title: "Signal Error" });
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-6 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <Sparkles className="h-4 w-4 text-accent" />
              Apostolic Intelligence
            </div>
            <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Bible Companion</h2>
            <p className="text-muted-foreground text-sm font-medium italic max-w-2xl">
              "Ask. Discover. Grow in God’s Word."
            </p>
          </div>
          
          <div className="bg-primary/5 px-6 py-2 rounded-full border border-primary/10 flex items-center gap-2 shadow-sm">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Agent: ONLINE</span>
          </div>
        </div>
        
        <div className="relative group pt-4">
          <Search className="absolute left-6 top-[65%] -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Ask anything about the Bible..." 
            className="h-16 rounded-[2rem] border-none ring-2 ring-slate-100 bg-white shadow-xl pl-16 pr-32 text-base font-medium focus-visible:ring-primary"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleStartConversation(prompt)}
          />
          <Button 
            onClick={() => handleStartConversation(prompt)}
            disabled={loading || !prompt.trim()}
            className="absolute right-2 top-[65%] -translate-y-1/2 h-12 px-6 rounded-full bg-primary text-white font-black uppercase text-[10px]"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Consult"}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
           {SUGGESTIONS.map(s => (
             <Button key={s} variant="ghost" onClick={() => handleStartConversation(s)} className="h-8 rounded-full bg-slate-100 hover:bg-primary/5 text-[9px] font-black uppercase text-slate-500">
               {s}
             </Button>
           ))}
        </div>
      </header>

      <section className="px-1 space-y-10">
        <div className="flex items-center gap-3 px-4">
          <Zap className="h-5 w-5 text-primary" />
          <h3 className="text-xl font-black uppercase italic text-slate-900">Quick Missions</h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {QUICK_ACTIONS.map((action) => (
            <Card 
              key={action.id} 
              className="rounded-[2rem] border-none bg-white shadow-md hover:shadow-xl transition-all cursor-pointer group flex flex-col items-center text-center p-6 border border-slate-50"
              onClick={() => handleStartConversation(action.label, action.id)}
            >
              <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-lg mb-4 group-hover:scale-110 transition-transform", action.color)}>
                <action.icon className="h-6 w-6" />
              </div>
              <h4 className="text-[10px] font-black uppercase italic text-slate-900 leading-tight">{action.label}</h4>
              <p className="text-[8px] font-bold text-slate-400 uppercase mt-2 opacity-0 group-hover:opacity-100 transition-opacity">Deploy</p>
            </Card>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-1 pt-6">
        <div className="lg:col-span-8 space-y-8">
           <div className="flex items-center justify-between px-4">
              <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
                <History className="h-5 w-5 text-primary" />
                Recent Synchs
              </h3>
              <Button variant="ghost" onClick={() => router.push('/dashboard/bible-companion/history')} className="text-[9px] font-black uppercase text-slate-400">View All</Button>
           </div>
           
           <div className="space-y-4">
             {historyLoading ? (
               <div className="py-20 text-center opacity-20"><Loader2 className="animate-spin h-8 w-8 mx-auto" /></div>
             ) : (!conversations || conversations.length === 0) ? (
               <div className="py-20 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-100">
                  <BookOpen className="h-10 w-10 mx-auto text-slate-200 mb-4" />
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">No conversation signals detected</p>
               </div>
             ) : conversations.map(convo => (
               <Card 
                key={convo.id} 
                className="rounded-[2rem] border-none shadow-sm bg-white p-6 hover:shadow-md transition-all cursor-pointer border border-slate-50 group"
                onClick={() => router.push(`/dashboard/bible-companion/chat/${convo.id}`)}
               >
                 <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-5 min-w-0 flex-1">
                       <div className="h-12 w-12 rounded-xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                          <MessageCircle className="h-5 w-5" />
                       </div>
                       <div className="min-w-0 flex-1">
                          <h4 className="text-sm font-black uppercase italic text-slate-900 truncate">{convo.title}</h4>
                          <p className="text-[9px] font-bold text-slate-400 uppercase truncate mt-1">"{convo.lastMessage}"</p>
                       </div>
                    </div>
                    <div className="text-right shrink-0">
                       <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest">{formatDate(convo.updatedAt)}</p>
                       <ChevronRight className="h-4 w-4 text-slate-200 ml-auto mt-1" />
                    </div>
                 </div>
               </Card>
             ))}
           </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
           <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 shadow-2xl relative overflow-hidden group border-t-4 border-accent">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform"><Target className="h-32 w-32" /></div>
              <div className="relative z-10 space-y-8">
                <div className="space-y-2">
                   <span className="text-[10px] font-black uppercase text-accent tracking-[0.4em]">Grid Mastery</span>
                   <h3 className="text-2xl font-black uppercase italic">Growth Index</h3>
                </div>
                
                <div className="space-y-4">
                   <div className="flex justify-between items-center text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                      <span>Foundational Alignment</span>
                      <span className="text-primary">85%</span>
                   </div>
                   <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary w-[85%] shadow-[0_0_15px_rgba(30,108,49,0.5)]" />
                   </div>
                </div>

                <div className="pt-6 border-t border-white/5">
                   <p className="text-xs text-slate-400 italic leading-relaxed">"True Kingdom mastery comes from studying the Word in secret and walking it out in public."</p>
                </div>
              </div>
           </Card>

           <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 space-y-6 border border-slate-50">
              <h4 className="text-sm font-black uppercase italic flex items-center gap-3">
                <Star className="h-4 w-4 text-accent fill-accent" />
                Featured Coordinates
              </h4>
              <div className="space-y-3">
                 {["The Law of Identity", "High Altitude Warfare", "Treasury Protocols"].map(item => (
                   <div key={item} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between hover:bg-white hover:border-primary/20 transition-all cursor-pointer group">
                      <span className="text-[10px] font-black uppercase italic text-slate-700">{item}</span>
                      <ChevronRight className="h-3 w-3 text-slate-300 group-hover:text-primary transition-colors" />
                   </div>
                 ))}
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