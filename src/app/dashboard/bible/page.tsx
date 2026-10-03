/**
 * @fileOverview Spirit Life Bible Terminal
 * Optimized with Native Chichewa Support and AI Fallback.
 * UPDATED: Added Bible Reading tracking logic.
 */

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
  Copy,
  Book,
  Zap,
  Shield,
  Maximize2,
  Minimize2,
  Search,
  X,
  RotateCcw,
  CheckCircle2
} from "lucide-react";
import { useRouter } from "next/navigation";
import { BIBLE_BOOKS, TRANSLATIONS, type BibleBook } from "@/lib/bible-data";
import { LOCAL_BIBLE_DATA } from "@/lib/bible-local";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/context/LanguageContext";
import { fetchVersesAction, searchVersesAction } from "@/app/actions/bible";
import { AutoTranslate } from "@/components/auto-translate";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, updateDoc, arrayUnion, arrayRemove, serverTimestamp } from "firebase/firestore";

const SIGNAL_CACHE = new Map<string, any[]>();

export default function SpiritLifeBible() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t, language: globalLanguage } = useTranslation();
  const [selectedBook, setSelectedBook] = useState<BibleBook>(BIBLE_BOOKS[0]);
  const [selectedChapter, setSelectedChapter] = useState(1);
  const [selectedTranslation, setSelectedTranslation] = useState("slt");
  const [verses, setVerses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const [syncingReading, setSyncingReading] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [viewMode, setViewMode] = useState<"READ" | "SEARCH">("READ");

  const topRef = useRef<HTMLDivElement>(null);

  const progressRef = useMemoFirebase(() => 
    user ? doc(firestore, "reading_progress", user.uid) : null,
    [firestore, user]
  );
  const { data: progress } = useDoc(progressRef);

  const currentReadingKey = `${selectedBook.name.toLowerCase().substring(0, 3)}_${selectedChapter}`;
  const isRead = progress?.completedReadings?.includes(currentReadingKey);

  const fetchVerses = async (book: string, chapter: number, translation: string, force: boolean = false) => {
    const cacheKey = `${book}_${chapter}_${translation}`;
    
    if (SIGNAL_CACHE.has(cacheKey) && !force) {
      setVerses(SIGNAL_CACHE.get(cacheKey)!);
      return;
    }

    setLoading(true);
    try {
      const localBook = LOCAL_BIBLE_DATA[book];
      if (localBook && localBook[chapter]) {
        const localVerses = localBook[chapter].map(v => ({
          ...v,
          book_id: book,
          chapter: chapter,
          text: (translation === 'ny' || globalLanguage === 'ny') && v.ny ? v.ny : v.text
        }));
        setVerses(localVerses);
        SIGNAL_CACHE.set(cacheKey, localVerses);
        topRef.current?.scrollIntoView({ behavior: "smooth" });
        setLoading(false);
        return;
      }

      const apiTranslation = (translation === 'ny' || translation === 'kids-ny' || translation === 'slt') ? 'web' : translation;
      const result = await fetchVersesAction(book, chapter, apiTranslation);
      
      if (result.success && result.data) {
        setVerses(result.data);
        SIGNAL_CACHE.set(cacheKey, result.data);
        topRef.current?.scrollIntoView({ behavior: "smooth" });
      } else {
        throw new Error(result.error || "Signal transmission failed.");
      }
    } catch (e: any) {
      console.error("[BIBLE_SYNC_ERR]", e);
      toast({ 
        variant: "destructive", 
        title: "Bible Sync Error", 
        description: e.message || "Failed to load verses." 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRead = async () => {
    if (!user || !progressRef) return;
    setSyncingReading(true);
    try {
      if (isRead) {
        await updateDoc(progressRef, {
          completedReadings: arrayRemove(currentReadingKey),
          updatedAt: serverTimestamp()
        });
        toast({ title: "Signal Rescinded", description: "Chapter marked as unread." });
      } else {
        await setDoc(progressRef, {
          userId: user.uid,
          completedReadings: arrayUnion(currentReadingKey),
          updatedAt: serverTimestamp()
        }, { merge: true });
        toast({ title: "Mastery Recorded", description: "This chapter has been archived in your reading plan." });
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    } finally {
      setSyncingReading(false);
    }
  };

  const handleKeywordSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setViewMode("SEARCH");
    setIsSearching(true);
    
    try {
      const result = await searchVersesAction(searchQuery);
      if (result.success && result.data) {
        setSearchResults(result.data);
        topRef.current?.scrollIntoView({ behavior: "smooth" });
      } else {
        throw new Error(result.error || "Search signal failure.");
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Search Failure" });
    } finally {
      setLoading(false);
      setIsSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
    setViewMode("READ");
    fetchVerses(selectedBook.name, selectedChapter, selectedTranslation);
  };

  const handleResync = () => {
    toast({ title: "Resyncing Signal", description: "Requesting fresh canonical dispatch from the grid." });
    fetchVerses(selectedBook.name, selectedChapter, selectedTranslation, true);
  };

  useEffect(() => {
    if (viewMode === "READ") {
      fetchVerses(selectedBook.name, selectedChapter, selectedTranslation);
    }
  }, [selectedBook, selectedChapter, selectedTranslation, viewMode, globalLanguage]);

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
            <AutoTranslate>{t('spirit_life_bible')}</AutoTranslate>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <h2 className="text-2xl md:text-4xl font-black italic uppercase leading-none text-slate-900">
                <AutoTranslate>{t('spirit_life_bible')}</AutoTranslate>
              </h2>
              <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
                <AutoTranslate>"Direct translation from Hebrew and Greek sources. Access the full 66-book canon in high-fidelity modern English and Chichewa."</AutoTranslate>
              </p>
            </div>
            <Button variant="ghost" onClick={handleResync} className="h-10 px-4 text-[9px] font-black uppercase gap-2 bg-slate-50 border border-slate-100 rounded-xl">
              <RotateCcw className="h-3 w-3" /> Resync Signal
            </Button>
          </div>
        </header>
      )}

      <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-6 md:p-8 shadow-2xl relative overflow-hidden sticky top-4 z-40">
        <div className="relative z-10 space-y-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full lg:w-auto">
              <div className="space-y-1.5">
                <span className="text-[7px] font-black uppercase tracking-[0.4em] text-slate-500 ml-1">{t('select_book')}</span>
                <Select value={selectedBook.name} onValueChange={(v) => {
                  const book = BIBLE_BOOKS.find(b => b.name === v);
                  if (book) { setSelectedBook(book); setSelectedChapter(1); setViewMode("READ"); }
                }}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-11 rounded-xl text-[10px] font-black uppercase italic min-w-[160px]"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white border-white/10 max-h-[300px]">
                    {BIBLE_BOOKS.map(book => <SelectItem key={book.name} value={book.name} className="uppercase font-bold text-[9px]">{book.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <span className="text-[7px] font-black uppercase tracking-[0.4em] text-slate-500 ml-1">{t('chapter')}</span>
                <Select value={selectedChapter.toString()} onValueChange={(v) => { setSelectedChapter(parseInt(v)); setViewMode("READ"); }}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-11 rounded-xl text-[10px] font-black uppercase italic"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white border-white/10 max-h-[300px]">
                    {[...Array(selectedBook.chapters)].map((_, i) => <SelectItem key={i+1} value={(i+1).toString()} className="uppercase font-bold text-[9px]">{t('chapter')} {i+1}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <span className="text-[7px] font-black uppercase tracking-[0.4em] text-slate-500 ml-1">{t('translation')}</span>
                <Select value={selectedTranslation} onValueChange={(v) => { setSelectedTranslation(v); setViewMode("READ"); }}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-11 rounded-xl text-[10px] font-black uppercase italic"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white border-white/10">
                    {TRANSLATIONS.map(t => <SelectItem key={t.id} value={t.id} className="uppercase font-bold text-[9px]">{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Button variant="ghost" size="icon" onClick={() => setIsZenMode(!isZenMode)} className="h-11 w-11 rounded-xl bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white">
                {isZenMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </Button>
              <div className="flex gap-1 bg-white/5 p-1 rounded-xl">
                <Button onClick={handlePrevChapter} variant="ghost" size="icon" className="h-9 w-9 rounded-lg text-white hover:bg-white/10"><ChevronLeft className="h-4 w-4" /></Button>
                <div className="px-4 flex items-center justify-center min-w-[80px]"><span className="text-[10px] font-black uppercase italic">{selectedBook.name} {selectedChapter}</span></div>
                <Button onClick={handleNextChapter} variant="ghost" size="icon" className="h-9 w-9 rounded-lg text-white hover:bg-white/10"><ChevronRight className="h-4 w-4" /></Button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
             <form onSubmit={handleKeywordSearch} className="flex gap-4">
                <div className="relative flex-1">
                   <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                   <Input placeholder={t('search_keywords')} className="h-12 bg-white/5 border-white/10 rounded-xl pl-12 text-xs font-medium focus-visible:ring-primary shadow-inner" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                   {viewMode === "SEARCH" && <Button type="button" variant="ghost" size="icon" onClick={clearSearch} className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 hover:bg-white/10"><X className="h-4 w-4" /></Button>}
                </div>
                <Button type="submit" className="h-12 px-8 bg-primary text-white font-black uppercase text-[10px] rounded-xl shadow-lg"><AutoTranslate>{t('scan_canon')}</AutoTranslate></Button>
             </form>
          </div>
        </div>
      </Card>

      <div className="relative px-2">
        <div ref={topRef} />
        {loading ? (
          <div className="py-40 flex flex-col items-center justify-center gap-6"><Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" /><p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.4em]">{t('syncing_grid')}</p></div>
        ) : viewMode === "SEARCH" ? (
          <div className="space-y-12 max-w-4xl mx-auto">
             <div className="text-center space-y-4">
                <h3 className="text-3xl font-black italic uppercase text-slate-900 tracking-tighter"><AutoTranslate>Search Results</AutoTranslate></h3>
                <Badge variant="outline" className="border-primary/20 text-primary font-black uppercase text-[8px] tracking-widest px-4 py-1">Query: "{searchQuery}" • {searchResults.length} Points Detected</Badge>
             </div>
             <div className="space-y-10 pb-20">
               {searchResults.length > 0 ? searchResults.map((res, i) => (
                 <div key={`${res.book_id}_${res.chapter}_${res.verse}_${i}`} className="group relative bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100 hover:bg-white hover:shadow-xl transition-all">
                    <div className="flex flex-col gap-4">
                       <div className="flex items-center justify-between">
                          <Badge className="bg-primary/5 text-primary border-none font-black text-[9px] uppercase italic">{res.book_name} {res.chapter}:{res.verse}</Badge>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => { navigator.clipboard.writeText(`${res.text} (${res.book_name} ${res.chapter}:${res.verse})`); toast({ title: "Signal Captured" }); }}><Copy className="h-3.5 w-3.5" /></Button>
                       </div>
                       <div className="text-base md:text-xl text-slate-700 font-medium leading-relaxed italic border-l-4 border-primary/20 pl-6"><AutoTranslate targetLang={selectedTranslation === 'ny' || selectedTranslation === 'kids-ny' ? 'ny' : undefined} style={selectedTranslation === 'kids-ny' ? 'CHILDREN' : 'GENERAL'}>{res.text}</AutoTranslate></div>
                    </div>
                 </div>
               )) : <div className="text-center py-20 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-100"><p className="text-[10px] font-black uppercase text-slate-400">No verses found.</p></div>}
             </div>
          </div>
        ) : (
          <div className="space-y-12 max-w-4xl mx-auto">
            <div className="text-center space-y-4">
               <h3 className="text-3xl md:text-5xl font-black italic uppercase text-slate-900 tracking-tighter">{selectedBook.name} {selectedChapter}</h3>
               <div className="flex items-center justify-center gap-3">
                 <Badge variant="outline" className="border-slate-200 text-primary font-black uppercase text-[8px] tracking-widest px-4 py-1.5 rounded-full">{TRANSLATIONS.find(t => t.id === selectedTranslation)?.label}</Badge>
                 {isRead && <Badge className="bg-emerald-500 text-white border-none font-black text-[8px] px-3 py-1.5 rounded-full flex items-center gap-1.5"><CheckCircle2 className="h-3 w-3" /> MASTERED</Badge>}
               </div>
            </div>
            <div className="space-y-8 pb-20">
              {verses.length > 0 ? verses.map((v, i) => (
                <div key={`${v.book_id}_${v.chapter}_${v.verse}_${i}`} className="group relative">
                  <div className="flex gap-6 md:gap-10">
                    <span className="text-xs md:sm font-black text-primary/20 group-hover:text-primary transition-colors shrink-0 pt-1">{v.verse}</span>
                    <div className="text-base md:text-lg text-slate-700 font-medium leading-relaxed italic hover:text-black transition-colors">
                      <AutoTranslate targetLang={selectedTranslation === 'ny' || selectedTranslation === 'kids-ny' ? 'ny' : undefined} style={selectedTranslation === 'kids-ny' ? 'CHILDREN' : 'GENERAL'}>{v.text}</AutoTranslate>
                    </div>
                  </div>
                </div>
              )) : <div className="text-center py-20 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-100"><p className="text-[10px] font-black uppercase text-slate-400">Verses not found.</p></div>}
            </div>

            <div className="flex flex-col items-center gap-8 py-12 border-y border-slate-100">
               <div className="space-y-4 text-center">
                 <h4 className="text-xl font-black uppercase italic text-slate-900">Chapter Synchronization</h4>
                 <p className="text-xs text-slate-500 italic max-w-sm mx-auto">"Log this chapter as completed to maintain your yearly reading plan signal and earn growth points."</p>
                 <Button 
                   onClick={handleToggleRead} 
                   disabled={syncingReading}
                   className={cn(
                     "h-16 px-12 rounded-2xl font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95",
                     isRead ? "bg-slate-100 text-slate-400" : "bg-[#0b0e14] text-white"
                   )}
                 >
                   {syncingReading ? <Loader2 className="h-5 w-5 animate-spin mr-3" /> : isRead ? <CheckCircle2 className="h-5 w-5 mr-3 text-emerald-500" /> : <Zap className="h-5 w-5 mr-3 text-primary" />}
                   {isRead ? "Sync Established" : "Mark as Mastered"}
                 </Button>
               </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-8 py-12">
               <div className="flex items-center gap-3"><Shield className="h-5 w-5 text-emerald-500" /><span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Verified Canonical Text</span></div>
               <div className="flex gap-4">
                 <Button variant="outline" onClick={handlePrevChapter} className="h-12 px-8 rounded-xl border-2 font-black uppercase text-[10px]"><AutoTranslate>{t('prev_chapter')}</AutoTranslate></Button>
                 <Button onClick={handleNextChapter} className="h-12 px-10 bg-[#0b0e14] text-white rounded-xl font-black uppercase text-[10px]"><AutoTranslate>{t('next_chapter')}</AutoTranslate></Button>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
