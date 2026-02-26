
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  CreditCard, 
  Wallet, 
  Banknote, 
  Clock, 
  Shield, 
  ArrowUpRight, 
  History, 
  HandCoins,
  ChevronRight,
  TrendingUp,
  Plus,
  Loader2,
  CheckCircle2
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, where, orderBy, serverTimestamp, doc } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function StewardshipPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isContributing, setIsContributing] = useState(false);
  const [contributionType, setContributionType] = useState<"TITHE" | "SEED" | "OFFERING">("TITHE");
  const [amount, setAmount] = useState("");

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "users", user.uid, "profile", "UserProfile") : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const txQuery = useMemoFirebase(() => 
    user ? query(
      collection(firestore, "transactions"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    ) : null,
    [firestore, user]
  );
  const { data: transactions, isLoading } = useCollection(txQuery);

  const totalContributions = (transactions || []).reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const activePledges = (transactions || []).filter(t => t.status === "PENDING").length;

  const handleFulfillCovenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !amount) return;

    const txData = {
      userId: user.uid,
      userName: profile?.fullName || user.displayName || "Citizen Steward",
      amount: parseFloat(amount),
      type: contributionType,
      status: "VERIFIED", // Auto-verify for MVP stewardship
      createdAt: serverTimestamp()
    };

    addDocumentNonBlocking(collection(firestore, "transactions"), txData);
    
    toast({ 
      title: "Covenant Fulfilled", 
      description: `Your ${contributionType.toLowerCase()} of $${amount} has been synchronized with the Treasury.` 
    });
    
    setIsContributing(false);
    setAmount("");
  };

  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20">
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-[10px]">
          <Wallet className="h-4 w-4" />
          Financial Command
        </div>
        <h2 className="text-5xl md:text-7xl font-black italic uppercase leading-none text-slate-900">The Treasury</h2>
        <p className="text-muted-foreground text-sm font-medium max-w-2xl leading-relaxed">Manage your Kingdom covenant through tithes, offerings, and strategic resource allocation.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* FINANCIAL CITIZENSHIP CARD */}
        <div className="lg:col-span-5 space-y-8">
          <div className="relative group perspective-1000">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-emerald-500 rounded-[3rem] blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
            <Card className="relative border-none bg-[#0b0e14] text-white overflow-hidden rounded-[3rem] shadow-2xl">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <Shield className="h-48 w-48" />
              </div>
              
              <CardHeader className="p-10 pb-4 border-b border-white/5 relative z-10">
                <div className="flex justify-between items-center">
                  <div className="space-y-1">
                    <span className="text-[8px] font-black tracking-[0.4em] text-primary uppercase">Financial ID</span>
                    <CardTitle className="text-2xl font-black uppercase italic leading-none tracking-tight text-white">Kingdom Stewardship</CardTitle>
                  </div>
                  <CreditCard className="h-8 w-8 text-primary/50" />
                </div>
              </CardHeader>

              <CardContent className="p-10 space-y-12 relative z-10">
                <div className="space-y-2">
                  <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">Account Holder</span>
                  <p className="text-2xl font-black uppercase italic text-white leading-none truncate">{displayName}</p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Covenant Status</span>
                      <Badge className="bg-emerald-500 text-white border-none font-black text-[8px] px-3 py-1 uppercase tracking-widest block">In Standing</Badge>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Citizen Rank</span>
                      <p className="text-sm font-bold text-primary uppercase">Global Steward</p>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/5 flex items-center justify-between">
                    <div className="space-y-1">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Citizen ID</span>
                      <p className="text-xs font-mono text-slate-300 tracking-widest">KHF-{user?.uid?.substring(0, 8).toUpperCase()}</p>
                    </div>
                    <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                      <TrendingUp className="h-5 w-5 text-emerald-400" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-8">
            <h3 className="font-black uppercase text-[10px] tracking-widest text-slate-400">Resource Statistics</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-slate-600">Total Contributions</span>
                <span className="text-xl font-black text-primary">${totalContributions.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-slate-600">Active Signals</span>
                <Badge variant="secondary" className="font-black text-[10px] uppercase">{transactions?.length || 0} Records</Badge>
              </div>
              <Button className="w-full h-14 bg-slate-950 text-white rounded-full font-black uppercase tracking-widest text-[10px] mt-4 shadow-xl active:scale-95 transition-transform">
                <ArrowUpRight className="h-4 w-4 mr-2" />
                View Full Dossier
              </Button>
            </div>
          </Card>
        </div>

        {/* GIVING OPTIONS & HISTORY */}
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
                    <p className="text-white/70 text-xs font-medium leading-relaxed italic">"Honor the Lord with your wealth, with the firstfruits of all your crops."</p>
                    <Button className="w-full bg-white text-primary font-black uppercase tracking-widest text-[10px] h-14 rounded-full">
                      Fulfill Tithe
                    </Button>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black uppercase italic">Tithe Fulfillment</DialogTitle>
                  <DialogDescription className="text-slate-400 uppercase tracking-widest text-[10px] font-bold">Align your firstfruits with the Kingdom vision.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleFulfillCovenant} className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Amount (USD)</Label>
                    <Input type="number" placeholder="0.00" className="bg-white/5 border-white/10 h-14 rounded-2xl text-white text-lg font-black" value={amount} onChange={(e) => setAmount(e.target.value)} required />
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
                    <p className="text-slate-400 text-xs font-medium leading-relaxed italic">Specific sowing for weekly, monthly, or yearly community projects.</p>
                    <Button className="w-full bg-white text-black font-black uppercase tracking-widest text-[10px] h-14 rounded-full">
                      Sow Seed
                    </Button>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black uppercase italic">Seed Dispatch</DialogTitle>
                  <DialogDescription className="text-slate-400 uppercase tracking-widest text-[10px] font-bold">Mobilize resources for strategic community oversight.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleFulfillCovenant} className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Amount (USD)</Label>
                    <Input type="number" placeholder="0.00" className="bg-white/5 border-white/10 h-14 rounded-2xl text-white text-lg font-black" value={amount} onChange={(e) => setAmount(e.target.value)} required />
                  </div>
                  <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">Confirm Dispatch</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="rounded-[4rem] border-none bg-white shadow-xl overflow-hidden min-h-[400px]">
            <CardHeader className="p-12 pb-6 flex flex-row items-center justify-between border-b border-slate-50">
              <div className="space-y-1">
                <h3 className="text-3xl font-black uppercase italic text-primary leading-none">Covenant History</h3>
                <p className="text-muted-foreground font-medium text-[10px] uppercase tracking-widest">Recent Financial Signals</p>
              </div>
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
                  <p className="text-[9px] font-bold text-slate-400 uppercase mt-2">No stewardship signals detected.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {transactions.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-6 rounded-[2rem] bg-slate-50 border border-slate-100 group hover:border-primary/20 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
                          <Banknote className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-black uppercase italic text-slate-900 leading-none text-sm">{tx.type}</p>
                          <p className="text-[9px] font-bold text-slate-400 mt-1.5 uppercase tracking-widest">
                            {tx.createdAt?.toDate ? tx.createdAt.toDate().toLocaleDateString() : 'Active'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-primary leading-none text-lg">${Number(tx.amount).toFixed(2)}</p>
                        <Badge variant="ghost" className="text-[8px] text-emerald-500 font-black uppercase mt-1 p-0 flex items-center justify-end gap-1">
                          <CheckCircle2 className="h-2 w-2" /> Verified
                        </Badge>
                      </div>
                    </div>
                  ))}
                  <Button variant="ghost" className="w-full h-14 rounded-2xl font-black uppercase text-[10px] text-slate-400 hover:text-primary transition-colors group">
                    Download All Records
                    <ChevronRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
