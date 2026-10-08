"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { collection, addDoc, serverTimestamp, doc } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Plane, 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  MapPin, 
  Users, 
  Hotel, 
  Car, 
  UserCheck, 
  CheckCircle2, 
  Zap,
  ShieldCheck,
  Globe,
  Smartphone,
  Clock
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import Image from "next/image";

/**
 * Visit Zambia Terminal
 * Specialized logistics coordination for international guests.
 */
export default function VisitZambiaTerminal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    arrivalDate: "",
    departureDate: "",
    travelersCount: "1",
    needsAccommodation: false,
    needsTransport: false,
    needsAirportPickup: false,
    needsLocalContact: true,
    additionalNotes: ""
  });

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await addDoc(collection(firestore, "international_visits"), {
        userId: user.uid,
        userName: profile?.fullName || user.displayName || "International Guest",
        ...form,
        status: "PENDING",
        createdAt: serverTimestamp()
      });

      // Automated High Command Alert
      await addDoc(collection(firestore, "followup_tasks"), {
        visitorId: user.uid,
        visitorName: profile?.fullName || user.displayName || "Intl Guest",
        task: "Coordinate International Physical Visit",
        assignedTo: "International Coordination Team",
        priority: "CRITICAL",
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
        status: "PENDING",
        createdAt: serverTimestamp()
      });

      toast({ 
        title: "Signal Logged", 
        description: "Your physical visit coordinates are now being vetted by HQ." 
      });
      setStep(4);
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
          <Badge className="bg-teal-500 text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Territorial Dispatch</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-teal-600 font-black uppercase tracking-[0.3em] text-[10px]">
            <Plane className="h-4 w-4" />
            Visit Zambia
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Physical Visit</h2>
          <p className="text-muted-foreground text-sm font-medium italic max-w-2xl leading-relaxed">
            "Planning a trip to the headquarters? Synchronize your arrival coordinates with our international coordination team for secure territorial support."
          </p>
        </div>
      </header>

      {step < 4 ? (
        <Card className="rounded-[3rem] border-none bg-white shadow-2xl overflow-hidden border border-slate-100">
          <div className="h-2 bg-slate-50 w-full overflow-hidden">
             <div className="h-full bg-teal-500 transition-all duration-700" style={{ width: `${(step / 3) * 100}%` }} />
          </div>
          <CardContent className="p-8 md:p-12">
            {step === 1 && (
              <div className="space-y-8 animate-fade-in">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-600"><Clock className="h-6 w-6" /></div>
                  <h3 className="text-2xl font-black uppercase italic text-slate-900">Step 1: Timing</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Expected Arrival</Label>
                    <Input type="date" className="h-14 bg-slate-50 rounded-xl" value={form.arrivalDate} onChange={e => setForm({...form, arrivalDate: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Expected Departure</Label>
                    <Input type="date" className="h-14 bg-slate-50 rounded-xl" value={form.departureDate} onChange={e => setForm({...form, departureDate: e.target.value})} />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Number of Travelers</Label>
                    <Input type="number" min="1" className="h-14 bg-slate-50 rounded-xl" value={form.travelersCount} onChange={e => setForm({...form, travelersCount: e.target.value})} />
                  </div>
                </div>
                <Button onClick={() => setStep(2)} className="w-full h-16 bg-teal-600 text-white rounded-full font-black uppercase text-xs shadow-xl">
                  Next Protocol <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-8 animate-fade-in">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-600"><ShieldCheck className="h-6 w-6" /></div>
                  <h3 className="text-2xl font-black uppercase italic text-slate-900">Step 2: Needs</h3>
                </div>
                <div className="grid grid-cols-1 gap-4">
                   <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between group cursor-pointer" onClick={() => setForm({...form, needsAirportPickup: !form.needsAirportPickup})}>
                      <div className="flex items-center gap-4">
                        <Badge className={cn("h-10 w-10 rounded-xl flex items-center justify-center border-none", form.needsAirportPickup ? "bg-teal-500 text-white" : "bg-white text-slate-300")}><Plane className="h-5 w-5" /></Badge>
                        <span className="text-sm font-black uppercase italic">Airport Pickup Required</span>
                      </div>
                      <Checkbox checked={form.needsAirportPickup} onCheckedChange={(v) => setForm({...form, needsAirportPickup: !!v})} />
                   </div>
                   <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between group cursor-pointer" onClick={() => setForm({...form, needsAccommodation: !form.needsAccommodation})}>
                      <div className="flex items-center gap-4">
                        <Badge className={cn("h-10 w-10 rounded-xl flex items-center justify-center border-none", form.needsAccommodation ? "bg-teal-500 text-white" : "bg-white text-slate-300")}><Hotel className="h-5 w-5" /></Badge>
                        <span className="text-sm font-black uppercase italic">Accommodation Assistance</span>
                      </div>
                      <Checkbox checked={form.needsAccommodation} onCheckedChange={(v) => setForm({...form, needsAccommodation: !!v})} />
                   </div>
                   <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between group cursor-pointer" onClick={() => setForm({...form, needsTransport: !form.needsTransport})}>
                      <div className="flex items-center gap-4">
                        <Badge className={cn("h-10 w-10 rounded-xl flex items-center justify-center border-none", form.needsTransport ? "bg-teal-500 text-white" : "bg-white text-slate-300")}><Car className="h-5 w-5" /></Badge>
                        <span className="text-sm font-black uppercase italic">Internal Transport Support</span>
                      </div>
                      <Checkbox checked={form.needsTransport} onCheckedChange={(v) => setForm({...form, needsTransport: !!v})} />
                   </div>
                </div>
                <div className="flex gap-4">
                   <Button variant="ghost" onClick={() => setStep(1)} className="flex-1 h-16 rounded-full font-black uppercase text-[10px]">Back</Button>
                   <Button onClick={() => setStep(3)} className="flex-[2] h-16 bg-teal-600 text-white rounded-full font-black uppercase text-xs shadow-xl">Next Segment</Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-8 animate-fade-in">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-600"><UserCheck className="h-6 w-6" /></div>
                  <h3 className="text-2xl font-black uppercase italic text-slate-900">Step 3: Intelligence</h3>
                </div>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Additional Briefing Notes</Label>
                    <Textarea 
                      placeholder="Any specific health, visa, or dietary requirements..." 
                      className="min-h-[150px] bg-slate-50 rounded-2xl p-6 italic" 
                      value={form.additionalNotes}
                      onChange={e => setForm({...form, additionalNotes: e.target.value})}
                    />
                  </div>
                  <div className="flex items-center gap-3 p-6 bg-teal-50 rounded-2xl border border-teal-100">
                     <Checkbox id="contact" checked={form.needsLocalContact} onCheckedChange={(v) => setForm({...form, needsLocalContact: !!v})} className="border-teal-500" />
                     <Label htmlFor="contact" className="text-xs font-medium text-teal-900 leading-tight">"Assign an authorized local contact person to my coordinate upon arrival."</Label>
                  </div>
                </div>
                <div className="flex gap-4">
                   <Button variant="ghost" onClick={() => setStep(2)} className="flex-1 h-16 rounded-full font-black uppercase text-[10px]">Back</Button>
                   <Button onClick={handleSubmit} disabled={loading} className="flex-[2] h-16 bg-[#0b0e14] text-white rounded-full font-black uppercase italic text-sm shadow-2xl">
                     {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Authorize Visit Dispatch"}
                   </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col items-center justify-center text-center space-y-10 py-12 animate-fade-in">
           <div className="relative">
              <div className="absolute inset-0 bg-teal-500 rounded-full blur-[60px] opacity-20 animate-pulse" />
              <div className="h-32 w-32 rounded-full bg-teal-500 flex items-center justify-center shadow-2xl relative z-10 animate-in zoom-in duration-500">
                 <CheckCircle2 className="h-16 w-16 text-white" />
              </div>
           </div>
           <div className="space-y-4">
              <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Signal Archived</h3>
              <p className="text-slate-500 text-lg font-medium italic max-w-sm mx-auto">"Our International Coordination Team will synchronize with your email coordinate within 48 hours."</p>
           </div>
           <Button onClick={() => router.push('/dashboard/visitor-centre/international')} className="h-16 px-12 bg-[#0047ab] text-white rounded-full font-black uppercase italic text-xs shadow-xl">Return to Hub</Button>
        </div>
      )}

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 px-2">
         <Card className="rounded-[2.5rem] border-none bg-white p-8 shadow-lg border border-slate-50">
            <div className="space-y-4">
               <div className="h-12 w-12 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600 shadow-sm"><ShieldCheck className="h-6 w-6" /></div>
               <h4 className="text-xl font-black uppercase italic text-slate-900 leading-none">Secure Transfer</h4>
               <p className="text-xs text-slate-500 italic leading-relaxed">"Authorized church transport will utilize your provided flight coordinates for secure pickup."</p>
            </div>
         </Card>
         <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-8 shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform"><Globe className="h-24 w-24 text-teal-500" /></div>
            <div className="space-y-4 relative z-10">
               <div className="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-teal-500"><Smartphone className="h-6 w-6" /></div>
               <h4 className="text-xl font-black uppercase italic leading-none">Grid SIM Support</h4>
               <p className="text-xs text-slate-400 italic leading-relaxed">"Local territorial data and mobile signals can be coordinated upon your arrival at HQ."</p>
            </div>
         </Card>
      </section>
    </div>
  );
}
