
"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult
} from "firebase/auth";
import { useAuth, useFirestore, useUser } from "@/firebase";
import { doc, setDoc, getDoc, updateDoc, serverTimestamp, addDoc, collection } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardFooter, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Shield, ArrowRight, Loader2, Camera, Globe, CheckCircle2, Crown, Bird, Anchor, Phone, ShieldCheck, MapPin, Sparkles, Heart, Zap, BookOpen, ScrollText, Handshake, FileText, Scale, Briefcase, Globe2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { storeMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com", "growinginfaithglobalchurch@gmail.com"];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

const COUNTRIES = ["Malawi", "South Africa", "Nigeria", "Kenya", "Ghana", "USA", "United Kingdom", "Canada", "Australia", "India", "Brazil", "Germany", "France", "Zambia", "Zimbabwe", "Tanzania", "Botswana", "Namibia", "Others"].sort();
const TRIBES = [
  { id: "Eagles", label: "Eagles", icon: Bird },
  { id: "Lions", label: "Lions", icon: Crown },
  { id: "Authorities", label: "Authorities (Marines)", icon: Anchor },
  { id: "All Tribes", label: "All Tribes", icon: Globe },
];

const TITLES = ["Mr.", "Mrs.", "Miss", "Dr.", "Rev.", "Prof.", "Other"];
const MARITAL_STATUS = ["SINGLE", "MARRIED", "DIVORCED", "WIDOWED"];
const INTEREST_AREAS = [
  "Worship & Music Ministry", "Prayer & Intercession Ministry", "Evangelism & Missions", "Children's Ministry",
  "Youth & Teen Ministry", "Men's Ministry", "Women's Ministry", "Singles Ministry", "Marriage & Family Ministry",
  "Hospitality Ministry", "Protocol & Guest Relations", "Media & Communications", "Photography & Videography",
  "Information Technology (IT)", "Administration", "Leadership Development", "Community Outreach", "Royal Life TV",
  "Growing In Faith Global Bible Institute"
];
const SKILLS_AREAS = [
  "Teaching", "Leadership", "Administration", "Counseling", "Graphic Design", "Information Technology",
  "Writing & Publishing", "Public Speaking", "Accounting & Finance", "Event Management", "Music",
  "Media Production", "Business Development", "Healthcare", "Legal Services"
];

type SignupStep = "AUTH" | "ROLE" | "PARTNER_TYPE" | "TRIBE" | "SECTION_A" | "SECTION_B" | "SECTION_C" | "SECTION_D_E" | "SECTION_F" | "SECTION_G" | "PHOTO" | "COMPLETE";

export default function LoginPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useUser();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [step, setStep] = useState<SignupStep>("AUTH");
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    // ROLE & TRIBE
    role: "member",
    partnerCategory: "",
    tribe: "All Tribes",
    
    // SECTION A: PERSONAL
    title: "Mr.",
    otherTitle: "",
    fullName: "",
    preferredName: "",
    gender: "male",
    dateOfBirth: "",
    nationality: "",
    countryOfResidence: "Zambia",
    idNumber: "",
    occupation: "",
    employer: "",
    mobileNumber: "",
    whatsappNumber: "",
    residentialAddress: "",
    city: "",
    stateProvince: "",
    postalCode: "",

    // SECTION B: FAMILY
    maritalStatus: "SINGLE",
    spouseName: "",
    weddingAnniversary: "",
    childrenCount: "0",
    childrenDetails: "",

    // SECTION C: SPIRITUAL
    salvationDate: "",
    waterBaptized: false,
    spiritBaptized: false,
    currentMembership: "",
    previousChurchName: "",
    previousLeaderName: "",
    membershipReason: "",

    // SECTION D & E
    ministryInterests: [] as string[],
    otherMinistryInterest: "",
    skillsGifts: [] as string[],
    otherSkillGift: "",

    // SECTION F: EMERGENCY
    emergencyName: "",
    emergencyRelationship: "",
    emergencyPhone: "",
    emergencyEmail: "",
    emergencyCountry: "Zambia",

    // SECTION G & CONSENT
    commitmentSigned: false,
    declarationSignature: "",
    declarationDate: new Date().toISOString().split('T')[0],
    privacyConsent: false,
    privacySignature: "",
    privacyDate: new Date().toISOString().split('T')[0],

    // SYSTEM
    photoBase64: ""
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isAuthLoading && user && step === "AUTH") {
      router.push("/dashboard");
    }
  }, [user, isAuthLoading, router, step]);

  const handleAuthSuccess = async (uid: string) => {
    setUserId(uid);
    try {
      const docRef = doc(firestore, "profiles", uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists() && !isSignUp) {
        await updateDoc(docRef, { lastLoginAt: serverTimestamp(), updatedAt: serverTimestamp() });
        router.push("/dashboard");
      } else {
        setStep("ROLE");
        setLoading(false);
      }
    } catch (e) {
      setStep("ROLE");
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setLoading(true);
    try {
      if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await handleAuthSuccess(userCredential.user.uid);
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        await handleAuthSuccess(userCredential.user.uid);
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "Auth Error", description: error.message });
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !phoneNumber) return;
    setLoading(true);
    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', { 'size': 'invisible' });
      }
      const result = await signInWithPhoneNumber(auth, phoneNumber, window.recaptchaVerifier);
      setConfirmationResult(result);
      toast({ title: "OTP Sent" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "SMS Error", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult || !otp) return;
    setLoading(true);
    try {
      const result = await confirmationResult.confirm(otp);
      await handleAuthSuccess(result.user.uid);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Verification Failed" });
      setLoading(false);
    }
  };

  const handleFinalSubmit = async () => {
    if (!userId || !firestore || !auth?.currentUser) return;
    setLoading(true);
    try {
      let photoId = "";
      if (formData.photoBase64) {
        photoId = `identity_${userId}_${Date.now()}`;
        await storeMedia(photoId, formData.photoBase64);
      }

      await updateProfile(auth.currentUser, { displayName: formData.fullName });

      const userEmail = email || auth.currentUser.email || "";
      const userPhone = phoneNumber || auth.currentUser.phoneNumber || "";
      const isAdminUser = checkIsAdmin(userEmail, userPhone);

      const profileData = {
        ...formData,
        id: userId,
        email: userEmail,
        phoneNumber: userPhone,
        photoURL: photoId,
        photoBase64: "",
        roleId: isAdminUser ? "High Command" : (formData.role === "leader" ? "Coordinator" : "Member"),
        status: "Active",
        hubId: "Global Network",
        lastLoginAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await setDoc(doc(firestore, "profiles", userId), profileData);
      setStep("COMPLETE");
      setTimeout(() => router.push("/dashboard"), 2000);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Registration Error", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case "AUTH":
        return (
          <Tabs defaultValue="email" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-white/5 rounded-full p-1 h-12">
              <TabsTrigger value="email" className="rounded-full font-bold uppercase text-[10px]">Email</TabsTrigger>
              <TabsTrigger value="phone" className="rounded-full font-bold uppercase text-[10px]">Phone</TabsTrigger>
            </TabsList>
            <TabsContent value="email" className="mt-8 space-y-6">
              <form onSubmit={handleEmailAuth} className="space-y-4">
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Email Address</Label><Input type="email" placeholder="member@church.net" className="bg-white/5 border-white/10 text-white h-12 rounded-xl" value={email} onChange={e => setEmail(e.target.value)} required /></div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Password</Label><Input type="password" placeholder="••••••••" className="bg-white/5 border-white/10 text-white h-12 rounded-xl" value={password} onChange={e => setPassword(e.target.value)} required /></div>
                <Button type="submit" disabled={loading} className="w-full h-14 bg-white text-black font-black uppercase text-[11px] rounded-full">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (isSignUp ? "Establish Account" : "Log In")}</Button>
              </form>
            </TabsContent>
            <TabsContent value="phone" className="mt-8 space-y-6">
              <div id="recaptcha-container"></div>
              {!confirmationResult ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Phone Number</Label><Input placeholder="+265..." className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} required /></div>
                  <Button type="submit" disabled={loading || !phoneNumber} className="w-full h-14 bg-white text-black rounded-full font-black text-[11px]">Request Signal</Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">OTP Code</Label><Input placeholder="Enter 6-digit code" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={otp} onChange={e => setOtp(e.target.value)} required /></div>
                  <Button type="submit" disabled={loading || !otp} className="w-full h-14 bg-primary text-white rounded-full font-black text-[11px]">Verify Signal</Button>
                </form>
              )}
            </TabsContent>
          </Tabs>
        );
      case "ROLE":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <h2 className="text-2xl font-black uppercase italic">Primary Involvement</h2>
            <RadioGroup defaultValue="member" className="grid grid-cols-1 sm:grid-cols-3 gap-4" onValueChange={v => setFormData(prev => ({ ...prev, role: v }))}>
              <Label htmlFor="leader" className="flex flex-col items-center gap-4 rounded-3xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 cursor-pointer"><Shield className="h-8 w-8 text-primary" /><RadioGroupItem value="leader" id="leader" className="sr-only" /><span className="text-[10px] font-black uppercase">Leadership</span></Label>
              <Label htmlFor="member" className="flex flex-col items-center gap-4 rounded-3xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 cursor-pointer"><Users className="h-8 w-8 text-primary" /><RadioGroupItem value="member" id="member" className="sr-only" /><span className="text-[10px] font-black uppercase">Member</span></Label>
              <Label htmlFor="partner" className="flex flex-col items-center gap-4 rounded-3xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 cursor-pointer"><Handshake className="h-8 w-8 text-primary" /><RadioGroupItem value="partner" id="partner" className="sr-only" /><span className="text-[10px] font-black uppercase">Global Partner</span></Label>
            </RadioGroup>
            <Button onClick={() => setStep(formData.role === "partner" ? "PARTNER_TYPE" : "TRIBE")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Next Phase</Button>
          </div>
        );
      case "PARTNER_TYPE":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <h2 className="text-2xl font-black uppercase italic">Partner Category</h2>
            <RadioGroup defaultValue="Growing In Faith Global Church Partner" className="grid grid-cols-1 gap-4" onValueChange={v => setFormData(prev => ({ ...prev, partnerCategory: v }))}>
              <Label htmlFor="cat-gifgc" className="flex items-center gap-4 rounded-2xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 cursor-pointer"><Globe className="h-6 w-6 text-primary" /><RadioGroupItem value="Growing In Faith Global Church Partner" id="cat-gifgc" className="sr-only" /><span className="text-[10px] font-black uppercase">Growing In Faith Global Church</span></Label>
              <Label htmlFor="cat-bondservant" className="flex items-center gap-4 rounded-2xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 cursor-pointer"><Crown className="h-6 w-6 text-primary" /><RadioGroupItem value="Joseph & Norah Tryson Partner" id="cat-bondservant" className="sr-only" /><span className="text-[10px] font-black uppercase">Bondservants Joseph & Norah Tryson</span></Label>
            </RadioGroup>
            <Button onClick={() => setStep("TRIBE")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Authorize Category</Button>
          </div>
        );
      case "TRIBE":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <h2 className="text-2xl font-black uppercase italic">Tribe Alignment</h2>
            <div className="grid grid-cols-2 gap-4">
              {TRIBES.map(tribe => (
                <Label key={tribe.id} className={cn("flex flex-col items-center gap-3 p-6 rounded-2xl border-2 bg-white/5 hover:bg-white/10 cursor-pointer", formData.tribe === tribe.id ? "border-primary" : "border-white/5")}>
                  <tribe.icon className="h-6 w-6 text-primary" />
                  <input type="radio" className="sr-only" name="tribe" checked={formData.tribe === tribe.id} onChange={() => setFormData(prev => ({...prev, tribe: tribe.id}))} />
                  <span className="text-[10px] font-black uppercase">{tribe.label}</span>
                </Label>
              ))}
            </div>
            <Button onClick={() => setStep("SECTION_A")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Next Phase</Button>
          </div>
        );
      case "SECTION_A":
        return (
          <ScrollArea className="h-[550px] pr-4">
            <div className="space-y-8 pb-10">
              <div className="text-center space-y-2">
                <Badge className="bg-primary/20 text-primary uppercase font-black text-[8px] px-3">Section A</Badge>
                <h2 className="text-2xl font-black uppercase italic">Personal Information</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Title</Label>
                  <Select value={formData.title} onValueChange={v => setFormData(prev => ({...prev, title: v}))}>
                    <SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
                    <SelectContent>{TITLES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                {formData.title === "Other" && <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Specify Title</Label><Input value={formData.otherTitle} onChange={e => setFormData(prev => ({...prev, otherTitle: e.target.value}))} className="bg-white/5 border-white/10" /></div>}
                <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Full Legal Name</Label><Input value={formData.fullName} onChange={e => setFormData(prev => ({...prev, fullName: e.target.value}))} className="bg-white/5 border-white/10" required /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Preferred Name</Label><Input value={formData.preferredName} onChange={e => setFormData(prev => ({...prev, preferredName: e.target.value}))} className="bg-white/5 border-white/10" /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Gender</Label>
                  <Select value={formData.gender} onValueChange={v => setFormData(prev => ({...prev, gender: v}))}>
                    <SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="male">MALE</SelectItem><SelectItem value="female">FEMALE</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Date of Birth</Label><Input type="date" value={formData.dateOfBirth} onChange={e => setFormData(prev => ({...prev, dateOfBirth: e.target.value}))} className="bg-white/5 border-white/10" required /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Nationality</Label><Input value={formData.nationality} onChange={e => setFormData(prev => ({...prev, nationality: e.target.value}))} className="bg-white/5 border-white/10" /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Country of Residence</Label>
                  <Select value={formData.countryOfResidence} onValueChange={v => setFormData(prev => ({...prev, countryOfResidence: v}))}>
                    <SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
                    <SelectContent className="h-80">{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">National ID/Passport</Label><Input value={formData.idNumber} onChange={e => setFormData(prev => ({...prev, idNumber: e.target.value}))} className="bg-white/5 border-white/10" /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Occupation/Profession</Label><Input value={formData.occupation} onChange={e => setFormData(prev => ({...prev, occupation: e.target.value}))} className="bg-white/5 border-white/10" /></div>
                <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Employer/Organization</Label><Input value={formData.employer} onChange={e => setFormData(prev => ({...prev, employer: e.target.value}))} className="bg-white/5 border-white/10" /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Mobile Number</Label><Input value={formData.mobileNumber} onChange={e => setFormData(prev => ({...prev, mobileNumber: e.target.value}))} className="bg-white/5 border-white/10" placeholder="+260..." /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">WhatsApp Number</Label><Input value={formData.whatsappNumber} onChange={e => setFormData(prev => ({...prev, whatsappNumber: e.target.value}))} className="bg-white/5 border-white/10" /></div>
                <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Residential Address</Label><Textarea value={formData.residentialAddress} onChange={e => setFormData(prev => ({...prev, residentialAddress: e.target.value}))} className="bg-white/5 border-white/10 min-h-[80px]" /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">City</Label><Input value={formData.city} onChange={e => setFormData(prev => ({...prev, city: e.target.value}))} className="bg-white/5 border-white/10" /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">State/Province</Label><Input value={formData.stateProvince} onChange={e => setFormData(prev => ({...prev, stateProvince: e.target.value}))} className="bg-white/5 border-white/10" /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Postal Code</Label><Input value={formData.postalCode} onChange={e => setFormData(prev => ({...prev, postalCode: e.target.value}))} className="bg-white/5 border-white/10" /></div>
              </div>
              <Button onClick={() => setStep("SECTION_B")} disabled={!formData.fullName || !formData.dateOfBirth} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Next Phase</Button>
            </div>
          </ScrollArea>
        );
      case "SECTION_B":
        return (
          <div className="space-y-8 animate-fade-in">
            <div className="text-center space-y-2">
              <Badge className="bg-primary/20 text-primary uppercase font-black text-[8px] px-3">Section B</Badge>
              <h2 className="text-2xl font-black uppercase italic">Family Information</h2>
            </div>
            <div className="space-y-6">
              <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Marital Status</Label>
                <Select value={formData.maritalStatus} onValueChange={v => setFormData(prev => ({...prev, maritalStatus: v}))}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white">{MARITAL_STATUS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              {formData.maritalStatus === "MARRIED" && (
                <div className="space-y-6 animate-in slide-in-from-top-2">
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Spouse's Full Name</Label><Input value={formData.spouseName} onChange={e => setFormData(prev => ({...prev, spouseName: e.target.value}))} className="bg-white/5 border-white/10" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Wedding Anniversary</Label><Input type="date" value={formData.weddingAnniversary} onChange={e => setFormData(prev => ({...prev, weddingAnniversary: e.target.value}))} className="bg-white/5 border-white/10" /></div>
                </div>
              )}
              <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Number of Children</Label><Input type="number" min="0" value={formData.childrenCount} onChange={e => setFormData(prev => ({...prev, childrenCount: e.target.value}))} className="bg-white/5 border-white/10" /></div>
              <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Children's Names and Ages (Optional)</Label><Textarea value={formData.childrenDetails} onChange={e => setFormData(prev => ({...prev, childrenDetails: e.target.value}))} className="bg-white/5 border-white/10 min-h-[100px]" placeholder="Child 1 (8), Child 2 (5)..." /></div>
            </div>
            <Button onClick={() => setStep("SECTION_C")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Next Phase</Button>
          </div>
        );
      case "SECTION_C":
        return (
          <ScrollArea className="h-[550px] pr-4">
            <div className="space-y-8 pb-10">
              <div className="text-center space-y-2">
                <Badge className="bg-primary/20 text-primary uppercase font-black text-[8px] px-3">Section C</Badge>
                <h2 className="text-2xl font-black uppercase italic">Spiritual Background</h2>
              </div>
              <div className="space-y-6">
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Date of Salvation (if known)</Label><Input type="date" value={formData.salvationDate} onChange={e => setFormData(prev => ({...prev, salvationDate: e.target.value}))} className="bg-white/5 border-white/10 h-12" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10"><Label className="text-[10px] font-black uppercase">Water Baptized?</Label><Switch checked={formData.waterBaptized} onCheckedChange={v => setFormData(prev => ({...prev, waterBaptized: v}))} /></div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10"><Label className="text-[10px] font-black uppercase">Holy Spirit?</Label><Switch checked={formData.spiritBaptized} onCheckedChange={v => setFormData(prev => ({...prev, spiritBaptized: v}))} /></div>
                </div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Current Church Membership (if any)</Label><Input value={formData.currentMembership} onChange={e => setFormData(prev => ({...prev, currentMembership: e.target.value}))} className="bg-white/5 border-white/10" /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Name of Previous Church</Label><Input value={formData.previousChurchName} onChange={e => setFormData(prev => ({...prev, previousChurchName: e.target.value}))} className="bg-white/5 border-white/10" /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Pastor/Leader's Name</Label><Input value={formData.previousLeaderName} onChange={e => setFormData(prev => ({...prev, previousLeaderName: e.target.value}))} className="bg-white/5 border-white/10" /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Reason for Applying for Membership</Label><Textarea value={formData.membershipReason} onChange={e => setFormData(prev => ({...prev, membershipReason: e.target.value}))} className="bg-white/5 border-white/10 min-h-[120px]" /></div>
              </div>
              <Button onClick={() => setStep("SECTION_D_E")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Next Phase</Button>
            </div>
          </ScrollArea>
        );
      case "SECTION_D_E":
        return (
          <ScrollArea className="h-[550px] pr-4">
            <div className="space-y-12 pb-10">
              <div className="space-y-8">
                <div className="text-center space-y-2"><Badge className="bg-primary/20 text-primary uppercase font-black text-[8px] px-3">Section D</Badge><h2 className="text-2xl font-black uppercase italic">Ministry & Service</h2></div>
                <div className="grid grid-cols-1 gap-2">
                  {INTEREST_AREAS.map(i => (
                    <div key={i} className="flex items-center space-x-3 p-3 rounded-xl bg-white/5 border border-white/5"><Checkbox id={i} checked={formData.ministryInterests.includes(i)} onCheckedChange={checked => { const next = checked ? [...formData.ministryInterests, i] : formData.ministryInterests.filter(x => x !== i); setFormData(p => ({...p, ministryInterests: next})); }} /><Label htmlFor={i} className="text-[10px] font-bold uppercase text-slate-300">{i}</Label></div>
                  ))}
                  <div className="space-y-2 mt-4"><Label className="text-[9px] font-black uppercase text-slate-500">Other Interest</Label><Input value={formData.otherMinistryInterest} onChange={e => setFormData(p => ({...p, otherMinistryInterest: e.target.value}))} className="bg-white/5 border-white/10" /></div>
                </div>
              </div>
              <div className="space-y-8">
                <div className="text-center space-y-2"><Badge className="bg-primary/20 text-primary uppercase font-black text-[8px] px-3">Section E</Badge><h2 className="text-2xl font-black uppercase italic">Skills & Gifting</h2></div>
                <div className="grid grid-cols-1 gap-2">
                  {SKILLS_AREAS.map(s => (
                    <div key={s} className="flex items-center space-x-3 p-3 rounded-xl bg-white/5 border border-white/5"><Checkbox id={s} checked={formData.skillsGifts.includes(s)} onCheckedChange={checked => { const next = checked ? [...formData.skillsGifts, s] : formData.skillsGifts.filter(x => x !== s); setFormData(p => ({...p, skillsGifts: next})); }} /><Label htmlFor={s} className="text-[10px] font-bold uppercase text-slate-300">{s}</Label></div>
                  ))}
                  <div className="space-y-2 mt-4"><Label className="text-[9px] font-black uppercase text-slate-500">Other Expertise</Label><Input value={formData.otherSkillGift} onChange={e => setFormData(p => ({...p, otherSkillGift: e.target.value}))} className="bg-white/5 border-white/10" /></div>
                </div>
              </div>
              <Button onClick={() => setStep("SECTION_F")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Next Phase</Button>
            </div>
          </ScrollArea>
        );
      case "SECTION_F":
        return (
          <div className="space-y-8 animate-fade-in">
            <div className="text-center space-y-2">
              <Badge className="bg-primary/20 text-primary uppercase font-black text-[8px] px-3">Section F</Badge>
              <h2 className="text-2xl font-black uppercase italic">Emergency Contact</h2>
            </div>
            <div className="space-y-4">
              <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase">Full Name</Label><Input required value={formData.emergencyName} onChange={e => setFormData(p => ({...p, emergencyName: e.target.value}))} className="bg-white/5 border-white/10" /></div>
              <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase">Relationship</Label><Input required value={formData.emergencyRelationship} onChange={e => setFormData(p => ({...p, emergencyRelationship: e.target.value}))} className="bg-white/5 border-white/10" /></div>
              <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase">Phone Number</Label><Input required value={formData.emergencyPhone} onChange={e => setFormData(p => ({...p, emergencyPhone: e.target.value}))} className="bg-white/5 border-white/10" /></div>
              <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase">Email Address</Label><Input type="email" value={formData.emergencyEmail} onChange={e => setFormData(p => ({...p, emergencyEmail: e.target.value}))} className="bg-white/5 border-white/10" /></div>
              <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase">Country</Label>
                <Select value={formData.emergencyCountry} onValueChange={v => setFormData(p => ({...p, emergencyCountry: v}))}>
                  <SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
                  <SelectContent className="h-60">{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={() => setStep("SECTION_G")} disabled={!formData.emergencyName || !formData.emergencyPhone} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Next Phase</Button>
          </div>
        );
      case "SECTION_G":
        return (
          <ScrollArea className="h-[550px] pr-4">
            <div className="space-y-12 pb-10">
              <div className="text-center space-y-2"><Badge className="bg-primary/20 text-primary uppercase font-black text-[8px] px-3">Section G</Badge><h2 className="text-2xl font-black uppercase italic">Declaration & Commitment</h2></div>
              <div className="space-y-6">
                <Card className="bg-white/5 border-white/10 p-6 rounded-3xl"><p className="text-xs italic leading-relaxed text-slate-400">"I desire to become a member of Growing In Faith Global Church and commit myself to upholding Christian values, supporting the vision, participating faithfully, and serving with integrity."</p></Card>
                <div className="flex items-center space-x-3 p-4 bg-primary/10 rounded-2xl border border-primary/20"><Checkbox id="g1" checked={formData.commitmentSigned} onCheckedChange={v => setFormData(p => ({...p, commitmentSigned: !!v}))} className="border-white" /><Label htmlFor="g1" className="text-[10px] font-black uppercase italic cursor-pointer">I Certify and Commit</Label></div>
                <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase">Digital Signature (Type Name)</Label><Input value={formData.declarationSignature} onChange={e => setFormData(p => ({...p, declarationSignature: e.target.value}))} className="bg-white/5 border-white/10 font-serif italic" /></div>
              </div>
              <div className="pt-8 border-t border-white/5 space-y-8">
                <h2 className="text-xl font-black uppercase italic text-center">Data Privacy Consent</h2>
                <div className="flex items-center space-x-3 p-4 bg-primary/10 rounded-2xl border border-primary/20"><Checkbox id="p1" checked={formData.privacyConsent} onCheckedChange={v => setFormData(p => ({...p, privacyConsent: !!v}))} className="border-white" /><Label htmlFor="p1" className="text-[10px] font-black uppercase italic cursor-pointer">I Consent to Data Processing</Label></div>
                <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase">Digital Signature (Type Name)</Label><Input value={formData.privacySignature} onChange={e => setFormData(p => ({...p, privacySignature: e.target.value}))} className="bg-white/5 border-white/10 font-serif italic" /></div>
              </div>
              <Button onClick={() => setStep("PHOTO")} disabled={!formData.commitmentSigned || !formData.privacyConsent} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Next Phase</Button>
            </div>
          </ScrollArea>
        );
      case "PHOTO":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <h2 className="text-2xl font-black uppercase italic">Identity Capture</h2>
            <div className="flex flex-col items-center gap-6">
              <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <Avatar className="h-40 w-40 rounded-[3rem] ring-4 ring-primary/20 shadow-2xl overflow-hidden">
                  <AvatarImage src={formData.photoBase64} className="object-cover" />
                  <AvatarFallback className="bg-white/5 text-slate-500"><Camera className="h-12 w-12" /></AvatarFallback>
                </Avatar>
                <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} className="hidden" accept="image/*" />
              </div>
              <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Authorize Identity Image</p>
            </div>
            <Button onClick={handleFinalSubmit} disabled={loading || !formData.photoBase64} className="w-full h-14 bg-primary text-white font-black uppercase rounded-full">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Establish Identity"}</Button>
          </div>
        );
      case "COMPLETE":
        return <div className="text-center space-y-8 py-10 animate-fade-in"><div className="inline-flex items-center justify-center p-6 bg-emerald-500 rounded-full shadow-2xl animate-bounce"><CheckCircle2 className="h-16 w-16 text-white" /></div><h2 className="text-3xl font-black uppercase italic">Mantle Established</h2></div>;
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4 bg-gradient-to-b from-slate-50 to-white overflow-y-auto">
      <div className="w-full max-w-xl space-y-8 py-10">
        <div className="text-center space-y-6">
          <div className="inline-flex items-center justify-center p-3 bg-primary rounded-2xl shadow-xl shadow-primary/20 mb-2"><Users className="h-8 w-8 text-white" /></div>
          <div className="space-y-2">
            <h2 className="text-[10px] font-black tracking-[0.5em] text-primary uppercase">Growing In Faith Global Church</h2>
            <h1 className="text-4xl font-black uppercase tracking-tighter italic">Kingdom Hub</h1>
          </div>
        </div>
        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative">
          <div className="p-8 md:p-12 pb-0 relative z-10">{renderStep()}</div>
          <CardFooter className="p-8 md:p-12 pt-6 relative z-10 flex flex-col gap-6">
            {step === "AUTH" && <Button variant="link" className="w-full text-slate-400 hover:text-white font-bold uppercase text-[10px]" onClick={() => setIsSignUp(!isSignUp)}>{isSignUp ? "Account Established? Log In" : "New Recruit? Join Network"}</Button>}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
