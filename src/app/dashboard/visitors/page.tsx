
"use client";

import React, { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Globe, 
  UserPlus, 
  ShieldCheck, 
  Award, 
  CheckCircle2, 
  QrCode, 
  ScanLine, 
  BookOpen, 
  Loader2, 
  Zap, 
  User, 
  MapPin, 
  Plane, 
  Home, 
  Sparkles, 
  Heart, 
  FileText, 
  AlertCircle, 
  Globe2, 
  Shield, 
  Trash2, 
  Printer, 
  ChevronLeft, 
  X, 
  Star 
} from "lucide-react";
import { useUser, useAuth, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { doc, collection, query, where, setDoc, serverTimestamp, updateDoc, orderBy, deleteDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";

/**
 * High-Fidelity Visitor Certificate Component
 */
function InstitutionalCertificate({ visitor, onClose }: { visitor: any, onClose: () => void }) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = visitor.certifiedAt?.toDate 
    ? visitor.certifiedAt.toDate().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })
    : new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center p-4 md:p-10 animate-fade-in print:p-0 print:bg-white">
      <div className="absolute top-6 right-6 flex gap-4 print:hidden z-20">
        <Button onClick={handlePrint} className="bg-white text-black h-12 px-6 rounded-full font-black uppercase text-[10px] shadow-2xl">
          <Printer className="h-4 w-4 mr-2" /> Print Protocol
        </Button>
        <Button onClick={onClose} variant="ghost" className="text-white h-12 w-12 rounded-full bg-white/10 p-0 hover:bg-white/20 transition-all">
          <X className="h-6 w-6" />
        </Button>
      </div>

      <div 
        ref={printRef}
        className="w-full max-w-5xl aspect-[1.414/1] bg-[#1a1a1a] rounded-lg shadow-2xl relative overflow-hidden border-[12px] border-[#2a2a2a] print:rounded-none print:border-none print:shadow-none"
      >
        <div className="absolute -left-[10%] -top-[20%] w-[60%] h-[140%] bg-gradient-to-br from-[#d4af37] via-[#f9e27d] to-[#b8860b] rotate-[15deg] opacity-90 blur-[1px]" 
             style={{ clipPath: 'ellipse(50% 80% at 20% 50%)' }} />
        <div className="absolute -left-[8%] -top-[15%] w-[55%] h-[130%] bg-[#1a1a1a] rotate-[15deg]" 
             style={{ clipPath: 'ellipse(50% 80% at 20% 50%)' }} />
        <div className="absolute -left-[6%] -top-[10%] w-[50%] h-[120%] bg-gradient-to-br from-[#d4af37] via-[#f9e27d] to-[#b8860b] rotate-[15deg] opacity-40" 
             style={{ clipPath: 'ellipse(50% 80% at 20% 50%)' }} />

        <div className="absolute -right-[5%] top-0 w-[30%] h-[40%] bg-gradient-to-bl from-[#d4af37] via-[#f9e27d] to-[#b8860b] opacity-80" 
             style={{ clipPath: 'polygon(100% 0, 0 0, 100% 100%)' }} />
        <div className="absolute -right-[4%] top-0 w-[28%] h-[38%] bg-[#1a1a1a]" 
             style={{ clipPath: 'polygon(100% 0, 0 0, 100% 100%)' }} />

        <div className="absolute inset-8 border border-[#d4af37]/40 pointer-events-none" />

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-10 md:px-20 py-12 z-10">
          <div className="space-y-1 mb-8">
            <h1 className="text-4xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none italic">
              Certificate
            </h1>
            <h2 className="text-lg md:text-2xl font-bold text-[#d4af37] uppercase tracking-[0.4em] border-t border-[#d4af37]/30 pt-2">
              Of Certification
            </h2>
          </div>

          <div className="space-y-10 w-full">
            <p className="text-[#d4af37] font-black uppercase tracking-[0.3em] text-[8px] md:text-xs">
              Proudly Presented To
            </p>
            
            <h3 className="text-4xl md:text-7xl font-serif italic text-white drop-shadow-md py-4 border-b-2 border-[#d4af37]/20 max-w-2xl mx-auto truncate px-4">
              {visitor.fullName}
            </h3>

            <div className="max-w-xl mx-auto space-y-6">
              <p className="text-slate-400 text-[10px] md:text-sm leading-relaxed font-medium italic">
                In recognition of successful completion of the Institutional Orientation Protocol. 
                This citizen is now verified as a Certified Visitor for the 2026 Global Mandate cycle at 
                Growing In Faith Global Church, Lusaka Sector.
              </p>
            </div>
          </div>

          <div className="absolute bottom-8 md:bottom-16 left-8 md:left-16 right-8 md:right-16 flex items-end justify-between">
            <div className="relative group scale-75 md:scale-100">
              <div className="h-24 w-24 md:h-32 md:w-32 rounded-full bg-gradient-to-br from-[#d4af37] via-[#f9e27d] to-[#b8860b] p-0.5 md:p-1 shadow-2xl">
                <div className="h-full w-full rounded-full bg-[#1a1a1a] flex flex-col items-center justify-center border-2 md:border-4 border-[#d4af37]/30 relative">
                  <div className="flex gap-0.5 mb-1">
                    {[...Array(5)].map((_, i) => <Star key={i} className="h-1.5 w-1.5 md:h-2 md:w-2 fill-[#d4af37] text-[#d4af37]" />)}
                  </div>
                  <span className="text-[8px] md:text-[10px] font-black text-[#d4af37] uppercase leading-none">Best</span>
                  <span className="text-[8px] md:text-[10px] font-black text-white uppercase leading-none">Award</span>
                </div>
              </div>
            </div>

            <div className="text-right space-y-3 md:space-y-4">
              <div className="space-y-1">
                <div className="w-32 md:w-48 h-px bg-[#d4af37]/40 mb-2 ml-auto" />
                <p className="text-[#d4af37] font-black uppercase text-[6px] md:text-[8px] tracking-widest">Authorized Signature</p>
                <p className="text-white font-black italic text-[8px] md:text-[10px] uppercase">High Command • GIFGC</p>
              </div>
              <div className="space-y-1">
                <p className="text-slate-500 font-bold uppercase text-[6px] tracking-widest truncate max-w-[120px]">ID: {visitor.id}</p>
                <p className="text-slate-500 font-bold uppercase text-[6px] tracking-widest">Date: {formattedDate}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.02] pointer-events-none">
          <Shield className="h-[300px] md:h-[600px] w-[300px] md:w-[600px] text-white" />
        </div>
      </div>
    </div>
  );
}

function VisitorPortalCover({ src, className }: { src?: string, className?: string }) {
  const resolved = useResolvedMedia(src || "visitor-centre-hero");
  return (
    <div className={cn("absolute inset-0 z-0", className)}>
      <img 
        src={resolved || "https://picsum.photos/seed/visitor_centre/1200/400"} 
        alt="Portal Banner" 
        className="w-full h-full object-cover opacity-30" 
        data-ai-hint="church community"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b0e14]/60 to-[#0b0e14]" />
    </div>
  );
}

const PROVINCES = [
  "Central Province", "Copperbelt Province", "Eastern Province", "Luapula Province", 
  "Lusaka Province", "Muchinga Province", "Northern Province", "North-Western Province", 
  "Southern Province", "Western Province"
];

export default function VisitorPortal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [visitorType, setVisitorType] = useState<"LOCAL" | "INTERNATIONAL">("LOCAL");
  const [showCertificate, setShowCertificate] = useState(false);
  
  const [localForm, setLocalForm] = useState({
    fullName: "", gender: "male", dob: "", maritalStatus: "single", otherMaritalStatus: "",
    phoneNumber: "", email: "", fromLusaka: "yes", province: "Lusaka Province", town: "",
    firstTime: "yes", referral: "Social Media", otherReferral: "", reason: "Looking for a church home",
    otherReason: "", service: "Sunday Main Service", otherService: "", visitDate: "",
    needsTransport: "no", transportType: "Daily Service Transport", needsAccommodation: "no",
    accommodationOption: "Recommended Nearby Inn", nights: "1", checkIn: "", checkOut: "",
    givenLife: "yes", waterBaptized: "yes", attendingOther: "no", otherChurchName: "",
    interests: [] as string[], requestContact: "yes", prayerRequests: ""
  });

  const [intlForm, setIntlForm] = useState({
    fullName: "", preferredName: "", gender: "male", dob: "", nationality: "", countryOfResidence: "",
    passportNumber: "", email: "", phone: "", whatsapp: "", purpose: "Worship Visit",
    otherPurpose: "", arrivalDate: "", flightNumber: "", airline: "", arrivalTime: "",
    departureDate: "", airportPickup: "no", arrivalAirport: "Kenneth Kaunda International Airport (LUN)",
    needsAccommodation: "no", accommodationOption: "Recommended Hotel", guestsCount: "1",
    nights: "1", specialNeeds: "", isMinister: "no", ministryName: "", position: "",
    ministryCountry: "", willingToMinister: "By Invitation Only", ministryInterests: [] as string[],
    needsVisaLetter: "no", embassyLocation: "", needsTransport: "no", dietaryRestrictions: "",
    medicalConsiderations: "", previouslyVisited: "no", referral: "Social Media", otherReferral: "",
    prayerRequests: "", agreements: { accurate: false, consent: false, subjective: false },
    digitalSignature: "", signatureDate: new Date().toISOString().split('T')[0]
  });

  const appQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "visitor_applications"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: apps, isLoading: appsLoading } = useCollection(appQuery);
  const activeApp = apps?.[0];

  const landingSettingsRef = useMemoFirebase(() => doc(firestore, "settings", "landing"), [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);

  const curriculumQuery = useMemoFirebase(() => 
    query(collection(firestore, "visitor_curriculum"), orderBy("order", "asc")),
    [firestore]
  );
  const { data: curriculum, isLoading: curriculumLoading } = useCollection(curriculumQuery);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const handleApplyLocal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    try {
      const appId = `VA-L-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      await setDoc(doc(firestore, "visitor_applications", appId), {
        ...localForm,
        id: appId,
        userId: user.uid,
        type: "LOCAL",
        status: "PENDING",
        trainingProgress: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        visitDay: new Date(localForm.visitDate).toLocaleDateString('en-US', { weekday: 'long' })
      });
      toast({ title: "Local Dossier Dispatched" });
    } catch (e) {
      toast({ variant: "destructive", title: "Dispatch Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleApplyInternational = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!intlForm.agreements.accurate || !intlForm.agreements.consent) {
      toast({ variant: "destructive", title: "Agreement Required", description: "Please confirm accuracy and consent." });
      return;
    }
    setSubmitting(true);
    try {
      const appId = `VA-I-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      await setDoc(doc(firestore, "visitor_applications", appId), {
        ...intlForm,
        id: appId,
        userId: user.uid,
        type: "INTERNATIONAL",
        status: "PENDING",
        trainingProgress: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        visitDay: new Date(intlForm.arrivalDate).toLocaleDateString('en-US', { weekday: 'long' })
      });
      toast({ title: "International Protocol Active" });
    } catch (e) {
      toast({ variant: "destructive", title: "Dispatch Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdvanceTraining = async () => {
    if (!activeApp) return;
    if (!curriculum || curriculum.length === 0) {
      toast({ variant: "destructive", title: "Briefing Signal Missing" });
      return;
    }
    setSubmitting(true);
    try {
      const stepValue = 100 / curriculum.length;
      let newProgress = Math.round((activeApp.trainingProgress || 0) + stepValue);
      if (newProgress > 100) newProgress = 100;
      const isFinished = newProgress >= 100;
      await updateDoc(doc(firestore, "visitor_applications", activeApp.id), {
        trainingProgress: newProgress,
        status: isFinished ? "CERTIFIED" : "TRAINING",
        certifiedAt: isFinished ? serverTimestamp() : null,
        updatedAt: serverTimestamp()
      });
      toast({ title: isFinished ? "Certification Mastered" : "Signal Synchronized" });
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetApplication = async () => {
    if (!activeApp) return;
    setSubmitting(true);
    try {
      await deleteDoc(doc(firestore, "visitor_applications", activeApp.id));
      toast({ title: "Signal Reset" });
    } catch (e) {
      toast({ variant: "destructive", title: "Reset Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  if (appsLoading || curriculumLoading) return (
    <div className="p-32 text-center flex flex-col items-center gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase text-slate-400">Syncing Signal...</p>
    </div>
  );

  return (
    <div className="max-w-full mx-auto space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="relative rounded-[2.5rem] overflow-hidden bg-[#0b0e14] text-white p-8 md:p-12 shadow-2xl border-t-4 border-primary">
          <VisitorPortalCover src={landingSettings?.visitorHeroImageUrl} />
          <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <UserPlus className="h-4 w-4" />
              Visitor Command
            </div>
            <h2 className="text-3xl md:text-7xl font-black italic uppercase leading-none text-white break-words tracking-tighter">Visitor Portal</h2>
            <p className="text-slate-400 text-sm font-medium italic max-w-2xl leading-relaxed">
              Coordinate your visit to Growing In Faith Global Church through our institutional onboarding protocol.
            </p>
          </div>
        </div>
      </header>

      {!activeApp ? (
        <section className="px-2 pb-20 space-y-8">
          <Tabs value={visitorType} onValueChange={(v: any) => setVisitorType(v)} className="w-full">
            <TabsList className="bg-slate-100 p-1.5 rounded-[2rem] h-16 w-full flex mb-8 max-w-xl mx-auto shadow-inner">
              <TabsTrigger value="LOCAL" className="flex-1 rounded-[1.5rem] font-black uppercase italic text-[10px]">Local Connection</TabsTrigger>
              <TabsTrigger value="INTERNATIONAL" className="flex-1 rounded-[1.5rem] font-black uppercase italic text-[10px]">International</TabsTrigger>
            </TabsList>

            <TabsContent value="LOCAL" className="animate-fade-in">
              <Card className="rounded-[2rem] md:rounded-[3rem] border-none bg-white shadow-2xl overflow-hidden relative border border-slate-100">
                <CardHeader className="p-6 md:p-10 pb-6 bg-[#0b0e14] text-white">
                  <CardTitle className="text-2xl md:text-3xl font-black uppercase italic leading-none truncate">Local Visitor Form</CardTitle>
                  <CardDescription className="text-slate-400 font-bold uppercase text-[9px] tracking-widest mt-2">Section 1-6 Tactical Connection</CardDescription>
                </CardHeader>
                <CardContent className="p-6 md:p-10 space-y-12 md:space-y-16">
                  <form onSubmit={handleApplyLocal} className="space-y-12 md:space-y-16">
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-[10px] shrink-0">01</div>
                        <h3 className="text-lg md:text-xl font-black uppercase italic truncate">Personal Information</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Full Name</Label><Input required value={localForm.fullName} onChange={e => setLocalForm({...localForm, fullName: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Gender</Label>
                          <Select value={localForm.gender} onValueChange={v => setLocalForm({...localForm, gender: v})}>
                            <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="male" className="text-[10px] font-bold uppercase">MALE</SelectItem><SelectItem value="female" className="text-[10px] font-bold uppercase">FEMALE</SelectItem></SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Date of Birth</Label><Input type="date" required value={localForm.dob} onChange={e => setLocalForm({...localForm, dob: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Marital Status</Label>
                          <Select value={localForm.maritalStatus} onValueChange={v => setLocalForm({...localForm, maritalStatus: v})}>
                            <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent className="bg-white"><SelectItem value="single" className="text-[10px] font-bold uppercase">SINGLE</SelectItem><SelectItem value="married" className="text-[10px] font-bold uppercase">MARRIED</SelectItem><SelectItem value="engaged" className="text-[10px] font-bold uppercase">ENGAGED</SelectItem><SelectItem value="widowed" className="text-[10px] font-bold uppercase">WIDOWED</SelectItem></SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Phone (WhatsApp)</Label><Input required value={localForm.phoneNumber} onChange={e => setLocalForm({...localForm, phoneNumber: e.target.value})} className="h-12 rounded-xl" /></div>
                      </div>
                    </div>

                    <Button type="submit" disabled={submitting} className="w-full h-16 bg-[#0b0e14] text-white hover:bg-black rounded-2xl font-black uppercase text-xs shadow-2xl transition-all active:scale-95 px-4">
                      {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2 shrink-0" /> : <Zap className="h-5 w-5 text-primary mr-2 shrink-0" />}
                      <span className="truncate">Dispatch Local Dossier</span>
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="INTERNATIONAL" className="animate-fade-in">
              <Card className="rounded-[2rem] md:rounded-[3rem] border-none bg-white shadow-2xl overflow-hidden relative border border-slate-100">
                <CardHeader className="p-6 md:p-10 pb-6 bg-primary text-white">
                  <div className="flex items-center gap-3 mb-2">
                    <Globe2 className="h-6 w-6 text-white animate-pulse shrink-0" />
                    <span className="text-[9px] font-black uppercase tracking-[0.4em] opacity-80 truncate">Global Mobilization</span>
                  </div>
                  <CardTitle className="text-2xl md:text-3xl font-black uppercase italic leading-none truncate">International Registration</CardTitle>
                </CardHeader>

                <CardContent className="p-6 md:p-10 space-y-12 md:space-y-16">
                  <form onSubmit={handleApplyInternational} className="space-y-12 md:space-y-16">
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-[10px] shrink-0">01</div>
                        <h3 className="text-lg md:text-xl font-black uppercase italic truncate">Traveler Intelligence</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Full Legal Name (Passport)</Label><Input required value={intlForm.fullName} onChange={e => setIntlForm({...intlForm, fullName: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Nationality</Label><Input required value={intlForm.nationality} onChange={e => setIntlForm({...intlForm, nationality: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Expected Arrival</Label><Input type="date" required value={intlForm.arrivalDate} onChange={e => setIntlForm({...intlForm, arrivalDate: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Email Address</Label><Input type="email" required value={intlForm.email} onChange={e => setIntlForm({...intlForm, email: e.target.value})} className="h-12 rounded-xl" /></div>
                      </div>
                    </div>

                    <div className="space-y-8 bg-[#0b0e14] text-white p-6 md:p-8 rounded-[2rem] border border-white/5">
                      <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                        <Shield className="h-6 w-6 text-primary shrink-0" />
                        <h3 className="text-lg md:text-xl font-black uppercase italic truncate">Authorization & Consent</h3>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3"><Checkbox id="i-a1" checked={intlForm.agreements.accurate} onCheckedChange={v => setIntlForm({...intlForm, agreements: {...intlForm.agreements, accurate: !!v}})} className="border-white shrink-0" /><Label htmlFor="i-a1" className="text-[11px] md:text-xs font-medium italic opacity-80">I confirm that all travel coordinates provided are accurate.</Label></div>
                        <div className="flex items-center space-x-3"><Checkbox id="i-a2" checked={intlForm.agreements.consent} onCheckedChange={v => setIntlForm({...intlForm, agreements: {...intlForm.agreements, consent: !!v}})} className="border-white shrink-0" /><Label htmlFor="i-a2" className="text-[11px] md:text-xs font-medium italic opacity-80">I consent to secure contact regarding my institutional visit.</Label></div>
                      </div>
                    </div>

                    <Button type="submit" disabled={submitting} className="w-full h-16 bg-primary text-white hover:bg-black rounded-2xl font-black uppercase text-xs shadow-2xl transition-all px-4">
                      {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2 shrink-0" /> : <Globe2 className="h-5 w-5 text-white mr-2 shrink-0" />}
                      <span className="truncate">Dispatch International Registration</span>
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </section>
      ) : activeApp.status === "PENDING" ? (
        <section className="px-2 flex flex-col items-center gap-8 pb-32">
          <Card className="rounded-[2.5rem] md:rounded-[3rem] border-none bg-white shadow-xl p-8 md:p-12 text-center space-y-8 animate-pulse border-2 border-dashed border-primary/20 w-full max-w-2xl">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto shrink-0">
              <ShieldCheck className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl md:text-3xl font-black uppercase italic text-slate-900 leading-tight">Vetting Signal Active</h3>
              <p className="text-slate-500 text-sm font-medium italic max-w-md mx-auto leading-relaxed">
                "High Command is currently vetting your {activeApp.type} connection signal. This protocol ensures the integrity of our global guest roster."
              </p>
            </div>
            <Badge className="bg-primary text-white px-6 py-2 rounded-full font-black uppercase text-[10px] tracking-widest shadow-md">
              Status: HQ Verification Phase
            </Badge>
          </Card>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" className="text-red-500 font-black uppercase text-[9px] tracking-widest h-10 hover:bg-red-50 rounded-xl">Terminate Signal</Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-2xl font-black uppercase italic text-center">Terminate Signal?</AlertDialogTitle>
                <AlertDialogDescription className="text-slate-400 text-center pt-4 italic">"This will permanently remove your registration from the church grid."</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="pt-8 flex gap-4">
                <AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1 h-12 font-black uppercase text-[10px]">Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleResetApplication} className="bg-red-600 hover:bg-red-700 text-white rounded-full flex-1 h-12 font-black uppercase text-[10px]">Confirm Termination</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </section>
      ) : activeApp.status === "TRAINING" ? (
        <section className="px-2 space-y-10 pb-32">
          <Card className="rounded-[2.5rem] md:rounded-[3rem] border-none bg-white shadow-xl p-8 md:p-12 overflow-hidden relative border border-slate-100">
            <div className="absolute -right-4 -top-4 opacity-5 pointer-events-none"><BookOpen className="h-48 w-48" /></div>
            <div className="relative z-10 space-y-10">
              <div className="space-y-4">
                <Badge className="bg-primary/10 text-primary border-none px-4 py-1.5 font-black text-[9px] uppercase tracking-widest rounded-full">Orientation Mandate</Badge>
                <h3 className="text-3xl md:text-6xl font-black uppercase italic leading-[0.85] text-slate-900 tracking-tighter">Grid Briefing</h3>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  <span>Mantle Sync Progress</span>
                  <span className="text-primary">{activeApp.trainingProgress || 0}%</span>
                </div>
                <Progress value={activeApp.trainingProgress || 0} className="h-2 bg-slate-100" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(curriculum || []).map((module, mIdx) => {
                  const isCompleted = (activeApp.trainingProgress || 0) >= (mIdx + 1) * (100 / (curriculum?.length || 1));
                  return (
                    <div key={module.id} className={cn(
                      "p-5 rounded-2xl border transition-all flex items-center gap-4",
                      isCompleted ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-slate-50 border-slate-100 text-slate-400 opacity-60"
                    )}>
                      <div className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm",
                        isCompleted ? "bg-emerald-500 text-white" : "bg-slate-300 text-white"
                      )}>
                        {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : <BookOpen className="h-5 w-5" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] md:text-xs font-black uppercase italic block truncate leading-none">{module.title}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <Button onClick={handleAdvanceTraining} disabled={submitting} className="w-full h-16 bg-primary text-white font-black uppercase rounded-2xl shadow-xl text-xs tracking-widest px-4 transition-all hover:scale-[1.01] active:scale-95">
                {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2 shrink-0" /> : <Zap className="h-5 w-5 text-accent mr-2 shrink-0" />}
                <span className="truncate">Advance Protocol Segment</span>
              </Button>
            </div>
          </Card>
        </section>
      ) : (
        <section className="px-2 space-y-12 pb-40">
          <div className="flex flex-col items-center gap-10">
            <Card className="relative border-none bg-[#0b0e14] text-white overflow-hidden rounded-[2.5rem] shadow-2xl w-full max-w-md border-t-4 border-accent">
              <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-transparent pointer-events-none" />
              <CardHeader className="p-8 pb-4 border-b border-white/5 relative z-10 flex flex-row justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[8px] font-black tracking-[0.4em] text-primary uppercase">Authorization Pass</span>
                  <CardTitle className="text-xl font-black uppercase italic text-white leading-none">Certified Visitor</CardTitle>
                </div>
                <Badge className="bg-emerald-500 text-white border-none font-black text-[7px] px-2 py-1 uppercase tracking-widest rounded-full animate-pulse shadow-lg shadow-emerald-500/20">VERIFIED</Badge>
              </CardHeader>
              <CardContent className="p-10 space-y-10 relative z-10 text-center">
                <Avatar className="h-32 w-32 md:h-40 md:w-40 rounded-[2.5rem] ring-4 ring-primary/20 mx-auto shadow-2xl overflow-hidden border-4 border-white/5">
                  <AvatarFallback className="bg-primary text-4xl font-black italic">{(activeApp?.fullName || "V")[0]}</AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <h3 className="text-2xl md:text-3xl font-black uppercase italic text-white truncate px-2 leading-none">{activeApp?.fullName}</h3>
                  <p className="text-[10px] font-bold text-primary uppercase tracking-[0.3em]">{activeApp?.type} AMBASSADOR</p>
                </div>
                <div className="pt-8 border-t border-white/5 w-full flex flex-col items-center gap-6">
                  <div className="p-5 bg-white rounded-[2rem] shadow-xl"><QrCode className="h-20 w-20 text-black" strokeWidth={1.5} /></div>
                  <div className="text-[7px] md:text-[8px] font-black text-slate-500 uppercase tracking-[0.5em] truncate w-full px-4 text-center">SIGNAL ID: {activeApp?.id}</div>
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col w-full max-w-md gap-4 px-4">
              <Button 
                variant="outline" 
                className="w-full h-14 rounded-2xl text-[10px] font-black uppercase border-2 gap-3 tracking-widest shadow-xl bg-white hover:bg-slate-50 border-slate-100" 
                onClick={() => setShowCertificate(true)}
              >
                <FileText className="h-4 w-4 shrink-0 text-primary" /> <span className="truncate">Download Official Dossier</span>
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" className="w-full text-red-500 font-black uppercase text-[9px] tracking-widest h-10 hover:bg-red-50 rounded-xl transition-colors">Terminate Pass</Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10 shadow-2xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-2xl font-black uppercase italic text-center">Terminate Protocol?</AlertDialogTitle>
                    <AlertDialogDescription className="text-slate-400 text-center pt-4 italic leading-relaxed">
                      "This will permanently clear your certification status and remove your dossier from the active grid."
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter className="pt-10 flex gap-4">
                    <AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1 h-12 font-black uppercase text-[10px]">Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleResetApplication} className="bg-red-600 hover:bg-red-700 text-white rounded-full flex-1 h-12 font-black uppercase text-[10px] shadow-xl shadow-red-600/20">Clear Record</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </section>
      )}

      {activeApp && showCertificate && <InstitutionalCertificate visitor={activeApp} onClose={() => setShowCertificate(false)} />}

      <AlertDialog>
        <AlertDialogTrigger asChild>
           <div className="hidden">Trigger</div>
        </AlertDialogTrigger>
        <AlertDialogContent>
           <AlertDialogHeader>
              <AlertDialogTitle>Back to Dashboard</AlertDialogTitle>
              <AlertDialogDescription>Return to the main dashboard.</AlertDialogDescription>
           </AlertDialogHeader>
           <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => router.push('/dashboard')}>Back to Dashboard</AlertDialogAction>
           </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
