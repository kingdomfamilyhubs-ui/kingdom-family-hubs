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
  Trophy,
  Lock,
  BadgeCheck,
  ArrowRight
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, where, serverTimestamp, doc, addDoc, orderBy, updateDoc } from "firebase/firestore";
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

const VERIFICATION_PLANS = [
  { id: "1_MONTH", label: "1 Month", amount: 100, description: "Basic verification badge." },
  { id: "3_MONTHS", label: "3 Months", amount: 250, description: "Extended member verification.", savings: "K50" },
  { id: "6_MONTHS", label: "6 Months", amount: 450, description: "Long-term verification.", savings: "K150" },
  { id: "PERMANENT", label: "Permanent", amount: 850, description: "Lifetime verification badge.", badge: "Gold Seal" }
];

/**
 * INSTITUTIONAL PARTNERSHIP TIERS
 * Authoritative commit levels for global expansion.
 */
const PARTNERSHIP_TIERS = [
  { id: "GENERAL_PARTNER", label: "General Partner", description: "Contribute any amount to support our mission.", icon: Heart, color: "bg-slate-500", minAmount: 1, amountLabel: "Any Amount" },
  { id: "BRONZE", label: "Bronze Partner", description: "Strategic support for local community hubs.", icon: Shield, color: "bg-amber-700", minAmount: 500, amountLabel: "K500+" },
  { id: "SILVER", label: "Silver Partner", description: "Critical support for our educational outreach.", icon: Star, color: "bg-slate-400", minAmount: 1000, amountLabel: "K1,000+" },
  { id: "GOLD", label: "Gold Partner", description: "Pillar partnership for global expansion.", icon: Crown, color: "bg-amber-500", minAmount: 2500, amountLabel: "K2,500+" },
  { id: "PLATINUM", label: "Platinum Partner", description: "Executive partnership for major initiatives.", icon: Zap, color: "bg-blue-600", minAmount: 5000, amountLabel: "K5,000+" },
];

function WallOfHonor() {
  const firestore = useFirestore();
  const partnersQuery = useMemoFirebase(() => 
    query(collection(firestore, "transactions"), where("status", "==", "VERIFIED")),
    [firestore]
  );
  const { data: transactions, isLoading } = useCollection(partnersQuery);
  const profilesQuery = useMemoFirebase(() => query(collection(firestore, "profiles")), [firestore]);
  const { data: allProfiles } = useCollection(profilesQuery);

  const partners = React.useMemo(() => {
    if (!transactions) return [];
    const partnerMap = new Map();
    transactions.forEach(data => {
      if (["GOLD", "PLATINUM", "SILVER", "BRONZE", "GENERAL_PARTNER"].includes(data.type)) {
        const current = partnerMap.get(data.userId) || { amount: 0, type: data.type, userName: data.userName };
        partnerMap.set(data.userId, {
          ...current,
          amount: current.amount + (Number(data.amount) || 0),
          type: data.type 
        });
      }
    });
    return Array.from(partnerMap.entries()).map(([uid, data]) => {
      const profile = allProfiles?.find(p => p.id === uid);
      return { uid, ...data, photoURL: profile?.photoURL, tribe: profile?.tribe || "Global" };
    }).sort((a, b) => b.amount - a.amount);
  }, [transactions, allProfiles]);

  if (isLoading) return <div className="py-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-accent opacity-20" /></div>;

  return (
    <div className="space-y-12">
      <div className="text-center space-y-4 max-w-2xl mx-auto px-4">
        <div className="inline-flex items-center gap-2 bg-accent/10 text-accent border border-accent/20 px-6 py-2 rounded-full">
          <Trophy className="h-4 w-4" />
          <span className="text-[10px] font-black uppercase tracking-[0.4em]">Honor Roll</span>
        </div>
        <h3 className="text-4xl md:text-5xl font-black uppercase italic leading-none text-slate-900 tracking-tighter">Wall of Honor</h3>
        <p className="text-muted-foreground text-sm font-medium italic">"Recognizing members who generously support our global mission."</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 px-4">
        {partners.map((partner) => (
          <div key={partner.uid} className="flex flex-col items-center gap-4 group animate-in zoom-in-95 duration-500">
            <Avatar className={cn("h-24 w-24 md:h-28 md:w-28 rounded-[2rem] border-4 transition-all duration-500 group-hover:scale-105 border-white shadow-xl")}>
              <AvatarImage src={partner.photoURL} className="object-cover" />
              <AvatarFallback className="bg-[#0b0e14] text-white text-2xl font-black">{partner.userName?.[0]}</AvatarFallback>
            </Avatar>
            <div className="text-center space-y-1">
              <p className="text-xs font-black uppercase italic text-slate-900 truncate max-w-[120px]">{partner.userName}</p>
              <Badge variant="ghost" className="p-0 h-auto text-[7px] font-black uppercase text-accent">{partner.type.replace('_', ' ')}</Badge>
            </div>
          </div>
        ))}
        {partners.length === 0 && (
          <div className="col-span-full py-10 text-center opacity-30">
            <p className="text-[10px] font-black uppercase tracking-widest">Awaiting Initial Synchronizations</p>
          </div>
        )}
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
  const [selectedPlan, setSelectedPlan] = useState<any>(null);

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  const handlePaymentSuccess = (amount: string, method: string) => {
    setIsContributing(false);
    toast({ title: "Stewardship Verified", description: `Your transmission of K${amount} has been successfully logged.` });
  };

  /**
   * AUTHORIZED TITHE GATEWAY
   * Redirects to the specified high-security Stripe terminal.
   */
  const handleTitheRedirect = () => {
    window.open("https://buy.stripe.com/test_bJe7sL0iL0Fa8x8giB9sk00", "_blank");
    toast({ title: "Gateway Initialized", description: "Redirecting to the authorized Tithe terminal." });
  };

  const displayName = profile?.fullName || user?.displayName || "Member";
  const isVerified = !!profile?.isVerified;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20 px-1">
      <header className="space-y-3 px-1">
        <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]">
          <Wallet className="h-3.5 w-3.5" />
          Stewardship Terminal
        </div>
        <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-primary">Giving</h2>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-12">
        <TabsList className="bg-slate-100 p-1 rounded-[1.5rem] h-14 w-full md:w-fit flex mb-8">
          <TabsTrigger value="stewardship" className="flex-1 md:w-48 rounded-xl font-black uppercase italic text-[10px]">Stewardship</TabsTrigger>
          <TabsTrigger value="partnership" className="flex-1 md:w-48 rounded-xl font-black uppercase italic text-[10px]">Partnership</TabsTrigger>
          <TabsTrigger value="verification" className="flex-1 md:w-48 rounded-xl font-black uppercase italic text-[10px]">Verification</TabsTrigger>
        </TabsList>

        <TabsContent value="stewardship" className="animate-fade-in space-y-12">
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="rounded-[3rem] border-none bg-primary text-white p-10 group hover:scale-[1.01] transition-all cursor-pointer shadow-xl relative overflow-hidden border-l-8 border-accent" onClick={handleTitheRedirect}>
                <div className="absolute top-0 right-0 p-6 opacity-10"><Shield className="h-20 w-20 text-accent" /></div>
                <CardHeader className="p-0 mb-6">
                  <Badge className="bg-accent text-white border-none text-[8px] font-black mb-4 uppercase tracking-widest px-3 py-1 w-fit rounded-full">Primary Mandate</Badge>
                  <CardTitle className="text-3xl font-black uppercase italic leading-none">Give Tithe</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <p className="text-white/60 text-xs font-medium italic mb-8">"Honor the Lord with your firstfruits through our secure external gateway."</p>
                  <Button className="w-full h-12 bg-accent text-white font-black uppercase tracking-widest text-[10px] rounded-2xl">
                    Open Stripe Terminal
                  </Button>
                </CardContent>
              </Card>
              <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 group hover:scale-[1.01] transition-all cursor-pointer shadow-xl relative overflow-hidden border border-white/5" onClick={() => { setContributionType("SEED"); setIsContributing(true); }}>
                <div className="absolute top-0 right-0 p-6 opacity-10"><TrendingUp className="h-20 w-20 text-accent" /></div>
                <CardHeader className="p-0 mb-6">
                  <Badge className="bg-white/10 text-accent border-none text-[8px] font-black mb-4 uppercase tracking-widest px-3 py-1 w-fit rounded-full">Voluntary Seed</Badge>
                  <CardTitle className="text-3xl font-black uppercase italic leading-none">Seed Offering</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <p className="text-slate-500 text-xs font-medium italic mb-8">Support church expansion and specialized projects via our Kwacha gateway.</p>
                  <Button className="w-full h-12 bg-white text-black font-black uppercase tracking-widest text-[10px] rounded-2xl">
                    Initialize Dispatch
                  </Button>
                </CardContent>
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="partnership" className="animate-fade-in space-y-20">
           <section className="space-y-10">
              <div className="flex items-center gap-3 px-4">
                <div className="h-1 w-8 bg-accent rounded-full" />
                <h3 className="text-xl font-black uppercase italic text-slate-900">Partner Alignment</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 px-4">
                {PARTNERSHIP_TIERS.map((tier) => (
                  <Card key={tier.id} className="rounded-3xl border-none bg-white shadow-xl p-6 flex flex-col justify-between group hover:border-primary border border-slate-50 transition-all cursor-pointer" onClick={() => { setContributionType(tier.id); setIsContributing(true); }}>
                    <div className="space-y-4">
                       <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-lg", tier.color)}>
                          <tier.icon className="h-6 w-6" />
                       </div>
                       <div className="space-y-1">
                          <h4 className="text-lg font-black uppercase italic text-slate-900 leading-tight">{tier.label}</h4>
                          <p className="text-[10px] font-medium text-slate-400 italic leading-relaxed">"{tier.description}"</p>
                          <p className="text-lg font-black text-primary mt-2 italic">{tier.amountLabel}</p>
                       </div>
                    </div>
                    <Button variant="ghost" className="w-full mt-6 h-9 rounded-xl border border-slate-100 text-[9px] font-black uppercase group-hover:bg-primary group-hover:text-white transition-all">
                       Select Tier
                    </Button>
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
                 <div className="absolute top-0 right-0 p-10 opacity-5"><BadgeCheck className="h-48 w-48 text-primary" /></div>
                 <div className="relative z-10 space-y-8">
                    <div className="flex flex-col items-center gap-6">
                       <div className="relative">
                          <Avatar className="h-32 w-32 border-4 border-white/10 shadow-2xl"><AvatarFallback className="bg-primary text-4xl font-black">{displayName[0]}</AvatarFallback></Avatar>
                          {isVerified && (
                             <div className="absolute -bottom-2 -right-2 h-10 w-10 bg-primary rounded-full flex items-center justify-center border-4 border-[#0b0e14]">
                                <CheckCircle2 className="h-6 w-6 text-white" />
                             </div>
                          )}
                       </div>
                       <div className="space-y-1">
                          <div className="flex items-center justify-center gap-2">
                             <h3 className="text-2xl font-black uppercase italic">{displayName}</h3>
                             {isVerified && <div className="h-5 w-5 bg-blue-500 rounded-full flex items-center justify-center"><CheckCircle2 className="h-3 w-3 text-white" /></div>}
                          </div>
                          <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{isVerified ? "VERIFIED ACCOUNT" : "UNVERIFIED ACCOUNT"}</p>
                       </div>
                    </div>
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 italic text-sm text-slate-400">
                       "A verified badge confirms your identity and institutional role within the GIFGC grid."
                    </div>
                 </div>
              </Card>
            </div>

            <div className="lg:col-span-7 space-y-8">
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {VERIFICATION_PLANS.map((plan) => (
                    <Card key={plan.id} className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border border-slate-50 hover:border-primary transition-all group cursor-pointer" onClick={() => { setContributionType("VERIFICATION"); setSelectedPlan(plan); setIsContributing(true); }}>
                       <div className="flex justify-between items-start mb-6">
                          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all"><ShieldCheck className="h-5 w-5" /></div>
                          {plan.savings && <Badge className="bg-emerald-500 text-white border-none font-black text-[7px] uppercase">SAVE {plan.savings}</Badge>}
                          {plan.id === 'PERMANENT' && <Badge className="bg-accent text-white border-none font-black text-[7px] uppercase">LIFETIME</Badge>}
                       </div>
                       <h4 className="text-xl font-black uppercase italic text-slate-900">{plan.label}</h4>
                       <p className="text-xs text-slate-500 italic mt-1 leading-relaxed">"{plan.description}"</p>
                       <p className="text-2xl font-black text-primary mt-6 italic">K{plan.amount}</p>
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
            <div className="h-20 w-20 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl mb-4"><Zap className="h-10 w-10 text-primary" /></div>
            <DialogTitle className="text-3xl font-black uppercase italic">{contributionType.replace('_', ' ')}</DialogTitle>
            <DialogDescription className="text-slate-500 font-medium pt-2">Secure stewardship transmission.</DialogDescription>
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