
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
  Trash2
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
        updatedAt: serverTimestamp()
      });
      toast({ title: "International Protocol Active" });
    } catch (e) {
      toast({ variant: "destructive", title: "Dispatch Failed" });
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
      
      toast({ title: isFinished ? "Certification Mastered" : "Signal Synchronized" });
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadCertificate = () => {
    if (!activeApp) return;
    const content = `GROWING IN FAITH GLOBAL CHURCH\nCERTIFIED VISITOR DOSSIER\n\nNAME: ${activeApp.fullName}\nID: ${activeApp.id}\nTYPE: ${activeApp.type}\nVERIFIED: ${new Date().toLocaleDateString()}\n\nInstitutional Authorization granted for 2026 Mandate Cycle.`;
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
              <TabsTrigger value="LOCAL" className="flex-1 rounded-[1.5rem] font-black uppercase italic text-xs">Local Connection</TabsTrigger>
              <TabsTrigger value="INTERNATIONAL" className="flex-1 rounded-[1.5rem] font-black uppercase italic text-xs">International</TabsTrigger>
            </TabsList>

            <TabsContent value="LOCAL" className="animate-fade-in">
              <Card className="rounded-[3rem] border-none bg-white shadow-2xl overflow-hidden relative">
                <CardHeader className="p-10 pb-6 bg-[#0b0e14] text-white">
                  <CardTitle className="text-3xl font-black uppercase italic leading-none">Local Visitor Form</CardTitle>
                  <CardDescription className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-2">Section 1-6 Tactical Connection</CardDescription>
                </CardHeader>
                <CardContent className="p-10 space-y-16">
                  <form onSubmit={handleApplyLocal} className="space-y-16">
                    {/* SECTION 1: PERSONAL */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">01</div>
                        <h3 className="text-xl font-black uppercase italic">Personal Information</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 md:col-span-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Full Name</Label><Input required value={localForm.fullName} onChange={e => setLocalForm({...localForm, fullName: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Gender</Label>
                          <Select value={localForm.gender} onValueChange={v => setLocalForm({...localForm, gender: v})}>
                            <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="male">MALE</SelectItem><SelectItem value="female">FEMALE</SelectItem></SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Date of Birth</Label><Input type="date" required value={localForm.dob} onChange={e => setLocalForm({...localForm, dob: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Marital Status</Label>
                          <Select value={localForm.maritalStatus} onValueChange={v => setLocalForm({...localForm, maritalStatus: v})}>
                            <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="single">SINGLE</SelectItem><SelectItem value="married">MARRIED</SelectItem><SelectItem value="engaged">ENGAGED</SelectItem><SelectItem value="widowed">WIDOWED</SelectItem><SelectItem value="other">OTHER</SelectItem></SelectContent>
                          </Select>
                        </div>
                        {localForm.maritalStatus === "other" && (
                          <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Specify Status</Label><Input value={localForm.otherMaritalStatus} onChange={e => setLocalForm({...localForm, otherMaritalStatus: e.target.value})} className="h-12 rounded-xl" /></div>
                        )}
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Phone (WhatsApp)</Label><Input required value={localForm.phoneNumber} onChange={e => setLocalForm({...localForm, phoneNumber: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Email Address</Label><Input type="email" value={localForm.email} onChange={e => setLocalForm({...localForm, email: e.target.value})} className="h-12 rounded-xl" /></div>
                      </div>
                    </div>

                    {/* SECTION 2: LOCATION */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">02</div>
                        <h3 className="text-xl font-black uppercase italic">Location Details</h3>
                      </div>
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black text-slate-500 uppercase">Visiting from within Lusaka?</Label>
                          <RadioGroup value={localForm.fromLusaka} onValueChange={v => setLocalForm({...localForm, fromLusaka: v})} className="flex gap-6">
                            <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="l-yes" /><Label htmlFor="l-yes">YES</Label></div>
                            <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="l-no" /><Label htmlFor="l-no">NO</Label></div>
                          </RadioGroup>
                        </div>
                        {localForm.fromLusaka === "no" && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Select Province</Label>
                              <Select value={localForm.province} onValueChange={v => setLocalForm({...localForm, province: v})}>
                                <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                                <SelectContent>{PROVINCES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Town / District</Label><Input value={localForm.town} onChange={e => setLocalForm({...localForm, town: e.target.value})} className="h-12 rounded-xl" /></div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* SECTION 3: VISIT */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">03</div>
                        <h3 className="text-xl font-black uppercase italic">Visit Details</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">First Time Visiting?</Label>
                          <RadioGroup value={localForm.firstTime} onValueChange={v => setLocalForm({...localForm, firstTime: v})} className="flex gap-6">
                            <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="ft-yes" /><Label htmlFor="firstTime">YES</Label></div>
                            <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="ft-no" /><Label htmlFor="firstTime">NO</Label></div>
                          </RadioGroup>
                        </div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">How did you hear about us?</Label>
                          <Select value={localForm.referral} onValueChange={v => setLocalForm({...localForm, referral: v})}>
                            <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="Friend / Family">FRIEND / FAMILY</SelectItem><SelectItem value="Social Media">SOCIAL MEDIA</SelectItem><SelectItem value="Royal Life TV">ROYAL LIFE TV</SelectItem><SelectItem value="Website">WEBSITE</SelectItem><SelectItem value="Outreach">OUTREACH</SelectItem><SelectItem value="Other">OTHER</SelectItem></SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Main Reason for Visiting</Label>
                          <Select value={localForm.reason} onValueChange={v => setLocalForm({...localForm, reason: v})}>
                            <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="Looking for a church home">LOOKING FOR A HOME</SelectItem><SelectItem value="Invited">INVITED</SelectItem><SelectItem value="Conference">CONFERENCE</SelectItem><SelectItem value="Prayer / Counseling">PRAYER / COUNSELING</SelectItem><SelectItem value="Other">OTHER</SelectItem></SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Service Attending</Label>
                          <Select value={localForm.service} onValueChange={v => setLocalForm({...localForm, service: v})}>
                            <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="Sunday Main Service">SUNDAY MAIN</SelectItem><SelectItem value="Midweek Service">MIDWEEK</SelectItem><SelectItem value="Couples Service">COUPLES</SelectItem><SelectItem value="Youth Service">YOUTH</SelectItem><SelectItem value="Other">OTHER</SelectItem></SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Expected Visit Date</Label><Input type="date" required value={localForm.visitDate} onChange={e => setLocalForm({...localForm, visitDate: e.target.value})} className="h-12 rounded-xl" /></div>
                      </div>
                    </div>

                    {/* SECTION 4: SUPPORT */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">04</div>
                        <h3 className="text-xl font-black uppercase italic">Travel & Accommodation Support</h3>
                      </div>
                      <div className="space-y-8">
                        <div className="space-y-4">
                          <Label className="text-[10px] font-black text-slate-500 uppercase">Transport assistance required?</Label>
                          <RadioGroup value={localForm.needsTransport} onValueChange={v => setLocalForm({...localForm, needsTransport: v})} className="flex gap-6">
                            <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="nt-yes" /><Label htmlFor="nt-yes">YES</Label></div>
                            <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="nt-no" /><Label htmlFor="nt-no">NO</Label></div>
                          </RadioGroup>
                          {localForm.needsTransport === "yes" && (
                            <div className="pt-2"><Select value={localForm.transportType} onValueChange={v => setLocalForm({...localForm, transportType: v})}><SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Airport Pickup">AIRPORT PICKUP</SelectItem><SelectItem value="Bus Station Pickup">BUS STATION PICKUP</SelectItem><SelectItem value="Daily Service Transport">DAILY SERVICE TRANSPORT</SelectItem></SelectContent></Select></div>
                          )}
                        </div>
                        <div className="space-y-4">
                          <Label className="text-[10px] font-black text-slate-500 uppercase">Accommodation assistance required?</Label>
                          <RadioGroup value={localForm.needsAccommodation} onValueChange={v => setLocalForm({...localForm, needsAccommodation: v})} className="flex gap-6">
                            <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="na-yes" /><Label htmlFor="na-yes">YES</Label></div>
                            <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="na-no" /><Label htmlFor="na-no">NO</Label></div>
                          </RadioGroup>
                          {localForm.needsAccommodation === "yes" && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                              <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Preferred Option</Label>
                                <Select value={localForm.accommodationOption} onValueChange={v => setLocalForm({...localForm, accommodationOption: v})}>
                                  <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                                  <SelectContent><SelectItem value="Church Guest House">CHURCH GUEST HOUSE</SelectItem><SelectItem value="Recommended Nearby Inn">NEARBY INN</SelectItem><SelectItem value="Own Accommodation">BOOKED OWN</SelectItem></SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">No. of Nights</Label><Input type="number" value={localForm.nights} onChange={e => setLocalForm({...localForm, nights: e.target.value})} className="h-12 rounded-xl" /></div>
                              <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Check-in</Label><Input type="date" value={localForm.checkIn} onChange={e => setLocalForm({...localForm, checkIn: e.target.value})} className="h-12 rounded-xl" /></div>
                              <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Check-out</Label><Input type="date" value={localForm.checkOut} onChange={e => setLocalForm({...localForm, checkOut: e.target.value})} className="h-12 rounded-xl" /></div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* SECTION 5: SPIRITUAL */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">05</div>
                        <h3 className="text-xl font-black uppercase italic">Spiritual Information</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Have you given your life to Christ?</Label>
                          <Select value={localForm.givenLife} onValueChange={v => setLocalForm({...localForm, givenLife: v})}><SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="yes">YES</SelectItem><SelectItem value="no">NO</SelectItem><SelectItem value="more">LIKE TO KNOW MORE</SelectItem></SelectContent></Select>
                        </div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Are you baptized in water?</Label>
                          <RadioGroup value={localForm.waterBaptized} onValueChange={v => setLocalForm({...localForm, waterBaptized: v})} className="flex gap-6"><div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="wb-yes" /><Label htmlFor="wb-yes">YES</Label></div><div className="flex items-center space-x-2"><RadioGroupItem value="no" id="wb-no" /><Label htmlFor="wb-no">NO</Label></div></RadioGroup>
                        </div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Attending another church?</Label>
                          <RadioGroup value={localForm.attendingOther} onValueChange={v => setLocalForm({...localForm, attendingOther: v})} className="flex gap-6"><div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="ao-yes" /><Label htmlFor="ao-yes">YES</Label></div><div className="flex items-center space-x-2"><RadioGroupItem value="no" id="ao-no" /><Label htmlFor="ao-no">NO</Label></div></RadioGroup>
                        </div>
                        {localForm.attendingOther === "yes" && (
                          <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Name of Church</Label><Input value={localForm.otherChurchName} onChange={e => setLocalForm({...localForm, otherChurchName: e.target.value})} className="h-12 rounded-xl" /></div>
                        )}
                      </div>
                    </div>

                    {/* SECTION 6: CONNECTION */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">06</div>
                        <h3 className="text-xl font-black uppercase italic">Connection & Next Steps</h3>
                      </div>
                      <div className="space-y-6">
                        <div className="space-y-4">
                          <Label className="text-[10px] font-black text-slate-500 uppercase">Areas of Interest</Label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {INTEREST_AREAS.map(i => (
                              <div key={i.id} className="flex items-center space-x-3 bg-slate-50 p-3 rounded-xl">
                                <Checkbox 
                                  id={i.id} 
                                  checked={localForm.interests.includes(i.id)} 
                                  onCheckedChange={checked => {
                                    const next = checked ? [...localForm.interests, i.id] : localForm.interests.filter(id => id !== i.id);
                                    setLocalForm({...localForm, interests: next});
                                  }}
                                />
                                <Label htmlFor={i.id} className="text-xs font-bold uppercase">{i.label}</Label>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-4">
                          <Label className="text-[10px] font-black text-slate-500 uppercase">Would you like a leader to contact you?</Label>
                          <RadioGroup value={localForm.requestContact} onValueChange={v => setLocalForm({...localForm, requestContact: v})} className="flex gap-6"><div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="rc-yes" /><Label htmlFor="rc-yes">YES</Label></div><div className="flex items-center space-x-2"><RadioGroupItem value="no" id="rc-no" /><Label htmlFor="rc-no">NO</Label></div></RadioGroup>
                        </div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Prayer Requests</Label><Textarea value={localForm.prayerRequests} onChange={e => setLocalForm({...localForm, prayerRequests: e.target.value})} className="min-h-[100px] rounded-xl" /></div>
                      </div>
                    </div>

                    <Button type="submit" disabled={submitting} className="w-full h-20 bg-[#0b0e14] text-white hover:bg-black rounded-[2rem] font-black uppercase text-lg shadow-2xl">
                      {submitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <Zap className="h-6 w-6 text-primary" />}
                      Dispatch Connection Dossier
                    </Button>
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
                  <CardDescription className="text-white/70 font-medium text-sm mt-2">Professional Hospitality Protocol • Lusaka, Zambia</CardDescription>
                </CardHeader>

                <CardContent className="p-10 space-y-16">
                  <form onSubmit={handleApplyInternational} className="space-y-16">
                    {/* SECTION 1: PERSONAL */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">01</div>
                        <h3 className="text-xl font-black uppercase italic">Personal Information</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 md:col-span-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Full Legal Name (Passport)</Label><Input required value={intlForm.fullName} onChange={e => setIntlForm({...intlForm, fullName: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Preferred Name</Label><Input value={intlForm.preferredName} onChange={e => setIntlForm({...intlForm, preferredName: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Gender</Label>
                          <Select value={intlForm.gender} onValueChange={v => setIntlForm({...intlForm, gender: v})}><SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="male">MALE</SelectItem><SelectItem value="female">FEMALE</SelectItem></SelectContent></Select>
                        </div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Date of Birth</Label><Input type="date" required value={intlForm.dob} onChange={e => setIntlForm({...intlForm, dob: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Nationality</Label><Input required value={intlForm.nationality} onChange={e => setIntlForm({...intlForm, nationality: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Country of Residence</Label><Input required value={intlForm.countryOfResidence} onChange={e => setIntlForm({...intlForm, countryOfResidence: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Passport Number</Label><Input required value={intlForm.passportNumber} onChange={e => setIntlForm({...intlForm, passportNumber: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Email Address</Label><Input type="email" required value={intlForm.email} onChange={e => setIntlForm({...intlForm, email: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">International Phone</Label><Input required value={intlForm.phone} onChange={e => setIntlForm({...intlForm, phone: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">WhatsApp (if different)</Label><Input value={intlForm.whatsapp} onChange={e => setIntlForm({...intlForm, whatsapp: e.target.value})} className="h-12 rounded-xl" /></div>
                      </div>
                    </div>

                    {/* SECTION 2: TRAVEL */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">02</div>
                        <h3 className="text-xl font-black uppercase italic">Travel Information</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Purpose of Visit</Label>
                          <Select value={intlForm.purpose} onValueChange={v => setIntlForm({...intlForm, purpose: v})}>
                            <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="Attending Conference">ATTENDING CONFERENCE</SelectItem><SelectItem value="Worship Visit">WORSHIP VISIT</SelectItem><SelectItem value="Ministry Partnership">MINISTRY PARTNERSHIP</SelectItem><SelectItem value="Speaking Engagement">SPEAKING ENGAGEMENT</SelectItem><SelectItem value="Leadership Training">LEADERSHIP TRAINING</SelectItem><SelectItem value="Other">OTHER</SelectItem></SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Expected Arrival Date</Label><Input type="date" required value={intlForm.arrivalDate} onChange={e => setIntlForm({...intlForm, arrivalDate: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Flight No. & Airline</Label><Input value={intlForm.flightNumber} onChange={e => setIntlForm({...intlForm, flightNumber: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Arrival Time</Label><Input placeholder="HH:MM AM/PM" value={intlForm.arrivalTime} onChange={e => setIntlForm({...intlForm, arrivalTime: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Departure Date</Label><Input type="date" required value={intlForm.departureDate} onChange={e => setIntlForm({...intlForm, departureDate: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-4 md:col-span-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Airport Pickup Required? (LUN)</Label>
                          <RadioGroup value={intlForm.airportPickup} onValueChange={v => setIntlForm({...intlForm, airportPickup: v})} className="flex gap-6"><div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="i-ap-yes" /><Label htmlFor="i-ap-yes">YES</Label></div><div className="flex items-center space-x-2"><RadioGroupItem value="no" id="i-ap-no" /><Label htmlFor="i-ap-no">NO</Label></div></RadioGroup>
                        </div>
                      </div>
                    </div>

                    {/* SECTION 3: ACCOMMODATION */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">03</div>
                        <h3 className="text-xl font-black uppercase italic">Accommodation Requirements</h3>
                      </div>
                      <div className="space-y-8">
                        <div className="space-y-4"><Label className="text-[10px] font-black text-slate-500 uppercase">Assistance required?</Label>
                          <RadioGroup value={intlForm.needsAccommodation} onValueChange={v => setIntlForm({...intlForm, needsAccommodation: v})} className="flex gap-6"><div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="i-na-yes" /><Label htmlFor="i-na-yes">YES</Label></div><div className="flex items-center space-x-2"><RadioGroupItem value="no" id="i-na-no" /><Label htmlFor="i-na-no">NO</Label></div></RadioGroup>
                        </div>
                        {intlForm.needsAccommodation === "yes" && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                            <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Preferred Option</Label>
                              <Select value={intlForm.accommodationOption} onValueChange={v => setIntlForm({...intlForm, accommodationOption: v})}>
                                <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                                <SelectContent><SelectItem value="Church Guest House">CHURCH GUEST HOUSE</SelectItem><SelectItem value="Recommended Hotel">RECOMMENDED HOTEL</SelectItem><SelectItem value="VIP Executive Accommodation">VIP EXECUTIVE</SelectItem></SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Guests Traveling</Label><Input type="number" value={intlForm.guestsCount} onChange={e => setIntlForm({...intlForm, guestsCount: e.target.value})} className="h-12 rounded-xl" /></div>
                            <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">No. of Nights</Label><Input type="number" value={intlForm.nights} onChange={e => setIntlForm({...intlForm, nights: e.target.value})} className="h-12 rounded-xl" /></div>
                            <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Special Needs</Label><Input value={intlForm.specialNeeds} onChange={e => setIntlForm({...intlForm, specialNeeds: e.target.value})} className="h-12 rounded-xl" /></div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* SECTION 4: MINISTRY */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">04</div>
                        <h3 className="text-xl font-black uppercase italic">Ministry Information</h3>
                      </div>
                      <div className="space-y-8">
                        <div className="space-y-4"><Label className="text-[10px] font-black text-slate-500 uppercase">Are you a Pastor / Minister / Leader?</Label>
                          <RadioGroup value={intlForm.isMinister} onValueChange={v => setIntlForm({...intlForm, isMinister: v})} className="flex gap-6"><div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="min-yes" /><Label htmlFor="min-yes">YES</Label></div><div className="flex items-center space-x-2"><RadioGroupItem value="no" id="min-no" /><Label htmlFor="min-no">NO</Label></div></RadioGroup>
                        </div>
                        {intlForm.isMinister === "yes" && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Ministry Name</Label><Input value={intlForm.ministryName} onChange={e => setIntlForm({...intlForm, ministryName: e.target.value})} className="h-12 rounded-xl" /></div>
                            <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Position / Title</Label><Input value={intlForm.position} onChange={e => setIntlForm({...intlForm, position: e.target.value})} className="h-12 rounded-xl" /></div>
                            <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Country of Ministry</Label><Input value={intlForm.ministryCountry} onChange={e => setIntlForm({...intlForm, ministryCountry: e.target.value})} className="h-12 rounded-xl" /></div>
                            <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Willing to minister?</Label>
                              <Select value={intlForm.willingToMinister} onValueChange={v => setIntlForm({...intlForm, willingToMinister: v})}><SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="yes">YES</SelectItem><SelectItem value="no">NO</SelectItem><SelectItem value="By Invitation Only">BY INVITATION ONLY</SelectItem></SelectContent></Select>
                            </div>
                          </div>
                        )}
                        <div className="space-y-4"><Label className="text-[10px] font-black text-slate-500 uppercase">Areas of Ministry Interest</Label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {MINISTRY_INTERESTS.map(m => (
                              <div key={m} className="flex items-center space-x-3 bg-slate-50 p-3 rounded-xl">
                                <Checkbox checked={intlForm.ministryInterests.includes(m)} onCheckedChange={c => {
                                  const next = c ? [...intlForm.ministryInterests, m] : intlForm.ministryInterests.filter(id => id !== m);
                                  setIntlForm({...intlForm, ministryInterests: next});
                                }} />
                                <Label className="text-xs font-bold uppercase">{m}</Label>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* SECTION 5: SUPPORT */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">05</div>
                        <h3 className="text-xl font-black uppercase italic">Support & Logistics</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4"><Label className="text-[10px] font-black text-slate-500 uppercase">Official Invitation Letter Needed?</Label>
                          <RadioGroup value={intlForm.needsVisaLetter} onValueChange={v => setIntlForm({...intlForm, needsVisaLetter: v})} className="flex gap-6"><div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="vl-yes" /><Label htmlFor="vl-yes">YES</Label></div><div className="flex items-center space-x-2"><RadioGroupItem value="no" id="vl-no" /><Label htmlFor="vl-no">NO</Label></div></RadioGroup>
                          {intlForm.needsVisaLetter === "yes" && <Input placeholder="Embassy Location" value={intlForm.embassyLocation} onChange={e => setIntlForm({...intlForm, embassyLocation: e.target.value})} className="mt-2 h-12 rounded-xl" />}
                        </div>
                        <div className="space-y-4"><Label className="text-[10px] font-black text-slate-500 uppercase">Transportation Needed?</Label>
                          <RadioGroup value={intlForm.needsTransport} onValueChange={v => setIntlForm({...intlForm, needsTransport: v})} className="flex gap-6"><div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="it-yes" /><Label htmlFor="it-yes">YES</Label></div><div className="flex items-center space-x-2"><RadioGroupItem value="no" id="it-no" /><Label htmlFor="it-no">NO</Label></div></RadioGroup>
                        </div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Dietary Restrictions</Label><Input value={intlForm.dietaryRestrictions} onChange={e => setIntlForm({...intlForm, dietaryRestrictions: e.target.value})} className="h-12 rounded-xl" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Medical Considerations</Label><Input value={intlForm.medicalConsiderations} onChange={e => setIntlForm({...intlForm, medicalConsiderations: e.target.value})} className="h-12 rounded-xl" /></div>
                      </div>
                    </div>

                    {/* SECTION 6: SPIRITUAL CONNECTION */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                        <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">06</div>
                        <h3 className="text-xl font-black uppercase italic">Spiritual Connection</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4"><Label className="text-[10px] font-black text-slate-500 uppercase">Previously visited GIFGC?</Label>
                          <RadioGroup value={intlForm.previouslyVisited} onValueChange={v => setIntlForm({...intlForm, previouslyVisited: v})} className="flex gap-6"><div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="pv-yes" /><Label htmlFor="pv-yes">YES</Label></div><div className="flex items-center space-x-2"><RadioGroupItem value="no" id="pv-no" /><Label htmlFor="pv-no">NO</Label></div></RadioGroup>
                        </div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">How did you hear about us?</Label>
                          <Select value={intlForm.referral} onValueChange={v => setIntlForm({...intlForm, referral: v})}><SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Social Media">SOCIAL MEDIA</SelectItem><SelectItem value="Royal Life TV">ROYAL LIFE TV</SelectItem><SelectItem value="Website">WEBSITE</SelectItem><SelectItem value="Referral">REFERRAL</SelectItem><SelectItem value="Conference">CONFERENCE</SelectItem><SelectItem value="Other">OTHER</SelectItem></SelectContent></Select>
                        </div>
                        <div className="space-y-2 md:col-span-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Prayer Requests (Optional)</Label><Textarea value={intlForm.prayerRequests} onChange={e => setIntlForm({...intlForm, prayerRequests: e.target.value})} className="min-h-[100px] rounded-xl" /></div>
                      </div>
                    </div>

                    {/* SECTION 7: AGREEMENT */}
                    <div className="space-y-8 bg-[#0b0e14] text-white p-8 rounded-[2rem]">
                      <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                        <Shield className="h-6 w-6 text-primary" />
                        <h3 className="text-xl font-black uppercase italic">Agreement & Consent</h3>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3"><Checkbox id="i-a1" checked={intlForm.agreements.accurate} onCheckedChange={v => setIntlForm({...intlForm, agreements: {...intlForm.agreements, accurate: !!v}})} className="border-white" /><Label htmlFor="i-a1" className="text-xs font-medium">I confirm that the information provided is accurate.</Label></div>
                        <div className="flex items-center space-x-3"><Checkbox id="i-a2" checked={intlForm.agreements.consent} onCheckedChange={v => setIntlForm({...intlForm, agreements: {...intlForm.agreements, consent: !!v}})} className="border-white" /><Label htmlFor="i-a2" className="text-xs font-medium">I consent to being contacted regarding my visit.</Label></div>
                        <div className="flex items-center space-x-3"><Checkbox id="i-a3" checked={intlForm.agreements.subjective} onCheckedChange={v => setIntlForm({...intlForm, agreements: {...intlForm.agreements, subjective: !!v}})} className="border-white" /><Label htmlFor="i-a3" className="text-xs font-medium">I understand logistics are subject to confirmation.</Label></div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-white/5">
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Digital Signature</Label><Input value={intlForm.digitalSignature} onChange={e => setIntlForm({...intlForm, digitalSignature: e.target.value})} className="bg-white/5 border-white/10 text-white h-12 rounded-xl" placeholder="Full Name" /></div>
                        <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Date</Label><Input type="date" value={intlForm.signatureDate} onChange={e => setIntlForm({...intlForm, signatureDate: e.target.value})} className="bg-white/5 border-white/10 text-white h-12 rounded-xl" /></div>
                      </div>
                    </div>

                    <Button type="submit" disabled={submitting} className="w-full h-24 bg-primary text-white hover:bg-black rounded-[2.5rem] font-black uppercase text-xl shadow-2xl transition-all hover:scale-[1.01]">
                      {submitting ? <Loader2 className="h-8 w-8 animate-spin" /> : <Globe2 className="h-8 w-8 text-white" />}
                      Dispatch Global Registration
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </section>
      ) : activeApp.status === "PENDING" ? (
        <section className="px-2 flex flex-col items-center gap-8">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-12 text-center space-y-8 animate-pulse border-2 border-dashed border-primary/20 w-full max-w-2xl">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <ShieldCheck className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-3">
              <h3 className="text-3xl font-black uppercase italic text-slate-900">Vetting Signal Active</h3>
              <p className="text-slate-500 text-sm font-medium italic max-w-md mx-auto">
                "High Command is currently vetting your {activeApp.type} connection signal. Verification pending."
              </p>
            </div>
            <Badge className="bg-primary text-white px-8 py-2 rounded-full font-black uppercase text-[10px] tracking-widest">
              Clearance: Verification Phase
            </Badge>
          </Card>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" className="text-red-500 font-black uppercase text-[10px]">Terminate Application</Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-2xl font-black uppercase italic">Retract Application?</AlertDialogTitle>
                <AlertDialogDescription className="text-slate-400">This will terminate your current visitor signal.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-white/5 border-none rounded-full">Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleResetApplication} className="bg-red-600 rounded-full">Terminate Protocol</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </section>
      ) : activeApp.status === "DENIED" ? (
        <section className="px-2 flex flex-col items-center gap-8">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-12 text-center space-y-8 border border-red-100 max-w-2xl">
            <div className="h-20 w-20 rounded-full bg-red-100 flex items-center justify-center mx-auto"><AlertCircle className="h-10 w-10 text-red-600" /></div>
            <div className="space-y-3">
              <h3 className="text-3xl font-black uppercase italic text-red-900">Signal Terminated</h3>
              <p className="text-red-700/70 text-sm font-medium italic">"Application rejected. Re-synchronization available after the 14-day protocol period."</p>
            </div>
            <Button onClick={handleResetApplication} className="w-full h-14 bg-red-600 text-white rounded-full font-black uppercase">Reset Protocol</Button>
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
                <p className="text-slate-500 text-lg font-medium italic">"Align with Institutional Vision before visiting the GIFGC grid."</p>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-[10px] font-black uppercase text-slate-400">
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
          <div className="flex justify-center">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" className="text-slate-400 font-black uppercase text-[9px]">Terminate Current Application</Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-2xl font-black uppercase italic">Reset Progress?</AlertDialogTitle>
                  <AlertDialogDescription className="text-slate-400">This will terminate your current orientation session.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="bg-white/5 border-none rounded-full text-slate-400">Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleResetApplication} className="bg-red-600 hover:bg-red-700 text-white rounded-full">Terminate Protocol</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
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
                <Badge className="bg-emerald-500/20 text-emerald-500 border-emerald-500/20 font-black text-[7px] px-2 py-0.5 uppercase tracking-widest">CERTIFIED</Badge>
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
            <div className="flex flex-col w-full max-w-sm gap-4">
              <Button variant="outline" className="w-full h-14 rounded-xl text-[10px] font-black uppercase border-2 gap-2" onClick={handleDownloadCertificate}>
                <FileText className="h-4 w-4" /> Capture Certification
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" className="w-full text-red-500 font-black uppercase text-[9px]">Terminate Pass</Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-2xl font-black uppercase italic">Clear Certification?</AlertDialogTitle>
                    <AlertDialogDescription className="text-slate-400">This will remove your certified status.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="bg-white/5 border-none rounded-full">Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleResetApplication} className="bg-red-600 rounded-full">Terminate Pass</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
