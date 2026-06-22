
"use client";

import React, { useState } from "react";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  ShieldAlert, 
  Lock, 
  Unlock, 
  Zap, 
  GraduationCap, 
  Wallet, 
  Crown, 
  Loader2, 
  ShieldCheck,
  Activity,
  Signal
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null) => email && ADMIN_EMAILS.includes(email.toLowerCase());

export default function GridSecurityTerminal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [updatingSector, setUpdatingSector] = useState<string | null>(null);
  
  const settingsRef = useMemoFirebase(() => doc(firestore, "settings", "system"), [firestore]);
  const { data: settings, isLoading } = useDoc(settingsRef);

  const isAdmin = checkIsAdmin(user?.email);

  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400 tracking-[0.4em]">Unauthorized Security Access</div>;

  const toggleLock = async (sector: string, currentStatus: boolean) => {
    setUpdatingSector(sector);
    try {
      await setDoc(settingsRef, {
        [`${sector}Locked`]: !currentStatus,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid
      }, { merge: true });

      toast({
        title: !currentStatus ? "Sector Locked" : "Sector Unlocked",
        description: `The ${sector.toUpperCase()} signal has been ${!currentStatus ? 'terminated' : 'restored'}.`
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Breach", description: "Failed to update grid security." });
    } finally {
      setUpdatingSector(null);
    }
  };

  const SECTORS = [
    { id: "academy", label: "Bible Academy", icon: GraduationCap, color: "text-primary" },
    { id: "treasury", label: "Church Treasury", icon: Wallet, color: "text-accent" },
    { id: "mentorship", label: "Mentorship Hub", icon: Crown, color: "text-indigo-600" }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-red-600 font-black uppercase tracking-widest text-xs">
          <ShieldAlert className="h-5 w-5" />
          Grid Security Command
        </div>
        <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">System Locks</h2>
        <p className="text-muted-foreground text-sm font-medium italic">"Maintain institutional order by controlling sector accessibility across the global grid."</p>
      </header>

      <div className="grid grid-cols-1 gap-6 px-2">
        {isLoading ? (
          <div className="py-20 text-center opacity-30"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
        ) : (
          SECTORS.map((sector) => {
            const isLocked = settings?.[`${sector.id}Locked`] || false;
            const isToggling = updatingSector === sector.id;

            return (
              <Card key={sector.id} className={cn(
                "rounded-[2.5rem] border-none shadow-xl overflow-hidden transition-all duration-500",
                isLocked ? "bg-red-50/50 border-2 border-red-100" : "bg-white border border-slate-50"
              )}>
                <CardContent className="p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex items-center gap-6 flex-1 min-w-0">
                    <div className={cn(
                      "h-16 w-16 rounded-[1.8rem] flex items-center justify-center shadow-lg shrink-0 transition-all",
                      isLocked ? "bg-red-600 text-white" : "bg-slate-100 text-slate-400"
                    )}>
                      {isToggling ? <Loader2 className="h-8 w-8 animate-spin" /> : <sector.icon className="h-8 w-8" />}
                    </div>
                    <div className="space-y-1 min-w-0">
                       <div className="flex items-center gap-3">
                          <h3 className="text-2xl font-black uppercase italic text-slate-900 truncate">{sector.label}</h3>
                          {isLocked ? (
                            <Badge className="bg-red-600 text-white border-none text-[8px] font-black uppercase tracking-widest px-3 py-1 animate-pulse">LOCKED</Badge>
                          ) : (
                            <Badge className="bg-emerald-500 text-white border-none text-[8px] font-black uppercase tracking-widest px-3 py-1">ACTIVE</Badge>
                          )}
                       </div>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                         {isLocked ? "Protocol access currently restricted to High Command." : "Sector synchronized and open for verified citizens."}
                       </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 bg-slate-50 p-4 rounded-2xl border border-slate-100 shrink-0">
                    <div className="flex flex-col items-center gap-1">
                      {isLocked ? <Lock className="h-4 w-4 text-red-600" /> : <Unlock className="h-4 w-4 text-slate-300" />}
                      <span className="text-[7px] font-black uppercase text-slate-400">Status</span>
                    </div>
                    <Switch 
                      disabled={isToggling}
                      checked={isLocked} 
                      onCheckedChange={() => toggleLock(sector.id, isLocked)}
                      className="data-[state=checked]:bg-red-600"
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 md:p-12 relative overflow-hidden shadow-2xl mx-2 border-t-4 border-red-600">
        <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
          <Activity className="h-48 w-48 text-red-600" />
        </div>
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-3">
             <Signal className="h-5 w-5 text-red-600 animate-pulse" />
             <span className="text-[10px] font-black uppercase tracking-[0.4em] text-red-600">Security Intelligence</span>
          </div>
          <h4 className="text-xl md:text-2xl font-black uppercase italic">Administrative Oversight</h4>
          <p className="text-slate-400 text-sm md:text-base font-medium italic leading-relaxed max-w-2xl">
            "Locking a sector instantly terminates all citizen signals to that coordinate. Use this protocol during maintenance cycles or institutional resets."
          </p>
          <div className="pt-6 border-t border-white/5">
             <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                <span className="text-[9px] font-black uppercase text-slate-500 tracking-[0.2em]">Verified Secure Connection</span>
             </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
