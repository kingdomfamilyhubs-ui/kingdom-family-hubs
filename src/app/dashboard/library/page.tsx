"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Library, 
  Search, 
  BookOpen, 
  FileText, 
  Globe, 
  Download, 
  ChevronRight, 
  Loader2, 
  Zap,
  Star,
  ShieldCheck,
  Layout,
  Bookmark,
  Clock,
  ExternalLink,
  History,
  Lock,
  Crown,
  Settings
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, orderBy, where, doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useResolvedMedia, getMediaUrl } from "@/lib/media-vault";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { useRouter } from "next/navigation";

const TYPES = ["ALL", "PDF", "ARTICLE", "REFERENCE"];

function LibraryItemImage({ src, itemId }: { src?: string, itemId: string }) {
  const resolved = useResolvedMedia(src);
  return (
    <img 
      src={resolved || `https://picsum.photos/seed/lib_${itemId}/800/400`} 
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
      alt="" 
    />
  );
}

export default function GlobalLibrary() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeType, setActiveType] = useState("ALL");
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const libraryQuery = useMemoFirebase(() => 
    query(collection(firestore, "library"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: items, isLoading } = useCollection(libraryQuery);

  const txQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "transactions"), where("userId", "==", user.uid), where("status", "==", "VERIFIED")) : null,
    [firestore, user]
  );
  const { data: userTransactions } = useCollection(txQuery);

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);
  const isAdmin = ["High Command", "Admin", "Coordinator"].includes(profile?.roleId || "");

  const isPartner = React.useMemo(() => {
    return userTransactions?.some(tx => ["GOLD", "PLATINUM", "SILVER", "BRONZE"].includes(tx.type));
  }, [userTransactions]);

  const filteredItems = (items || []).filter(item => {
    const matchesSearch = item.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeType === "ALL" || item.type === activeType;
    return matchesSearch && matchesCategory;
  });

  const handleOpenResource = (item: any) => {
    if (item.isPartnerOnly && !isPartner) {
      toast({ 
        variant: "destructive", 
        title: "Access Shield Active", 
        description: "This restricted coordinate is only available to institutional partners." 
      });
      return;
    }
    setSelectedItem(item);
  };

  const handleDownload = async (item: any) => {
    if (item.downloadUrl) {
      if (item.downloadUrl.startsWith('http')) {
        window.open(item.downloadUrl, "_blank");
      } else {
        const url = await getMediaUrl(item.downloadUrl);
        if (url) window.open(url, "_blank");
        else toast({ variant: "destructive", title: "Signal Lost", description: "Resource coordinate not available." });
      }
      toast({ title: "Resource Linked", description: "Downloading institutional material." });
    } else {
      toast({ variant: "destructive", title: "Link Broken", description: "Resource coordinate not established." });
    }
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-[9px]">
              <Library className="h-3.5 w-3.5" />
              The Vault
            </div>
            <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900">{t('global_library')}</h2>
            <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
              "A global repository of free intelligence, doctrinal texts, and strategic references for all hub citizens."
            </p>
          </div>
          
          <div className="flex items-center gap-3">
             {isAdmin && (
               <Button 
                onClick={() => router.push('/dashboard/admin/vault?tab=library')}
                variant="outline"
                className="h-10 px-6 rounded-xl border-2 font-black uppercase text-[9px] gap-2 hover:bg-primary hover:text-white transition-all"
               >
                 <Settings className="h-3.5 w-3.5" /> Manage Vault
               </Button>
             )}
             {isPartner && (
               <Badge className="bg-accent/20 text-accent border-none px-6 py-2 font-black text-[9px] uppercase rounded-full flex items-center gap-2 shadow-sm shrink-0">
                 <Crown className="h-3 w-3" /> Partner Decryption Active
               </Badge>
             )}
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 pt-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search library coordinates..." 
              className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm focus-visible:ring-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Tabs value={activeType} onValueChange={setActiveType} className="w-full md:w-auto">
            <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full md:w-auto grid grid-cols-4 md:flex">
              {TYPES.map(type => (
                <TabsTrigger key={type} value={type} className="rounded-xl font-black uppercase italic text-[9px] px-6">
                  {type}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-accent" />
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Accessing Vault...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 mx-1">
          <BookOpen className="h-12 w-12 mx-auto text-slate-200 mb-4" />
          <h3 className="text-lg font-black uppercase italic text-slate-300">Vault coordinates empty.</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-2">
          {filteredItems.map((item) => (
            <Card key={item.id} className={cn(
              "rounded-[2.5rem] border-none bg-white shadow-xl hover:shadow-2xl transition-all overflow-hidden flex flex-col group border border-slate-100",
              item.isPartnerOnly && !isPartner && "opacity-60"
            )}>
              <div className="aspect-video relative overflow-hidden bg-slate-100 shrink-0">
                <LibraryItemImage src={item.imageUrl} itemId={item.id} />
                <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                  <Badge className="bg-primary/90 backdrop-blur-md text-white border-none font-black text-[7px] uppercase px-3 py-1 rounded-full">{item.type}</Badge>
                  {item.isPartnerOnly && (
                    <Badge className="bg-accent text-white border-none font-black text-[6px] uppercase px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Lock className="h-2 w-2" /> Partner Only
                    </Badge>
                  )}
                </div>
              </div>
              <CardContent className="p-8 flex-1 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <h4 className="text-xl font-black uppercase italic leading-none group-hover:text-primary transition-colors line-clamp-1">
                    <AutoTranslate>{item.title}</AutoTranslate>
                  </h4>
                  <p className="text-xs text-slate-500 italic leading-relaxed line-clamp-3">
                    "<AutoTranslate>{item.description}</AutoTranslate>"
                  </p>
                </div>
                
                <div className="pt-6 border-t border-slate-50 space-y-4">
                  <div className="flex items-center justify-between text-[8px] font-black uppercase text-slate-400 tracking-widest">
                    <span className="flex items-center gap-1.5"><Clock className="h-3 w-3" /> Permanent Link</span>
                    <span className="flex items-center gap-1.5"><ShieldCheck className="h-3 w-3 text-emerald-500" /> Verified Intel</span>
                  </div>
                  <Button 
                    onClick={() => handleOpenResource(item)}
                    className={cn(
                      "w-full h-11 rounded-xl font-black uppercase text-[9px] transition-all",
                      item.isPartnerOnly && !isPartner ? "bg-slate-200 text-slate-400" : "bg-slate-100 hover:bg-primary hover:text-white text-slate-600"
                    )}
                  >
                    {item.isPartnerOnly && !isPartner ? "Mantle Required" : "Open Resource"} <ChevronRight className="ml-2 h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* READING TERMINAL */}
      <Dialog open={!!selectedItem} onOpenChange={(v) => !v && setSelectedItem(null)}>
        <DialogContent className="rounded-[3rem] bg-white border-none p-0 max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
          <div className="p-8 md:p-12 bg-[#0b0e14] text-white shrink-0 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
              <Library className="h-48 w-48" />
            </div>
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3">
                <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full">
                  {selectedItem?.type}
                </Badge>
                {selectedItem?.isPartnerOnly && (
                  <Badge className="bg-accent text-white border-none font-black text-[8px] uppercase px-4 py-1.5 rounded-full">
                    Partner Exclusive
                  </Badge>
                )}
              </div>
              <DialogTitle className="text-3xl md:text-5xl font-black uppercase italic leading-none">
                <AutoTranslate>{selectedItem?.title}</AutoTranslate>
              </DialogTitle>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-2">Published By GIFGC Command • 2026</p>
            </div>
          </div>
          
          <ScrollArea className="flex-1 p-8 md:p-16 bg-white">
            <div className="max-w-3xl mx-auto space-y-12">
              <div className="prose prose-slate max-w-none">
                <p className="text-lg md:text-xl text-slate-700 font-medium leading-relaxed italic border-l-4 border-primary/10 pl-8 whitespace-pre-wrap break-words">
                  <AutoTranslate>{selectedItem?.description}</AutoTranslate>
                </p>
                {selectedItem?.content && (
                   <div className="mt-8 text-slate-600 leading-loose text-base">
                     <AutoTranslate>{selectedItem.content}</AutoTranslate>
                   </div>
                )}
              </div>

              {selectedItem?.downloadUrl && (
                <div className="p-8 rounded-[2.5rem] bg-slate-50 border-2 border-dashed border-slate-200 text-center space-y-6">
                  <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                    <Download className="h-8 w-8 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xl font-black uppercase italic text-slate-900 leading-none">Vault Link Active</h4>
                    <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Download Full Digital Coordinate</p>
                  </div>
                  <Button 
                    onClick={() => handleDownload(selectedItem)}
                    className="h-14 px-12 bg-primary text-white rounded-full font-black uppercase text-xs shadow-xl"
                  >
                    Authorize Download <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
