
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Wallet, 
  Banknote, 
  Shield, 
  TrendingUp, 
  Loader2,
  Zap,
  ChevronRight,
  Crown,
  Star,
  Heart,
  Trophy,
  ShieldCheck,
  CheckCircle2,
  Sparkles
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, where, doc, orderBy } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PaymentForm } from "@/components/payments/PaymentForm";
import { cn } from "@/lib/utils";

const VERIFICATION_PLANS = [
  { id: "1_MONTH", label: "1 Month", amount: 100, description: "Basic verification badge." },
  { id: "3_MONTHS", label: "3 Months", amount: 250, description: "Extended member verification.", savings: "K50" },
  { id: "6_MONTHS", label: "6 Months", amount: 450, description: "Long-term verification.", savings: "K150" },
  { id: "PERMANENT", label: "Permanent", amount: 850, description: "Lifetime verification badge.", badge: "Gold Seal" }
];

const PARTNERSHIP_TIERS = [
  { id: "GENERAL_PARTNER", label: "General Partner", description: "Contribute any amount to support our mission.", icon: Heart, color: "bg-slate-500", minAmount: 1, amountLabel: "Any Amount" },
  { id: "BRONZE", label: "Bronze Partner", description: "Strategic support for local community hubs.", icon: Shield, color: "bg-amber-700", minAmount: 500, amountLabel: "K500+" },
  { id: "SILVER", label: "Silver Partner", description: "Critical support for our educational outreach.", icon: Star, color: "bg-slate-400", minAmount: 1000, amountLabel: "K1,000+" },
  { id: "GOLD", label: "Gold Partner", description: "Pillar partnership for global expansion.", icon: Crown, color: "bg-amber-500", minAmount: 2500, amountLabel: "K2,500+" },
  { id: "PLATINUM", label: "Platinum Partner", description: "Executive partnership for major initiatives.", icon: Zap, color: "bg-blue-600", minAmount: 5000, amountLabel: "K5,000+" },
];

/**
 * High-Fidelity Wall of Honor
 * Recognizes givers with categorical distinction between Partners and Tithers.
 */
function WallOfHonor() {
  const firestore = useFirestore();
  const txQuery = useMemoFirebase(() => 
    query(collection(firestore, "transactions"), where("status", "==", "VERIFIED")),
    [firestore]
  );
  const { data: transactions, isLoading } = useCollection(txQuery);
  const profilesQuery = useMemoFirebase(() => query(collection(firestore, "profiles")), [firestore]);
  const { data: allProfiles } = useCollection(profilesQuery);

  const { partners, tithers } = React.useMemo(() => {
    if (!transactions) return { partners: [], tithers: [] };
    
    const partnersMap = new Map();
    const tithersMap = new Map();

    const PARTNER_TYPES = ["PARTNERSHIP", "GENERAL_PARTNER", "BRONZE", "SILVER", "GOLD", "PLATINUM", "STORE_PURCHASE"];
    const TITHE_TYPES = ["TITHE", "CHURCH_TITHE", "PASTOR_TITHE"];

    transactions.forEach(tx => {
      const uid = tx.userId;
      if (!uid) return;

      const amount = Number(tx.amount) || 0;
      const userName = tx.userName || "Kingdom Steward";

      // GROUP PARTNERS
      if (PARTNER_TYPES.some(t => tx.type?.includes(t))) {
        const current = partnersMap.get(uid) || { amount: 0, userName, maxType: tx.type };
        partnersMap.set(uid, {
          uid,
          amount: current.amount + amount,
          userName: current.userName,
          maxType: current.maxType
        });
      }

      // GROUP TITHERS
      if (TITHE_TYPES.some(t => tx.type?.includes(t))) {
        const current = tithersMap.get(uid) || { amount: 0, userName };
        tithersMap.set(uid, {
          uid,
          amount: current.amount + amount,
          userName: current.userName
        });
      }
    });

    const getList = (map: Map<string, any>, isPartner: boolean) => {
      return Array.from(map.values()).map(data => {
        const profile = allProfiles?.find(p => p.id === data.uid);
        let tierLabel = isPartner ? "KINGDOM PARTNER" : "FAITHFUL TITHER";
        
        if (isPartner) {
          if (data.amount >= 5000) tierLabel = "PLATINUM PARTNER";
          else if (data.amount >= 2500) tierLabel = "GOLD PARTNER";
          else if (data.amount >= 1000) tierLabel = "SILVER PARTNER";
          else if (data.amount >= 500) tierLabel = "BRONZE PARTNER";
        }

        return {
          ...data,
          tierLabel,
          photoURL: profile?.photoURL
        };
      }).sort((a, b) => b.amount - a.amount);
    };

    return {
      partners: getList(partnersMap, true),
      tithers: getList(tithersMap, false)
    };
  }, [transactions, allProfiles]);

  if (isLoading) return <div className="py-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-accent opacity-20" /></div>;

  return (
    <div className="space-y-24 py-10">
      <div className="text-center space-y-4 max-w-2xl mx-auto px-4">
        <div className="inline-flex items-center gap-2 bg-accent/10 text-accent border border-accent/20 px-6 py-2 rounded-full">
          <Trophy className="h-4 w-4" />
          <span className="text-[10px] font-black uppercase tracking-[0.4em]">Honor Roll</span>
        </div>
        <h3 className="text-4xl md:text-6xl font-black uppercase italic leading-none text-slate-900 tracking-tighter">Wall of Honor</h3>
        <p className="text-slate-400 text-xs md:text-sm font-medium italic">"Recognizing citizens who sustain the global grid through categorical stewardship."</p>
      </div>

      {/* KINGDOM PARTNERS SECTION */}
      <section className="space-y-12">
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-3 text-amber-500 font-black uppercase tracking-[0.3em] text-xs">
            <Crown className="h-5 w-5" /> Kingdom Partners
          </div>
          <div className="h-px w-24 bg-amber-500/20" />
        </div>
        
        {partners.length === 0 ? (
          <p className="text-[10px] font-black uppercase text-slate-400 text-center">Awaiting Partner Signals</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 md:gap-10 px-4">
            {partners.map((partner) => (
              <div key={`partner-${partner.uid}`} className="flex flex-col items-center gap-5 group animate-in zoom-in-95 duration-500">
                <div className="relative">
                   <Avatar className={cn(
                     "h-24 w-24 md:h-32 md:w-32 rounded-[2.5rem] border-4 transition-all duration-500 group-hover:scale-105 group-hover:rotate-3 shadow-2xl",
                     partner.amount >= 2500 ? "border-accent ring-4 ring-accent/10" : "border-white"
                   )}>
                     <AvatarImage src={partner.photoURL} className="object-cover" />
                     <AvatarFallback className="bg-[#0b0e14] text-white text-3xl font-black italic">{partner.userName?.[0]}</AvatarFallback>
                   </Avatar>
                   {partner.amount >= 2500 && (
                     <div className="absolute -top-2 -right-2 h-8 w-8 bg-accent rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                        <Crown className="h-3.5 w-3.5 text-white" />
                     </div>
                   )}
                </div>
                <div className="text-center space-y-1.5 w-full">
                  <p className="text-xs md:text-sm font-black uppercase italic text-slate-900 truncate px-2">{partner.userName}</p>
                  <div className="flex flex-col gap-0.5">
                     <span className="text-[8px] font-black text-accent uppercase tracking-widest">{partner.tierLabel}</span>
                     <span className="text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em]">Strategic Support</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* FAITHFUL TITHERS SECTION */}
      <section className="space-y-12">
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-3 text-primary font-black uppercase tracking-[0.3em] text-xs">
            <ShieldCheck className="h-5 w-5" /> Faithful Tithers
          </div>
          <div className="h-px w-24 bg-primary/20" />
        </div>
        
        {tithers.length === 0 ? (
          <p className="text-[10px] font-black uppercase text-slate-400 text-center">Awaiting Tithe Signals</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 md:gap-10 px-4">
            {tithers.map((tither) => (
              <div key={`tither-${tither.uid}`} className="flex flex-col items-center gap-5 group animate-in zoom-in-95 duration-500">
                <div className="relative">
                   <Avatar className="h-20 w-20 md:h-24 md:w-24 rounded-[2rem] border-4 border-white shadow-xl transition-all group-hover:scale-105">
                     <AvatarImage src={tither.photoURL} className="object-cover" />
                     <AvatarFallback className="bg-slate-100 text-slate-400 text-2xl font-black italic">{tither.userName?.[0]}</AvatarFallback>
                   </Avatar>
                   <div className="absolute -bottom-1 -right-1 h-6 w-6 bg-primary rounded-full flex items-center justify-center border-2 border-white shadow-md">
                      <ShieldCheck className="h-3 w-3 text-white" />
                   </div>
                </div>
                <div className="text-center space-y-1 w-full">
                  <p className="text-xs font-black uppercase italic text-slate-900 truncate px-2">{tither.userName}</p>
                  <span className="text-[7px] font-black text-primary uppercase tracking-widest">Verified Tither</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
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
  const [selectedPlan, setSelectedPlan] = useState<any>(null);

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  const handlePaymentSuccess = (amount: string) => {
    setIsContributing(false);
    toast({ title: "Stewardship Verified", description: `Your transmission of K${amount} has been successfully logged.` });
  };

  const handleTitheRedirect = () => {
    window.open("https://buy.stripe.com/test_bJe7sL0iL0Fa8x8giB9sk00", "_blank");
    toast({ title: "Gateway Initialized", description: "Redirecting to the authorized Tithe terminal." });
  };

  const displayName = profile?.fullName || user?.displayName || "Member";
  const isVerified = !!profile?.isVerified;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20 px-1">
      <header className="space-y-4 px-1">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
            <Wallet className="h-5 w-5" />
          </div>
          <div className="space-y-0.5">
            <span className="text-[9px] font-black uppercase tracking-[0.4em] text-accent leading-none">Global Grid</span>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-primary">Stewardship</h2>
          </div>
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-12">
        <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-14 w-full md:w-fit flex mb-8">
          <TabsTrigger value="stewardship" className="flex-1 md:w-48 rounded-xl font-black uppercase italic text-[10px]">Giving</TabsTrigger>
          <TabsTrigger value="partnership" className="flex-1 md:w-48 rounded-xl font-black uppercase italic text-[10px]">Partnership</TabsTrigger>
          <TabsTrigger value="verification" className="flex-1 md:w-48 rounded-xl font-black uppercase italic text-[10px]">Verification</TabsTrigger>
        </TabsList>

        <TabsContent value="stewardship" className="animate-fade-in space-y-12">
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="rounded-[3rem] border-none bg-primary text-white p-10 group hover:scale-[1.01] transition-all cursor-pointer shadow-2xl relative overflow-hidden border-l-8 border-accent" onClick={handleTitheRedirect}>
                <div className="absolute top-0 right-0 p-6 opacity-10"><Shield className="h-24 w-24 text-accent" /></div>
                <CardHeader className="p-0 mb-6 relative z-10">
                  <Badge className="bg-accent text-white border-none text-[8px] font-black mb-4 uppercase tracking-widest px-4 py-1.5 w-fit rounded-full">Primary Signal</Badge>
                  <CardTitle className="text-4xl font-black uppercase italic leading-none">Holy Tithe</CardTitle>
                </CardHeader>
                <CardContent className="p-0 relative z-10">
                  <p className="text-white/60 text-sm font-medium italic mb-8 max-w-sm">"Honor the Lord with your firstfruits through our secure external gateway terminal."</p>
                  <Button className="w-full h-16 bg-accent text-white font-black uppercase tracking-widest text-xs rounded-2xl shadow-xl hover:brightness-110">
                    Open Stripe Gateway
                  </Button>
                </CardContent>
              </Card>

              <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 group hover:scale-[1.01] transition-all cursor-pointer shadow-2xl relative overflow-hidden border border-white/5" onClick={() => { setContributionType("SEED"); setIsContributing(true); }}>
                <div className="absolute top-0 right-0 p-6 opacity-10"><TrendingUp className="h-24 w-24 text-accent" /></div>
                <CardHeader className="p-0 mb-6 relative z-10">
                  <Badge className="bg-white/10 text-accent border-none text-[8px] font-black mb-4 uppercase tracking-widest px-4 py-1.5 w-fit rounded-full">Voluntary Dispatch</Badge>
                  <CardTitle className="text-4xl font-black uppercase italic leading-none">Seed Dispatch</CardTitle>
                </CardHeader>
                <CardContent className="p-0 relative z-10">
                  <p className="text-slate-500 text-sm font-medium italic mb-8 max-w-sm">Support expansion projects and institutional logistics via our secure Kwacha gateway.</p>
                  <Button className="w-full h-16 bg-white text-black font-black uppercase tracking-widest text-xs rounded-2xl shadow-xl hover:bg-slate-100">
                    Initialize Signal
                  </Button>
                </CardContent>
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="partnership" className="animate-fade-in space-y-20">
           <section className="space-y-12">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                {PARTNERSHIP_TIERS.map((tier) => (
                  <Card key={tier.id} className="rounded-3xl border-none bg-white shadow-xl p-8 flex flex-col justify-between group hover:border-primary border border-slate-50 transition-all cursor-pointer" onClick={() => { setContributionType(tier.id); setIsContributing(true); }}>
                    <div className="space-y-6">
                       <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center text-white shadow-xl", tier.color)}>
                          <tier.icon className="h-8 w-8" />
                       </div>
                       <div className="space-y-1">
                          <h4 className="text-xl font-black uppercase italic text-slate-900 leading-tight">{tier.label}</h4>
                          <p className="text-xl font-black text-primary mt-2 italic">{tier.amountLabel}</p>
                       </div>
                    </div>
                  </Card>
                ))}
              </div>
           </section>
           <WallOfHonor />
        </TabsContent>

        <TabsContent value="verification" className="animate-fade-in space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 shadow-2xl relative overflow-hidden h-full flex flex-col justify-center text-center">
                 <div className="absolute top-0 right-0 p-10 opacity-5"><ShieldCheck className="h-48 w-48 text-primary" /></div>
                 <div className="relative z-10 space-y-10">
                    <div className="flex flex-col items-center gap-8">
                       <div className="relative">
                          <Avatar className="h-40 w-40 border-4 border-white/10 shadow-2xl rounded-[3rem]"><AvatarFallback className="bg-primary text-4xl font-black italic">{displayName[0]}</AvatarFallback></Avatar>
                          {isVerified && (
                             <div className="absolute -bottom-3 -right-3 h-12 w-12 bg-primary rounded-full flex items-center justify-center border-4 border-[#0b0e14] shadow-xl animate-in zoom-in duration-700">
                                <CheckCircle2 className="h-7 w-7 text-white" />
                             </div>
                          )}
                       </div>
                       <div className="space-y-2">
                          <h3 className="text-3xl font-black uppercase italic">{displayName}</h3>
                          <Badge variant="ghost" className="text-[10px] font-black uppercase text-slate-500 tracking-[0.4em]">{isVerified ? "VERIFIED ACCOUNT" : "UNVERIFIED SIGNAL"}</Badge>
                       </div>
                    </div>
                 </div>
              </Card>
            </div>
            <div className="lg:col-span-7">
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {VERIFICATION_PLANS.map((plan) => (
                    <Card key={plan.id} className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border border-slate-50 hover:border-primary transition-all group cursor-pointer" onClick={() => { setContributionType("VERIFICATION"); setSelectedPlan(plan); setIsContributing(true); }}>
                       <div className="space-y-6">
                          <div className="flex justify-between items-start">
                             <h4 className="text-2xl font-black uppercase italic text-slate-900">{plan.label}</h4>
                             {plan.savings && <Badge className="bg-emerald-500 text-white border-none font-black text-[8px] uppercase">SAVE {plan.savings}</Badge>}
                          </div>
                          <p className="text-3xl font-black text-primary italic">K{plan.amount}</p>
                          <p className="text-xs text-slate-400 font-medium italic">"{plan.description}"</p>
                       </div>
                    </Card>
                  ))}
               </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={isContributing} onOpenChange={setIsContributing}>
        <DialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-none p-8 md:p-12 max-w-lg shadow-2xl">
          <DialogHeader className="flex flex-col items-center text-center">
            <div className="h-20 w-20 rounded-[2.2rem] bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl mb-6 animate-in zoom-in duration-500">
               <Zap className="h-10 w-10 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic">{contributionType.replace('_', ' ')}</DialogTitle>
            <DialogDescription className="text-slate-500 pt-2">Initialize secure financial synchronization.</DialogDescription>
          </DialogHeader>
          <div className="mt-8">
            <PaymentForm 
              defaultType={contributionType} 
              metadata={{ tier: selectedPlan?.id || 'STANDARD', source: activeTab.toUpperCase() }}
              onSuccess={handlePaymentSuccess} 
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
