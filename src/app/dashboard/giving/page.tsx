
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
  Zap,
  ChevronRight,
  Crown,
  Star,
  ShieldCheck,
  Award,
  Calendar,
  Heart,
  Globe,
  Flame,
  Rocket,
  QrCode,
  Fingerprint,
  Users,
  Search,
  Trophy
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, where, serverTimestamp, doc, addDoc, orderBy, getDocs } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { sendNotification } from "@/lib/notifications";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PaymentForm } from "@/components/payments/PaymentForm";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

const formatDate = (date: any) => {
  if (!date) return "Processing...";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Recently";
    return d.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  } catch (e) {
    return "Recently";
  }
};

const PARTNERSHIP_TIERS = [
  { id: "GOLD", label: "Gold", amount: 5000, color: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-500/20", icon: Crown },
  { id: "PLATINUM", label: "Platinum", amount: 3000, suffix: "+", color: "text-slate-300", bg: "bg-slate-300/10", border: "border-slate-300/20", icon: Award },
  { id: "SILVER", label: "Silver", amount: 2000, suffix: "+", color: "text-slate-400", bg: "bg-slate-400/10", border: "border-slate-400/20", icon: ShieldCheck },
  { id: "BRONZE", label: "Bronze", amount: 500, suffix: "+", color: "text-orange-400", bg: "bg-orange-400/10", border: "border-orange-400/20", icon: Heart }
];

const PARTNERSHIP_BENEFITS = [
  { title: "Strategic Briefings", desc: "Access to exclusive monthly leadership updates from High Command.", icon: Zap },
  { title: "Priority Enrollment", desc: "First-tier access to Academy modules and specialized training.", icon: Rocket },
  { title: "Wall of Honor", desc: "Permanent digital recognition in the Global Network Hall of Fame.", icon: Star },
  { title: "Global Events", desc: "VIP seating and priority registration for all Global Conferences.", icon: Globe },
  { title: "Spiritual Impartation", desc: "Priority coordinate for direct prophecy and alignment sessions.", icon: Flame }
];

function WallOfHonor() {
  const firestore = useFirestore();
  const [partners, setPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPartners = async () => {
      try {
        // Query for transactions that indicate partnership (GOLD, PLATINUM, etc)
        const q = query(collection(firestore, "transactions"), where("status", "==", "VERIFIED"));
        const snap = await getDocs(q);
        
        // Group by user and find their highest tier
        const partnerMap = new Map();
        
        for (const d of snap.docs) {
          const data = d.data();
          if (["GOLD", "PLATINUM", "SILVER", "BRONZE", "GENERAL_PARTNER"].includes(data.type)) {
            const current = partnerMap.get(data.userId) || { amount: 0, type: data.type, userName: data.userName };
            partnerMap.set(data.userId, {
              ...current,
              amount: current.amount + data.amount,
              type: data.type // For prototype we'll just take the latest type
            });
          }
        }

        const partnerList = await Promise.all(Array.from(partnerMap.entries()).map(async ([uid, data]) => {
          const pRef = doc(firestore, "profiles", uid);
          const pSnap = await getDocs(query(collection(firestore, "profiles"), where("id", "==", uid)));
          const profile = pSnap.docs[0]?.data();
          return {
            uid,
            ...data,
            photoURL: profile?.photoURL,
            tribe: profile?.tribe || "Global"
          };
        }));

        setPartners(partnerList.sort((a, b) => b.amount - a.amount));
      } catch (e) {
        console.error("Wall of Honor Sync Failure", e);
      } finally {
        setLoading(false);
      }
    };

    fetchPartners();
  }, [firestore]);

  if (loading) return <div className="py-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-accent opacity-20" /></div>;

  return (
    <div className="space-y-12 py-10">
      <div className="text-center space-y-4 max-w-2xl mx-auto px-4">
        <div className="inline-flex items-center gap-2 bg-accent/10 text-accent border border-accent/20 px-6 py-2 rounded-full">
          <Trophy className="h-4 w-4" />
          <span className="text-[10px] font-black uppercase tracking-[0.4em]">Prophetic Hall of Fame</span>
        </div>
        <h3 className="text-4xl md:text-6xl font-black uppercase italic leading-none text-slate-900 tracking-tighter">Wall of Honor</h3>
        <p className="text-muted-foreground text-sm font-medium italic">"Celebrating the strategic alignment of citizens who empower the global mission grid."</p>
      </div>

      {partners.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200 mx-4">
          <Shield className="h-12 w-12 mx-auto text-slate-200 mb-4" />
          <p className="text-[10px] font-black uppercase text-slate-400">Awaiting Signal Synchronization</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 px-4">
          {partners.map((partner) => {
            const isGold = partner.type === "GOLD";
            return (
              <div key={partner.uid} className="flex flex-col items-center gap-4 group">
                <div className="relative">
                  <div className={cn(
                    "absolute -inset-1 rounded-[2rem] blur opacity-0 group-hover:opacity-30 transition duration-500",
                    isGold ? "bg-accent" : "bg-primary"
                  )} />
                  <Avatar className={cn(
                    "h-24 w-24 md:h-32 md:w-32 rounded-[2rem] border-4 transition-all duration-500 group-hover:scale-105",
                    isGold ? "border-accent shadow-[0_0_20px_rgba(212,175,55,0.3)]" : "border-white shadow-xl"
                  )}>
                    <AvatarImage src={partner.photoURL} className="object-cover" />
                    <AvatarFallback className="bg-[#0b0e14] text-white text-2xl font-black">
                      {partner.userName?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  {isGold && (
                    <div className="absolute -top-3 -right-3 h-10 w-10 bg-accent rounded-full flex items-center justify-center border-4 border-white shadow-xl">
                      <Crown className="h-5 w-5 text-white" />
                    </div>
                  )}
                </div>
                <div className="text-center space-y-1">
                  <p className="text-xs font-black uppercase italic text-slate-900 truncate max-w-[120px]">{partner.userName}</p>
                  <div className="flex items-center justify-center gap-1.5">
                    <Badge variant="ghost" className="p-0 h-auto text-[7px] font-black uppercase text-accent">{partner.type}</Badge>
                    <span className="text-[6px] text-slate-400 font-bold uppercase tracking-widest">{partner.tribe}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="px-4">
        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
             <ShieldCheck className="h-32 w-32 text-accent" />
           </div>
           <div className="relative z-10 max-w-2xl space-y-6">
             <h4 className="text-2xl font-black uppercase italic leading-none">Mantle Recognition</h4>
             <p className="text-slate-400 text-sm font-medium italic leading-relaxed">
               "God is not unrighteous to forget your work and labor of love, which ye have shewed toward his name." 
               Partnership is a tactical coordination that ensures the grid's expansion is unbroken.
             </p>
             <div className="flex items-center gap-4 text-emerald-500 bg-emerald-500/10 px-6 py-2 rounded-full border border-emerald-500/20 w-fit">
                <CheckCircle2 className="h-4 w-4" />
                <span className="text-[9px] font-black uppercase tracking-[0.2em]">Institutional Stewardship Certified</span>
             </div>
           </div>
        </Card>
      </div>
    </div>
  );
}

export default function GivingPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("stewardship");
  const [isContributing, setIsContributing] = useState(false);
  const [contributionType, setContributionType] = useState<string>("TITHE");
  const [partnershipFrequency, setPartnershipFrequency] = useState<string>("MONTHLY");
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
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    ) : null,
    [firestore, user]
  );
  const { data: rawTransactions, isLoading } = useCollection(txQuery);

  const checkMonthlyStatus = () => {
    if (!now || !rawTransactions) return false;
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    return rawTransactions.some(tx => {
      const d = tx.createdAt?.toDate ? tx.createdAt.toDate() : (tx.createdAt?.seconds ? new Date(tx.createdAt.seconds * 1000) : new Date(tx.createdAt));
      return tx.type === "MEMBERSHIP" && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
  };

  const isMembershipActive = checkMonthlyStatus();
  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Member";
  const profilePhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/200/200`;
  const memberId = `KH-${user?.uid?.substring(0, 8).toUpperCase() || 'REF'}`;

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const handlePaymentSuccess = (amount: string, method: string) => {
    setIsContributing(false);
    if (user) {
      sendNotification(firestore, user.uid, {
        title: "Stewardship Logged",
        message: `Your contribution of ZMW ${amount} via ${method} has been received and verified.`,
        type: "SUCCESS"
      });
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20 px-1">
      <header className="space-y-3 px-1">
        <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]">
          <Wallet className="h-3.5 w-3.5" />
          Finances
        </div>
        <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-primary">Stewardship</h2>
        <p className="text-muted-foreground text-xs font-medium max-w-2xl leading-relaxed">Securely manage your contributions and institutional partnerships.</p>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-12">
        <TabsList className="bg-slate-100 p-1 rounded-[1.5rem] h-14 w-full md:w-fit flex mb-8">
          <TabsTrigger value="stewardship" className="flex-1 md:w-48 rounded-xl font-black uppercase italic text-[10px]">Stewardship</TabsTrigger>
          <TabsTrigger value="partnership" className="flex-1 md:w-48 rounded-xl font-black uppercase italic text-[10px]">Partnership</TabsTrigger>
        </TabsList>

        <TabsContent value="stewardship" className="animate-fade-in space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-1">
            <div className="lg:col-span-5 space-y-8">
              <Card className="relative border-none bg-gradient-to-br from-[#1a1a1a] via-[#2a2a2a] to-[#000] text-white overflow-hidden rounded-[3rem] shadow-2xl min-h-[350px] flex flex-col justify-between p-10 border-2 border-accent/20 group">
                <div className="absolute inset-0 bg-gold-gradient opacity-[0.03] pointer-events-none" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                  <Crown className="h-64 w-64 text-accent" />
                </div>

                <div className="flex justify-between items-start relative z-10">
                  <div className="space-y-4">
                    <div className="w-12 h-8 bg-gold-gradient rounded-md shadow-inner ring-1 ring-white/20" />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[7px] font-black text-accent uppercase tracking-[0.4em]">Membership Status</span>
                      <div className="flex items-center gap-2">
                        <div className={cn("h-2 w-2 rounded-full", isMembershipActive ? "bg-emerald-500 animate-pulse" : "bg-red-500")} />
                        <span className="text-[10px] font-bold uppercase">{isMembershipActive ? "ACTIVE" : "PENDING"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <span className="text-xs font-black italic text-accent uppercase tracking-tighter">Gold Member</span>
                      <Star className="h-4 w-4 text-accent fill-accent" />
                    </div>
                    <p className="text-[7px] font-black text-slate-500 uppercase tracking-[0.3em] mt-1">Growing In Faith Global Church</p>
                  </div>
                </div>

                <div className="relative z-10 py-6">
                  <p className="text-2xl md:text-3xl font-mono tracking-[0.3em] text-accent/90 drop-shadow-lg uppercase">
                    {memberId.match(/.{1,4}/g)?.join(' ') || memberId}
                  </p>
                </div>

                <div className="flex justify-between items-end relative z-10">
                  <div className="space-y-1 min-w-0 flex-1 pr-4">
                    <span className="text-[7px] text-slate-500 font-black uppercase tracking-widest block">Institutional Personnel</span>
                    <p className="text-xl md:text-2xl font-black uppercase italic text-white truncate">{displayName}</p>
                  </div>
                  
                  <div className="relative shrink-0">
                    <Avatar className="h-20 w-20 rounded-3xl border-2 border-accent/20 shadow-2xl relative z-10 ring-4 ring-[#1a202c]">
                      <AvatarImage src={profilePhoto} className="object-cover" />
                      <AvatarFallback className="bg-accent text-primary text-2xl font-black">{displayName[0]}</AvatarFallback>
                    </Avatar>
                  </div>
                </div>
              </Card>

              <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 space-y-6 border border-slate-100">
                <div className="flex items-center justify-between">
                  <h3 className="font-black uppercase text-[10px] tracking-widest text-slate-400">Monthly Fulfillment</h3>
                  <Badge variant="outline" className="text-[8px] font-black border-slate-100 text-accent">{now?.getFullYear()}</Badge>
                </div>
                
                <div className="grid grid-cols-4 gap-3">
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
                          "flex flex-col items-center justify-center py-3 rounded-xl border transition-all",
                          isPaid ? "bg-accent/10 border-accent/30 text-accent" : 
                          isCurrent ? "bg-primary/5 border-primary/20 text-primary" :
                          "bg-slate-50 border-slate-100 text-slate-300"
                        )}
                      >
                        <span className="text-[9px] font-black uppercase">{month}</span>
                        {isPaid ? <CheckCircle2 className="h-3.5 w-3.5 mt-1.5" /> : <div className="h-3.5 w-3.5 mt-1.5 rounded-full border border-current opacity-20" />}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-slate-50">
                  {!isMembershipActive ? (
                    <Button 
                      onClick={() => { setContributionType("MEMBERSHIP"); setIsContributing(true); }}
                      className="w-full h-12 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-accent hover:text-white transition-all"
                    >
                      <Zap className="h-4 w-4 mr-2" /> Pay {months[now?.getMonth() || 0]} Membership
                    </Button>
                  ) : (
                    <div className="w-full h-12 bg-emerald-50 rounded-2xl flex items-center justify-center gap-3 border border-emerald-100">
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                      <span className="text-[10px] font-black uppercase text-emerald-600 tracking-widest">Active Alignment</span>
                    </div>
                  )}
                </div>
              </Card>
            </div>

            <div className="lg:col-span-7 space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Card 
                  className="rounded-[3rem] border-none bg-primary text-white p-10 group hover:scale-[1.02] transition-all cursor-pointer shadow-xl relative overflow-hidden border-l-8 border-accent"
                  onClick={() => { setContributionType("TITHE"); setIsContributing(true); }}
                >
                  <div className="absolute top-0 right-0 p-6 opacity-10"><Shield className="h-20 w-20 text-accent" /></div>
                  <CardHeader className="p-0 mb-6">
                    <Badge className="bg-accent text-white border-none text-[8px] font-black mb-4 uppercase tracking-widest px-3 py-1 w-fit rounded-full">Mandatory</Badge>
                    <CardTitle className="text-3xl font-black uppercase italic leading-none">Give Tithe</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <p className="text-white/60 text-xs font-medium italic mb-8">"Honor the Lord with your firstfruits and the grid will be secured."</p>
                    <Button className="w-full h-12 bg-accent text-white font-black uppercase tracking-widest text-[10px] rounded-2xl border-none">Give Now</Button>
                  </CardContent>
                </Card>
                
                <Card 
                  className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 group hover:scale-[1.02] transition-all cursor-pointer shadow-xl relative overflow-hidden border border-white/5"
                  onClick={() => { setContributionType("SEED"); setIsContributing(true); }}
                >
                  <div className="absolute top-0 right-0 p-6 opacity-10"><TrendingUp className="h-20 w-20 text-accent" /></div>
                  <CardHeader className="p-0 mb-6">
                    <Badge className="bg-white/10 text-accent border-none text-[8px] font-black mb-4 uppercase tracking-widest px-3 py-1 w-fit rounded-full">Strategic</Badge>
                    <CardTitle className="text-3xl font-black uppercase italic leading-none">Seed Sowing</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <p className="text-slate-500 text-xs font-medium italic mb-8">Establish prophetic coordinates for church expansion projects.</p>
                    <Button className="w-full h-12 bg-white text-black font-black uppercase tracking-widest text-[10px] rounded-2xl">Sow Now</Button>
                  </CardContent>
                </Card>
              </div>

              <Card className="rounded-[3rem] border-none bg-white shadow-xl overflow-hidden min-h-[400px] border border-slate-100">
                <CardHeader className="p-10 border-b border-slate-50 flex flex-row items-center justify-between">
                  <h3 className="text-2xl font-black uppercase italic text-primary">Stewardship Archive</h3>
                  <History className="h-6 w-6 text-slate-200" />
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-24 opacity-30"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>
                  ) : (!rawTransactions || rawTransactions.length === 0) ? (
                    <div className="text-center py-24 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-100">
                      <h3 className="text-sm font-black uppercase italic text-slate-300">Archive Empty</h3>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {rawTransactions.slice(0, 5).map((tx) => (
                        <div key={tx.id} className="flex items-center justify-between p-5 rounded-2xl bg-slate-50 border border-slate-100 hover:border-accent/30 transition-all gap-6 group">
                          <div className="flex items-center gap-5 min-w-0 flex-1">
                            <div className="bg-white p-3 rounded-2xl shadow-sm shrink-0 group-hover:bg-accent group-hover:text-white transition-colors"><Banknote className="h-6 w-6" /></div>
                            <div className="min-w-0">
                              <p className="font-black uppercase italic text-slate-900 text-sm truncate">{tx.type}</p>
                              <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-widest truncate">{formatDate(tx.createdAt)} • {tx.method}</p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-black text-primary text-base">K{Number(tx.amount).toLocaleString()}</p>
                            <Badge variant="ghost" className="text-[7px] text-emerald-500 font-black uppercase p-0 mt-1 flex items-center justify-end gap-1"><CheckCircle2 className="h-2.5 w-2.5" /> VERIFIED</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="partnership" className="animate-fade-in space-y-24">
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-5 flex justify-center">
                <Card className="w-full max-w-[420px] aspect-[1/1.5] bg-[#0b0e14] rounded-[2.5rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.4)] relative overflow-hidden border-[1px] border-white/10 group">
                  {/* HIGH-FIDELITY OVERLAYS */}
                  <div className="absolute -left-[20%] -top-[10%] w-[80%] h-[50%] bg-gold-gradient rotate-[15deg] opacity-40 blur-[40px] pointer-events-none" />
                  <div className="absolute -right-[10%] bottom-[5%] w-[60%] h-[40%] bg-gold-gradient rotate-[-12deg] opacity-20 blur-[60px] pointer-events-none" />
                  
                  {/* METALLIC GOLD HEADER STRIP */}
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gold-gradient" />

                  <div className="absolute inset-0 flex flex-col p-10 z-10">
                    <div className="flex justify-between items-start mb-12">
                      <div className="space-y-1">
                        <h4 className="text-[10px] font-black text-white uppercase tracking-[0.4em] leading-tight">Partnership</h4>
                        <h4 className="text-[10px] font-black text-accent uppercase tracking-[0.4em] leading-tight">Protocol</h4>
                      </div>
                      <div className="h-10 w-14 bg-gold-gradient rounded-md shadow-inner flex items-center justify-center p-0.5">
                        <div className="w-full h-full bg-[#0b0e14]/20 rounded-[4px] border border-white/20 flex items-center justify-center">
                           <Fingerprint className="h-6 w-6 text-white/40" strokeWidth={1} />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-center text-center mb-10">
                      <div className="relative mb-6">
                        <div className="h-28 w-28 rounded-full bg-gold-gradient p-1 shadow-[0_0_40px_rgba(212,175,55,0.2)]">
                          <div className="h-full w-full rounded-full bg-[#0b0e14] flex items-center justify-center border-2 border-accent/20">
                            <Crown className="h-12 w-12 text-accent" />
                          </div>
                        </div>
                        <div className="absolute -bottom-2 -right-2 h-10 w-10 bg-white rounded-full flex items-center justify-center shadow-xl">
                           <ShieldCheck className="h-6 w-6 text-primary" />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="text-lg font-black text-white uppercase tracking-[0.2em] leading-none Archivo Black">Growing In Faith</h3>
                        <h3 className="text-lg font-black text-white uppercase tracking-[0.2em] leading-none Archivo Black">Global Church</h3>
                        <p className="text-[8px] font-black italic text-accent uppercase mt-3 tracking-[0.2em] opacity-80">"Transforming Non-Extinct into Existence"</p>
                      </div>
                    </div>

                    <div className="space-y-2 mb-10 pt-6 border-t border-white/5">
                      <span className="text-[7px] font-black text-slate-500 uppercase tracking-[0.4em]">Official Personnel</span>
                      <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter truncate w-full">{displayName}</h2>
                      <div className="flex items-center gap-3">
                        <div className="h-1 flex-1 bg-white/5 rounded-full overflow-hidden">
                           <div className="h-full w-2/3 bg-gold-gradient" />
                        </div>
                        <span className="text-[7px] font-black text-accent uppercase tracking-widest">Mastery ID: {memberId}</span>
                      </div>
                    </div>

                    <div className="mt-auto space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-4">
                           <p className="text-[7px] font-black text-slate-500 uppercase tracking-widest">Alignment Levels</p>
                           <div className="space-y-2">
                             {PARTNERSHIP_TIERS.slice(0, 3).map((tier) => (
                               <div 
                                 key={tier.id} 
                                 className="flex items-center gap-2 group/tier cursor-pointer"
                                 onClick={() => { setContributionType(tier.id); setIsContributing(true); }}
                               >
                                 <div className="h-1.5 w-1.5 rounded-full bg-accent/40 group-hover/tier:bg-accent transition-colors" />
                                 <span className="text-[8px] font-black text-white/60 group-hover/tier:text-white uppercase transition-colors">{tier.label}</span>
                               </div>
                             ))}
                           </div>
                        </div>
                        <div className="flex flex-col items-end justify-end">
                           <div className="p-3 bg-white rounded-xl shadow-2xl mb-2">
                              <QrCode className="h-12 w-12 text-black" strokeWidth={1.5} />
                           </div>
                           <span className="text-[6px] font-black text-slate-500 uppercase tracking-[0.2em]">Verify Link</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* WATERMARK SHIELD */}
                  <div className="absolute -bottom-10 -left-10 opacity-5 pointer-events-none">
                     <Shield className="h-48 w-48 text-white" />
                  </div>
                </Card>
              </div>

              <div className="lg:col-span-7 space-y-10">
                <div className="space-y-6">
                  <div className="flex items-center gap-3 px-2">
                    <Calendar className="h-6 w-6 text-accent" />
                    <h3 className="text-2xl font-black uppercase italic">Select Frequency</h3>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-1">
                    {["DAILY", "WEEKLY", "MONTHLY", "YEARLY"].map((freq) => (
                      <Button 
                        key={freq}
                        onClick={() => setPartnershipFrequency(freq)}
                        variant="outline"
                        className={cn(
                          "h-14 rounded-2xl font-black uppercase italic text-[10px] border-2 transition-all",
                          partnershipFrequency === freq ? "bg-[#0b0e14] text-white border-[#0b0e14] shadow-xl scale-[1.02]" : "bg-white text-slate-400 border-slate-100"
                        )}
                      >
                        {freq}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-3 px-2">
                    <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                    <h3 className="text-2xl font-black uppercase italic">Partnership Benefits</h3>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    {PARTNERSHIP_BENEFITS.map((benefit) => (
                      <Card key={benefit.title} className="rounded-3xl border-none bg-white shadow-md p-6 hover:shadow-lg transition-all group border border-slate-50">
                        <div className="flex gap-6 items-start">
                          <div className="h-12 w-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shrink-0 shadow-sm">
                            <benefit.icon className="h-6 w-6" />
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-base font-black uppercase italic text-slate-900 leading-none">{benefit.title}</h4>
                            <p className="text-xs text-slate-500 font-medium italic leading-relaxed">"{benefit.desc}"</p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                <Card className="rounded-[3rem] border-none bg-primary text-white p-10 relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 right-0 p-10 opacity-5"><Rocket className="h-32 w-32" /></div>
                  <div className="relative z-10 space-y-6">
                    <div className="space-y-2">
                      <h4 className="text-2xl font-black uppercase italic leading-none">Initialize Partnership</h4>
                      <p className="text-white/60 text-sm font-medium italic">"Your contribution directly empowers the global mission grid."</p>
                    </div>
                    <Button 
                      onClick={() => { setContributionType("GENERAL_PARTNER"); setIsContributing(true); }}
                      className="h-14 px-12 bg-accent text-white font-black uppercase italic text-xs rounded-2xl shadow-2xl hover:brightness-110"
                    >
                      Establish Alignment
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
            
            {/* WALL OF HONOR INTEGRATION */}
            <div className="pt-12 border-t border-slate-100">
               <WallOfHonor />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* GLOBAL PAYMENT TERMINAL */}
      <Dialog open={isContributing} onOpenChange={setIsContributing}>
        <DialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-none p-8 md:p-12 max-w-lg shadow-2xl overflow-y-auto max-h-[90vh]">
          <DialogHeader className="flex flex-col items-center text-center">
            <div className="h-20 w-20 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl mb-4">
              <Zap className="h-10 w-10 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic leading-none">Stewardship Protocol</DialogTitle>
            <DialogDescription className="text-slate-500 font-medium pt-2">
              Dispatching: <strong>{contributionType.replace('_', ' ')}</strong> 
              {activeTab === 'partnership' && ` (${partnershipFrequency})`}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-8">
            <PaymentForm 
              defaultType={contributionType} 
              metadata={{ frequency: partnershipFrequency, source: activeTab.toUpperCase() }}
              onSuccess={handlePaymentSuccess} 
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
