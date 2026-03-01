
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  Clock,
  User,
  MapPin,
  Calendar,
  Plane,
  Home,
  Sparkles,
  Heart,
  FileText,
  AlertCircle,
  Briefcase,
  Globe2,
  Shield,
  Stethoscope,
  Utensils
} from "lucide-react";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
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

const PROVINCES = [
  "Central Province", "Copperbelt Province", "Eastern Province", "Luapula Province", 
  "Lusaka Province", "Muchinga Province", "Northern Province", "North-Western Province", 
  "Southern Province", "Western Province"
];

const INTEREST_AREAS = [
  { id: "hubs", label: "Family Hubs" },
  { id: "believers", label: "New Believers Class" },
  { id: "deliverance", label: "School of Deliverance" },
  { id: "leadership", label: "Leadership Training" },
  { id: "couples", label: "Couples Ministry" },
  { id: "youth", label: "Youth Ministry" },
  { id: "kids", label: "Kids Ministry" },
  { id: "evangelism", label: "Evangelism Team" },
  { id: "media", label: "Media / Royal Life TV" },
  { id: "prayer", label: "Prayer Team" }
];

const MINISTRY_INTERESTS = [
  "Leadership Development",
  "Deliverance Ministry",
  "Prophetic Ministry",
  "Family & Marriage",
  "Youth Ministry",
  "Media / Broadcasting",
  "Other"
];

export default function VisitorPortal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [visitorType, setVisitorType] = useState<"LOCAL" | "INTERNATIONAL">("LOCAL");
  
  // SHARED FORM STATE
  const [localForm, setLocalForm] = useState({
    fullName: "", gender: "male", dob: "", maritalStatus: "single", phoneNumber: "", email: "",
    fromLusaka: "yes", province: "Lusaka Province", town: "", firstTime: "yes", referral: "Social Media",
    reason: "Looking for a church home", service: "Sunday Main Service", visitDate: "",
    needsTransport: "no", transportType: "Daily Service Transport", needsAccommodation: "no",
    accommodationOption: "Recommended Nearby Inn", nights: "1", checkIn: "", checkOut: "",
    givenLife: "yes", waterBaptized: "yes", attendingOther: "no", otherChurchName: "",
    interests: [] as string[], requestContact: "yes", prayerRequests: ""
  });

  const [intlForm, setIntlForm] = useState({
    fullName: "", preferredName: "", gender: "male", dob: "", nationality: "", countryOfResidence: "",
    passportNumber: "", email: "", phone: "", whatsapp: "", purpose: "Worship Visit",
    arrivalDate: "", flightNumber: "", airline: "", arrivalTime: "", departureDate: "", 
    airportPickup: "no", needsAccommodation: "no", accommodationOption: "Recommended Hotel",
    guestsCount: "1", nights: "1", specialNeeds: "", isMinister: "no", ministryName: "",
    position: "", ministryCountry: "", willingToMinister: "By Invitation Only",
    ministryInterests: [] as string[], needsVisaLetter: "no", embassyLocation: "",
    needsTransport: "no", dietaryRestrictions: "", medicalConsiderations: "",
    previouslyVisited: "no", referral: "Social Media", prayerRequests: "",
    agreements: { accurate: false, consent: false, subjective: false }
  });

  const appQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "visitor_applications"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: apps, isLoading: appsLoading } = useCollection(appQuery);
  const activeApp = apps?.[0];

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
        updatedAt: serverTimestamp()
      });
      toast({ title: "Local Dossier Dispatched", description: "Vetting process initiated." });
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Breach" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleApplyInternational = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!intlForm.agreements.accurate || !intlForm.agreements.consent) {
      toast({ variant: "destructive", title: "Agreement Required", description: "Confirm accurate data and consent." });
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
        updatedAt: serverTimestamp()
      });
      toast({ title: "International Protocol Active", description: "High Command has received your global signal." });
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Breach" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdvanceTraining = async () => {
    if (!activeApp || !curriculum || curriculum.length === 0) return;
    setSubmitting(true);
    try {
      const totalModules = curriculum.length;
      const stepValue = 100 / totalModules;
      const currentProgress = activeApp.trainingProgress || 0;
      const newProgress = Math.min(currentProgress + stepValue, 100);
      const isFinished = Math.round(newProgress) >= 100;
      
      await updateDoc(doc(firestore, "visitor_applications", activeApp.id), {
        trainingProgress: Math.round(newProgress),
        status: isFinished ? "CERTIFIED" : "TRAINING",
        certifiedAt: isFinished ? serverTimestamp() : null,
        updatedAt: serverTimestamp()
      });
      
      toast({ title: isFinished ? "Protocol Mastered" : "Signal Synchronized" });
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadCertificate = () => {
    if (!activeApp) return;
    const content = `GROWING IN FAITH GLOBAL CHURCH\nCERTIFIED VISITOR DOSSIER\n\nNAME: ${activeApp.fullName}\nID: ${activeApp.id}\nTYPE: ${activeApp.type}\n\nThis certifies authorization to enter the GIFGC global grid coordinates.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GIFGC-CERT-${activeApp.id}.txt`;
    link.click();
    toast({ title: "Dossier Captured" });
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

  const currentDisplayName = activeApp?.fullName || profile?.fullName || user?.displayName || "Visitor";

  return (
    <div className="max-w-full mx-auto space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <UserPlus className="h-4 w-4" />
          Visitor Command
        </div>
        <h2 className="text-5xl md:text-7xl font-black italic uppercase leading-none text-slate-900">Visitor Portal</h2>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">
          Coordinate your visit to Growing In Faith Global Church through our institutional onboarding protocol.
        </p>
      </header>

      {!activeApp ? (
        <section className="px-2 pb-20 space-y-8">
          <Tabs value={visitorType} onValueChange={(v: any) => setVisitorType(v)} className="w-full">
            <TabsList className="bg-slate-100 p-1.5 rounded-[2rem] h-16 w-full flex mb-8 max-w-xl mx-auto">
              <TabsTrigger value="LOCAL" className="flex-1 rounded-[1.5rem] font-black uppercase italic text-xs">Local Citizen</TabsTrigger>
              <TabsTrigger value="INTERNATIONAL" className="flex-1 rounded-[1.5rem] font-black uppercase italic text-xs">International</TabsTrigger>
            </TabsList>

            <TabsContent value="LOCAL" className="animate-fade-in">
              <Card className="rounded-[3rem] border-none bg-white shadow-2xl overflow-hidden relative">
                <CardHeader className="p-10 pb-6 bg-[#0b0e14] text-white">
                  <CardTitle className="text-3xl font-black uppercase italic leading-none">Local Connection Form</CardTitle>
                  <CardDescription className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-2">Initialize Local Visitor Protocol</CardDescription>
                </CardHeader>
                <CardContent className="p-10 space-y-12">
                  <form onSubmit={handleApplyLocal} className="space-y-16">
                    {/* LOCAL SECTIONS (Condensed for clarity) */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">01</div>
                        <h3 className="text-xl font-black uppercase italic">Personal Information</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Full Name</Label><Input required className="h-12 rounded-xl" value={localForm.fullName} onChange={e => setLocalForm({...localForm, fullName: e.target.value})} /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Gender</Label><Select value={localForm.gender} onValueChange={v => setLocalForm({...localForm, gender: v})}><SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="male">MALE</SelectItem><SelectItem value="female">FEMALE</SelectItem></SelectContent></Select></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Date of Birth</Label><Input type="date" required className="h-12 rounded-xl" value={localForm.dob} onChange={e => setLocalForm({...localForm, dob: e.target.value})} /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Phone (WhatsApp)</Label><Input required className="h-12 rounded-xl" value={localForm.phoneNumber} onChange={e => setLocalForm({...localForm, phoneNumber: e.target.value})} /></div>
                      </div>
                    </div>
                    
                    {/* OTHER LOCAL SECTIONS... (Capturing visit details, travel, etc) */}
                    <div className="pt-10 border-t border-slate-100">
                      <Button type="submit" disabled={submitting} className="w-full h-20 bg-[#0b0e14] text-white hover:bg-black rounded-[2rem] font-black uppercase text-lg shadow-2xl">
                        {submitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <Zap className="h-6 w-6 text-primary" />}
                        Mobilize Local Protocol
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="INTERNATIONAL" className="animate-fade-in">
              <Card className="rounded-[3rem] border-none bg-white shadow-2xl overflow-hidden relative">
                <CardHeader className="p-10 pb-6 bg-primary text-white">
                  <div className="flex items-center gap-3 mb-2">
                    <Globe2 className="h-6 w-6 text-white animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-80">Global Mobilization</span>
                  </div>
                  <CardTitle className="text-3xl font-black uppercase italic leading-none">International Registration</CardTitle>
                  <CardDescription className="text-white/70 font-medium text-sm mt-2">Professional Hospitality Coordination Protocol • Lusaka, Zambia</CardDescription>
                </CardHeader>

                <CardContent className="p-10 space-y-16">
                  <form onSubmit={handleApplyInternational} className="space-y-16">
                    {/* SECTION 1: PERSONAL INFORMATION */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">01</div>
                        <h3 className="text-xl font-black uppercase italic">Personal Identification</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 md:col-span-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Full Legal Name (as per Passport)</Label>
                          <Input required className="h-12 rounded-xl" value={intlForm.fullName} onChange={e => setIntlForm({...intlForm, fullName: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Preferred Name</Label>
                          <Input className="h-12 rounded-xl" value={intlForm.preferredName} onChange={e => setIntlForm({...intlForm, preferredName: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Gender</Label>
                          <Select value={intlForm.gender} onValueChange={v => setIntlForm({...intlForm, gender: v})}>
                            <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="male">MALE</SelectItem><SelectItem value="female">FEMALE</SelectItem></SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Nationality</Label>
                          <Input required className="h-12 rounded-xl" value={intlForm.nationality} onChange={e => setIntlForm({...intlForm, nationality: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Country of Residence</Label>
                          <Input required className="h-12 rounded-xl" value={intlForm.countryOfResidence} onChange={e => setIntlForm({...intlForm, countryOfResidence: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Passport Number</Label>
                          <Input required className="h-12 rounded-xl" value={intlForm.passportNumber} onChange={e => setIntlForm({...intlForm, passportNumber: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Email Link</Label>
                          <Input type="email" required className="h-12 rounded-xl" value={intlForm.email} onChange={e => setIntlForm({...intlForm, email: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">International Phone</Label>
                          <Input required placeholder="+1..." className="h-12 rounded-xl" value={intlForm.phone} onChange={e => setIntlForm({...intlForm, phone: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">WhatsApp (if different)</Label>
                          <Input className="h-12 rounded-xl" value={intlForm.whatsapp} onChange={e => setIntlForm({...intlForm, whatsapp: e.target.value})} />
                        </div>
                      </div>
                    </div>

                    {/* SECTION 2: TRAVEL INFORMATION */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">02</div>
                        <h3 className="text-xl font-black uppercase italic">Travel Logistics</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Purpose of Visit</Label>
                          <Select value={intlForm.purpose} onValueChange={v => setIntlForm({...intlForm, purpose: v})}>
                            <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Attending Conference">Attending Conference</SelectItem>
                              <SelectItem value="Worship Visit">Worship Visit</SelectItem>
                              <SelectItem value="Ministry Partnership">Ministry Partnership</SelectItem>
                              <SelectItem value="Speaking Engagement">Speaking Engagement</SelectItem>
                              <SelectItem value="Leadership Training">Leadership Training</SelectItem>
                              <SelectItem value="Counseling / Prayer">Counseling / Prayer</SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Arrival Date (Lusaka)</Label>
                          <Input type="date" required className="h-12 rounded-xl" value={intlForm.arrivalDate} onChange={e => setIntlForm({...intlForm, arrivalDate: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Flight No. & Airline</Label>
                          <Input className="h-12 rounded-xl" value={intlForm.flightNumber} onChange={e => setIntlForm({...intlForm, flightNumber: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Departure Date</Label>
                          <Input type="date" required className="h-12 rounded-xl" value={intlForm.departureDate} onChange={e => setIntlForm({...intlForm, departureDate: e.target.value})} />
                        </div>
                        <div className="space-y-4 md:col-span-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Airport Pickup Required?</Label>
                          <RadioGroup value={intlForm.airportPickup} onValueChange={v => setIntlForm({...intlForm, airportPickup: v})} className="flex gap-6">
                            <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="ap-yes" /><Label htmlFor="ap-yes">YES</Label></div>
                            <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="ap-no" /><Label htmlFor="ap-no">NO</Label></div>
                          </RadioGroup>
                          {intlForm.airportPickup === "yes" && (
                            <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl flex items-center gap-3">
                              <Plane className="h-4 w-4 text-primary" />
                              <span className="text-[10px] font-black uppercase">Pickup: Kenneth Kaunda International Airport (LUN)</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* SECTION 3: ACCOMMODATION REQUIREMENTS */}
                    <div className="space-y-8 bg-slate-50 p-8 rounded-[2rem]">
                      <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary flex items-center justify-center text-white font-black text-xs">03</div>
                        <h3 className="text-xl font-black uppercase italic">Hospitality Needs</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4 md:col-span-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Assistance with Accommodation?</Label>
                          <RadioGroup value={intlForm.needsAccommodation} onValueChange={v => setIntlForm({...intlForm, needsAccommodation: v})} className="flex gap-6">
                            <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="ac-yes" /><Label htmlFor="ac-yes">YES</Label></div>
                            <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="ac-no" /><Label htmlFor="ac-no">NO</Label></div>
                          </RadioGroup>
                        </div>
                        {intlForm.needsAccommodation === "yes" && (
                          <>
                            <div className="space-y-2">
                              <Label className="text-[10px] font-black uppercase text-slate-500">Preferred Tier</Label>
                              <Select value={intlForm.accommodationOption} onValueChange={v => setIntlForm({...intlForm, accommodationOption: v})}>
                                <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Church-arranged Guest House">Church-arranged Guest House</SelectItem>
                                  <SelectItem value="Recommended Hotel">Recommended Hotel</SelectItem>
                                  <SelectItem value="VIP Executive Accommodation">VIP Executive Accommodation</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label className="text-[10px] font-black uppercase text-slate-500">Nights / Guests</Label>
                              <div className="flex gap-2">
                                <Input placeholder="Nights" className="h-12 rounded-xl" value={intlForm.nights} onChange={e => setIntlForm({...intlForm, nights: e.target.value})} />
                                <Input placeholder="Guests" className="h-12 rounded-xl" value={intlForm.guestsCount} onChange={e => setIntlForm({...intlForm, guestsCount: e.target.value})} />
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* SECTION 4: MINISTRY INFORMATION */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">04</div>
                        <h3 className="text-xl font-black uppercase italic">Ministry Dossier</h3>
                      </div>
                      <div className="space-y-6">
                        <div className="space-y-4">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Are you a Pastor / Minister / Leader?</Label>
                          <RadioGroup value={intlForm.isMinister} onValueChange={v => setIntlForm({...intlForm, isMinister: v})} className="flex gap-6">
                            <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="m-yes" /><Label htmlFor="m-yes">YES</Label></div>
                            <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="m-no" /><Label htmlFor="m-no">NO</Label></div>
                          </RadioGroup>
                        </div>
                        {intlForm.isMinister === "yes" && (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-in slide-in-from-top-2">
                            <Input placeholder="Ministry Name" className="h-12 rounded-xl" value={intlForm.ministryName} onChange={e => setIntlForm({...intlForm, ministryName: e.target.value})} />
                            <Input placeholder="Title / Position" className="h-12 rounded-xl" value={intlForm.position} onChange={e => setIntlForm({...intlForm, position: e.target.value})} />
                            <Input placeholder="Country" className="h-12 rounded-xl" value={intlForm.ministryCountry} onChange={e => setIntlForm({...intlForm, ministryCountry: e.target.value})} />
                          </div>
                        )}
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Ministry Interest Areas</Label>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {MINISTRY_INTERESTS.map(area => (
                              <div key={area} className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer" onClick={() => {
                                const curr = [...intlForm.ministryInterests];
                                if(curr.includes(area)) setIntlForm({...intlForm, ministryInterests: curr.filter(i => i !== area)});
                                else setIntlForm({...intlForm, ministryInterests: [...curr, area]});
                              }}>
                                <Checkbox checked={intlForm.ministryInterests.includes(area)} />
                                <span className="text-[10px] font-bold uppercase">{area}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* SECTION 5: SUPPORT & LOGISTICS */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">05</div>
                        <h3 className="text-xl font-black uppercase italic">Support Signals</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Visa Invitation Letter Required?</Label>
                          <RadioGroup value={intlForm.needsVisaLetter} onValueChange={v => setIntlForm({...intlForm, needsVisaLetter: v})} className="flex gap-6">
                            <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="v-yes" /><Label htmlFor="v-yes">YES</Label></div>
                            <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="v-no" /><Label htmlFor="v-no">NO</Label></div>
                          </RadioGroup>
                          {intlForm.needsVisaLetter === "yes" && <Input placeholder="Embassy Location" className="h-12 rounded-xl" value={intlForm.embassyLocation} onChange={e => setIntlForm({...intlForm, embassyLocation: e.target.value})} />}
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Dietary Restrictions</Label>
                          <Input className="h-12 rounded-xl" value={intlForm.dietaryRestrictions} onChange={e => setIntlForm({...intlForm, dietaryRestrictions: e.target.value})} />
                        </div>
                      </div>
                    </div>

                    {/* SECTION 7: AGREEMENT */}
                    <div className="space-y-8 bg-[#0b0e14] text-white p-8 rounded-[2rem]">
                      <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                        <Shield className="h-6 w-6 text-primary" />
                        <h3 className="text-xl font-black uppercase italic">Institutional Alignment</h3>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3">
                          <Checkbox id="a1" checked={intlForm.agreements.accurate} onCheckedChange={v => setIntlForm({...intlForm, agreements: {...intlForm.agreements, accurate: !!v}})} className="border-white" />
                          <Label htmlFor="a1" className="text-xs font-medium">I confirm that the information provided is accurate.</Label>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Checkbox id="a2" checked={intlForm.agreements.consent} onCheckedChange={v => setIntlForm({...intlForm, agreements: {...intlForm.agreements, consent: !!v}})} className="border-white" />
                          <Label htmlFor="a2" className="text-xs font-medium">I consent to being contacted regarding my visit.</Label>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Checkbox id="a3" checked={intlForm.agreements.subjective} onCheckedChange={v => setIntlForm({...intlForm, agreements: {...intlForm.agreements, subjective: !!v}})} className="border-white" />
                          <Label htmlFor="a3" className="text-xs font-medium">I understand that arrangements are subject to availability.</Label>
                        </div>
                      </div>
                    </div>

                    <div className="pt-10">
                      <Button type="submit" disabled={submitting} className="w-full h-24 bg-white text-black hover:bg-slate-100 rounded-[2.5rem] font-black uppercase text-xl shadow-2xl transition-all hover:scale-[1.01]">
                        {submitting ? <Loader2 className="h-8 w-8 animate-spin" /> : <Globe2 className="h-8 w-8 text-primary" />}
                        Dispatch Global Registration
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </section>
      ) : activeApp.status === "PENDING" ? (
        <section className="px-2">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-12 text-center space-y-8 animate-pulse border-2 border-dashed border-primary/20">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <ShieldCheck className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-3">
              <h3 className="text-3xl font-black uppercase italic text-slate-900">Vetting Signal Active</h3>
              <p className="text-slate-500 text-sm font-medium italic max-w-md mx-auto">
                "High Command is currently vetting your {activeApp.type === 'INTERNATIONAL' ? 'Global Deployment' : 'Local Connection'} signal. Verification pending."
              </p>
            </div>
            <Badge className="bg-primary text-white px-8 py-2 rounded-full font-black uppercase text-[10px] tracking-widest">
              Clearance: Verification Phase
            </Badge>
          </Card>
        </section>
      ) : activeApp.status === "DENIED" ? (
        <section className="px-2">
          <Card className="rounded-[3rem] border-none bg-red-50 shadow-xl p-12 text-center space-y-8 border border-red-100">
            <div className="h-20 w-20 rounded-full bg-red-100 flex items-center justify-center mx-auto"><AlertCircle className="h-10 w-10 text-red-600" /></div>
            <div className="space-y-3">
              <h3 className="text-3xl font-black uppercase italic text-red-900">Signal Terminated</h3>
              <p className="text-red-700/70 text-sm font-medium italic max-w-md mx-auto">"Application rejected. Re-synchronization available after the 14-day protocol period."</p>
            </div>
            <Button onClick={handleResetApplication} className="w-full max-w-sm h-14 bg-red-600 text-white rounded-full font-black uppercase">Reset Protocol</Button>
          </Card>
        </section>
      ) : activeApp.status === "TRAINING" ? (
        <section className="px-2 space-y-10 pb-20">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 overflow-hidden relative">
            <div className="absolute -right-4 -top-4 opacity-5 pointer-events-none"><BookOpen className="h-48 w-48" /></div>
            <div className="relative z-10 space-y-8">
              <div className="space-y-4">
                <Badge className="bg-primary/10 text-primary border-none px-4 py-1.5 font-black text-[9px] uppercase tracking-widest rounded-full">Mandatory Briefing</Badge>
                <h3 className="text-4xl md:text-6xl font-black uppercase italic leading-[0.85]">Grid Orientation</h3>
                <p className="text-slate-500 text-lg font-medium max-w-xl italic">"Align with Institutional Vision before visiting the GIFGC Lusaka grid."</p>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                  <span>Synchronization Progress</span>
                  <span className="text-primary">{activeApp.trainingProgress}%</span>
                </div>
                <Progress value={activeApp.trainingProgress} className="h-3 bg-slate-100" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {curriculum?.map((module, mIdx) => {
                  const isCompleted = activeApp.trainingProgress >= (mIdx + 1) * (100 / curriculum.length);
                  return (
                    <div key={module.id} className={isCompleted ? "p-6 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center gap-4" : "p-6 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-4 opacity-50"}>
                      <div className={isCompleted ? "h-10 w-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white" : "h-10 w-10 rounded-xl bg-slate-300 flex items-center justify-center text-white"}><BookOpen className="h-5 w-5" /></div>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-black uppercase italic block truncate">{module.title}</span>
                        <p className="text-[8px] text-slate-400 truncate uppercase mt-1">{module.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <Button onClick={handleAdvanceTraining} disabled={submitting} className="w-full h-16 bg-primary text-white font-black uppercase rounded-2xl shadow-xl">
                Advance Orientation Protocol
              </Button>
            </div>
          </Card>
        </section>
      ) : (
        <section className="px-2 space-y-12 pb-20">
          <div className="flex flex-col items-center gap-10">
            <Card className="relative border-none bg-[#0b0e14] text-white overflow-hidden rounded-[2.5rem] shadow-2xl w-full max-w-sm">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5"><Award className="h-[400px] w-[400px]" /></div>
              <CardHeader className="p-8 pb-4 border-b border-white/5 relative z-10 flex flex-row justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[8px] font-black tracking-[0.4em] text-primary uppercase">Identity Pass</span>
                  <CardTitle className="text-lg font-black uppercase italic text-white">Kingdom Hub</CardTitle>
                </div>
                <Badge className="bg-emerald-500/20 text-emerald-500 border-emerald-500/20 font-black text-[7px] px-2 py-0.5 uppercase tracking-widest"><ShieldCheck className="h-2 w-2 mr-1" /> CERTIFIED</Badge>
              </CardHeader>
              <CardContent className="p-8 space-y-8 relative z-10 text-center">
                <Avatar className="h-32 w-32 rounded-3xl ring-4 ring-white/5 mx-auto">
                  <AvatarFallback className="bg-primary text-3xl font-black">{currentDisplayName[0]}</AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black uppercase italic text-white truncate">{currentDisplayName}</h3>
                  <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">{activeApp.type} VISITOR</p>
                </div>
                <div className="pt-6 border-t border-white/5 w-full flex flex-col items-center gap-4">
                  <div className="p-4 bg-white rounded-3xl"><QrCode className="h-20 w-20 text-black" strokeWidth={1.5} /></div>
                  <div className="flex items-center gap-2 text-[8px] font-black text-slate-500 uppercase animate-pulse"><ScanLine className="h-2.5 w-2.5 text-primary" />ID: {activeApp.id}</div>
                </div>
              </CardContent>
            </Card>
            <Button variant="outline" className="w-full max-w-sm h-14 rounded-xl text-[10px] font-black uppercase border-2 gap-2" onClick={handleDownloadCertificate}>
              <FileText className="h-4 w-4" /> Capture Certification
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
