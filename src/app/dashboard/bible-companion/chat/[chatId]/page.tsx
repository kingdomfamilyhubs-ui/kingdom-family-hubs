
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { 
  ChevronLeft, 
  Send, 
  Loader2, 
  Sparkles, 
  ShieldCheck, 
  MessageCircle, 
  X, 
  Copy, 
  Bookmark, 
  Share2, 
  RotateCcw,
  Zap,
  BookOpen,
  User,
  MoreVertical,
  Volume2,
  Trash2,
  Lock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { bibleCompanion, type BibleCompanionOutput } from "@/ai/flows/bible-companion-flow";
import { saveCompanionMessage, getConversationHistory } from "@/lib/bible-companion";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import ReactMarkdown from 'react-markdown';

export default function BibleCompanionSanctuary() {
  const { chatId } = useParams();
  const searchParams = useSearchParams();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const initialPrompt = searchParams.get("prompt");
  const mode = (searchParams.get("mode") || "CHAT") as any;

  const [input, setPrompt] = useState("");
  const [isConsulting, setIsConsulting] = useState(false);
  const [isReading, setIsReading] = useState(false);

  const convoRef = useMemoFirebase(() => 
    user ? doc(firestore, "users", user.uid, "bible_conversations", chatId as string) : null,
    [firestore, chatId, user]
  );
  const { data: conversation } = useDoc(convoRef);

  const messagesQuery = useMemoFirebase(() => 
    user ? query(
      collection(firestore, "users", user.uid, "bible_conversations", chatId as string, "messages"),
      orderBy("createdAt", "asc")
    ) : null,
    [firestore, chatId, user]
  );
  const { data: messages, isLoading: messagesLoading } = useCollection(messagesQuery);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages, isConsulting]);

  // Handle Initial Dispatch Protocol
  useEffect(() => {
    if (messages && messages.length === 0 && initialPrompt && !isConsulting) {
      handleConsult(initialPrompt);
    }
  }, [messages, initialPrompt]);

  const handleConsult = async (text: string) => {
    if (!user || !text.trim() || isConsulting) return;
    
    setIsConsulting(true);
    const userText = text;
    setPrompt("");

    try {
      // 1. Archive User Signal
      await saveCompanionMessage(firestore, user.uid, chatId as string, 'user', userText);

      // 2. Fetch Context History
      const history = await getConversationHistory(firestore, user.uid, chatId as string);

      // 3. Dispatch AI Handshake
      const result = await bibleCompanion({
        prompt: userText,
        history: history.slice(-5), // Token efficiency protocol
        mode,
        preferences: {
          translation: "KJV",
          audience: "ADULT",
          studyLevel: "FOUNDATIONAL"
        }
      });

      // 4. Reconstruct & Archive Response
      // We store the structured output as a JSON string to preserve fidelity
      await saveCompanionMessage(firestore, user.uid, chatId as string, 'model', JSON.stringify(result));
      
    } catch (e) {
      toast({ variant: "destructive", title: "Intelligence Link Severed", description: "The grid encountered a conflict. Please re-initiate." });
    } finally {
      setIsConsulting(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Signal Captured", description: "Response copied to local clipboard." });
  };

  const handleTTS = (text: string) => {
    if (isReading) {
      window.speechSynthesis.cancel();
      setIsReading(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setIsReading(false);
    setIsReading(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleClear = async () => {
    if (!user) return;
    if (confirm("Confirm termination of this conversation dossier?")) {
      await deleteDoc(convoRef!);
      router.push('/dashboard/bible-companion');
      toast({ title: "Dossier Terminated" });
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] md:h-[calc(94vh-80px)] -m-6 md:-m-12 lg:-m-16 bg-white animate-fade-in relative z-10 overflow-hidden">
      {/* COMMAND HEADER */}
      <header className="flex items-center justify-between p-4 md:p-6 bg-[#0b0e14] border-b border-white/10 shrink-0 text-white z-30 shadow-xl">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard/bible-companion')} className="rounded-full shrink-0 text-white/40 hover:text-white hover:bg-white/5">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm md:text-lg font-black uppercase italic tracking-tighter truncate">
                {conversation?.title || "Spiritual Sanctuary"}
              </span>
              <Badge className="bg-primary/50 backdrop-blur-md text-white border-none text-[7px] font-black uppercase px-2 py-0.5 rounded-full">AI UNIT</Badge>
            </div>
            <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest truncate">Apostolic Bible Companion • Active Link</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
           <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-white/5 text-white/40">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-[#0b0e14] text-white border-white/10 rounded-2xl p-2 shadow-2xl">
                 <DropdownMenuItem onClick={handleClear} className="text-red-500 focus:bg-red-500/10 cursor-pointer rounded-xl h-12 font-bold text-[10px] gap-3 px-4 uppercase italic">
                    <Trash2 className="h-4 w-4" /> Terminate Signal
                 </DropdownMenuItem>
              </DropdownMenuContent>
           </DropdownMenu>
        </div>
      </header>

      {/* THE SANCTUARY SCROLL */}
      <div className="flex-1 overflow-hidden relative bg-slate-50/50">
        <ScrollArea className="h-full w-full">
          <div className="p-4 md:p-12 space-y-12 max-w-5xl mx-auto pb-32">
            <div className="flex flex-col items-center justify-center py-10 opacity-30 text-center">
              <div className="p-5 rounded-full bg-white border border-slate-100 shadow-sm mb-4">
                 <Lock className="h-6 w-6 text-emerald-500" />
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Confidential Spiritual Counsel</p>
              <p className="text-[8px] font-bold text-slate-300 uppercase tracking-widest mt-2 max-w-xs">Transmissions are encrypted and secured in your personal dossier.</p>
            </div>

            {messages?.map((msg) => (
              <SanctuaryMessage key={msg.id} msg={msg} onCopy={handleCopy} onTTS={handleTTS} isReading={isReading} />
            ))}

            {isConsulting && (
              <div className="flex justify-start animate-in fade-in slide-in-from-left-2 duration-300">
                <div className="bg-white p-6 rounded-[2.5rem] rounded-bl-none shadow-sm flex flex-col gap-3 max-w-[80%] border border-slate-100">
                   <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-xl bg-primary flex items-center justify-center">
                         <Sparkles className="h-4 w-4 text-accent animate-pulse" />
                      </div>
                      <span className="text-[10px] font-black uppercase text-primary tracking-widest">Consulting the Word...</span>
                   </div>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>
      </div>

      {/* INPUT TERMINAL */}
      <footer className="p-4 md:p-8 bg-white border-t border-slate-100 shrink-0 z-30 shadow-[0_-4px_20px_rgba(0,0,0,0.02)]">
        <div className="max-w-5xl mx-auto">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleConsult(input); }} 
            className="flex items-center gap-3"
          >
            <div className="flex-1 relative">
              <Input 
                placeholder={isConsulting ? "Signal Synchronizing..." : "Ask anything about the Bible..."} 
                className="h-14 md:h-16 rounded-[2rem] border-none ring-2 ring-slate-100 bg-slate-50/50 pr-20 pl-8 shadow-inner text-slate-900 text-sm font-medium"
                value={input}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={isConsulting}
              />
              <div className="absolute right-2 top-2">
                <Button type="submit" disabled={isConsulting || !input.trim()} size="icon" className="h-10 w-10 md:h-12 md:w-12 rounded-full bg-primary hover:bg-black text-white shadow-lg transition-all active:scale-95">
                  <Send className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </form>
          <div className="flex items-center justify-center gap-4 mt-4">
             <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Mantle Mode: ACTIVE</span>
             </div>
             <div className="w-px h-3 bg-slate-100" />
             <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Translation: KJV (Authoritative)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SanctuaryMessage({ msg, onCopy, onTTS, isReading }: { msg: any, onCopy: (t: string) => void, onTTS: (t: string) => void, isReading: boolean }) {
  const isMe = msg.role === 'user';
  
  let content: BibleCompanionOutput | null = null;
  let rawText = msg.content;

  if (!isMe) {
    try {
      content = JSON.parse(msg.content);
      rawText = content?.answer || msg.content;
    } catch (e) {
      content = null;
    }
  }

  return (
    <div className={cn("flex flex-col animate-in fade-in slide-in-from-bottom-3 duration-500", isMe ? "items-end" : "items-start")}>
      {!isMe && (
        <div className="flex items-center gap-3 mb-3 px-4">
          <div className="h-8 w-8 rounded-xl bg-[#0b0e14] flex items-center justify-center text-accent shadow-lg">
             <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em]">Companion Intelligence</span>
        </div>
      )}

      <div className={cn(
        "p-6 md:p-10 rounded-[2.5rem] shadow-sm relative group",
        isMe ? "bg-slate-900 text-white rounded-tr-none" : "bg-white text-slate-900 rounded-tl-none border border-slate-100"
      )}>
        {content ? (
          <div className="space-y-10 max-w-2xl">
            {/* MAIN ANSWER */}
            <div className="space-y-4">
               <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                  <Zap className="h-3 w-3 text-accent" /> Direct Answer
               </div>
               <div className="text-base md:text-xl font-medium leading-relaxed italic border-l-4 border-primary/20 pl-6 prose prose-slate">
                 <ReactMarkdown>
                    {content.answer}
                 </ReactMarkdown>
               </div>
            </div>

            {/* SCRIPTURES */}
            {content.scriptures && content.scriptures.length > 0 && (
              <div className="space-y-4 pt-6 border-t border-slate-50">
                 <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                    <BookOpen className="h-3 w-3 text-accent" /> Canonical Grid
                 </div>
                 <div className="grid gap-4">
                   {content.scriptures.map((s, i) => (
                     <div key={i} className="bg-slate-50 p-6 rounded-3xl border border-slate-100 group/verse">
                        <Badge className="bg-primary text-white border-none text-[8px] font-black uppercase px-3 py-1 rounded-full mb-3">{s.reference}</Badge>
                        <p className="text-sm font-bold text-slate-700 italic">
                          <AutoTranslate>{s.text || `Consulting coordinate ${s.reference}...`}</AutoTranslate>
                        </p>
                     </div>
                   ))}
                 </div>
              </div>
            )}

            {/* CONTEXT & APPLICATION */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-50">
              {content.context && (
                <div className="space-y-3">
                   <div className="flex items-center gap-2 text-primary font-black uppercase text-[9px] tracking-widest">
                      <History className="h-3 w-3" /> Historical Context
                   </div>
                   <p className="text-xs text-slate-500 leading-relaxed font-medium italic"><AutoTranslate>{content.context}</AutoTranslate></p>
                </div>
              )}
              {content.application && (
                <div className="space-y-3">
                   <div className="flex items-center gap-2 text-primary font-black uppercase text-[9px] tracking-widest">
                      <Target className="h-3 w-3" /> Application
                   </div>
                   <p className="text-xs text-slate-500 leading-relaxed font-medium italic"><AutoTranslate>{content.application}</AutoTranslate></p>
                </div>
              )}
            </div>

            {/* REFLECTIONS */}
            {content.reflection && content.reflection.length > 0 && (
               <div className="space-y-4 pt-6 border-t border-slate-50">
                  <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                     <Heart className="h-3 w-3 text-accent" /> For Meditation
                  </div>
                  <div className="space-y-3">
                    {content.reflection.map((r, i) => (
                      <div key={i} className="flex gap-4 items-start">
                         <div className="h-5 w-5 rounded-full bg-slate-100 flex items-center justify-center text-[9px] font-black shrink-0">{i+1}</div>
                         <p className="text-xs font-bold text-slate-600"><AutoTranslate>{r}</AutoTranslate></p>
                      </div>
                    ))}
                  </div>
               </div>
            )}
          </div>
        ) : (
          <div className="text-base md:text-lg font-medium leading-relaxed italic prose prose-slate">
            <ReactMarkdown>
              {rawText}
            </ReactMarkdown>
          </div>
        )}

        <div className="flex items-center justify-between mt-8 pt-4 border-t border-current opacity-10">
           <span className="text-[7px] font-black uppercase tracking-widest">Authorized Dispatch</span>
           <div className="flex gap-4">
              <button onClick={() => onTTS(rawText)} className="hover:text-primary transition-colors"><Volume2 className={cn("h-3 w-3", isReading && "animate-pulse text-accent")} /></button>
              <button onClick={() => onCopy(rawText)} className="hover:text-primary transition-colors"><Copy className="h-3 w-3" /></button>
              {!isMe && <button className="hover:text-primary transition-colors"><Bookmark className="h-3 w-3" /></button>}
           </div>
        </div>
      </div>
    </div>
  );
}
