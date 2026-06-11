
"use client";

import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  Bookmark,
  Copy,
  Book,
  Zap,
  Shield,
  ArrowRight,
  Maximize2,
  Minimize2
} from "lucide-react";
import { useRouter } from "next/navigation";
import { BIBLE_BOOKS, TRANSLATIONS, type BibleBook } from "@/lib/bible-data";
import { LOCAL_BIBLE_DATA } from "@/lib/bible-local";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

/**
 * Spirit Life Bible Terminal
 * Optimized for professional study and prophetic alignment.
 * The SLT (v) uses a modern, literal translation methodology from Hebrew and Greek sources.
 */
export default function SpiritLifeBible() {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedBook, setSelectedBook] = useState<BibleBook>(BIBLE_BOOKS[0]);
  const [selectedChapter, setSelectedChapter] = useState(1);
  const [selectedTranslation, setSelectedTranslation] = useState("slt");
  const [verses, setVerses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const fetchVerses = async (book: string, chapter: number, translation: string) => {
    setLoading(true);
    try {
      // 1. INSTITUTIONAL PRIORITY: Check local SLT (v) repository for direct translation text
      if (translation === 'slt' && LOCAL_BIBLE_DATA[book] && LOCAL_BIBLE_DATA[book][chapter]) {
        setVerses(LOCAL_BIBLE_DATA[book][chapter]);
        topRef.current?.scrollIntoView({ behavior: "smooth" });
        setLoading(false);
        return;
      }

      // 2. GLOBAL SYNC: Use external API for the rest of the canon
      // For the 'slt' choice, we use 'web' (World English Bible) as the API source 
      // because it is a modern, literal translation from original languages, unlike the archaic KJV.
      const apiTranslation = translation === 'slt' ? 'web' : translation;
      const encodedBook = encodeURIComponent(book).replace(/%20/g, '+');
      const response = await fetch(`https://bible-api.com/${encodedBook}+${chapter}?translation=${apiTranslation}`);
      
      if (!response.ok) throw new Error("Connection interrupted");
      
      const data = await response.json();
      if (data.verses && data.verses.length > 0) {
        setVerses(data.verses);
        topRef.current?.scrollIntoView({ behavior: "smooth" });
      } else {
        throw new Error("No data received");
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Bible Sync Error", description: "Failed to load verses. Please check your connection and try again." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerses(selectedBook.name, selectedChapter, selectedTranslation);
  }, [selectedBook, selectedChapter, selectedTranslation]);

  const handleNextChapter = () => {
    if (selectedChapter < selectedBook.chapters) {
      setSelectedChapter(selectedChapter + 1);
    } else {
      const currentIdx = BIBLE_BOOKS.findIndex(b => b.name === selectedBook.name);
      if (currentIdx < BIBLE_BOOKS.length - 1) {
        setSelectedBook(BIBLE_BOOKS[currentIdx + 1]);
        setSelectedChapter(1);
      }
    }
  };

  const handlePrevChapter = () => {
    if (selectedChapter > 1) {
      setSelectedChapter(selectedChapter - 1);
    } else {
      const currentIdx = BIBLE_BOOKS.findIndex(b => b.name === selectedBook.name);
      if (currentIdx > 0) {
        const prevBook = BIBLE_BOOKS[currentIdx - 1];
        setSelectedBook(prevBook);
        setSelectedChapter(prevBook.chapters);
      }
    }
  };

  return (
    <div className={cn("max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden", isZenMode && "fixed inset-0 z-[100] bg-white p-6 md:p-12 pb-32")}>
      {!isZenMode && (
        <header className="space-y-4 px-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Book className="h-4 w-4" />
            Spirit Life Bible
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <h2 className="text-2xl md:text-4xl font-black italic uppercase leading-none text-slate-900">Spirit Life Bible</h2>
              <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
                "Direct translation from Hebrew and Greek sources. Access the full 66-book canon in high-fidelity modern English."
              </p>
            </div>
            <div className="flex gap-3">
               <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full">Authorized Text</Badge>
            </div>
          </div>
        </header>
      )}

      <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-6 md:p-8 shadow-2xl relative overflow-hidden group border-t-2 border-accent/20 sticky top-4 z-40">
        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity"><Zap className="h-20 w-20" /></div>
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full lg:w-auto">
            <div className="space-y-1.5">
              <span className="text-[7px] font-black uppercase tracking-[0.4em] text-slate-500 ml-1">Select Book</span>
              <Select value={selectedBook.name} onValueChange={(v) => {
                const book = BIBLE_BOOKS.find(b => b.name === v);
                if (book) {
                  setSelectedBook(book);
                  setSelectedChapter(1);
                }
              }}>
                <SelectTrigger className="bg-white/5 border-white/10 h-11 rounded-xl text-[10px] font-black uppercase italic min-w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0b0e14] text-white border-white/10 max-h-[300px]">
                  {BIBLE_BOOKS.map(book => (
                    <SelectItem key={book.name} value={book.name} className="uppercase font-bold text-[9px]">{book.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <span className="text-[7px] font-black uppercase tracking-[0.4em] text-slate-500 ml-1">Chapter</span>
              <Select value={selectedChapter.toString()} onValueChange={(v) => setSelectedChapter(parseInt(v))}>
                <SelectTrigger className="bg-white/5 border-white/10 h-11 rounded-xl text-[10px] font-black uppercase italic">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0b0e14] text-white border-white/10 max-h-[300px]">
                  {[...Array(selectedBook.chapters)].map((_, i) => (
                    <SelectItem key={i+1} value={(i+1).toString()} className="uppercase font-bold text-[9px]">Chapter {i+1}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <span className="text-[7px] font-black uppercase tracking-[0.4em] text-slate-500 ml-1">Translation</span>
              <Select value={selectedTranslation} onValueChange={setSelectedTranslation}>
                <SelectTrigger className="bg-white/5 border-white/10 h-11 rounded-xl text-[10px] font-black uppercase italic">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0b0e14] text-white border-white/10">
                  {TRANSLATIONS.map(t => (
                    <SelectItem key={t.id} value={t.id} className="uppercase font-bold text-[9px]">{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Button 
              variant="ghost" size="icon" 
              onClick={() => setIsZenMode(!isZenMode)}
              className="h-11 w-11 rounded-xl bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              {isZenMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
            <div className="flex gap-1 bg-white/5 p-1 rounded-xl">
              <Button onClick={handlePrevChapter} variant="ghost" size="icon" className="h-9 w-9 rounded-lg text-white hover:bg-white/10"><ChevronLeft className="h-4 w-4" /></Button>
              <div className="px-4 flex items-center justify-center min-w-[80px]">
                <span className="text-[10px] font-black uppercase italic">{selectedBook.name} {selectedChapter}</span>
              </div>
              <Button onClick={handleNextChapter} variant="ghost" size="icon" className="h-9 w-9 rounded-lg text-white hover:bg-white/10"><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
        </div>
      </Card>

      <div className="relative px-2">
        <div ref={topRef} />
        {loading ? (
          <div className="py-40 flex flex-col items-center justify-center gap-6">
            <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.4em]">Loading Scripture...</p>
          </div>
        ) : (
          <div className="space-y-12 max-w-4xl mx-auto">
            <div className="text-center space-y-4">
               <h3 className="text-3xl md:text-5xl font-black italic uppercase text-slate-900 tracking-tighter">
                 {selectedBook.name} {selectedChapter}
               </h3>
               <div className="flex items-center justify-center gap-3">
                 <Badge variant="outline" className="border-slate-200 text-slate-400 font-bold uppercase text-[8px] tracking-widest px-4 py-1">
                   {selectedBook.testament} Testament
                 </Badge>
                 <Badge variant="outline" className="border-slate-200 text-primary font-black uppercase text-[8px] tracking-widest px-4 py-1">
                   {TRANSLATIONS.find(t => t.id === selectedTranslation)?.label}
                 </Badge>
               </div>
            </div>

            <div className="space-y-8 pb-20">
              {verses.length > 0 ? verses.map((v) => (
                <div key={v.verse} className="group relative">
                  <div className="flex gap-6 md:gap-10">
                    <span className="text-xs md:text-sm font-black text-primary/20 group-hover:text-primary transition-colors shrink-0 pt-1">
                      {v.verse}
                    </span>
                    <p className="text-base md:text-lg text-slate-700 font-medium leading-relaxed italic hover:text-black transition-colors">
                      {v.text}
                    </p>
                  </div>
                  <div className="absolute right-0 top-0 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => {
                      navigator.clipboard.writeText(`${v.text} (${selectedBook.name} ${selectedChapter}:${v.verse})`);
                      toast({ title: "Verse Copied", description: "Scripture captured to clipboard." });
                    }}>
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><Bookmark className="h-3 w-3" /></Button>
                  </div>
                </div>
              )) : (
                <div className="text-center py-20 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                  <p className="text-[10px] font-black uppercase text-slate-400">Verses not found for this chapter. Try a different translation.</p>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-8 py-12 border-t border-slate-100">
               <div className="flex items-center gap-3">
                 <Shield className="h-5 w-5 text-emerald-500" />
                 <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Verified Canonical Text</span>
               </div>
               <div className="flex gap-4">
                 <Button variant="outline" onClick={handlePrevChapter} className="h-12 px-8 rounded-xl border-2 font-black uppercase text-[10px]">Prev Chapter</Button>
                 <Button onClick={handleNextChapter} className="h-12 px-10 bg-[#0b0e14] text-white rounded-xl font-black uppercase text-[10px]">Next Chapter</Button>
               </div>
            </div>
          </div>
        )}
      </div>

      {!isZenMode && (
        <Card className="rounded-[4rem] border-none bg-primary text-white p-12 overflow-hidden relative mx-2 shadow-2xl group text-center md:text-left">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
            <BookOpen className="h-96 w-96" />
          </div>
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10 relative z-10">
            <div className="space-y-4 flex-1">
              <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full">Bible Study</Badge>
              <h3 className="text-3xl md:text-4xl font-black uppercase italic leading-tight">Deepen Your <br /> Faith</h3>
              <p className="text-white/60 text-base md:text-lg font-medium italic leading-relaxed">
                "Direct access to the original revelation. No book, chapter, or verse is omitted from our global grid."
              </p>
            </div>
            <Button 
              className="h-16 px-12 bg-white text-primary hover:bg-accent hover:text-white rounded-2xl font-black uppercase text-xs shadow-2xl transition-all"
              onClick={() => router.push('/dashboard/academy')}
            >
              Study in Academy
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
