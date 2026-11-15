/**
 * @fileOverview Spirit Life Bible Terminal
 * Optimized with Native Chichewa Support and Jewish Bible Alignment.
 * MANDATE: Absolute White Fonts on Dark Atmosphere.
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
  CheckCircle2,
  Bookmark,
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
import { doc, arrayUnion, arrayRemove, serverTimestamp, collection, addDoc } from "firebase/firestore";
import { setDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { motion, AnimatePresence } from "framer-motion";

const SIGNAL_CACHE = new Map<string, any[]>();

export default function SpiritLifeBible() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t, language: globalLanguage } = useTranslation();
  
  const [selectedBook, setSelectedBook] = useState<BibleBook>(BIBLE_BOOKS[0]);
  const [selectedChapter, setSelectedChapter] = useState(1);
  const [selectedVerse, setSelectedVerse] = useState<string>("1");
  const [selectedTranslation, setSelectedTranslation] = useState("slt");
  const [verses, setVerses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [viewMode, setViewMode] = useState<"READ" | "SEARCH">("READ");
  
  const [selectedVerses, setSelectedVerses] = useState<number[]>([]);
  const topRef = useRef<HTMLDivElement>(null);
  const verseRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const progressRef = useMemoFirebase(() => 
    user ? doc(firestore!, "reading_progress", user.uid) : null,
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
        setLoading(false);
        return;
      }

      const apiTranslation = (translation === 'ny' || translation === 'kids-ny' || translation === 'slt') ? 'web' : translation;
      const result = await fetchVersesAction(book, chapter, apiTranslation);
      
      if (result.success && result.data) {
        setVerses(result.data);
        SIGNAL_CACHE.set(cacheKey, result.data);
      } else {
        throw new Error(result.error || "Signal transmission failed.");
      }
    } catch (e: any) {
      toast({ 
        variant: "destructive", 
        title: "Bible Sync Error", 
        description: e.message || "Failed to load verses." 
      });
    } finally {
      setLoading(false);
    }
  };

  const scrollToVerse = (verseNum: number) => {
    const element = verseRefs.current[verseNum];
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const handleToggleRead = () => {
    if (!user || !progressRef || !firestore) return;
    
    if (isRead) {
      updateDocumentNonBlocking(progressRef, {
        completedReadings: arrayRemove(currentReadingKey),
        updatedAt: serverTimestamp()
      });
      toast({ title: "Signal Rescinded", description: "Chapter marked as unread." });
    } else {
      setDocumentNonBlocking(progressRef, {
        userId: user.uid,
        completedReadings: arrayUnion(currentReadingKey),
        updatedAt: serverTimestamp()
      }, { merge: true });
      toast({ title: "Mastery Recorded", description: "This chapter has been archived in your reading plan." });
    }
  };

  const handleVerseClick = (verseNum: number) => {
    setSelectedVerses(prev => 
      prev.includes(verseNum) 
        ? prev.filter(n => n !== verseNum) 
        : [...prev, verseNum].sort((a, b) => a - b)
    );
  };

  const handleCopySelected = () => {
    if (selectedVerses.length === 0) return;
    
    const selectedText = selectedVerses.map(num => {
      const v = verses.find(v => v.verse === num);
      return v ? `${v.verse}. ${v.text}` : "";
    }).join("\n");
    
    const reference = `${selectedBook.name} ${selectedChapter}:${selectedVerses.join(',')}`;
    const fullSignal = `${reference}\n\n${selectedText}\n\nSent from Spirit Life Bible Hub`;
    
    navigator.clipboard.writeText(fullSignal);
    toast({ title: "Signal Captured", description: "Selected verses copied to clipboard." });
    setSelectedVerses([]);
  };

  const handleBookmarkSelected = async () => {
    if (!user || !firestore || selectedVerses.length === 0) return;
    
    const selectedText = selectedVerses.map(num => {
      const v = verses.find(v => v.verse === num);
      return v ? `${v.verse}. ${v.text}` : "";
    }).join("\n");
    
    const reference = `${selectedBook.name} ${selectedChapter}:${selectedVerses.join(',')}`;

    try {
      await addDoc(collection(firestore, "users", user.uid, "savedScriptures"), {
        reference,
        text: selectedText,
        book: selectedBook.name,
        chapter: selectedChapter,
        verses: selectedVerses,
        translation: selectedTranslation,
        savedAt: serverTimestamp()
      });
      toast({ title: "Signal Archived", description: "Selection saved to your personal library." });
      setSelectedVerses([]);
    } catch (e) {
      toast({ variant: "destructive", title: "Archive Failed" });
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

  useEffect(() => {
    if (viewMode === "READ") {
      fetchVerses(selectedBook.name, selectedChapter, selectedTranslation);
      setSelectedVerses([]);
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
    <div className={cn("max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden min-h-screen", isZenMode ? "fixed inset-0 z-[100] bg-[#0b0e14] p-6 md:p-12 pb-32" : "bg-[#0b0e14]")}>
      {!isZenMode && (
        <header className="space-y-4 px-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Book className="h-4 w-4" />
            <AutoTranslate>{t('spirit_life_bible')}</AutoTranslate>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <h2 className="text-2xl md:text-4xl font-black italic uppercase leading-none text-white">
                <AutoTranslate>{t('spirit_life_bible')}</AutoTranslate>
              </h2>
              <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-2xl italic">
                <AutoTranslate>"Direct translation from Jewish, Hebrew and Greek sources. Access the full 66-book canon in high-fidelity modern English and Chichewa."</AutoTranslate>
              </p>
            </div>
            <Button variant="ghost" onClick={() => fetchVerses(selectedBook.name, selectedChapter, selectedTranslation, true)} className="h-10 px-4 text-[9px] font-black uppercase gap-2 bg-white/5 border border-white/10 rounded-xl text-white hover:bg-white/10">
              <RotateCcw className="h-3 w-3" /> Resync Signal
            </Button>
          </div>
        </header>
      )}

      <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-6 md:p-8 shadow-2xl relative overflow-hidden sticky top-4 z-40">
        <div className="relative z-10 space-y-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 w-full lg:w-auto">
              <div className="space-y-1.5">
                <span className="text-[7px] font-black uppercase tracking-[0.4em] text-slate-500 ml-1">{t('select_book')}</span>
                <Select value={selectedBook.name} onValueChange={(v) => {
                  const book = BIBLE_BOOKS.find(b => b.name === v);
                  if (book) { setSelectedBook(book); setSelectedChapter(1); setSelectedVerse("1"); setViewMode("READ"); }
                }}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-11 rounded-xl text-[10px] font-black uppercase italic min-w-[140px] text-white"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white border-white/10 max-h-[300px]">
                    {BIBLE_BOOKS.map(book => <SelectItem key={book.name} value={book.name} className="uppercase font-bold text-[9px]">{book.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <span className="text-[7px] font-black uppercase tracking-[0.4em] text-slate-500 ml-1">{t('chapter')}</span>
                <Select value={selectedChapter.toString()} onValueChange={(v) => { setSelectedChapter(parseInt(v)); setSelectedVerse("1"); setViewMode("READ"); }}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-11 rounded-xl text-[10px] font-black uppercase italic text-white"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white border-white/10 max-h-[300px]">
                    {[...Array(selectedBook.chapters)].map((_, i) => <SelectItem key={i+1} value={(i+1).toString()} className="uppercase font-bold text-[9px]">{t('chapter')} {i+1}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <span className="text-[7px] font-black uppercase tracking-[0.4em] text-slate-500 ml-1">Verse Selector</span>
                <Select value={selectedVerse} onValueChange={(v) => { setSelectedVerse(v); scrollToVerse(parseInt(v)); }}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-11 rounded-xl text-[10px] font-black uppercase italic text-white"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white border-white/10 max-h-[300px]">
                    {verses.map(v => <SelectItem key={v.verse} value={v.verse.toString()} className="uppercase font-bold text-[9px]">Verse {v.verse}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <span className="text-[7px] font-black uppercase tracking-[0.4em] text-slate-500 ml-1">{t('translation')}</span>
                <Select value={selectedTranslation} onValueChange={(v) => { setSelectedTranslation(v); setViewMode("READ"); }}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-11 rounded-xl text-[10px] font-black uppercase italic text-white"><SelectValue /></SelectTrigger>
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
                <div className="px-4 flex items-center justify-center min-w-[80px]"><span className="text-[10px] font-black uppercase italic text-white">{selectedBook.name} {selectedChapter}</span></div>
                <Button onClick={handleNextChapter} variant="ghost" size="icon" className="h-9 w-9 rounded-lg text-white hover:bg-white/10"><ChevronRight className="h-4 w-4" /></Button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
             <form onSubmit={handleKeywordSearch} className="flex gap-4">
                <div className="relative flex-1">
                   <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                   <Input placeholder={t('search_keywords')} className="h-12 bg-white/5 border-white/10 rounded-xl pl-12 text-xs font-medium focus-visible:ring-primary shadow-inner text-white" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                   {viewMode === "SEARCH" && <Button type="button" variant="ghost" size="icon" onClick={clearSearch} className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 hover:bg-white/10"><X className="h-4 w-4" /></Button>}
                </div>
                <Button type="submit" className="h-12 px-8 bg-primary text-primary-foreground font-black uppercase text-[10px] rounded-xl shadow-lg"><AutoTranslate>{t('scan_canon')}</AutoTranslate></Button>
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
                <h3 className="text-3xl font-black italic uppercase text-white tracking-tighter"><AutoTranslate>Search Results</AutoTranslate></h3>
                <Badge variant="outline" className="border-primary/20 text-primary font-black uppercase text-[8px] tracking-widest px-4 py-1">Query: "{searchQuery}" • {searchResults.length} Points Detected</Badge>
             </div>
             <div className="space-y-10 pb-20">
               {searchResults.length > 0 ? searchResults.map((res, i) => (
                 <div key={`${res.book_id}_${res.chapter}_${res.verse}_${i}`} className={cn("group relative p-6 rounded-[2.5rem] border border-white/5 transition-all bg-white/5 hover:shadow-lg")}>
                    <div className="flex flex-col gap-4">
                       <div className="flex items-center justify-between">
                          <Badge className="bg-primary/5 text-primary border-none font-black text-[9px] uppercase italic">{res.book_name} {res.chapter}:{res.verse}</Badge>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-white/40 hover:text-white" onClick={() => { navigator.clipboard.writeText(`${res.text} (${res.book_name} ${res.chapter}:${res.verse})`); toast({ title: "Signal Captured" }); }}><Copy className="h-3.5 w-3.5" /></Button>
                       </div>
                       <div className={cn("text-base md:text-xl font-medium leading-relaxed italic border-l-4 border-primary/20 pl-6 text-white")}>
                        <AutoTranslate targetLang={selectedTranslation === 'ny' || selectedTranslation === 'kids-ny' ? 'ny' : undefined} style={selectedTranslation === 'kids-ny' ? 'CHILDREN' : 'GENERAL'}>{res.text}</AutoTranslate>
                      </div>
                    </div>
                 </div>
               )) : <div className="text-center py-20 bg-white/5 rounded-[3rem] border-2 border-dashed border-white/10"><p className="text-[10px] font-black uppercase text-slate-500">No verses found.</p></div>}
             </div>
          </div>
        ) : (
          <div className="space-y-12 max-w-4xl mx-auto">
            <div className="text-center space-y-4">
               <h3 className={cn("text-3xl md:text-5xl font-black italic uppercase tracking-tighter text-white")}>{selectedBook.name} {selectedChapter}</h3>
               <div className="flex items-center justify-center gap-3">
                 <Badge variant="outline" className="border-white/10 text-primary font-black uppercase text-[8px] tracking-widest px-4 py-1.5 rounded-full">{TRANSLATIONS.find(t => t.id === selectedTranslation)?.label}</Badge>
                 {isRead && <Badge className="bg-emerald-500 text-white border-none font-black text-[8px] px-3 py-1.5 rounded-full flex items-center gap-1.5"><CheckCircle2 className="h-3 w-3" /> MASTERED</Badge>}
               </div>
            </div>
            
            <div className="space-y-6 pb-40">
              {verses.length > 0 ? verses.map((v, i) => {
                const isSelected = selectedVerses.includes(v.verse);
                const isJumped = selectedVerse === v.verse.toString();
                return (
                  <div 
                    key={`${v.book_id}_${v.chapter}_${v.verse}_${i}`} 
                    ref={el => { verseRefs.current[v.verse] = el }}
                    className={cn(
                      "group relative transition-all cursor-pointer rounded-2xl p-4 -mx-4",
                      isSelected && "bg-primary/10",
                      isJumped && "ring-2 ring-primary/20 bg-primary/5"
                    )}
                    onClick={() => handleVerseClick(v.verse)}
                  >
                    <div className="flex gap-6 md:gap-10">
                      <span className={cn(
                        "text-xs md:sm font-black transition-colors shrink-0 pt-1",
                        (isSelected || isJumped) ? "text-primary" : "text-primary/40 group-hover:text-primary"
                      )}>
                        {v.verse}
                      </span>
                      <div className={cn(
                        "text-base md:text-lg font-medium leading-relaxed italic transition-colors text-white",
                        (isSelected || isJumped) && "font-bold text-primary"
                      )}>
                        <AutoTranslate targetLang={selectedTranslation === 'ny' || selectedTranslation === 'kids-ny' ? 'ny' : undefined} style={selectedTranslation === 'kids-ny' ? 'CHILDREN' : 'GENERAL'}>{v.text}</AutoTranslate>
                      </div>
                    </div>
                  </div>
                );
              }) : <div className="text-center py-20 bg-white/5 rounded-[3rem] border-2 border-dashed border-slate-100"><p className="text-[10px] font-black uppercase text-slate-500">Verses not found.</p></div>}
            </div>

            <div className="flex flex-col items-center gap-8 py-12 border-y border-white/5">
               <div className="space-y-4 text-center">
                 <h4 className={cn("text-xl font-black uppercase italic text-white")}>Chapter Synchronization</h4>
                 <p className="text-xs text-slate-500 italic max-w-sm mx-auto">"Log this chapter as completed to maintain your yearly reading plan signal and earn growth points."</p>
                 <Button 
                   onClick={handleToggleRead} 
                   className={cn(
                     "h-16 px-12 rounded-2xl font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95",
                     isRead ? "bg-white/10 text-slate-400" : "bg-primary text-primary-foreground"
                   )}
                 >
                   {isRead ? <CheckCircle2 className="h-5 w-5 mr-3 text-emerald-500" /> : <Zap className="h-5 w-5 mr-3" />}
                   {isRead ? "Sync Established" : "Mark as Mastered"}
                 </Button>
               </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-8 py-12">
               <div className="flex items-center gap-3"><Shield className="h-5 w-5 text-emerald-500" /><span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Verified Canonical Text</span></div>
               <div className="flex gap-4">
                 <Button variant="outline" onClick={handlePrevChapter} className="h-12 px-8 rounded-xl border-2 border-white/10 font-black uppercase text-[10px] text-white hover:bg-white/5">Back</Button>
                 <Button onClick={handleNextChapter} className="h-12 px-10 bg-white text-black rounded-xl font-black uppercase text-[10px] hover:bg-primary hover:text-white transition-all">Next</Button>
               </div>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedVerses.length > 0 && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] w-full max-w-lg px-4"
          >
            <Card className="rounded-[2rem] bg-[#0b0e14] text-white p-6 shadow-2xl border border-white/10 flex items-center justify-between gap-6">
               <div className="flex-1 min-w-0 text-white">
                  <Badge className="bg-primary text-white border-none text-[8px] font-black uppercase px-2 mb-1">
                    {selectedVerses.length} Selected
                  </Badge>
                  <p className="text-xs font-black uppercase italic truncate">
                    {selectedBook.name} {selectedChapter}:{selectedVerses.join(',')}
                  </p>
               </div>
               <div className="flex items-center gap-2">
                  <Button size="icon" variant="ghost" onClick={() => setSelectedVerses([])} className="h-12 w-12 rounded-xl text-white/40 hover:text-white">
                    <X className="h-5 w-5" />
                  </Button>
                  <Button onClick={handleCopySelected} className="h-12 px-6 rounded-xl bg-white text-black font-black uppercase text-[10px] gap-2 shadow-lg">
                    <Copy className="h-4 w-4" /> Copy
                  </Button>
                  <Button onClick={handleBookmarkSelected} className="h-12 px-6 rounded-xl bg-primary text-white font-black uppercase text-[10px] gap-2 shadow-lg">
                    <Bookmark className="h-4 w-4" /> Save
                  </Button>
               </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}