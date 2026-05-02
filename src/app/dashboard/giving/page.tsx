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
import { PaymentForm } from "@/components/payments/PaymentForm";
import { cn } from "@/lib/utils";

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
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-10 animate-fade-in pb-20 px-1">
      <header className="space-y-3 px-1">
        <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]">
          <Wallet className="h-3.5 w-3.5" />
          Financial Command
        </div>
        <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-primary">The Treasury</h2>
        <p className="text-muted-foreground text-xs font-medium max-w-2xl leading-relaxed">Manage your Kingdom covenant through membership, tithes and strategic resource allocation.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-1">
        <div className="lg:col-span-5 space-y-6">
          <Card className="relative border-none bg-gradient-to-br from-[#1a1a1a] via-[#2a2a2a] to-[#000] text-white overflow-hidden rounded-[2.5rem] shadow-2xl min-h-[320px] flex flex-col justify-between p-8 border-2 border-accent/20 group">
            <div className="absolute inset-0 bg-gold-gradient opacity-[0.03] pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:scale-105 transition-transform duration-1000">
              <Crown className="h-64 w-64 text-accent" />
            </div>

            <div className="flex justify-between items-start relative z-10">
              <div className="space-y-3">
                <div className="w-10 h-7 bg-gold-gradient rounded-md shadow-inner ring-1 ring-white/20" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-[6px] font-black text-accent uppercase tracking-[0.3em]">Covenant Status</span>
                  <div className="flex items-center gap-1.5">
                    <div className={cn("h-1.5 w-1.5 rounded-full", isMembershipActive ? "bg-emerald-500 animate-pulse" : "bg-red-500")} />
                    <span className="text-[8px] font-bold uppercase">{isMembershipActive ? "ACTIVE" : "PENDING"}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2 justify-end">
                  <span className="text-[10px] font-black italic text-accent uppercase tracking-tighter">Gold Citizenship</span>
                  <Star className="h-3 w-3 text-accent fill-accent" />
                </div>
                <p className="text-[6px] font-black text-slate-500 uppercase tracking-[0.3em] mt-1">Growing In Faith Global Church</p>
              </div>
            </div>

            <div className="relative z-10 py-4">
              <p className="text-xl md:text-2xl font-mono tracking-[0.25em] text-accent/90 drop-shadow-lg uppercase">
                {citizenId.match(/.{1,4}/g)?.join(' ') || citizenId}
              </p>
            </div>

            <div className="flex justify-between items-end relative z-10">
              <div className="space-y-1 min-w-0 flex-1 pr-4">
                <span className="text-[6px] text-slate-500 font-black uppercase tracking-widest block">Kingdom Member</span>
                <p className="text-base md:text-lg font-black uppercase italic text-white truncate">{displayName}</p>
              </div>
              
              <div className="relative shrink-0">
                <Avatar className="h-16 w-16 rounded-2xl border-2 border-accent/20 shadow-2xl relative z-10 ring-4 ring-[#1a202c]">
                  <AvatarImage src={profilePhoto} className="object-cover" />
                  <AvatarFallback className="bg-accent text-primary text-xl font-black">{displayName[0]}</AvatarFallback>
                </Avatar>
              </div>
            </div>
          </Card>

          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 space-y-6 border border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="font-black uppercase text-[9px] tracking-widest text-slate-400">Monthly Fulfillment Log</h3>
              <Badge variant="outline" className="text-[7px] font-black border-slate-100 text-accent">{now?.getFullYear()}</Badge>
            </div>
            
            <div className="grid grid-cols-4 gap-2">
              {months.map((month, idx) => {
                const currentMonthIdx = now?.getMonth() || 0;
                const isCurrent = idx === currentMonthIdx;
                const isPaid = (rawTransactions || []).some(tx => {
                  const d = tx.createdAt?.toDate ? tx.createdAt.toDate() : new Date(tx.createdAt);
                  return tx.type === "MEMBERSHIP" && d.getMonth() === idx && d.getFullYear() === (now?.getFullYear() || 2026);
                });

                return (
                  <div 
                    key={month} 
                    className={cn(
                      "flex flex-col items-center justify-center py-2 rounded-xl border transition-all",
                      isPaid ? "bg-accent/10 border-accent/30 text-accent" : 
                      isCurrent ? "bg-primary/5 border-primary/20 text-primary" :
                      "bg-slate-50 border-slate-100 text-slate-300"
                    )}
                  >
                    <span className="text-[8px] font-black uppercase">{month}</span>
                    {isPaid ? <CheckCircle2 className="h-3 w-3 mt-1" /> : <div className="h-3 w-3 mt-1 rounded-full border border-current opacity-20" />}
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-50">
              {!isMembershipActive ? (
                <Button 
                  onClick={() => { setContributionType("MEMBERSHIP"); setIsContributing(true); }}
                  className="w-full h-11 bg-primary text-white rounded-xl font-black uppercase tracking-widest text-[9px] shadow-xl hover:bg-accent hover:text-white transition-all"
                >
                  <Zap className="h-4 w-4 mr-2" /> Fulfill {months[now?.getMonth() || 0]} Membership
                </Button>
              ) : (
                <div className="w-full h-11 bg-emerald-50 rounded-xl flex items-center justify-center gap-2 border border-emerald-100">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span className="text-[9px] font-black uppercase text-emerald-600 tracking-widest">Covenant Synchronized</span>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Dialog open={isContributing} onOpenChange={setIsContributing}>
              <DialogTrigger asChild>
                <Card 
                  className="rounded-[2.5rem] border-none bg-primary text-white p-8 group hover:scale-[1.02] transition-all cursor-pointer shadow-xl relative overflow-hidden border-l-4 border-accent"
                  onClick={() => setContributionType("TITHE")}
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10"><Shield className="h-16 w-16 text-accent" /></div>
                  <CardHeader className="p-0 mb-4">
                    <Badge className="bg-accent text-white border-none text-[7px] font-black mb-3 uppercase tracking-widest px-2 py-0.5 w-fit">Mandatory</Badge>
                    <CardTitle className="text-2xl font-black uppercase italic leading-none">The Tithe</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <p className="text-white/60 text-[11px] font-medium italic mb-6">"Honor the Lord with your firstfruits."</p>
                    <Button className="w-full h-11 bg-accent text-white font-black uppercase tracking-widest text-[9px] rounded-xl border-none">Initialize Tithe</Button>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <Card 
                className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-8 group hover:scale-[1.02] transition-all cursor-pointer shadow-xl relative overflow-hidden border border-white/5"
                onClick={() => { setContributionType("SEED"); setIsContributing(true); }}
              >
                <div className="absolute top-0 right-0 p-4 opacity-10"><TrendingUp className="h-16 w-16 text-accent" /></div>
                <CardHeader className="p-0 mb-4">
                  <Badge className="bg-white/10 text-accent border-none text-[7px] font-black mb-3 uppercase tracking-widest px-2 py-0.5 w-fit">Strategic</Badge>
                  <CardTitle className="text-2xl font-black uppercase italic leading-none">Seed Offering</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <p className="text-slate-500 text-[11px] font-medium italic mb-6">Support global projects via strategic sowing.</p>
                  <Button className="w-full h-11 bg-white text-black font-black uppercase tracking-widest text-[9px] rounded-xl">Sow Seed</Button>
                </CardContent>
              </Card>
              
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg shadow-2xl">
                <DialogHeader>
                  <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px] mb-2"><Zap className="h-3.5 w-3.5" /> Stewardship Sync</div>
                  <DialogTitle className="text-2xl font-black uppercase italic">{contributionType} Protocol</DialogTitle>
                </DialogHeader>
                <PaymentForm defaultType={contributionType} onSuccess={() => setIsContributing(false)} />
              </DialogContent>
            </Dialog>
          </div>

          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden min-h-[350px] border border-slate-100">
            <CardHeader className="p-8 border-b border-slate-50 flex flex-row items-center justify-between">
              <h3 className="text-xl font-black uppercase italic text-primary">Covenant History</h3>
              <History className="h-5 w-5 text-slate-200" />
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 opacity-30"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
              ) : (!transactions || transactions.length === 0) ? (
                <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-100">
                  <h3 className="text-xs font-black uppercase italic text-slate-300">Treasury Clear</h3>
                </div>
              ) : (
                <div className="space-y-3">
                  {transactions.slice(0, 5).map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-accent/20 transition-all gap-4">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="bg-white p-2 rounded-xl shadow-sm shrink-0"><Banknote className="h-4 w-4 text-accent" /></div>
                        <div className="min-w-0">
                          <p className="font-black uppercase italic text-slate-900 text-xs truncate">{tx.type}</p>
                          <p className="text-[7px] font-bold text-slate-400 mt-1 uppercase tracking-widest truncate">{formatSignalDate(tx.createdAt)} • {tx.method}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-black text-primary text-sm">K{Number(tx.amount).toLocaleString()}</p>
                        <Badge variant="ghost" className="text-[6px] text-emerald-500 font-black uppercase p-0 mt-0.5 flex items-center justify-end gap-1"><CheckCircle2 className="h-2 w-2" /> Verified</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}