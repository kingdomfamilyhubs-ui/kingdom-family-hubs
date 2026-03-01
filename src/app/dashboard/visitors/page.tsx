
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
  RefreshCw,
  User,
  MapPin,
  Calendar,
  Bus,
  Home,
  Sparkles,
  Heart,
  MessageCircle,
  FileText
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

export default function VisitorPortal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  
  const [form, setForm] = useState({
    // Section 1: Personal
    fullName: "",
    gender: "male",
    dob: "",
    maritalStatus: "single",
    maritalStatusOther: "",
    phoneNumber: "",
    email: "",
    // Section 2: Location
    fromLusaka: "yes",
    province: "Lusaka Province",
    town: "",
    // Section 3: Visit Details
    firstTime: "yes",
    referral: "Social Media",
    referralOther: "",
    reason: "Looking for a church home",
    reasonOther: "",
    service: "Sunday Main Service",
    serviceOther: "",
    visitDate: "",
    // Section 4: Travel & Accommodation
    needsTransport: "no",
    transportType: "Daily Service Transport",
    needsAccommodation: "no",
    accommodationOption: "Recommended Nearby Inn",
    nights: "1",
    checkIn: "",
    checkOut: "",
    // Section 5: Spiritual
    givenLife: "yes",
    waterBaptized: "yes",
    attendingOther: "no",
    otherChurchName: "",
    // Section 6: Connection
    interests: [] as string[],
    requestContact: "yes",
    prayerRequests: ""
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

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    try {
      const appId = `VA-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      await setDoc(doc(firestore, "visitor_applications", appId), {
        ...form,
        id: appId,
        userId: user.uid,
        status: "PENDING",
        trainingProgress: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      toast({ title: "Dossier Dispatched", description: "Your connection form is under review by High Command." });
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Breach" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetApplication = async () => {
    if (!activeApp) return;
    setSubmitting(true);
    try {
      await deleteDoc(doc(firestore, "visitor_applications", activeApp.id));
      toast({ title: "Signal Reset", description: "You may now initiate a new connection protocol." });
    } catch (e) {
      toast({ variant: "destructive", title: "Reset Failed" });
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
    if (!activeApp || !profile) return;
    const content = `GROWING IN FAITH GLOBAL CHURCH\nCERTIFIED VISITOR DOSSIER\n\nNAME: ${activeApp.fullName}\nID: ${activeApp.id}\nDATE: ${activeApp.visitDate}\nSERVICE: ${activeApp.service}\n\nThis certifies authorization to enter the GIFGC global grid coordinates.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GIFGC-CERT-${activeApp.id}.txt`;
    link.click();
    toast({ title: "Dossier Captured" });
  };

  const toggleInterest = (id: string) => {
    const current = [...form.interests];
    if (current.includes(id)) {
      setForm({ ...form, interests: current.filter(i => i !== id) });
    } else {
      setForm({ ...form, interests: [...current, id] });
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
        <section className="px-2 pb-20">
          <Card className="rounded-[3rem] border-none bg-white shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
              <FileText className="h-64 w-64" />
            </div>
            
            <CardHeader className="p-10 pb-6 bg-[#0b0e14] text-white">
              <CardTitle className="text-3xl font-black uppercase italic leading-none">Connection Form</CardTitle>
              <CardDescription className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-2">Initialize Local Visitor Protocol</CardDescription>
            </CardHeader>

            <CardContent className="p-10 space-y-12">
              <form onSubmit={handleApply} className="space-y-16">
                {/* SECTION 1: PERSONAL */}
                <div className="space-y-8">
                  <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                    <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">01</div>
                    <h3 className="text-xl font-black uppercase italic">Personal Information</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Full Name</Label><Input required placeholder="As per ID" className="h-12 rounded-xl" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} /></div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Gender</Label>
                      <Select value={form.gender} onValueChange={v => setForm({...form, gender: v})}>
                        <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent><SelectItem value="male">MALE</SelectItem><SelectItem value="female">FEMALE</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Date of Birth</Label><Input type="date" required className="h-12 rounded-xl" value={form.dob} onChange={e => setForm({...form, dob: e.target.value})} /></div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Marital Status</Label>
                      <Select value={form.maritalStatus} onValueChange={v => setForm({...form, maritalStatus: v})}>
                        <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="single">SINGLE</SelectItem>
                          <SelectItem value="married">MARRIED</SelectItem>
                          <SelectItem value="engaged">ENGAGED</SelectItem>
                          <SelectItem value="widowed">WIDOWED</SelectItem>
                          <SelectItem value="other">OTHER</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Phone (WhatsApp)</Label><Input required placeholder="+260..." className="h-12 rounded-xl" value={form.phoneNumber} onChange={e => setForm({...form, phoneNumber: e.target.value})} /></div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Email Address</Label><Input type="email" required placeholder="citizen@grid.net" className="h-12 rounded-xl" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
                  </div>
                </div>

                {/* SECTION 2: LOCATION */}
                <div className="space-y-8">
                  <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                    <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">02</div>
                    <h3 className="text-xl font-black uppercase italic">Location Details</h3>
                  </div>
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Are you visiting from within Lusaka?</Label>
                      <RadioGroup value={form.fromLusaka} onValueChange={v => setForm({...form, fromLusaka: v})} className="flex gap-6">
                        <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="l-yes" /><Label htmlFor="l-yes">YES</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="l-no" /><Label htmlFor="l-no">NO</Label></div>
                      </RadioGroup>
                    </div>
                    {form.fromLusaka === "no" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-top-2">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500">Select Province</Label>
                          <Select value={form.province} onValueChange={v => setForm({...form, province: v})}>
                            <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent>{PROVINCES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Town / District</Label><Input placeholder="Name of town" className="h-12 rounded-xl" value={form.town} onChange={e => setForm({...form, town: e.target.value})} /></div>
                      </div>
                    )}
                  </div>
                </div>

                {/* SECTION 3: VISIT DETAILS */}
                <div className="space-y-8">
                  <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                    <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">03</div>
                    <h3 className="text-xl font-black uppercase italic">Visit Intelligence</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Is this your first time?</Label>
                      <RadioGroup value={form.firstTime} onValueChange={v => setForm({...form, firstTime: v})} className="flex gap-6">
                        <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="f-yes" /><Label htmlFor="f-yes">YES</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="f-no" /><Label htmlFor="f-no">NO</Label></div>
                      </RadioGroup>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Referral Source</Label>
                      <Select value={form.referral} onValueChange={v => setForm({...form, referral: v})}>
                        <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Friend / Family">FRIEND / FAMILY</SelectItem>
                          <SelectItem value="Social Media">SOCIAL MEDIA</SelectItem>
                          <SelectItem value="Royal Life TV">ROYAL LIFE TV</SelectItem>
                          <SelectItem value="Website">WEBSITE</SelectItem>
                          <SelectItem value="Outreach">OUTREACH / EVANGELISM</SelectItem>
                          <SelectItem value="Other">OTHER</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Main Reason</Label>
                      <Select value={form.reason} onValueChange={v => setForm({...form, reason: v})}>
                        <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Looking for a church home">CHURCH HOME SEARCH</SelectItem>
                          <SelectItem value="Invited">INVITED BY MEMBER</SelectItem>
                          <SelectItem value="Conference">CONFERENCE / EVENT</SelectItem>
                          <SelectItem value="Prayer">PRAYER / COUNSELING</SelectItem>
                          <SelectItem value="Relocated">RELOCATED</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Target Service</Label>
                      <Select value={form.service} onValueChange={v => setForm({...form, service: v})}>
                        <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Sunday Main Service">SUNDAY MAIN</SelectItem>
                          <SelectItem value="Midweek Service">MIDWEEK IMPARTATION</SelectItem>
                          <SelectItem value="Couples Service">COUPLES SERVICE</SelectItem>
                          <SelectItem value="Youth Service">YOUTH SERVICE</SelectItem>
                          <SelectItem value="Conference">CONFERENCE / EVENT</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2 md:col-span-2"><Label className="text-[10px] font-black uppercase text-slate-500">Proposed Visit Date</Label><Input type="date" required className="h-12 rounded-xl" value={form.visitDate} onChange={e => setForm({...form, visitDate: e.target.value})} /></div>
                  </div>
                </div>

                {/* SECTION 4: TRAVEL & ACCOMMODATION */}
                <div className="space-y-8 bg-slate-50 p-8 rounded-[2rem]">
                  <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                    <div className="h-8 w-8 rounded-xl bg-primary flex items-center justify-center text-white font-black text-xs">04</div>
                    <h3 className="text-xl font-black uppercase italic">Travel & Support</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Transport Assistance Required?</Label>
                      <RadioGroup value={form.needsTransport} onValueChange={v => setForm({...form, needsTransport: v})} className="flex gap-6">
                        <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="t-yes" /><Label htmlFor="t-yes">YES</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="t-no" /><Label htmlFor="t-no">NO</Label></div>
                      </RadioGroup>
                      {form.needsTransport === "yes" && (
                        <Select value={form.transportType} onValueChange={v => setForm({...form, transportType: v})}>
                          <SelectTrigger className="h-12 rounded-xl mt-2"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Airport Pickup">AIRPORT PICKUP</SelectItem>
                            <SelectItem value="Bus Station Pickup">BUS STATION PICKUP</SelectItem>
                            <SelectItem value="Daily Service Transport">DAILY SERVICE TRANSPORT</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                    <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Accommodation Assistance?</Label>
                      <RadioGroup value={form.needsAccommodation} onValueChange={v => setForm({...form, needsAccommodation: v})} className="flex gap-6">
                        <div className="flex items-center space-x-2"><RadioGroupItem value="a-yes" id="a-yes" /><Label htmlFor="a-yes">YES</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="a-no" /><Label htmlFor="a-no">NO</Label></div>
                      </RadioGroup>
                      {form.needsAccommodation === "yes" && (
                        <div className="space-y-4 mt-2 animate-in slide-in-from-top-2">
                          <Select value={form.accommodationOption} onValueChange={v => setForm({...form, accommodationOption: v})}>
                            <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Church-arranged Guest House">CHURCH GUEST HOUSE</SelectItem>
                              <SelectItem value="Recommended Nearby Inn">NEARBY INN</SelectItem>
                              <SelectItem value="Self Booked">ALREADY BOOKED OWN</SelectItem>
                            </SelectContent>
                          </Select>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1"><Label className="text-[8px] font-bold uppercase text-slate-400">Check-in</Label><Input type="date" className="h-10 text-xs" value={form.checkIn} onChange={e => setForm({...form, checkIn: e.target.value})} /></div>
                            <div className="space-y-1"><Label className="text-[8px] font-bold uppercase text-slate-400">Check-out</Label><Input type="date" className="h-10 text-xs" value={form.checkOut} onChange={e => setForm({...form, checkOut: e.target.value})} /></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* SECTION 5: SPIRITUAL */}
                <div className="space-y-8">
                  <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                    <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">05</div>
                    <h3 className="text-xl font-black uppercase italic">Spiritual Dossier</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Have you given your life to Christ?</Label>
                      <RadioGroup value={form.givenLife} onValueChange={v => setForm({...form, givenLife: v})} className="flex flex-col gap-3">
                        <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="gl-yes" /><Label htmlFor="gl-yes">YES</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="gl-no" /><Label htmlFor="gl-no">NO</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="know-more" id="gl-more" /><Label htmlFor="gl-more">I WOULD LIKE TO KNOW MORE</Label></div>
                      </RadioGroup>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Baptized in water?</Label>
                      <RadioGroup value={form.waterBaptized} onValueChange={v => setForm({...form, waterBaptized: v})} className="flex gap-6">
                        <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="wb-yes" /><Label htmlFor="wb-yes">YES</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="wb-no" /><Label htmlFor="wb-no">NO</Label></div>
                      </RadioGroup>
                    </div>
                    <div className="space-y-3 md:col-span-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Currently attending another church?</Label>
                      <RadioGroup value={form.attendingOther} onValueChange={v => setForm({...form, attendingOther: v})} className="flex gap-6">
                        <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="ao-yes" /><Label htmlFor="wb-yes">YES</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="ao-no" /><Label htmlFor="wb-no">NO</Label></div>
                      </RadioGroup>
                      {form.attendingOther === "yes" && <Input placeholder="Name of Church" className="h-12 rounded-xl mt-4" value={form.otherChurchName} onChange={e => setForm({...form, otherChurchName: e.target.value})} />}
                    </div>
                  </div>
                </div>

                {/* SECTION 6: CONNECTION */}
                <div className="space-y-8">
                  <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                    <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">06</div>
                    <h3 className="text-xl font-black uppercase italic">Connection & Next Steps</h3>
                  </div>
                  <div className="space-y-6">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Areas of Interest (Select all that apply)</Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {INTEREST_AREAS.map(area => (
                        <div key={area.id} className="flex items-center space-x-3 p-4 rounded-2xl bg-slate-50 border border-slate-100 cursor-pointer" onClick={() => toggleInterest(area.id)}>
                          <Checkbox checked={form.interests.includes(area.id)} className="rounded-lg" />
                          <Label className="text-sm font-bold uppercase cursor-pointer">{area.label}</Label>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-4 pt-4">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Would you like a leader to contact you?</Label>
                      <RadioGroup value={form.requestContact} onValueChange={v => setForm({...form, requestContact: v})} className="flex gap-6">
                        <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id="rc-yes" /><Label htmlFor="rc-yes">YES</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="no" id="rc-no" /><Label htmlFor="rc-no">NO</Label></div>
                      </RadioGroup>
                    </div>
                    <div className="space-y-2 pt-4">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Prayer Requests</Label>
                      <Textarea placeholder="How can we stand with you?" className="min-h-[120px] rounded-2xl bg-slate-50 border-none" value={form.prayerRequests} onChange={e => setForm({...form, prayerRequests: e.target.value})} />
                    </div>
                  </div>
                </div>

                <div className="pt-10 border-t border-slate-100">
                  <Button type="submit" disabled={submitting} className="w-full h-20 bg-[#0b0e14] text-white hover:bg-black rounded-[2rem] font-black uppercase text-lg shadow-2xl transition-all">
                    {submitting ? <Loader2 className="h-6 w-6 animate-spin mr-3" /> : <Zap className="h-6 w-6 mr-3 text-primary" />}
                    Mobilize Connection Protocol
                  </Button>
                  <p className="text-[10px] font-bold text-slate-400 text-center uppercase tracking-widest mt-6 italic">
                    By submitting, you align with our Institutional Privacy Protocol.
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>
        </section>
      ) : activeApp.status === "PENDING" ? (
        <section className="px-2">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-12 text-center space-y-8 animate-pulse border-2 border-dashed border-primary/20">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <ShieldCheck className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-3">
              <h3 className="text-3xl font-black uppercase italic text-slate-900">Signal Under Review</h3>
              <p className="text-slate-500 text-sm font-medium leading-relaxed italic max-w-md mx-auto">
                "Your connection form is being vetted by High Command. You will be notified once orientation protocol is activated."
              </p>
            </div>
            <div className="pt-4">
              <Badge className="bg-primary text-white px-6 py-2 rounded-full font-black uppercase text-[10px] tracking-widest">
                Status: Grid Vetting
              </Badge>
            </div>
          </Card>
        </section>
      ) : activeApp.status === "DENIED" ? (
        <section className="px-2">
          <Card className="rounded-[3rem] border-none bg-red-50 shadow-xl p-12 text-center space-y-8 border border-red-100">
            <div className="h-20 w-20 rounded-full bg-red-100 flex items-center justify-center mx-auto">
              <AlertCircle className="h-10 w-10 text-red-600" />
            </div>
            <div className="space-y-3">
              <h3 className="text-3xl font-black uppercase italic text-red-900">Application Rejected</h3>
              <p className="text-red-700/70 text-sm font-medium leading-relaxed italic max-w-md mx-auto">
                "Institutional vetting failed. Per policy, you may re-synchronize after the 14-day observation period."
              </p>
            </div>
            <Button onClick={handleResetApplication} disabled={submitting} className="w-full max-w-sm h-14 bg-red-600 text-white rounded-full font-black uppercase text-[10px]">
              Reset Application Protocol
            </Button>
          </Card>
        </section>
      ) : activeApp.status === "TRAINING" ? (
        <section className="px-2 space-y-10">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 overflow-hidden relative">
            <div className="absolute -right-4 -top-4 opacity-5 pointer-events-none"><BookOpen className="h-48 w-48" /></div>
            <div className="relative z-10 space-y-8">
              <div className="space-y-4">
                <Badge className="bg-primary/10 text-primary border-none px-4 py-1.5 font-black text-[10px] uppercase tracking-widest rounded-full">Orientation Track</Badge>
                <h3 className="text-4xl md:text-6xl font-black uppercase italic leading-[0.85]">Mandatory Briefing</h3>
                <p className="text-slate-500 text-lg font-medium max-w-xl italic">"Align with the Vision and Grid Culture before entering GIFGC coordinates."</p>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                  <span>Synchronization</span>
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
                      <div className="min-w-0">
                        <span className="text-xs font-black uppercase italic block truncate">{module.title}</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Module {mIdx + 1}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <Button onClick={handleAdvanceTraining} disabled={submitting || activeApp.trainingProgress >= 100} className="w-full h-16 bg-primary text-white font-black uppercase rounded-2xl shadow-xl shadow-primary/20">
                {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : "Advance Protocol"}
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
                  <span className="text-[8px] font-black tracking-[0.4em] text-primary uppercase">Visitor Pass</span>
                  <CardTitle className="text-lg font-black uppercase italic text-white">Kingdom Hub</CardTitle>
                </div>
                <Badge className="bg-emerald-500/20 text-emerald-500 border-emerald-500/20 font-black text-[7px] px-2 py-0.5 uppercase tracking-widest"><ShieldCheck className="h-2 w-2 mr-1" /> CERTIFIED</Badge>
              </CardHeader>
              <CardContent className="p-8 space-y-8 relative z-10 text-center">
                <Avatar className="h-32 w-32 rounded-3xl ring-4 ring-white/5 mx-auto">
                  <AvatarImage src={profile?.photoURL} />
                  <AvatarFallback className="bg-primary text-3xl font-black">{currentDisplayName[0]}</AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black uppercase italic text-white truncate">{currentDisplayName}</h3>
                  <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">{activeApp.type || 'LOCAL'} VISITOR</p>
                </div>
                <div className="w-full grid grid-cols-2 gap-4 border-t border-white/5 pt-6 text-left">
                  <div className="space-y-1"><span className="text-[7px] font-black text-slate-500 uppercase block">Cycle</span><p className="text-[10px] font-bold text-white uppercase">{activeApp.visitDay}</p></div>
                  <div className="space-y-1"><span className="text-[7px] font-black text-slate-500 uppercase block">Status</span><p className="text-[10px] font-bold text-emerald-400 uppercase">GRANTED</p></div>
                </div>
                <div className="pt-6 border-t border-white/5 w-full flex flex-col items-center gap-4">
                  <div className="p-4 bg-white rounded-3xl"><QrCode className="h-20 w-20 text-black" strokeWidth={1.5} /></div>
                  <div className="flex items-center gap-2 text-[8px] font-black text-slate-500 uppercase animate-pulse"><ScanLine className="h-2.5 w-2.5 text-primary" />ID: {activeApp.id}</div>
                </div>
              </CardContent>
            </Card>
            <Button variant="outline" className="w-full max-w-sm h-14 rounded-xl text-[10px] font-black uppercase border-2 gap-2" onClick={handleDownloadCertificate}>
              <FileText className="h-4 w-4" /> Download Certificate
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
