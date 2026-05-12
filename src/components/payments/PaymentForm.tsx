
"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { 
  CreditCard, 
  Smartphone, 
  ShieldCheck, 
  Loader2, 
  Zap,
} from "lucide-react";
import { initiatePayment } from "@/lib/payments";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useUser } from "@/firebase";

interface PaymentFormProps {
  defaultType: string;
  onSuccess: (amount: string, method: string) => void;
  metadata?: any;
}

const MOBILE_PROVIDERS = [
  { id: "MTN", label: "MTN Money", color: "bg-yellow-400" },
  { id: "AIRTEL", label: "Airtel Money", color: "bg-red-600" },
  { id: "ZAMTEL", label: "Zamtel Kwacha", color: "bg-green-600" }
];

export function PaymentForm({ defaultType, onSuccess, metadata = {} }: PaymentFormProps) {
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<'MOBILE_MONEY' | 'CARD'>('MOBILE_MONEY');
  const [provider, setProvider] = useState("MTN");
  const { toast } = useToast();

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      toast({ variant: "destructive", title: "Amount required" });
      return;
    }

    setLoading(true);
    try {
      const result = await initiatePayment({
        amount: parseFloat(amount),
        currency: "ZMW",
        type: defaultType,
        method,
        provider: method === 'MOBILE_MONEY' ? provider : undefined,
        email: user?.email || "",
        name: user?.displayName || "Kingdom Steward",
        metadata: {
          ...metadata,
          userId: user?.uid,
          source: "WEB_PORTAL"
        }
      });

      if (result.success && result.url) {
        toast({ title: "Signal Established", description: "Redirecting to secure gateway..." });
        // Transition to external gateway terminal
        window.location.href = result.url;
      } else if (result.success) {
        onSuccess(amount, method === 'MOBILE_MONEY' ? `${provider} Mobile Money` : 'Bank Card');
      } else {
        throw new Error(result.error);
      }
    } catch (e: any) {
      toast({ variant: "destructive", title: "Payment Failure", description: e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handlePay} className="space-y-8 animate-fade-in">
      <div className="space-y-4">
        <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Amount (ZMW)</Label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-primary text-lg">K</span>
          <Input 
            type="number" 
            placeholder="0.00" 
            className="h-16 pl-10 text-2xl font-black rounded-2xl bg-white/5 border-white/10 text-white focus:ring-primary"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-4">
        <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Select Protocol</Label>
        <RadioGroup value={method} onValueChange={(v: any) => setMethod(v)} className="grid grid-cols-2 gap-4">
          <Label 
            htmlFor="m-momo" 
            className={cn(
              "flex flex-col items-center justify-center p-6 rounded-3xl border-2 transition-all cursor-pointer h-32",
              method === 'MOBILE_MONEY' ? "bg-primary/10 border-primary" : "bg-white/5 border-white/5 hover:bg-white/10"
            )}
          >
            <RadioGroupItem value="MOBILE_MONEY" id="m-momo" className="sr-only" />
            <Smartphone className="h-8 w-8 mb-2 text-primary" />
            <span className="text-[10px] font-black uppercase">Mobile Money</span>
          </Label>
          <Label 
            htmlFor="m-card" 
            className={cn(
              "flex flex-col items-center justify-center p-6 rounded-3xl border-2 transition-all cursor-pointer h-32",
              method === 'CARD' ? "bg-primary/10 border-primary" : "bg-white/5 border-white/5 hover:bg-white/10"
            )}
          >
            <RadioGroupItem value="CARD" id="m-card" className="sr-only" />
            <CreditCard className="h-8 w-8 mb-2 text-primary" />
            <span className="text-[10px] font-black uppercase">Card / Visa</span>
          </Label>
        </RadioGroup>
      </div>

      {method === 'MOBILE_MONEY' && (
        <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
          <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Provider</Label>
          <div className="grid grid-cols-3 gap-3">
            {MOBILE_PROVIDERS.map((p) => (
              <Button
                key={p.id}
                type="button"
                variant="ghost"
                onClick={() => setProvider(p.id)}
                className={cn(
                  "h-12 rounded-xl border-none font-black text-[9px] uppercase transition-all",
                  provider === p.id ? `${p.color} text-black shadow-lg` : "bg-white/5 text-slate-400 hover:bg-white/10"
                )}
              >
                {p.label}
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="pt-4 border-t border-white/5">
        <Button 
          type="submit" 
          disabled={loading}
          className="w-full h-16 bg-white text-black hover:bg-slate-100 rounded-full font-black uppercase italic shadow-2xl transition-all active:scale-95"
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
          ) : (
            <Zap className="h-5 w-5 text-primary mr-2" />
          )}
          Authorize {defaultType.replace('_', ' ')} Dispatch
        </Button>
        <p className="text-[8px] text-center text-slate-500 uppercase tracking-widest mt-4 flex items-center justify-center gap-2">
          <ShieldCheck className="h-3 w-3 text-emerald-500" />
          Secure Institutional Financial Encryption
        </p>
      </div>
    </form>
  );
}
