"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Bookmark, 
  FileText, 
  MessageCircle, 
  History, 
  Search, 
  ChevronLeft, 
  Loader2, 
  Trash2,
  Edit3,
  ExternalLink,
  BookOpen,
  ChevronRight,
  Zap,
  Flame,
  ShieldCheck,
  Library,
  Star
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit, doc, where } from "firebase/firestore";
import { deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";

/**
 * Citizen Vault Terminal
 * A central library for saved scriptures, devotionals, and journal entries.
 */
export default function BibleCompanionLibrary() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("scriptures");

  const scripturesQuery = useMemoFirebase(() => 
    (user && firestore) ? query(collection(firestore, "users", user.uid, "savedScriptures"), orderBy("savedAt", "desc")) : null,
    [firestore, user]
  );
  const { data: savedScriptures, isLoading: scLoading } = useCollection(scripturesQuery);

  const journalQuery = useMemoFirebase(() => 
    (user && firestore) ? query(collection(firestore, "users", user.uid, "journal"), orderBy("createdAt", "desc")) : null,
    [firestore, user]
  );
  const { data: journalEntries, isLoading: joLoading } = useCollection(journalQuery);

  const handleDelete = (collectionName: string, id: string) => {
    if (!user || !firestore) return;
    if (confirm("Confirm termination of this coordinate in your vault?")) {
      const ref = doc(firestore, "users", user.uid, collectionName, id);
      deleteDocumentNonBlocking(ref);
      toast({ title: "Signal Terminated" });
    }
  };

  const formatDate = (date: any) => {
    if (!date) return "Recently";
    try {
      const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) { return "Recently"; }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 border border-slate-100" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Badge className="bg-[#0b0e14] text-primary border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Vault Terminal</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Library className="h-4 w-4 text-accent" />
            My Repository
          </div>
          <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Library</h2>
          <p className="text-muted-foreground text-sm font-medium italic max-w-2xl leading-relaxed">
            "Your personal archive of scriptures, journal entries, and study dispatches from the global grid."
          </p>
        </div>

        <div className="relative group pt-4">
          <Search className="absolute left-5 top-[60%] -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan vault coordinates..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm focus-visible:ring-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8 px-2">
        <TabsList className="bg-slate-100 p-1 rounded-[1.5rem] h-14 w-full flex shadow-inner">
          <TabsTrigger value="scriptures" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2"><Bookmark className="h-3.5 w-3.5" /> Scriptures</TabsTrigger>
          <TabsTrigger value="journal" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2"><FileText className="h-3.5 w-3.5" /> Journal</TabsTrigger>
          <TabsTrigger value="history" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2"><History className="h-3.5 w-3.5" /> History</TabsTrigger>
        </TabsList>

        <TabsContent value="scriptures" className="animate-fade-in space-y-6">
          {scLoading ? (
            <div className="py-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-accent" /></div>
          ) : (!savedScriptures || savedScriptures.length === 0) ? (
            <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
               <Bookmark className="h-12 w-12 mx-auto text-slate-100 mb-4" />
               <p className="text-[10px] font-black uppercase text-slate-300">No scriptures archived.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {savedScriptures.map(item => (
                 <Card key={item.id} className="rounded-[2.5rem] border-none shadow-md bg-white p-8 space-y-6 group hover:shadow-xl transition-all border border-slate-50">
                    <div className="flex justify-between items-start">
                       <Badge className="bg-primary/5 text-primary border-none font-black text-[9px] uppercase px-3 py-1 rounded-full">{item.translation || 'KJV'}</Badge>
                       <Button variant="ghost" size="icon" onClick={() => handleDelete('savedScriptures', item.id)} className="h-8 w-8 rounded-full hover:bg-red-50 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                    <div className="space-y-4">
                       <h4 className="text-xl font-black uppercase italic text-slate-900 leading-tight">{item.reference}</h4>
                       <p className="text-sm text-slate-600 font-medium italic leading-relaxed border-l-4 border-primary/10 pl-6">
                         <AutoTranslate>{item.text}</AutoTranslate>
                       </p>
                    </div>
                    {item.note && <div className="p-4 bg-slate-50 rounded-xl text-[10px] text-slate-400 font-bold uppercase tracking-widest">Note: {item.note}</div>}
                 </Card>
               ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="journal" className="animate-fade-in space-y-6">
          {joLoading ? (
            <div className="py-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-accent" /></div>
          ) : (!journalEntries || journalEntries.length === 0) ? (
            <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
               <FileText className="h-12 w-12 mx-auto text-slate-100 mb-4" />
               <p className="text-[10px] font-black uppercase text-slate-300">No journal signals recorded.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
               {journalEntries.map(entry => (
                 <Card key={entry.id} className="rounded-3xl border-none shadow-sm bg-white p-6 flex items-center justify-between group border border-slate-50">
                    <div className="flex items-center gap-6 flex-1 min-w-0">
                       <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                         <FileText className="h-6 w-6" />
                       </div>
                       <div className="min-w-0 flex-1">
                          <h4 className="text-base font-black uppercase italic text-slate-900 truncate"><AutoTranslate>{entry.title}</AutoTranslate></h4>
                          <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{formatDate(entry.createdAt)}</span>
                       </div>
                    </div>
                    <div className="flex items-center gap-2">
                       <Button variant="ghost" size="icon" onClick={() => router.push(`/dashboard/bible-companion/journal/${entry.id}`)} className="h-10 w-10 rounded-full hover:bg-slate-50"><ChevronRight className="h-5 w-5 text-slate-300" /></Button>
                       <Button variant="ghost" size="icon" onClick={() => handleDelete('journal', entry.id)} className="h-10 w-10 rounded-full text-red-100 hover:text-red-500 hover:bg-red-50"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                 </Card>
               ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="animate-fade-in">
           <div className="py-20 text-center opacity-30">
              <History className="h-10 w-10 mx-auto mb-4" />
              <p className="text-[10px] font-black uppercase tracking-widest">Historical Logic Coming Soon</p>
           </div>
        </TabsContent>
      </Tabs>

      <footer className="text-center pt-10">
        <div className="inline-flex flex-col items-center gap-4 px-10 py-6 bg-slate-100 rounded-[2.5rem] border border-slate-200">
          <div className="flex items-center gap-4">
            <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
            <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">Vault Encrypted & Localized</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
