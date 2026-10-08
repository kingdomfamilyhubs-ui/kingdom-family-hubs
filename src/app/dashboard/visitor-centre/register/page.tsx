"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore } from "@/firebase";
import { initializeVisitor, VisitorType } from "@/lib/visitor-centre";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  User, 
  MapPin, 
  Globe, 
  BookOpen, 
  Zap, 
  Heart, 
  CheckCircle2,
  ShieldCheck,
  Smartphone,
  Check
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: 1, label: "Visitor Type", icon: Globe },
  { id: 2, label: "Personal", icon: User },
  { id: 3, label: "Location", icon: MapPin },
  { id: 4, label: "Background", icon: BookOpen },
  { id: 5, label: "Ministry", icon: Heart },
  { id: 6, label: "Follow-Up", icon: Zap },
  { id: 7, label: "Confirmation", icon: CheckCircle2 }
];

export default function VisitorRegistration() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [visitorType, setVisitorType] = useState<VisitorType>("LOCAL");

  const [form, setForm] = useState<any>({
    firstName: "", middleName: "", lastName: "", preferredName: "",
    gender: "male", dob: "", phone: "", whatsapp: "", email: "",
    country: "Zambia", province: "Lusaka", district: "", city: "", area: "",
    preferredLanguage: "English", attendingOther: "no", currentChurch: "",
    ChristianYears: "", receivedJesus: "yes", baptized: "yes", lookingForFamily: "yes",
    firstVisit: "yes", howHeard: "Friend", invitedBy: "", visitReason: "",
    ministryNeeds: [] as string[], tellUsMore: "",
    contactConsent: true, privacyConsent: true
  });

  const nextStep = () => setStep(s => Math.min(s + 1, 7));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const handleToggleNeed = (need: string) => {
    const next = form.ministryNeeds.includes(need)
      ? form.ministryNeeds.filter((n: string) => n !== need)
      : [...form.ministryNeeds, need];
    setForm({ ...form, ministryNeeds: next });
  };

  const handleRegister = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await initializeVisitor(firestore, {
        ...form,
        userId: user.uid,
        visitorType
      });
      toast({ title: "Registration Successful", description: "Your digital journey dossier has been established." });
      setStep(7);
    } catch (e) {
      toast({ variant: "destructive", title: "Registration Failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Cancel
          </Button>
          <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full">Step {step} of 7</Badge>
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Registration Protocol</h2>
          <p className="text-muted-foreground text-sm font-medium italic">"Initializing your Kingdom connection. Complete all coordinates to synchronize with our care team."</p>
        </div>
      </header>

      {/* Progress Indicator */}
      <div className="px-2">
        <div className="bg-slate-100 p-2 rounded-[2rem] h-16 flex items-center justify-between shadow-inner">
           {STEPS.map((s) => (
             <div key={s.id} className={cn(
               "flex-1 flex items-center justify-center transition-all duration-500 h-full rounded-2xl",
               step === s.id ? "bg-[#0b0e14] text-white shadow-lg" : step > s.id ? "text-emerald-500" : "text-slate-300"
             )}>
                <s.icon className={cn("h-4 w-4 md:h-5 md:w-5", step > s.id && "animate-in zoom-in")} />
                {step === s.id && <span className="hidden md:block ml-2 text-[8px] font-black uppercase tracking-widest">{s.label}</span>}
             </div>
           ))}
        </div>
      </div>

      <Card className="rounded-[3rem] border-none bg-white shadow-2xl overflow-hidden border border-slate-50">
        <CardContent className="p-8 md:p-14">
          <div className="min-h-[400px]">
            {step === 1 && (
              <div className="space-y-10 animate-fade-in">
                 <div className="space-y-2 text-center">
                    <h3 className="text-2xl font-black uppercase italic">Visitor Profile</h3>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Identify your visitor classification</p>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {["LOCAL", "INTERNATIONAL", "ONLINE", "EVENT", "RETURNING"].map((t) => (
                      <Button 
                        key={t}
                        variant="outline"
                        onClick={() => { setVisitorType(t as VisitorType); nextStep(); }}
                        className={cn(
                          "h-20 rounded-2xl border-2 font-black uppercase italic text-xs transition-all",
                          visitorType === t ? "border-primary bg-primary/5 text-primary" : "border-slate-100 hover:border-primary/20"
                        )}
                      >
                        {t.replace('_', ' ')} Visitor
                      </Button>
                    ))}
                 </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-10 animate-fade-in">
                <div className="space-y-2 text-center">
                  <h3 className="text-2xl font-black uppercase italic">Personal Signal</h3>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Citizen Identification Dossier</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">First Name</Label><Input value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} className="h-12 bg-slate-50 border-none rounded-xl" /></div>
                   <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Last Name</Label><Input value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} className="h-12 bg-slate-50 border-none rounded-xl" /></div>
                   <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Preferred Name</Label><Input value={form.preferredName} onChange={e => setForm({...form, preferredName: e.target.value})} className="h-12 bg-slate-50 border-none rounded-xl" /></div>
                   <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Phone / WhatsApp</Label><Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="h-12 bg-slate-50 border-none rounded-xl" /></div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-10 animate-fade-in">
                <div className="space-y-2 text-center">
                  <h3 className="text-2xl font-black uppercase italic">Location Sync</h3>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Establishing Territorial Coordinates</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {visitorType === 'INTERNATIONAL' ? (
                     <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Country of Residence</Label><Input value={form.country} onChange={e => setForm({...form, country: e.target.value})} className="h-12" /></div>
                   ) : (
                     <>
                      <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Province</Label><Input value={form.province} onChange={e => setForm({...form, province: e.target.value})} className="h-12" /></div>
                      <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Town/City</Label><Input value={form.city} onChange={e => setForm({...form, city: e.target.value})} className="h-12" /></div>
                      <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Compound / Area</Label><Input value={form.area} onChange={e => setForm({...form, area: e.target.value})} className="h-12" /></div>
                     </>
                   )}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-10 animate-fade-in">
                <div className="space-y-2 text-center">
                  <h3 className="text-2xl font-black uppercase italic">Church Background</h3>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Spiritual Historical Data</p>
                </div>
                <div className="space-y-6">
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Currently attending another church?</Label>
                      <Select value={form.attendingOther} onValueChange={v => setForm({...form, attendingOther: v})}>
                         <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                         <SelectContent><SelectItem value="yes">YES</SelectItem><SelectItem value="no">NO</SelectItem></SelectContent>
                      </Select>
                   </div>
                   {form.attendingOther === 'yes' && <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Church Name</Label><Input value={form.currentChurch} onChange={e => setForm({...form, currentChurch: e.target.value})} className="h-12" /></div>}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-10 animate-fade-in">
                <div className="space-y-2 text-center">
                  <h3 className="text-2xl font-black uppercase italic">Ministry Needs</h3>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">"How can we serve you today?"</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                   {["Prayer", "Salvation", "Healing", "Family", "Career", "Business", "Mentorship", "Prophetic", "Leadership"].map(need => (
                     <Button 
                      key={need}
                      type="button"
                      variant="outline"
                      onClick={() => handleToggleNeed(need)}
                      className={cn(
                        "h-14 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all",
                        form.ministryNeeds.includes(need) ? "bg-primary text-white border-primary" : "bg-slate-50 text-slate-400 border-slate-100"
                      )}
                     >
                       {need}
                     </Button>
                   ))}
                </div>
                <div className="space-y-2">
                   <Label className="text-[9px] font-black uppercase text-slate-500">Tell us more</Label>
                   <Textarea className="bg-slate-50 border-none rounded-2xl min-h-[120px] p-6 italic" value={form.tellUsMore} onChange={e => setForm({...form, tellUsMore: e.target.value})} />
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="space-y-10 animate-fade-in">
                <div className="space-y-2 text-center">
                  <h3 className="text-2xl font-black uppercase italic">Oversight & Follow-Up</h3>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Protocol Authorization</p>
                </div>
                <div className="space-y-6">
                   <div className="p-8 rounded-[2rem] bg-slate-50 border border-slate-100 flex items-center space-x-4">
                      <Checkbox id="consent" checked={form.contactConsent} onCheckedChange={v => setForm({...form, contactConsent: !!v})} className="h-6 w-6 border-2 border-slate-200" />
                      <Label htmlFor="consent" className="text-xs font-medium italic text-slate-600 leading-relaxed">"I authorize the Visitor Care Team to synchronize with me for follow-up and spiritual support."</Label>
                   </div>
                   <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100 flex gap-4">
                      <ShieldCheck className="h-6 w-6 text-amber-600 shrink-0" />
                      <p className="text-[10px] text-amber-700 leading-relaxed font-medium">Your data is secured within the Kingdom grid. Information is strictly for ministerial oversight and will not be shared with external third-party agencies.</p>
                   </div>
                </div>
              </div>
            )}

            {step === 7 && (
              <div className="flex flex-col items-center justify-center text-center space-y-10 py-12 animate-fade-in">
                 <div className="relative">
                    <div className="absolute inset-0 bg-emerald-500 rounded-full blur-[60px] opacity-20 animate-pulse" />
                    <div className="h-32 w-32 rounded-full bg-emerald-500 flex items-center justify-center shadow-2xl relative z-10 animate-in zoom-in duration-500">
                       <Check className="h-16 w-16 text-white" />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Signal Synchronized</h3>
                    <p className="text-slate-500 text-lg font-medium italic">"Welcome to the Family Hub. Your journey has begun."</p>
                 </div>
                 <Button onClick={() => router.push('/dashboard/visitor-centre')} className="h-16 px-12 bg-[#0b0e14] text-white rounded-2xl font-black uppercase italic text-xs shadow-xl">Enter Visitor Home</Button>
              </div>
            )}
          </div>

          {step < 7 && (
            <div className="mt-16 pt-8 border-t border-slate-50 flex items-center justify-between">
              <Button variant="ghost" onClick={prevStep} disabled={step === 1} className="h-12 px-8 rounded-xl font-black uppercase text-[10px]">Back</Button>
              {step === 6 ? (
                <Button onClick={handleRegister} disabled={loading} className="h-14 px-12 bg-primary text-white rounded-xl font-black uppercase italic text-[11px] shadow-xl">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2" />} Finalize Synchronization
                </Button>
              ) : (
                <Button onClick={nextStep} className="h-14 px-12 bg-primary text-white rounded-xl font-black uppercase italic text-[11px] shadow-xl">
                  Next Step <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
