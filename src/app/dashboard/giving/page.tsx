"use client";

import React, { useState, useEffect } from "react";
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
  ChevronRight,
  Crown,
  Calendar,
  Star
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
import { cn } from "@/lib/utils";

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
  const [contributionType, setContributionType] = useState<"TITHE" | "SEED" | "OFFERING" | "MEMBERSHIP">("TITHE");
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
  }, []);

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

  const checkMonthlyStatus = () => {
    if (!now || !transactions) return false;
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    return transactions.some(tx => {
      const d = tx.createdAt?.toDate ? tx.createdAt.toDate() : (tx.createdAt?.seconds ? new Date(tx.createdAt.seconds * 1000) : new Date(tx.createdAt));
      return tx.type === "MEMBERSHIP" && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
  };

  const isMembershipActive = checkMonthlyStatus();
  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen Steward";
  const profilePhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/200/200`;
  const citizenId = `KHF-${user?.uid?.substring(0, 8).toUpperCase() || 'REF-SYNC'}`;

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20 overflow-x-hidden">
      <header className="space-y-4 px-2 text-center md:text-left">
        <div className="flex items-center justify-center md:justify-start gap-2 text-accent font-black uppercase tracking-widest text-[10px]">
          <Wallet className="h-4 w-4" />
          Financial Command
        </div>
        <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-primary truncate">The Treasury</h2>
        <p className="text-muted-foreground text-sm font-medium max-w-2xl leading-relaxed">Manage your Kingdom covenant through membership, tithes and strategic resource allocation.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-2">
        <div className="lg:col-span-5 space-y-8">
          {/* GOLD CITIZENSHIP MEMBERSHIP CARD */}
          <Card className="relative border-none bg-gradient-to-br from-[#1a1a1a] via-[#2a2a2a] to-[#000] text-white overflow-hidden rounded-[2.5rem] shadow-2xl min-h-[350px] flex flex-col justify-between p-8 md:p-10 border-2 border-accent/20 group">
            {/* Metallic Overlay */}
            <div className="absolute inset-0 bg-gold-gradient opacity-[0.03] pointer-events-none group-hover:opacity-[0.05] transition-opacity" />
            
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
              <Crown className="h-80 w-80 text-accent" />
            </div>

            <div className="flex justify-between items-start relative z-10 gap-4">
              <div className="space-y-4 shrink-0">
                <div className="w-12 h-9 bg-gold-gradient rounded-md relative overflow-hidden shadow-inner ring-1 ring-white/20">
                  <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-0.5 opacity-30">
                    {[...Array(9)].map((_, i) => <div key={i} className="border border-black/20" />)}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[7px] font-black text-accent uppercase tracking-[0.2em]">Covenant Pass</span>
                  <div className="flex items-center gap-1.5">
                    <div className={cn("h-2 w-2 rounded-full", isMembershipActive ? "bg-emerald-500 animate-pulse" : "bg-red-500")} />
                    <span className="text-[9px] font-bold uppercase">{isMembershipActive ? "ACTIVE" : "PENDING"}</span>
                  </div>
                </div>
              </div>
              <div className="text-right min-w-0 flex-1">
                <div className="flex items-center gap-2 justify-end">
                  <span className="text-[10px] md:text-[12px] font-black italic text-accent uppercase tracking-tighter truncate">Gold Citizenship</span>
                  <div className="h-6 w-6 bg-accent rounded-lg flex items-center justify-center shrink-0">
                    <Star className="h-3 w-3 text-primary fill-primary" />
                  </div>
                </div>
                <p className="text-[7px] font-black text-slate-500 uppercase tracking-[0.3em] mt-1 truncate">Growing In Faith Global Church</p>
              </div>
            </div>

            <div className="relative z-10 py-6 min-w-0 overflow-hidden">
              <p className="text-2xl md:text-3xl font-mono tracking-[0.2em] text-accent/90 drop-shadow-lg uppercase truncate">
                {citizenId.match(/.{1,4}/g)?.join(' ') || citizenId}
              </p>
            </div>

            <div className="flex justify-between items-end relative z-10 gap-4">
              <div className="space-y-1 min-w-0 flex-1">
                <span className="text-[7px] text-slate-500 font-black uppercase tracking-widest block">Kingdom Member</span>
                <p className="text-lg md:text-xl font-black uppercase italic text-white leading-none truncate drop-shadow-md">{displayName}</p>
                <div className="flex gap-6 mt-4">
                  <div className="space-y-0.5">
                    <span className="text-[6px] text-slate-500 font-black uppercase">Member Since</span>
                    <p className="text-[10px] font-bold text-accent">JAN 2026</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[6px] text-slate-500 font-black uppercase">Cycle Status</span>
                    <p className={cn("text-[10px] font-bold", isMembershipActive ? "text-emerald-400" : "text-accent")}>
                      {isMembershipActive ? "COVENANT MET" : "DUE THIS MONTH"}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="relative shrink-0">
                <Avatar className="h-20 w-20 md:h-24 md:w-24 rounded-[1.8rem] border-2 border-accent/20 shadow-2xl relative z-10 overflow-hidden ring-4 ring-[#1a202c]">
                  <AvatarImage src={profilePhoto} className="object-cover" />
                  <AvatarFallback className="bg-accent text-primary text-2xl font-black">{displayName[0]}</AvatarFallback>
                </Avatar>
                <div className={cn(
                  "absolute -bottom-2 -right-2 h-8 w-8 rounded-full border-4 border-[#1a202c] flex items-center justify-center z-20 shadow-lg transition-colors",
                  isMembershipActive ? "bg-emerald-500" : "bg-slate-700"
                )}>
                  {isMembershipActive ? <CheckCircle2 className="h-4 w-4 text-white" /> : <Shield className="h-4 w-4 text-white/40" />}
                </div>
              </div>
            </div>
          </Card>

          {/* MONTHLY TRACKER CARD */}
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-8 space-y-8 border border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="font-black uppercase text-[10px] tracking-widest text-slate-400">Covenant Fulfillment Log</h3>
              <Badge variant="outline" className="text-[8px] font-black border-slate-100 text-accent">{now?.getFullYear()} Cycle</Badge>
            </div>
            
            <div className="grid grid-cols-4 gap-3">
              {months.map((month, idx) => {
                const currentMonthIdx = now?.getMonth() || 0;
                const isPast = idx < currentMonthIdx;
                const isCurrent = idx === currentMonthIdx;
                const isPaid = (rawTransactions || []).some(tx => {
                  const d = tx.createdAt?.toDate ? tx.createdAt.toDate() : new Date(tx.createdAt);
                  return tx.type === "MEMBERSHIP" && d.getMonth() === idx && d.getFullYear() === (now?.getFullYear() || 2026);
                });

                return (
                  <div 
                    key={month} 
                    className={cn(
                      "flex flex-col items-center justify-center p-3 rounded-2xl border transition-all",
                      isPaid ? "bg-accent/10 border-accent/30 text-accent" : 
                      isCurrent ? "bg-primary/5 border-primary/20 text-primary animate-pulse" :
                      "bg-slate-50 border-slate-100 text-slate-300"
                    )}
                  >
                    <span className="text-[9px] font-black uppercase">{month}</span>
                    {isPaid ? <CheckCircle2 className="h-3 w-3 mt-1" /> : <div className="h-3 w-3 mt-1 rounded-full border-2 border-current opacity-20" />}
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-50">
              {!isMembershipActive ? (
                <Button 
                  onClick={() => { setContributionType("MEMBERSHIP"); setIsContributing(true); }}
                  className="w-full h-14 bg-primary text-white rounded-full font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-primary/90"
                >
                  <Zap className="h-4 w-4 mr-2" /> Fulfill {months[now?.getMonth() || 0]} Membership
                </Button>
              ) : (
                <div className="w-full h-14 bg-emerald-50 rounded-full flex items-center justify-center gap-3 border border-emerald-100">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  <span className="text-[10px] font-black uppercase text-emerald-600 tracking-widest">Monthly Covenant Active</span>
                </div>
              )}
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
                  <div className="absolute top-0 right-0 p-4 opacity-10"><Shield className="h-20 w-20 text-accent" /></div>
                  <CardHeader className="p-0 mb-6">
                    <Badge className="bg-accent text-primary border-none text-[8px] font-black mb-4 uppercase tracking-widest">Mandatory</Badge>
                    <CardTitle className="text-2xl md:text-3xl font-black uppercase italic leading-none truncate">The Tithe</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 space-y-6">
                    <p className="text-white/70 text-xs font-medium leading-relaxed italic line-clamp-2">"Honor the Lord with your firstfruits."</p>
                    <Button className="w-full bg-accent text-primary font-black uppercase tracking-widest text-[10px] h-14 rounded-full border-none">Initialize Tithe</Button>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <Card 
                className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-8 group hover:scale-[1.02] transition-all cursor-pointer shadow-2xl relative overflow-hidden border border-white/5"
                onClick={() => { setContributionType("SEED"); setIsContributing(true); }}
              >
                <div className="absolute top-0 right-0 p-4 opacity-10"><TrendingUp className="h-20 w-20 text-accent" /></div>
                <CardHeader className="p-0 mb-6">
                  <Badge className="bg-accent text-primary border-none text-[8px] font-black mb-4 uppercase tracking-widest">Strategic</Badge>
                  <CardTitle className="text-2xl md:text-3xl font-black uppercase italic leading-none truncate">Seed Offering</CardTitle>
                </CardHeader>
                <CardContent className="p-0 space-y-6">
                  <p className="text-slate-400 text-xs font-medium leading-relaxed italic line-clamp-2">Support global projects through strategic sowing.</p>
                  <Button className="w-full bg-white text-primary font-black uppercase tracking-widest text-[10px] h-14 rounded-full">Sow Seed</Button>
                </CardContent>
              </Card>
              
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg w-[95vw] overflow-y-auto max-h-[90vh]">
                <DialogHeader>
                  <div className="flex items-center gap-3 text-accent font-black uppercase tracking-widest text-[10px] mb-2">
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

          <Card className="rounded-[4rem] border-none bg-white shadow-xl overflow-hidden min-h-[400px] border border-slate-100">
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
                    <div key={tx.id} className="flex items-center justify-between p-5 md:p-6 rounded-[2rem] bg-slate-50 border border-slate-100 group hover:border-accent/20 transition-all gap-4">
                      <div className="flex items-center gap-4 min-w-0 flex-1">
                        <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 shrink-0 hidden sm:flex">
                          <Banknote className="h-5 w-5 text-accent" />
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