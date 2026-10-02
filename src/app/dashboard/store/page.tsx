"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ShoppingBag, 
  Search, 
  Filter, 
  Download, 
  Zap, 
  CheckCircle2, 
  Lock, 
  ShieldCheck,
  Loader2,
  ChevronRight,
  BookOpen,
  Mic2,
  PlayCircle,
  Crown,
  Banknote,
  Star,
  ExternalLink,
  PackageCheck
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, where, doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PaymentForm } from "@/components/payments/PaymentForm";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { useResolvedMedia, getMediaUrl } from "@/lib/media-vault";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";

const CATEGORIES = ["ALL", "BOOK", "AUDIO", "VIDEO", "MANTLE"];

function StoreItemImage({ src, alt, itemId }: { src?: string, alt: string, itemId: string }) {
  const resolved = useResolvedMedia(src);
  if (!resolved && !src) return <div className="w-full h-full bg-[#0b0e14] flex items-center justify-center"><ShoppingBag className="h-12 w-12 text-white/5" /></div>;
  return (
    <img 
      src={resolved || src} 
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
      alt={alt} 
    />
  );
}

export default function DigitalStore() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [purchasingItem, setPurchasingItem] = useState<any>(null);

  const itemsQuery = useMemoFirebase(() => 
    query(collection(firestore, "store"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: items, isLoading } = useCollection(itemsQuery);

  const purchasesQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "transactions"), where("userId", "==", user.uid), where("status", "==", "VERIFIED")) : null,
    [firestore, user]
  );
  const { data: purchases } = useCollection(purchasesQuery);

  const filteredItems = (items || []).filter(item => {
    const matchesSearch = item.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === "ALL" || item.type === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const isPurchased = (itemId: string) => {
    return purchases?.some(p => p.metadata?.itemId === itemId);
  };

  const handleAccess = async (item: any) => {
    if (item.type === 'MANTLE') {
      toast({ 
        title: "Deployment Active", 
        description: "Your physical mantle order is being processed for territorial delivery." 
      });
      return;
    }

    if (item.downloadUrl) {
      if (item.downloadUrl.startsWith('http')) {
        window.open(item.downloadUrl, "_blank");
      } else {
        const url = await getMediaUrl(item.downloadUrl);
        if (url) window.open(url, "_blank");
        else toast({ variant: "destructive", title: "Signal Lost", description: "Resource coordinate not available." });
      }
      toast({ title: "Signal Synchronized", description: "Resource download initiated." });
    } else {
      toast({ variant: "destructive", title: "Resource Missing", description: "Download link not yet established by HQ." });
    }
  };

  const handlePurchaseSuccess = (amount: string) => {
    setPurchasingItem(null);
    toast({ title: "Stewardship Verified", description: "This coordinate is now permanently in your vault." });
  };

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]">
              <ShoppingBag className="h-3.5 w-3.5" />
              Kingdom Marketplace
            </div>
            <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900">{t('digital_store')}</h2>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="bg-primary/5 px-6 py-2 rounded-full border border-primary/10 flex items-center gap-2">
                <Star className="h-4 w-4 text-accent fill-accent" />
                <span className="text-[10px] font-black uppercase tracking-widest">Premium Content</span>
             </div>
          </div>
        </div>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
          "Acquire specialized tools, physical mantles, and spiritual intelligence to master your territorial mandate."
        </p>
      </header>

      <div className="flex flex-col md:flex-row gap-6 px-1">
        <div className="relative flex-1 group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan marketplace resources (Books, Oil, Audio)..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm focus-visible:ring-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full md:w-auto">
          <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full md:w-auto grid grid-cols-5 md:flex">
            {CATEGORIES.map(cat => (
              <TabsTrigger key={cat} value={cat} className="rounded-xl font-black uppercase italic text-[9px] px-6">
                {cat}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Scanning Marketplace...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 mx-1">
          <ShoppingBag className="h-12 w-12 mx-auto text-slate-200 mb-4" />
          <h3 className="text-lg font-black uppercase italic text-slate-300">No matching resources.</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-2">
          {filteredItems.map((item) => {
            const purchased = isPurchased(item.id);
            const isMantle = item.type === 'MANTLE';

            return (
              <Card key={item.id} className="rounded-[3rem] border-none bg-white shadow-xl hover:shadow-2xl transition-all overflow-hidden flex flex-col group h-full border border-slate-100 relative">
                <div className="aspect-[4/5] relative overflow-hidden bg-slate-100">
                  <StoreItemImage src={item.imageUrl} alt={item.title} itemId={item.id} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute top-6 right-6">
                    <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg">
                      {item.type}
                    </Badge>
                  </div>
                  <div className="absolute bottom-8 left-8 right-8">
                     <p className="text-white font-black uppercase italic text-2xl leading-none drop-shadow-xl truncate">
                       <AutoTranslate>{item.title}</AutoTranslate>
                     </p>
                     <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest mt-2">GIFGC Press • 2026</p>
                  </div>
                </div>

                <CardContent className="p-8 space-y-6 flex-1 flex flex-col justify-between">
                  <p className="text-xs text-slate-500 italic leading-relaxed line-clamp-3">
                    "<AutoTranslate>{item.description}</AutoTranslate>"
                  </p>
                  
                  <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                    <div className="space-y-1">
                       <span className="text-[8px] font-black text-slate-400 uppercase block">Stewardship Requirement</span>
                       <p className="text-2xl font-black text-primary italic">ZMW {item.price}</p>
                    </div>
                    {purchased ? (
                      <div className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl flex items-center gap-2 border border-emerald-100 shadow-sm">
                        <ShieldCheck className="h-4 w-4" />
                        <span className="text-[10px] font-black uppercase">UNLOCKED</span>
                      </div>
                    ) : (
                      <div className="bg-amber-50 text-amber-600 px-4 py-2 rounded-xl flex items-center gap-2 border border-amber-100">
                        <Lock className="h-3 w-3" />
                        <span className="text-[9px] font-black uppercase">PROTECTED</span>
                      </div>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="p-8 pt-0">
                  {purchased ? (
                    <Button 
                      onClick={() => handleAccess(item)}
                      className="w-full h-14 bg-[#0b0e14] text-white rounded-2xl font-black uppercase text-[10px] hover:bg-black transition-all shadow-xl"
                    >
                      {isMantle ? (
                        <><PackageCheck className="h-4 w-4 mr-2" /> Verify Deployment</>
                      ) : (
                        <><Download className="h-4 w-4 mr-2" /> Access Intelligence</>
                      )}
                    </Button>
                  ) : (
                    <Dialog open={purchasingItem?.id === item.id} onOpenChange={(v) => setPurchasingItem(v ? item : null)}>
                      <DialogTrigger asChild>
                        <Button className="w-full h-14 bg-primary text-white hover:bg-accent rounded-2xl font-black uppercase text-[10px] shadow-lg transition-all">
                          <Banknote className="h-4 w-4 mr-2" /> Purchase {isMantle ? 'Mantle' : 'Resource'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
                        <DialogHeader>
                          <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] mb-2"><Zap className="h-4 w-4" /> Stewardship Synchronization</div>
                          <DialogTitle className="text-3xl font-black uppercase italic">
                            <AutoTranslate>{item.title}</AutoTranslate>
                          </DialogTitle>
                          <DialogDescription className="text-slate-400 font-medium pt-2">Initialize secure Kwacha synchronization for this mantle.</DialogDescription>
                        </DialogHeader>
                        <div className="mt-8">
                          <PaymentForm 
                            defaultType="STORE_PURCHASE" 
                            metadata={{ itemId: item.id, itemTitle: item.title, itemType: item.type }}
                            onSuccess={() => handlePurchaseSuccess(item.price.toString())} 
                          />
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="rounded-[4rem] border-none bg-primary text-white p-12 overflow-hidden relative mx-2 shadow-2xl group text-center md:text-left border-l-8 border-accent">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <Crown className="h-96 w-96 text-accent" />
        </div>
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10 relative z-10">
          <div className="space-y-4 flex-1">
            <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full">Institutional Press</Badge>
            <h3 className="text-4xl font-black uppercase italic leading-tight">Authorize Your <br /> Growth Expansion</h3>
            <p className="text-white/60 text-lg font-medium italic leading-relaxed">
              "Every resource and mantle in the marketplace is a strategic coordinate, designed to amplify your faith and secure your territorial dominion."
            </p>
          </div>
          <Button 
            className="h-16 px-12 bg-white text-primary hover:bg-accent hover:text-white rounded-2xl font-black uppercase text-xs shadow-2xl transition-all"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Browse Collections
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
