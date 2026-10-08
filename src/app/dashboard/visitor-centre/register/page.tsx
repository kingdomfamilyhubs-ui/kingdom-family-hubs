"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore } from "@/firebase";
import { initializeVisitor, VisitorType } from "@/lib/visitor-centre";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Check,
  Flame,
  Sparkles,
  Users,
  Target,
  Crown,
  Wifi,
  MonitorPlay,
  RotateCcw,
  Smartphone,
  Calendar,
  Camera,
  X,
  Plus,
  ArrowRight
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import Image from "next/image";

const STEPS = [
  { id: 1, label: "Personal", icon: User },
  { id: 2, label: "Location", icon: MapPin },
  { id: 3, label: "Church", icon: BookOpen },
  { id: 4, label: "Visit", icon: Calendar },
  { id: 5, label: "Needs", icon: Heart },
  { id: 6, label: "Follow-up", icon: Zap },
  { id: 7, label: "Complete", icon: CheckCircle2 }
];

const MINISTRY_NEEDS_GRID = [
  { id: "PRAYER", label: "Prayer", icon: Flame, color: "text-red-500" },
  { id: "PASTORAL", label: "Pastoral Care", icon: Heart, color: "text-rose-500" },
  { id: "BIBLE", label: "Bible Study", icon: BookOpen, color: "text-blue-500" },
  { id: "GROWTH", label: "Spiritual Growth", icon: Sparkles, color: "text-amber-500" },
  { id: "HEALING", label: "Healing Ministry", icon: Zap, color: "text-blue-400" },
  { id: "DELIVERANCE", label: "Deliverance Ministry", icon: ShieldCheck, color: "text-indigo-500" },
  { id: "MENTORSHIP", label: "Mentorship", icon: Users, color: "text-primary" },
  { id: "FAMILY", label: "Marriage & Family", icon: Target, color: "text-orange-500" },
  { id: "CHILDREN", label: "Children & Family", icon: User, color: "text-blue-600" },
  { id: "LEADERSHIP", label: "Leadership", icon: Crown, color: "text-amber-600" },
  { id: "INTERNATIONAL", label: "International Connection", icon: Globe, color: "text-slate-900" }
];

export default function VisitorRegistration() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [step, setStep] = useState(0); // 0 is Landing Page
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
  const prevStep = () => setStep(s => Math.max(s - 1, 0));

  const handleToggleNeed = (needId: string) => {
    const next = form.ministryNeeds.includes(needId)
      ? form.ministryNeeds.filter((n: string) => n !== needId)
      : [...form.ministryNeeds, needId];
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

  // SCREEN 1: VISITOR CENTRE LANDING PAGE
  if (step === 0) {
    return (
      <div className="fixed inset-0 z-50 bg-[#020617] flex flex-col animate-fade-in overflow-y-auto">
        <div className="relative h-[45vh] md:h-[55vh] w-full shrink-0">
          <Image 
            src="https://picsum.photos/seed/visitor-hq/1200/800" 
            alt="Welcome to Family Hubs" 
            fill 
            className="object-cover opacity-60"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-transparent" />
          
          <div className="absolute top-6 left-6 flex items-center gap-4">
             <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center p-1.5 shadow-xl">
                <Users className="h-full w-auto text-primary" />
             </div>
             <span className="font-headline text-xl text-white uppercase italic tracking-tighter">Family Hubs</span>
          </div>

          <div className="absolute bottom-10 left-0 right-0 px-8 text-center space-y-4">
             <h1 className="text-4xl md:text-6xl font-black uppercase italic leading-[0.85] tracking-tighter text-white">GLOBAL <br /> VISITOR CENTRE</h1>
             <p className="text-white font-black uppercase italic text-lg leading-none">Welcome to the family.</p>
             <p className="text-slate-400 text-xs md:text-sm font-medium italic max-w-md mx-auto leading-relaxed">
               "Whether you are joining us physically or from anywhere in the world, we are here to help you connect, grow, receive ministry, and discover your God-given assignment."
             </p>
          </div>
        </div>

        <div className="flex-1 bg-transparent p-8 md:p-12 flex flex-col items-center gap-6 max-w-xl mx-auto w-full">
           <Button 
            onClick={() => { setVisitorType("LOCAL"); setStep(1); }}
            className="w-full h-16 bg-[#ff8c00] hover:bg-[#e67e00] text-white rounded-full font-black uppercase italic text-sm shadow-2xl transition-all hover:scale-[1.02]"
           >
             I'm a Local Visitor
           </Button>
           <Button 
            onClick={() => { setVisitorType("INTERNATIONAL"); setStep(1); }}
            className="w-full h-16 bg-[#0047ab] hover:bg-[#003d96] text-white rounded-full font-black uppercase italic text-sm shadow-2xl transition-all hover:scale-[1.02]"
           >
             I'm an International Visitor
           </Button>
           
           <div className="grid grid-cols-2 gap-4 w-full">
              <Button onClick={() => { setVisitorType("ONLINE"); setStep(1); }} variant="outline" className="h-14 rounded-2xl border-white/20 text-white font-black uppercase text-[10px] bg-white/5">
                Online Visitor
              </Button>
              <Button onClick={() => { setVisitorType("RETURNING"); setStep(1); }} variant="outline" className="h-14 rounded-2xl border-white/20 text-white font-black uppercase text-[10px] bg-white/5">
                Returning Visitor
              </Button>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-6 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 border border-slate-100" onClick={prevStep}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center p-1">
               <Users className="h-full w-auto text-primary" />
            </div>
            <span className="font-headline text-sm font-black uppercase italic text-slate-900">Family Hubs</span>
          </div>
        </div>
        <div className="space-y-1">
          <h2 className="text-2xl md:text-3xl font-black uppercase italic text-slate-900 leading-none">
            {step === 1 && "Registration - Personal Information"}
            {step === 2 && "Local Location"}
            {step === 3 && "Church Background"}
            {step === 4 && "Visit Information"}
            {step === 5 && "Ministry Need"}
            {step === 6 && "Follow-Up Preferences"}
            {step === 7 && "Registration Complete"}
          </h2>
          <div className="flex items-center gap-3 pt-4">
             {STEPS.map((s) => (
               <div key={s.id} className={cn(
                 "h-2.5 w-2.5 rounded-full transition-all duration-500",
                 step === s.id ? "bg-[#0047ab] scale-125" : step > s.id ? "bg-emerald-500" : "bg-slate-200"
               )} />
             ))}
          </div>
        </div>
      </header>

      <Card className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden border border-slate-100">
        <CardContent className="p-8 md:p-12">
          {step === 1 && (
            <div className="space-y-8 animate-fade-in">
              <div className="space-y-1">
                <h3 className="text-lg font-black uppercase italic text-[#0047ab]">Personal Information</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tell us about yourself.</p>
              </div>
              <div className="flex flex-col md:flex-row gap-10">
                <div className="flex-1 space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">First Name *</Label><Input value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} className="h-12 bg-slate-50 border-slate-200" placeholder="John" /></div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Last Name *</Label><Input value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} className="h-12 bg-slate-50 border-slate-200" placeholder="Mwansa" /></div>
                  </div>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Middle Name</Label><Input value={form.middleName} onChange={e => setForm({...form, middleName: e.target.value})} className="h-12 bg-slate-50 border-slate-200" placeholder="(Optional)" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Preferred Name</Label><Input value={form.preferredName} onChange={e => setForm({...form, preferredName: e.target.value})} className="h-12 bg-slate-50 border-slate-200" placeholder="John" /></div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Gender *</Label>
                    <RadioGroup value={form.gender} onValueChange={v => setForm({...form, gender: v})} className="flex gap-6">
                      <div className="flex items-center gap-2"><RadioGroupItem value="male" id="g-male" /><Label htmlFor="g-male" className="text-xs font-medium">Male</Label></div>
                      <div className="flex items-center gap-2"><RadioGroupItem value="female" id="g-female" /><Label htmlFor="g-female" className="text-xs font-medium">Female</Label></div>
                      <div className="flex items-center gap-2"><RadioGroupItem value="other" id="g-other" /><Label htmlFor="g-other" className="text-xs font-medium">Other</Label></div>
                    </RadioGroup>
                  </div>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Date of Birth *</Label><Input type="date" value={form.dob} onChange={e => setForm({...form, dob: e.target.value})} className="h-12 bg-slate-50 border-slate-200" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Phone *</Label><Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="h-12 bg-slate-50 border-slate-200" placeholder="+260 97 123 4567" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">WhatsApp</Label><Input value={form.whatsapp} onChange={e => setForm({...form, whatsapp: e.target.value})} className="h-12 bg-slate-50 border-slate-200" placeholder="+260 97 123 4567" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Email *</Label><Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="h-12 bg-slate-50 border-slate-200" placeholder="john@example.com" /></div>
                </div>
                <div className="w-full md:w-48 shrink-0 flex flex-col items-center gap-4">
                  <div className="h-32 w-32 rounded-full bg-slate-100 flex items-center justify-center relative overflow-hidden border-4 border-slate-50">
                    <User className="h-16 w-16 text-slate-300" />
                  </div>
                  <Button variant="ghost" className="text-[9px] font-black uppercase tracking-widest text-[#0047ab] h-auto p-0">Add Photo <Camera className="h-3 w-3 ml-2" /></Button>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8 animate-fade-in">
              <div className="space-y-1">
                <h3 className="text-lg font-black uppercase italic text-[#0047ab]">Local Location</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Where are you coming from?</p>
              </div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Country *</Label>
                  <Select value={form.country} onValueChange={v => setForm({...form, country: v})}>
                    <SelectTrigger className="h-12 bg-slate-50"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="Zambia">Zambia</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Province *</Label>
                  <Select value={form.province} onValueChange={v => setForm({...form, province: v})}>
                    <SelectTrigger className="h-12 bg-slate-50"><SelectValue /></SelectTrigger>
                    <SelectContent>{PROVINCES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">District *</Label>
                  <Select value={form.district} onValueChange={v => setForm({...form, district: v})}>
                    <SelectTrigger className="h-12 bg-slate-50"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="Lusaka">Lusaka</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Town/City *</Label>
                  <Select value={form.city} onValueChange={v => setForm({...form, city: v})}>
                    <SelectTrigger className="h-12 bg-slate-50"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="Lusaka">Lusaka</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Area/Compound *</Label>
                  <Input value={form.area} onChange={e => setForm({...form, area: e.target.value})} className="h-12 bg-slate-50" placeholder="Kabulonga" />
                </div>
                <p className="text-[10px] text-slate-400 italic">We do not collect your exact address for your privacy and security.</p>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-10 animate-fade-in">
              <div className="space-y-1">
                <h3 className="text-lg font-black uppercase italic text-[#0047ab]">How Can We Serve You?</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select all that apply.</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {MINISTRY_NEEDS_GRID.map((need) => (
                  <Card 
                    key={need.id} 
                    className={cn(
                      "rounded-2xl border-2 transition-all cursor-pointer p-6 flex flex-col items-center text-center gap-3 h-full group",
                      form.ministryNeeds.includes(need.id) ? "border-[#0047ab] bg-blue-50" : "border-slate-50 bg-white hover:border-blue-100"
                    )}
                    onClick={() => handleToggleNeed(need.id)}
                  >
                    <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center", need.color.replace('text-', 'bg-') + "/10", need.color)}>
                      <need.icon className="h-5 w-5" />
                    </div>
                    <span className="text-[10px] font-black uppercase text-slate-700 leading-tight">{need.label}</span>
                  </Card>
                ))}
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
               <Button onClick={() => router.push('/dashboard/visitor-centre')} className="h-16 px-12 bg-[#0047ab] text-white rounded-2xl font-black uppercase italic text-xs shadow-xl">Enter Visitor Home</Button>
            </div>
          )}

          {step > 0 && step < 7 && (
            <div className="mt-16 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <Button variant="ghost" onClick={prevStep} className="h-12 px-8 rounded-xl font-black uppercase text-[10px] border border-slate-200">Back</Button>
              <div className="flex gap-3 w-full sm:w-auto">
                 <Button variant="outline" className="flex-1 sm:flex-none h-12 px-6 font-black uppercase text-[9px] border-slate-100 text-slate-400">Save & Continue Later</Button>
                 {step === 6 ? (
                    <Button onClick={handleRegister} disabled={loading} className="flex-1 sm:flex-none h-14 px-12 bg-[#0047ab] text-white rounded-xl font-black uppercase italic text-[11px] shadow-xl">
                      {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "Finalize Synchronization"}
                    </Button>
                  ) : (
                    <Button onClick={nextStep} className="flex-1 sm:flex-none h-12 px-12 bg-[#0047ab] text-white rounded-xl font-black uppercase text-[10px] shadow-xl">
                      Next <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

const PROVINCES = [
  "Central Province", "Copperbelt Province", "Eastern Province", "Luapula Province", 
  "Lusaka Province", "Muchinga Province", "Northern Province", "North-Western Province", 
  "Southern Province", "Western Province"
];
