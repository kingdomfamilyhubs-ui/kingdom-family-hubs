
"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowRight, ShieldCheck, Heart, Loader2 } from "lucide-react";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

/**
 * High-fidelity verification terminal for successful stewardship protocols.
 * UPDATED: Automatically archives the verified signal in the global grid.
 */
function SuccessContent() {
  const searchParams = useSearchParams();
  const { user } = useUser();
  const firestore = useFirestore();
  const [refId, setRefId] = useState("");
  const [isArchiving, setIsArchiving] = useState(true);

  const amount = searchParams.get("amount");
  const type = searchParams.get("type") || "STEWARDSHIP";
  const isSimulated = searchParams.get("simulated") === "true";

  useEffect(() => {
    const generatedId = `GIFT-${Math.random().toString(36).substring(7).toUpperCase()}`;
    setRefId(generatedId);

    const archiveSignal = async () => {
      if (!user || !firestore || !amount) {
        setIsArchiving(false);
        return;
      }

      try {
        // ARCHIVE COORDINATE: Record the verified transaction in the grid
        const txRef = doc(firestore, "transactions", generatedId);
        await setDoc(txRef, {
          id: generatedId,
          userId: user.uid,
          userName: user.displayName || "Kingdom Steward",
          amount: parseFloat(amount),
          type: type,
          status: "VERIFIED",
          isSimulated: isSimulated,
          currency: "ZMW",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          metadata: {
            source: "GATEWAY_TERMINAL",
            protocol: isSimulated ? "SIMULATION" : "FLW_LIVE"
          }
        });
        console.log(`[GRID_SYNC] Signal ${generatedId} archived successfully.`);
      } catch (e) {
        console.error("[GRID_SYNC_ERROR] Signal loss detected:", e);
      } finally {
        setIsArchiving(false);
      }
    };

    archiveSignal();
  }, [user, firestore, amount, type, isSimulated]);

  return (
    <div className="min-h-screen bg-[#0b0e14] text-white flex flex-col items-center justify-center p-6 text-center space-y-8 animate-fade-in">
      <div className="relative">
        <div className="absolute inset-0 bg-primary rounded-full blur-3xl opacity-20 animate-pulse" />
        <div className="h-24 w-24 rounded-[2rem] bg-emerald-500 flex items-center justify-center shadow-2xl relative z-10">
          {isArchiving ? <Loader2 className="h-12 w-12 text-white animate-spin" /> : <CheckCircle2 className="h-12 w-12 text-white" />}
        </div>
      </div>
      
      <div className="space-y-4 max-w-md">
        <h1 className="text-4xl md:text-5xl font-black uppercase italic leading-none">Signal Verified</h1>
        <p className="text-slate-400 font-medium italic leading-relaxed">
          {isArchiving 
            ? "Archiving your stewardship dispatch in the global grid..."
            : "Your stewardship transmission has been successfully processed and synchronized with the global grid. Thank you for your giving."
          }
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-lg">
        <div className="bg-white/5 border border-white/10 p-6 rounded-[2rem] flex items-center gap-4 transition-all hover:bg-white/10">
          <ShieldCheck className="h-6 w-6 text-primary shrink-0" />
          <div className="text-left">
            <span className="text-[10px] font-black uppercase text-slate-500">Archive Status</span>
            <p className="text-xs font-bold uppercase text-emerald-500">{isArchiving ? "Syncing..." : "Authenticated"}</p>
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
        <Button asChild disabled={isArchiving} className="w-full h-16 bg-white text-black hover:bg-slate-100 rounded-full font-black uppercase text-xs shadow-2xl transition-all hover:scale-105 active:scale-95">
          <Link href="/dashboard">
            Return to Terminal
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
        <p className="text-[8px] font-black text-slate-600 uppercase tracking-[0.4em]">Transaction Reference: {refId || 'SYNCHRONIZING...'}</p>
      </div>
    </div>
  );
}

export default function PaymentSuccessTerminal() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0b0e14] flex items-center justify-center text-white font-black uppercase tracking-widest animate-pulse">Initializing Signal...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
