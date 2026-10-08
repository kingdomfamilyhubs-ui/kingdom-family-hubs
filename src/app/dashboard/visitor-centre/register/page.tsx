"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { initializeVisitor, VisitorType } from "@/lib/visitor-centre";
import { Card, CardContent } from "@/components/ui/card";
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
  ArrowRight,
  Info
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import Image from "next/image";
import { doc } from "firebase/firestore";
import { useResolvedMedia } from "@/lib/media-vault";

/**
 * HIGH-FIDELITY VISITOR REGISTRATION ENGINE
 * Matches Screens 1, 2, 3, 4, 5 of the institutional blueprint.
 */

const STEPS = [
  { id: 1, label: "Personal" },
  { id: 2, label: "Location" },
  { id: 3, label: "Church" },
  { id: 4, label: "Visit" },
  { id: 5, label: "Needs" },
  { id: 6, label: "Follow-up" },
  { id: 7, label: "Complete" }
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
  
  // INSTITUTIONAL BRANDING SYNC
  const landingSettingsRef = useMemoFirebase(() => doc(firestore, "settings", "landing"), [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);
  const visitorHeroUrl = useResolvedMedia(landingSettings?.visitorHeroImageUrl);

  const [step, setStep] = useState(0); 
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
      toast({ title: "Registration Successful", description: "Your identity coordinates have been established." });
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
            src={visitorHeroUrl || "https://picsum.photos/seed/visitor-hq/1200/800"} 
            alt="Welcome to Family Hubs" 
            fill 
            className="object-cover opacity-60"
            priority
            data-ai-hint="church community"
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

        <div className="flex-1 bg-transparent p-8 md:p-12 flex flex-col items-center gap-6 max-w-xl mx-auto w-full pb-20">
           <Button 
            onClick={() => setStep(1)}
            className="w-full h-16 bg-[#ff8c00] hover:bg-[#e67e00] text-white rounded-full font-black uppercase italic text-sm shadow-2xl transition-all hover:scale-[1.02]"
           >
             I'm a Local Visitor
           </Button>
           <Button 
            onClick={() => setStep(1)}
            className="w-full h-16 bg-[#0047ab] hover:bg-[#003d96] text-white rounded-full font-black uppercase italic text-sm shadow-2xl transition-all hover:scale-[1.02]"
           >
             I'm an International Visitor
           </Button>
           
           <div className="grid grid-cols-2 gap-4 w-full">
              <Button onClick={() => setStep(1)} variant="outline" className="h-14 rounded-2xl border-white/20 text-white font-black uppercase text-[10px] bg-white/5">
                Online Visitor
              </Button>
              <Button onClick={() => setStep(1)} variant="outline" className="h-14 rounded-2xl border-white/20 text-white font-black uppercase text-[10px] bg-white/5">
                Returning Visitor
              </Button>
           </div>
        </div>
      </div>
    );
  }

  // SCREEN 2: VISITOR TYPE (DETAILED)
  if (step === 1) {
    return (
      <div className="max-w-xl mx-auto space-y-10 animate-fade-in pb-24 px-4 pt-10">
        <header className="flex items-center gap-4">
           <Button variant="ghost" size="icon" onClick={prevStep} className="rounded-full bg-slate-50">
             <ChevronLeft className="h-6 w-6" />
           </Button>
           <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center p-1.5">
                 <Users className="h-full w-auto text-primary" />
              </div>
              <span className="font-headline text-sm font-black uppercase italic text-slate-900">Family Hubs</span>
           </div>
        </header>

        <div className="space-y-2">
           <h2 className="text-3xl font-black uppercase italic text-slate-900 leading-none">Tell Us About Your Visit</h2>
           <p className="text-sm text-slate-500 font-medium">Select the option that best describes you.</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
           {[
             { id: "LOCAL", label: "Local Visitor", sub: "Visiting us from Zambia", icon: MapPin, color: "bg-emerald-500" },
             { id: "INTERNATIONAL", label: "International Visitor", sub: "Connecting from another country", icon: Globe, color: "bg-blue-600" },
             { id: "ONLINE", label: "Online Visitor", sub: "Connecting digitally", icon: MonitorPlay, color: "bg-indigo-500" },
             { id: "EVENT", label: "Event Visitor", sub: "Attending a conference or special event", icon: Calendar, color: "bg-rose-500" }
           ].map((type) => (
             <Card 
              key={type.id} 
              className={cn(
                "rounded-[2.5rem] border-2 p-6 flex flex-col items-center text-center gap-4 cursor-pointer transition-all hover:shadow-xl",
                visitorType === type.id ? "border-[#0047ab] bg-blue-50/50" : "border-slate-50 bg-white"
              )}
              onClick={() => setVisitorType(type.id as any)}
             >
                <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-lg", type.color)}>
                   <type.icon className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                   <h4 className="text-[10px] font-black uppercase text-slate-900">{type.label}</h4>
                   <p className="text-[8px] font-bold text-slate-400 leading-tight">{type.sub}</p>
                </div>
             </Card>
           ))}
        </div>

        <Card 
          className={cn(
            "rounded-[2rem] border-2 p-6 flex items-center gap-6 cursor-pointer transition-all",
            visitorType === "RETURNING" ? "border-[#0047ab] bg-blue-50/50" : "border-slate-50 bg-white"
          )}
          onClick={() => setVisitorType("RETURNING")}
        >
           <div className="h-12 w-12 rounded-2xl bg-orange-500 flex items-center justify-center text-white shrink-0 shadow-lg">
              <RotateCcw className="h-6 w-6" />
           </div>
           <div className="min-w-0 flex-1">
              <h4 className="text-[10px] font-black uppercase text-slate-900">Returning Visitor</h4>
              <p className="text-[8px] font-bold text-slate-400">I have visited before</p>
           </div>
        </Card>

        <Button onClick={nextStep} className="w-full h-16 bg-[#0047ab] text-white rounded-[2rem] font-black uppercase italic text-xs shadow-xl active:scale-95 transition-all">
          Next
        </Button>
      </div>
    );
  }

  // SCREEN 3, 4, 5: MULTI-STEP REGISTRATION
  return (
    <div className="max-w-xl mx-auto space-y-10 animate-fade-in pb-24 px-4 pt-10">
      <header className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={prevStep} className="rounded-full bg-slate-50">
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center p-1.5">
               <Users className="h-full w-auto text-primary" />
            </div>
            <span className="font-headline text-sm font-black uppercase italic text-slate-900">Family Hubs</span>
        </div>
        <div className="w-8 h-8" />
      </header>

      <div className="space-y-6">
        <div className="space-y-2">
           <h2 className="text-2xl font-black uppercase italic text-slate-900">
             {step === 2 && "Registration - Personal Information"}
             {step === 3 && "Local Location"}
             {step === 4 && "Ministry Need"}
             {step === 5 && "Follow-Up Preferences"}
             {step === 6 && "Identity Verification"}
           </h2>
           <div className="flex justify-between items-center px-1">
              {STEPS.slice(0, 6).map((s) => (
                <div key={s.id} className="flex flex-col items-center gap-1.5">
                   <div className={cn(
                     "h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-black transition-all",
                     step === s.id + 1 ? "bg-[#0047ab] text-white scale-110" : step > s.id + 1 ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-400"
                   )}>
                      {step > s.id + 1 ? <Check className="h-3 w-3" /> : s.id}
                   </div>
                   <span className="text-[7px] font-black uppercase text-slate-400">{s.label}</span>
                </div>
              ))}
           </div>
        </div>

        {step === 2 && (
          <div className="space-y-8 animate-fade-in">
             <div className="flex justify-between items-start border-b border-slate-100 pb-8">
                <div className="space-y-2">
                   <h3 className="text-xl font-black uppercase italic text-slate-900">Personal Information</h3>
                   <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Tell us about yourself.</p>
                </div>
                <div className="flex flex-col items-center gap-2">
                   <div className="h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-300 border-2 border-dashed border-slate-200">
                      <User className="h-8 w-8" />
                   </div>
                   <span className="text-[7px] font-black uppercase text-[#0047ab]">Add Photo</span>
                </div>
             </div>
             
             <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2 col-span-2 md:col-span-1"><Label className="text-[9px] font-black uppercase text-slate-500">First Name *</Label><Input value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} className="h-12 bg-slate-50" /></div>
                <div className="space-y-2 col-span-2 md:col-span-1"><Label className="text-[9px] font-black uppercase text-slate-500">Last Name *</Label><Input value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} className="h-12 bg-slate-50" /></div>
                <div className="space-y-2 col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Middle Name</Label><Input value={form.middleName} onChange={e => setForm({...form, middleName: e.target.value})} className="h-12 bg-slate-50" placeholder="(Optional)" /></div>
                <div className="space-y-2 col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Preferred Name</Label><Input value={form.preferredName} onChange={e => setForm({...form, preferredName: e.target.value})} className="h-12 bg-slate-50" /></div>
                <div className="space-y-4 col-span-2">
                   <Label className="text-[9px] font-black uppercase text-slate-500">Gender *</Label>
                   <RadioGroup value={form.gender} onValueChange={v => setForm({...form, gender: v})} className="flex gap-10">
                      <div className="flex items-center gap-3"><RadioGroupItem value="male" id="m" /><Label htmlFor="m" className="text-xs font-medium">Male</Label></div>
                      <div className="flex items-center gap-3"><RadioGroupItem value="female" id="f" /><Label htmlFor="f" className="text-xs font-medium">Female</Label></div>
                      <div className="flex items-center gap-3"><RadioGroupItem value="other" id="o" /><Label htmlFor="o" className="text-xs font-medium">Other</Label></div>
                   </RadioGroup>
                </div>
             </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-8 animate-fade-in">
             <div className="space-y-2 border-b border-slate-100 pb-8">
                <h3 className="text-xl font-black uppercase italic text-[#0047ab]">Local Location</h3>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Where are you coming from?</p>
             </div>
             <div className="space-y-6">
                <div className="space-y-2">
                   <Label className="text-[9px] font-black uppercase text-slate-500">Country *</Label>
                   <Select value={form.country} onValueChange={v => setForm({...form, country: v})}><SelectTrigger className="h-12 bg-slate-50"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Zambia">Zambia</SelectItem></SelectContent></Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[9px] font-black uppercase text-slate-500">Province *</Label>
                   <Select value={form.province} onValueChange={v => setForm({...form, province: v})}><SelectTrigger className="h-12 bg-slate-50"><SelectValue /></SelectTrigger><SelectContent>{['Lusaka', 'Copperbelt', 'Southern'].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[9px] font-black uppercase text-slate-500">District *</Label>
                   <Select value={form.district} onValueChange={v => setForm({...form, district: v})}><SelectTrigger className="h-12 bg-slate-50"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Lusaka">Lusaka</SelectItem></SelectContent></Select>
                </div>
                <div className="space-y-2">
                   <Label className="text-[9px] font-black uppercase text-slate-500">Area / Compound *</Label>
                   <Input value={form.area} onChange={e => setForm({...form, area: e.target.value})} className="h-12 bg-slate-50" placeholder="Kabulonga" />
                </div>
             </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-8 animate-fade-in">
             <div className="space-y-2 border-b border-slate-100 pb-8">
                <h3 className="text-xl font-black uppercase italic text-[#0047ab]">Ministry Need</h3>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">How can we serve you? Select all that apply.</p>
             </div>
             <div className="grid grid-cols-3 gap-4">
                {MINISTRY_NEEDS_GRID.map((need) => (
                  <Card 
                    key={need.id} 
                    className={cn(
                      "rounded-2xl border-2 transition-all p-4 flex flex-col items-center text-center gap-2 group h-full",
                      form.ministryNeeds.includes(need.id) ? "border-[#0047ab] bg-blue-50" : "border-slate-50 bg-white"
                    )}
                    onClick={() => handleToggleNeed(need.id)}
                  >
                    <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center", need.color.replace('text-', 'bg-') + "/10", need.color)}>
                      <need.icon className="h-5 w-5" />
                    </div>
                    <span className="text-[8px] font-black uppercase text-slate-700 leading-tight">{need.label}</span>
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
                <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Registration Complete</h3>
                <p className="text-slate-500 text-lg font-medium italic">"Welcome to the Family Hub. Your journey has begun."</p>
             </div>
             <Button onClick={() => router.push('/dashboard/visitor-centre')} className="h-16 px-12 bg-[#0047ab] text-white rounded-full font-black uppercase italic text-xs shadow-xl">Enter Visitor Home</Button>
          </div>
        )}

        {step < 7 && (
          <div className="flex gap-4 pt-10 border-t border-slate-50 mt-10">
            <Button variant="outline" onClick={prevStep} className="flex-1 h-16 rounded-[2rem] border-2 border-slate-100 font-black uppercase italic text-[10px]">Back</Button>
            {step === 6 ? (
               <Button onClick={handleRegister} disabled={loading} className="flex-[2] h-16 bg-[#0047ab] text-white rounded-[2rem] font-black uppercase italic text-xs shadow-xl">
                 {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "Finalize Registration"}
               </Button>
            ) : (
               <Button onClick={nextStep} className="flex-[2] h-16 bg-[#0047ab] text-white rounded-[2rem] font-black uppercase italic text-xs shadow-xl">
                 Next
               </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
