
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Wallet, 
  Banknote, 
  Shield, 
  History, 
  TrendingUp,
  Loader2,
  CheckCircle2,
  FileText,
  Wifi,
  Zap,
  ChevronRight
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, where, serverTimestamp, doc } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const CURRENCIES = [
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "ZMW", symbol: "K", label: "Zambian Kwacha" },
  { code: "GYD", symbol: "G$", label: "Guyanese Dollar" },
  { code: "MWK", symbol: "MK", label: "Malawian Kwacha" },
  { code: "ZAR", symbol: "R", label: "South African Rand" },
  { code: "NGN", symbol: "₦", label: "Nigerian Naira" },
  { code: "KES", symbol: "KSh", label: "Kenyan Shilling" },
  { code: "GHS", symbol: "GH₵", label: "Ghanaian Cedi" },
  { code: "GBP", symbol: "£", label: "British Pound" },
  { code: "CAD", symbol: "C$", label: "Canadian Dollar" },
  { code: "EUR", symbol: "€", label: "Euro" },
];

export default function StewardshipPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isContributing, setIsContributing] = useState(false);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [contributionType, setContributionType] = useState<"TITHE" | "SEED" | "OFFERING">("TITHE");
  const [amount, setAmount] = useState("");
  const [selectedCurrency, setSelectedCurrency] = useState("USD");

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const txQuery = useMemoFirebase(() => 
    user ? query(
      collection(firestore, "transactions"),
      where("userId", "==", user.uid)
    ) : null,
    [firestore, user]
  );
  const { data: rawTransactions, isLoading } = useCollection(txQuery);

  const transactions = (rawTransactions || []).sort((a, b) => {
    const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : (a.createdAt ? new Date(a.createdAt) : new Date(0));
    const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : (b.createdAt ? new Date(b.createdAt) : new Date(0));
    return dateB.getTime() - dateA.getTime();
  });

  const handleFulfillCovenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !amount) return;

    const currencyData = CURRENCIES.find(c => c.code === selectedCurrency);

    const txData = {
      userId: user.uid,
      userName: profile?.fullName || user.displayName || "Citizen Steward",
      amount: parseFloat(amount),
      currency: selectedCurrency,
      currencySymbol: currencyData?.symbol || "$",
      type: contributionType,
      status: "VERIFIED",
      createdAt: serverTimestamp()
    };

    addDocumentNonBlocking(collection(firestore, "transactions"), txData);
    
    toast({ 
      title: "Covenant Fulfilled", 
      description: `Your ${contributionType.toLowerCase()} of ${currencyData?.symbol}${amount} has been synchronized.` 
    });
    
    setIsContributing(false);
    setAmount("");
  };

  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen Steward";
  const profilePhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/200/200`;
  const citizenId = `KHF-${user?.uid?.substring(0, 8).toUpperCase() || 'REF-SYNC'}`;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20">
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-[10px]">
          <Wallet className="h-4 w-4" />
          Financial Command
        </div>
        <h2 className="text-5xl md:text-7xl font-black italic uppercase leading-none text-slate-900">The Treasury</h2>
        <p className="text-muted-foreground text-sm font-medium max-w-2xl leading-relaxed">Manage your Kingdom covenant through tithes and strategic resource allocation in your local currency.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-8">
          {/* ATM / VISA STYLE CARD */}
          <div className="relative group perspective-1000">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-emerald-500 rounded-[2rem] blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
            <Card className="relative border-none bg-gradient-to-br from-[#0b0e14] via-[#1a202c] to-[#0b0e14] text-white overflow-hidden rounded-[2rem] shadow-2xl h-[300px] flex flex-col justify-between p-8 border border-white/5">
              {/* Card Watermark */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
                <Shield className="h-64 w-64" />
              </div>

              {/* Top Row: Chip & Contactless */}
              <div className="flex justify-between items-start relative z-10">
                <div className="space-y-4">
                  <div className="w-12 h-9 bg-gradient-to-br from-yellow-200 via-yellow-500 to-yellow-600 rounded-md relative overflow-hidden shadow-inner ring-1 ring-white/20">
                    <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-0.5 opacity-30">
                      {[...Array(9)].map((_, i) => <div key={i} className="border border-black/20" />)}
                    </div>
                  </div>
                  <Wifi className="h-6 w-6 text-white/20 rotate-90" />
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end">
                    <span className="text-[10px] font-black italic text-primary uppercase tracking-tighter">Family Hub</span>
                    <div className="h-6 w-6 bg-primary rounded-lg flex items-center justify-center">
                      <Zap className="h-3 w-3 text-white fill-white" />
                    </div>
                  </div>
                  <p className="text-[7px] font-black text-slate-500 uppercase tracking-[0.3em] mt-1">Stewardship Priority</p>
                </div>
              </div>

              {/* Middle Row: Citizen ID */}
              <div className="relative z-10 py-4">
                <p className="text-2xl font-mono tracking-[0.25em] text-white/90 drop-shadow-lg uppercase">
                  {citizenId.match(/.{1,4}/g)?.join(' ') || citizenId}
                </p>
              </div>

              {/* Bottom Row: Name & Avatar */}
              <div className="flex justify-between items-end relative z-10">
                <div className="space-y-1 max-w-[70%]">
                  <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest block">Kingdom Steward</span>
                  <p className="text-lg font-black uppercase italic text-white leading-none truncate drop-shadow-md">{displayName}</p>
                  <div className="flex gap-4 mt-2">
                    <div className="space-y-0.5">
                      <span className="text-[6px] text-slate-500 font-black uppercase">Valid Thru</span>
                      <p className="text-[10px] font-bold">ETERNAL</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[6px] text-slate-500 font-black uppercase">Status</span>
                      <p className="text-[10px] font-bold text-emerald-400">ACTIVE</p>
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <div className="absolute -inset-1.5 bg-primary/30 rounded-2xl blur-md animate-pulse"></div>
                  <Avatar className="h-20 w-20 rounded-2xl border-2 border-white/20 shadow-2xl relative z-10 overflow-hidden ring-4 ring-[#1a202c]">
                    <AvatarImage src={profilePhoto} className="object-cover" />
                    <AvatarFallback className="bg-primary text-white font-black text-2xl">{displayName[0]}</AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-2 -right-2 bg-emerald-500 h-6 w-6 rounded-full border-4 border-[#1a202c] flex items-center justify-center z-20 shadow-lg">
                    <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-8">
            <h3 className="font-black uppercase text-[10px] tracking-widest text-slate-400">Resource Statistics</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-slate-600">Active Signals</span>
                <Badge variant="secondary" className="font-black text-[10px] uppercase">{transactions?.length || 0} Records</Badge>
              </div>
              
              <Dialog open={isDossierOpen} onOpenChange={setIsDossierOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full h-14 bg-slate-950 text-white rounded-full font-black uppercase tracking-widest text-[10px] mt-4 shadow-xl group">
                    <FileText className="h-4 w-4 mr-2 transition-transform group-hover:scale-110" />
                    View Full Dossier
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl rounded-[2.5rem] bg-white p-8 max-h-[90vh] overflow-hidden flex flex-col">
                  <DialogHeader className="pb-6 border-b border-slate-50">
                    <div className="flex items-center gap-3 text-primary font-black uppercase tracking-widest text-[10px]">
                      <FileText className="h-4 w-4" /> Stewardship Archive
                    </div>
                    <DialogTitle className="text-3xl font-black uppercase italic text-slate-900 mt-2">Financial Dossier</DialogTitle>
                    <DialogDescription className="text-slate-500 font-medium">A comprehensive log of your Kingdom fulfillment protocols.</DialogDescription>
                  </DialogHeader>
                  
                  <div className="flex-1 overflow-hidden mt-6">
                    <ScrollArea className="h-full pr-4">
                      {transactions.length === 0 ? (
                        <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                          <p className="text-[10px] font-black uppercase text-slate-400">No archived signals found.</p>
                        </div>
                      ) : (
                        <Table>
                          <TableHeader>
                            <TableRow className="border-slate-50 hover:bg-transparent">
                              <TableHead className="text-[10px] font-black uppercase text-slate-400">Date</TableHead>
                              <TableHead className="text-[10px] font-black uppercase text-slate-400">Protocol</TableHead>
                              <TableHead className="text-right text-[10px] font-black uppercase text-slate-400">Resource Amount</TableHead>
                              <TableHead className="text-right text-[10px] font-black uppercase text-slate-400">Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {transactions.map((tx) => (
                              <TableRow key={tx.id} className="border-slate-50 hover:bg-slate-50 transition-colors">
                                <TableCell className="text-xs font-bold text-slate-600">
                                  {tx.createdAt ? new Date(tx.createdAt?.toDate ? tx.createdAt.toDate() : tx.createdAt).toLocaleDateString() : 'Syncing'}
                                </TableCell>
                                <TableCell>
                                  <Badge className="bg-primary/5 text-primary border-none font-black text-[8px] uppercase tracking-widest px-2 py-0.5">
                                    {tx.type}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-right font-black text-slate-900">
                                  {tx.currencySymbol || "$"}{Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex items-center justify-end gap-1 text-[8px] font-black text-emerald-500 uppercase">
                                    <CheckCircle2 className="h-2.5 w-2.5" /> VERIFIED
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                    </ScrollArea>
                  </div>
                  <div className="pt-6 border-t border-slate-50 mt-auto flex justify-between items-center">
                    <p className="text-[9px] font-black uppercase text-slate-400">Steward: {displayName}</p>
                    <p className="text-[9px] font-black uppercase text-primary">Kingdom Family Hubs Network</p>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Dialog open={isContributing && contributionType === "TITHE"} onOpenChange={(val) => { setIsContributing(val); setContributionType("TITHE"); }}>
              <DialogTrigger asChild>
                <Card className="rounded-[3rem] border-none bg-primary text-white p-8 group hover:scale-[1.02] transition-all cursor-pointer shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10"><Shield className="h-20 w-20" /></div>
                  <CardHeader className="p-0 mb-6">
                    <Badge className="bg-white/20 text-white border-none text-[8px] font-black mb-4 uppercase tracking-widest">Mandatory</Badge>
                    <CardTitle className="text-3xl font-black uppercase italic leading-none">The Tithe</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 space-y-6">
                    <p className="text-white/70 text-xs font-medium leading-relaxed italic">"Honor the Lord with your firstfruits."</p>
                    <Button className="w-full bg-white text-primary font-black uppercase tracking-widest text-[10px] h-14 rounded-full">Fulfill Tithe</Button>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black uppercase italic">Tithe Fulfillment</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleFulfillCovenant} className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Currency Alignment</Label>
                    <Select onValueChange={setSelectedCurrency} defaultValue={selectedCurrency}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-14 rounded-2xl text-white">
                        <SelectValue placeholder="Select Currency" />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.map(c => (
                          <SelectItem key={c.code} value={c.code}>{c.label} ({c.code})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Amount</Label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-primary">
                        {CURRENCIES.find(c => c.code === selectedCurrency)?.symbol}
                      </div>
                      <Input type="number" placeholder="0.00" className="bg-white/5 border-white/10 h-14 rounded-2xl text-white text-lg font-black pl-12" value={amount} onChange={(e) => setAmount(e.target.value)} required />
                    </div>
                  </div>
                  <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">Confirm Dispatch</Button>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={isContributing && contributionType === "SEED"} onOpenChange={(val) => { setIsContributing(val); setContributionType("SEED"); }}>
              <DialogTrigger asChild>
                <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-8 group hover:scale-[1.02] transition-all cursor-pointer shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10"><TrendingUp className="h-20 w-20" /></div>
                  <CardHeader className="p-0 mb-6">
                    <Badge className="bg-primary text-white border-none text-[8px] font-black mb-4 uppercase tracking-widest">Strategic</Badge>
                    <CardTitle className="text-3xl font-black uppercase italic leading-none">Seed Offering</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 space-y-6">
                    <p className="text-slate-400 text-xs font-medium leading-relaxed italic">Specific sowing for weekly community projects.</p>
                    <Button className="w-full bg-white text-black font-black uppercase tracking-widest text-[10px] h-14 rounded-full">Sow Seed</Button>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black uppercase italic">Seed Dispatch</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleFulfillCovenant} className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Currency Alignment</Label>
                    <Select onValueChange={setSelectedCurrency} defaultValue={selectedCurrency}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-14 rounded-2xl text-white">
                        <SelectValue placeholder="Select Currency" />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.map(c => (
                          <SelectItem key={c.code} value={c.code}>{c.label} ({c.code})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Amount</Label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-primary">
                        {CURRENCIES.find(c => c.code === selectedCurrency)?.symbol}
                      </div>
                      <Input type="number" placeholder="0.00" className="bg-white/5 border-white/10 h-14 rounded-2xl text-white text-lg font-black pl-12" value={amount} onChange={(e) => setAmount(e.target.value)} required />
                    </div>
                  </div>
                  <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">Confirm Dispatch</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="rounded-[4rem] border-none bg-white shadow-xl overflow-hidden min-h-[400px]">
            <CardHeader className="p-12 pb-6 flex flex-row items-center justify-between border-b border-slate-50">
              <h3 className="text-3xl font-black uppercase italic text-primary leading-none">Covenant History</h3>
              <History className="h-6 w-6 text-slate-200" />
            </CardHeader>
            <CardContent className="p-12 pt-8 space-y-6">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Scanning Treasury...</p>
                </div>
              ) : (!transactions || transactions.length === 0) ? (
                <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-100">
                  <Banknote className="h-10 w-10 mx-auto text-slate-200 mb-4" />
                  <h3 className="text-lg font-black uppercase italic text-slate-300">Treasury Clear</h3>
                </div>
              ) : (
                <div className="space-y-4">
                  {transactions.slice(0, 5).map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-6 rounded-[2rem] bg-slate-50 border border-slate-100 group hover:border-primary/20 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
                          <Banknote className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-black uppercase italic text-slate-900 leading-none text-sm">{tx.type}</p>
                          <p className="text-[9px] font-bold text-slate-400 mt-1.5 uppercase tracking-widest">
                            {tx.createdAt ? new Date(tx.createdAt?.toDate ? tx.createdAt.toDate() : tx.createdAt).toLocaleDateString() : 'Syncing'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-primary leading-none text-lg">
                          {tx.currencySymbol || "$"}{Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                        <Badge variant="ghost" className="text-[8px] text-emerald-500 font-black uppercase mt-1 p-0 flex items-center justify-end gap-1">
                          <CheckCircle2 className="h-2 w-2" /> Verified
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {transactions.length > 5 && (
                    <Button variant="ghost" onClick={() => setIsDossierOpen(true)} className="w-full text-[9px] font-black uppercase text-slate-400 hover:text-primary flex items-center justify-center gap-2">
                      + {transactions.length - 5} More Archived Signals <ChevronRight className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
