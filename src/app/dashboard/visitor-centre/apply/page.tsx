"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, serverTimestamp } from "firebase/firestore";
import { submitMembershipApplication } from "@/lib/visitor-centre";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  ShieldCheck, 
  Zap, 
  Crown,
  Scale,
  CheckCircle2,
  Lock,
  Globe
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Checkbox } from "@/components/ui/checkbox";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";

/**
 * INSTITUTIONAL MEMBERSHIP APPLICATION
 * A professional interface for formal Kingdom alignment.
 */
export default function MembershipApplicationTerminal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    intent: "",
    specialty: "",
    commitment: false,
    privacy: false
  });

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  const handleSubmit = async () => {
    if (!user || !form.commitment) return;
    setLoading(true);
    try {
      await submitMembershipApplication(firestore, user.uid, {
        fullName: profile?.fullName || user.displayName || "Member",
        intent: form.intent,
        specialty: form.specialty,
        commitmentSigned: form.commitment,
        type: profile?.countryOfResidence === "Zambia" ? "LOCAL" : "INTERNATIONAL"
      });
      toast({ title: "Application Dispatched", description: "Your coordinate request is now under review by High Command." });
      setStep(3);
    } catch (e) {
      toast({ variant: "destructive", title: "Transmission Failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-slate-50">
            <ChevronLeft className="h-6 w-6 text-slate-400" />
          </Button>
          <Badge className="bg-[#0b0e14] text-primary border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Membership Induction</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Crown className="h-4 w-4" />
            Kingdom Citizenship
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Application</h2>
          <p className="text-muted-foreground text-sm font-medium italic max-w-2xl leading-relaxed">
            "Formalize your alignment with Growing In Faith Global Church. Citizenship implies shared responsibility and territorial mandate."
          </p>
        </div>
      </header>

      {step < 3 ? (
        <Card className="rounded-[3rem] border-none bg-white shadow-2xl overflow-hidden border border-slate-100">
          <div className="h-2 bg-slate-50 w-full overflow-hidden">
             <div className="h-full bg-primary transition-all duration-700" style={{ width: `${(step / 2) * 100}%` }} />
          </div>
          <CardContent className="p-8 md:p-12">
            {step === 1 && (
              <div className="space-y-10 animate-fade-in">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary shadow-sm"><Scale className="h-6 w-6" /></div>
                  <h3 className="text-2xl font-black uppercase italic text-slate-900">Legislative Intent</h3>
                </div>
                <div className="space-y-8">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Why do you want to join the Mandate?</Label>
                    <Textarea 
                      placeholder="Describe your spiritual conviction and desire for alignment..." 
                      className="min-h-[150px] bg-slate-50 rounded-2xl p-6 italic" 
                      value={form.intent}
                      onChange={e => setForm({...form, intent: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Proposed Ministry/Service Coordinate</Label>
                    <Input className="h-14 bg-slate-50 rounded-xl" placeholder="e.g. Media Force, Intercessory Wing" value={form.specialty} onChange={e => setForm({...form, specialty: e.target.value})} />
                  </div>
                </div>
                <Button onClick={() => setStep(2)} disabled={!form.intent} className="w-full h-16 bg-primary text-white rounded-full font-black uppercase text-xs shadow-xl active:scale-95 transition-all">
                  Review Commitment <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-10 animate-fade-in">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600"><ShieldCheck className="h-6 w-6" /></div>
                  <h3 className="text-2xl font-black uppercase italic text-slate-900">Final Authorization</h3>
                </div>
                <div className="space-y-6">
                   <div className="p-8 rounded-[2.5rem] bg-slate-50 border border-slate-100 space-y-6">
                      <p className="text-sm text-slate-600 font-medium italic leading-relaxed">
                        "I voluntarily choose to align my life with the mandate of Growing In Faith Global Church. I commit to honoring the leadership, supporting the global signal through stewardship, and walking in the holiness and righteousness established in the institutional guidelines."
                      </p>
                      <div className="flex items-center space-x-3 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm cursor-pointer" onClick={() => setForm({...form, commitment: !form.commitment})}>
                         <Checkbox checked={form.commitment} onCheckedChange={(v) => setForm({...form, commitment: !!v})} className="border-primary" />
                         <Label className="text-[10px] font-black uppercase tracking-widest cursor-pointer leading-tight">I AUTHORIZE THIS COMMITMENT</Label>
                      </div>
                   </div>
                </div>
                <div className="flex gap-4">
                   <Button variant="ghost" onClick={() => setStep(1)} className="flex-1 h-16 rounded-full font-black uppercase text-[10px]">Back</Button>
                   <Button onClick={handleSubmit} disabled={loading || !form.commitment} className="flex-[2] h-16 bg-[#0b0e14] text-white rounded-full font-black uppercase italic text-sm shadow-2xl">
                     {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Zap className="h-5 w-5 text-primary mr-2" />}
                     Dispatch Application
                   </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col items-center justify-center text-center space-y-10 py-12 animate-fade-in">
           <div className="relative">
              <div className="absolute inset-0 bg-emerald-500 rounded-full blur-[60px] opacity-20 animate-pulse" />
              <div className="h-32 w-32 rounded-full bg-emerald-500 flex items-center justify-center shadow-2xl relative z-10 animate-in zoom-in duration-500">
                 <CheckCircle2 className="h-16 w-16 text-white" />
              </div>
           </div>
           <div className="space-y-4">
              <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Signal Archived</h3>
              <p className="text-slate-500 text-lg font-medium italic max-w-sm mx-auto">"High Command has received your application. Your identity will be vetted before conversion."</p>
           </div>
           <Button onClick={() => router.push('/dashboard/visitor-centre')} className="h-16 px-12 bg-[#0b0e14] text-white rounded-full font-black uppercase italic text-xs shadow-xl">Return to Hub</Button>
        </div>
      )}
    </div>
  );
}
