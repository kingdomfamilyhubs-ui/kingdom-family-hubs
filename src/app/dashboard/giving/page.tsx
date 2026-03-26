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
import { collection, query, where, serverTimestamp, doc, addDoc } from "firebase/firestore";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PaymentForm } from "@/components/payments/PaymentForm";

/** Robust date formatter for consistent grid intelligence */
const formatSignalDate = (date: any) => {
  if (!date) return "Dispatching...";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Active Signal";
    return d.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  } catch (e) {
    return "Active Signal";
  }
};

export default function StewardshipPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isContributing, setIsContributing] = useState(false);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [contributionType, setContributionType] = useState<"TITHE" | "SEED" | "OFFERING">("TITHE");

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
    const getTime = (obj: any) => {
      if (!obj) return 0;
      if (obj.toMillis) return obj.toMillis();
      if (obj.seconds) return obj.seconds * 1000;
      const d = new Date(obj);
      return isNaN(d.getTime()) ? 0 : d.getTime();
    };
    return getTime(b.createdAt) - getTime(a.createdAt);
  });

  const handlePaymentSuccess = async (amount: string, method: string) => {
    if (!user) return;

    try {
      await addDoc(collection(firestore, "transactions"), {
        userId: user.uid,
        userName: profile?.fullName || user.displayName || "Citizen Steward",
        amount: parseFloat(amount),
        currency: "ZMW",
        currencySymbol: "K",
        type: contributionType,
        method: method,
        status: "VERIFIED",
        createdAt: serverTimestamp()
      });

      toast({ 
        title: "Covenant Fulfilled", 
        description: `Your ${contributionType.toLowerCase()} of K${amount} has been synchronized.` 
      });
      
      setIsContributing(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Archive Error", description: "Signal logged but failed to sync with your dossier." });
    }
  };

  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen Steward";
  const profilePhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/200/200`;
  const citizenId = `KHF-${user?.uid?.substring(0, 8).toUpperCase() || 'REF-SYNC'}`;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-[10px]">
          <Wallet className="h-4 w-4" />
          Financial Command
        </div>
        <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 truncate">The Treasury</h2>
        <p className="text-muted-foreground text-sm font-medium max-w-2xl leading-relaxed">Manage your Kingdom covenant through tithes and strategic resource allocation via Mobile Money or Card.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-2">
        <div className="lg:col-span-5 space-y-8">
          <Card className="relative border-none bg-gradient-to-br from-[#0b0e14] via-[#1a202c] to-[#0b0e14] text-white overflow-hidden rounded-[2rem] shadow-2xl min-h-[300px] flex flex-col justify-between p-6 md:p-8 border border-white/5">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
              <Shield className="h-64 w-64" />
            </div>

            <div className="flex justify-between items-start relative z-10 gap-4">
              <div className="space-y-4 shrink-0">
                <div className="w-10 h-7 md:w-12 md:h-9 bg-gradient-to-br from-yellow-200 via-yellow-500 to-yellow-600 rounded-md relative overflow-hidden shadow-inner ring-1 ring-white/20">
                  <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-0.5 opacity-30">
                    {[...Array(9)].map((_, i) => <div key={i} className="border border-black/20" />)}
                  </div>
                </div>
                <Wifi className="h-5 w-5 md:h-6 md:w-6 text-white/20 rotate-90" />
              </div>
              <div className="text-right min-w-0 flex-1">
                <div className="flex items-center gap-2 justify-end">
                  <span className="text-[9px] md:text-[10px] font-black italic text-primary uppercase tracking-tighter truncate">Family Hub</span>
                  <div className="h-5 w-5 md:h-6 md:w-6 bg-primary rounded-lg flex items-center justify-center shrink-0">
                    <Zap className="h-2.5 w-2.5 md:h-3 md:w-3 text-white fill-white" />
                  </div>
                </div>
                <p className="text-[6px] md:text-[7px] font-black text-slate-500 uppercase tracking-[0.3em] mt-1 truncate">Stewardship Priority</p>
              </div>
            </div>

            <div className="relative z-10 py-4 min-w-0 overflow-hidden">
              <p className="text-xl md:text-2xl font-mono tracking-[0.2em] md:tracking-[0.25em] text-white/90 drop-shadow-lg uppercase truncate">
                {citizenId.match(/.{1,4}/g)?.join(' ') || citizenId}
              </p>
            </div>

            <div className="flex justify-between items-end relative z-10 gap-4">
              <div className="space-y-1 min-w-0 flex-1">
                <span className="text-[6px] md:text-[7px] font-black text-slate-500 uppercase tracking-widest block">Kingdom Steward</span>
                <p className="text-base md:text-lg font-black uppercase italic text-white leading-none truncate drop-shadow-md">{displayName}</p>
                <div className="flex gap-4 mt-2">
                  <div className="space-y-0.5">
                    <span className="text-[5px] md:text-[6px] text-slate-500 font-black uppercase">Valid Thru</span>
                    <p className="text-[9px] md:text-[10px] font-bold">ETERNAL</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[5px] md:text-[6px] text-slate-500 font-black uppercase">Status</span>
                    <p className="text-[9px] md:text-[10px] font-bold text-emerald-400">ACTIVE</p>
                  </div>
                </div>
              </div>
              
              <div className="relative shrink-0">
                <Avatar className="h-16 w-16 md:h-20 md:w-20 rounded-2xl border-2 border-white/20 shadow-2xl relative z-10 overflow-hidden ring-4 ring-[#1a202c]">
                  <AvatarImage src={profilePhoto} className="object-cover" />
                  <AvatarFallback className="bg-primary text-white font-black text-xl">{displayName[0]}</AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 md:-bottom-2 md:-right-2 bg-emerald-500 h-5 w-5 md:h-6 md:w-6 rounded-full border-4 border-[#1a202c] flex items-center justify-center z-20 shadow-lg">
                  <CheckCircle2 className="h-2.5 w-2.5 md:h-3.5 md:w-3.5 text-white" />
                </div>
              </div>
            </div>
          </Card>

          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-8 md:p-10 space-y-8">
            <h3 className="font-black uppercase text-[10px] tracking-widest text-slate-400">Resource Statistics</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-center gap-4">
                <span className="text-sm font-bold text-slate-600 truncate">Active Signals</span>
                <Badge variant="secondary" className="font-black text-[10px] uppercase shrink-0">{transactions?.length || 0} records</Badge>
              </div>
              
              <Dialog open={isDossierOpen} onOpenChange={setIsDossierOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full h-14 bg-slate-950 text-white rounded-full font-black uppercase tracking-widest text-[10px] mt-4 shadow-xl group px-4">
                    <FileText className="h-4 w-4 mr-2 transition-transform group-hover:scale-110 shrink-0" />
                    <span className="truncate">View Full Dossier</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl w-[95vw] rounded-[2.5rem] bg-white p-6 md:p-8 max-h-[90vh] overflow-hidden flex flex-col">
                  <DialogHeader className="pb-6 border-b border-slate-50">
                    <div className="flex items-center gap-3 text-primary font-black uppercase tracking-widest text-[10px]">
                      <FileText className="h-4 w-4" /> Stewardship Archive
                    </div>
                    <DialogTitle className="text-3xl font-black uppercase italic text-slate-900 mt-2 truncate">Financial Dossier</DialogTitle>
                    <DialogDescription className="text-slate-500 font-medium line-clamp-1">A comprehensive log of your Kingdom fulfillment protocols.</DialogDescription>
                  </DialogHeader>
                  
                  <div className="flex-1 overflow-hidden mt-6">
                    <ScrollArea className="h-full pr-4">
                      {transactions.length === 0 ? (
                        <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                          <p className="text-[10px] font-black uppercase text-slate-400">No archived signals found.</p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader>
                              <TableRow className="border-slate-50 hover:bg-transparent">
                                <TableHead className="text-[10px] font-black uppercase text-slate-400 min-w-[100px]">Date</TableHead>
                                <TableHead className="text-[10px] font-black uppercase text-slate-400">Protocol</TableHead>
                                <TableHead className="text-right text-[10px] font-black uppercase text-slate-400">Amount</TableHead>
                                <TableHead className="text-right text-[10px] font-black uppercase text-slate-400">Method</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {transactions.map((tx) => (
                                <TableRow key={tx.id} className="border-slate-50 hover:bg-slate-50 transition-colors">
                                  <TableCell className="text-[10px] font-bold text-slate-600 truncate max-w-[120px]">
                                    {formatSignalDate(tx.createdAt)}
                                  </TableCell>
                                  <TableCell>
                                    <Badge className="bg-primary/5 text-primary border-none font-black text-[7px] uppercase tracking-widest px-2 py-0.5 shrink-0">
                                      {tx.type}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="text-right font-black text-slate-900 truncate">
                                    {tx.currencySymbol || "K"}{Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <span className="text-[7px] font-black text-slate-400 uppercase truncate max-w-[100px]">{tx.method || "Verified"}</span>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                    </ScrollArea>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7 space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Dialog open={isContributing} onOpenChange={setIsContributing}>
              <DialogTrigger asChild>
                <Card 
                  className="rounded-[3rem] border-none bg-primary text-white p-8 group hover:scale-[1.02] transition-all cursor-pointer shadow-2xl relative overflow-hidden"
                  onClick={() => setContributionType("TITHE")}
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10"><Shield className="h-20 w-20" /></div>
                  <CardHeader className="p-0 mb-6">
                    <Badge className="bg-white/20 text-white border-none text-[8px] font-black mb-4 uppercase tracking-widest">Mandatory</Badge>
                    <CardTitle className="text-2xl md:text-3xl font-black uppercase italic leading-none truncate">The Tithe</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 space-y-6">
                    <p className="text-white/70 text-xs font-medium leading-relaxed italic line-clamp-2">"Honor the Lord with your firstfruits via Momo or Card."</p>
                    <Button className="w-full bg-white text-primary font-black uppercase tracking-widest text-[10px] h-14 rounded-full">Initialize Tithe</Button>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <Card 
                className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-8 group hover:scale-[1.02] transition-all cursor-pointer shadow-2xl relative overflow-hidden"
                onClick={() => { setContributionType("SEED"); setIsContributing(true); }}
              >
                <div className="absolute top-0 right-0 p-4 opacity-10"><TrendingUp className="h-20 w-20" /></div>
                <CardHeader className="p-0 mb-6">
                  <Badge className="bg-primary text-white border-none text-[8px] font-black mb-4 uppercase tracking-widest">Strategic</Badge>
                  <CardTitle className="text-2xl md:text-3xl font-black uppercase italic leading-none truncate">Seed Offering</CardTitle>
                </CardHeader>
                <CardContent className="p-0 space-y-6">
                  <p className="text-slate-400 text-xs font-medium leading-relaxed italic line-clamp-2">Support global projects through strategic sowing.</p>
                  <Button className="w-full bg-white text-black font-black uppercase tracking-widest text-[10px] h-14 rounded-full">Sow Seed</Button>
                </CardContent>
              </Card>
              
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg w-[95vw] overflow-y-auto max-h-[90vh]">
                <DialogHeader>
                  <div className="flex items-center gap-3 text-primary font-black uppercase tracking-widest text-[10px] mb-2">
                    <Zap className="h-4 w-4" /> Stewardship Synchronization
                  </div>
                  <DialogTitle className="text-2xl md:text-3xl font-black uppercase italic">{contributionType} Protocol</DialogTitle>
                  <DialogDescription className="text-slate-400 font-medium pt-2">Complete your covenant through the secure institutional grid.</DialogDescription>
                </DialogHeader>
                <PaymentForm 
                  defaultType={contributionType} 
                  onSuccess={handlePaymentSuccess} 
                />
              </DialogContent>
            </Dialog>
          </div>

          <Card className="rounded-[4rem] border-none bg-white shadow-xl overflow-hidden min-h-[400px]">
            <CardHeader className="p-8 md:p-12 pb-6 flex flex-row items-center justify-between border-b border-slate-50 gap-4">
              <h3 className="text-2xl md:text-3xl font-black uppercase italic text-primary leading-none truncate">Covenant History</h3>
              <History className="h-6 w-6 text-slate-200 shrink-0" />
            </CardHeader>
            <CardContent className="p-6 md:p-12 pt-8 space-y-6">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Scanning Treasury...</p>
                </div>
              ) : (!transactions || transactions.length === 0) ? (
                <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                  <Banknote className="h-10 w-10 mx-auto text-slate-200 mb-4" />
                  <h3 className="text-lg font-black uppercase italic text-slate-300">Treasury Clear</h3>
                </div>
              ) : (
                <div className="space-y-4">
                  {transactions.slice(0, 5).map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-5 md:p-6 rounded-[2rem] bg-slate-50 border border-slate-100 group hover:border-primary/20 transition-all gap-4">
                      <div className="flex items-center gap-4 min-w-0 flex-1">
                        <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 shrink-0 hidden sm:flex">
                          <Banknote className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-black uppercase italic text-slate-900 leading-none text-sm truncate">{tx.type}</p>
                          <p className="text-[9px] font-bold text-slate-400 mt-1.5 uppercase tracking-widest truncate">
                            {formatSignalDate(tx.createdAt)} • {tx.method}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-black text-primary leading-none text-lg truncate">
                          {tx.currencySymbol || "K"}{Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                        <Badge variant="ghost" className="text-[8px] text-emerald-500 font-black uppercase mt-1 p-0 flex items-center justify-end gap-1">
                          <CheckCircle2 className="h-2 w-2 shrink-0" /> Verified
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {transactions.length > 5 && (
                    <Button variant="ghost" onClick={() => setIsDossierOpen(true)} className="w-full text-[9px] font-black uppercase text-slate-400 hover:text-primary flex items-center justify-center gap-2 mt-4">
                      + {transactions.length - 5} more archived signals <ChevronRight className="h-3 w-3" />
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
