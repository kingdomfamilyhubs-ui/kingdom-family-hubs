
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowRight, ShieldCheck, Zap, Heart } from "lucide-react";

/**
 * High-fidelity verification terminal for successful stewardship protocols.
 * UPDATED: Hardened against hydration mismatches for random string generation.
 */
export default function PaymentSuccessTerminal() {
  const [refId, setRefId] = useState("");

  useEffect(() => {
    // Generate transaction reference after hydration
    setRefId(`GIFT-${Math.random().toString(36).substring(7).toUpperCase()}`);
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0e14] text-white flex flex-col items-center justify-center p-6 text-center space-y-8 animate-fade-in">
      <div className="relative">
        <div className="absolute inset-0 bg-primary rounded-full blur-3xl opacity-20 animate-pulse" />
        <div className="h-24 w-24 rounded-[2rem] bg-emerald-500 flex items-center justify-center shadow-2xl relative z-10">
          <CheckCircle2 className="h-12 w-12 text-white" />
        </div>
      </div>
      
      <div className="space-y-4 max-w-md">
        <h1 className="text-4xl md:text-5xl font-black uppercase italic leading-none">Signal Verified</h1>
        <p className="text-slate-400 font-medium italic leading-relaxed">
          "Your stewardship transmission has been successfully processed and synchronized with the global grid. Thank you for your giving."
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-lg">
        <div className="bg-white/5 border border-white/10 p-6 rounded-[2rem] flex items-center gap-4 transition-all hover:bg-white/10">
          <ShieldCheck className="h-6 w-6 text-primary shrink-0" />
          <div className="text-left">
            <span className="text-[10px] font-black uppercase text-slate-500">Archive Status</span>
            <p className="text-xs font-bold uppercase text-emerald-500">Authenticated</p>
          </div>
        </div>
        <div className="bg-white/5 border border-white/10 p-6 rounded-[2rem] flex items-center gap-4 transition-all hover:bg-white/10">
          <Heart className="h-6 w-6 text-red-500 shrink-0" />
          <div className="text-left">
            <span className="text-[10px] font-black uppercase text-slate-500">Impartation</span>
            <p className="text-xs font-bold uppercase text-white">Blessing Active</p>
          </div>
        </div>
      </div>

      <div className="pt-8 w-full max-w-xs space-y-4">
        <Button asChild className="w-full h-16 bg-white text-black hover:bg-slate-100 rounded-full font-black uppercase text-xs shadow-2xl transition-all hover:scale-105 active:scale-95">
          <Link href="/dashboard">
            Return to Terminal
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
        <p className="text-[8px] font-black text-slate-600 uppercase tracking-[0.4em]">Transaction Reference: {refId || 'SYNCING...'}</p>
      </div>
    </div>
  );
}
