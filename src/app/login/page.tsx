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
import { Users, Shield, ArrowRight, Loader2, Camera, Globe, CheckCircle2, Crown, Bird, Anchor, Phone, ShieldCheck, MapPin, Sparkles, Heart, Zap, BookOpen, ScrollText, Handshake } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { sendNotification } from "@/lib/notifications";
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

const MARITAL_STATUS = ["SINGLE", "MARRIED", "ENGAGED", "DIVORCED", "SEPARATED", "WIDOWED"];
const INTEREST_AREAS = ["Worship", "Media", "Intercession", "Outreach", "Kids", "Hospitality", "Finance", "Leadership"];

type SignupStep = "AUTH" | "ROLE" | "PARTNER_TYPE" | "TRIBE" | "PERSONAL" | "STATUS" | "LOCATION" | "SPIRITUAL" | "COMMITMENT" | "PHOTO" | "COMPLETE";

declare global {
  interface Window {
    recaptchaVerifier: any;
  }
}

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
    fullName: "",
    role: "member",
    partnerCategory: "", 
    tribe: "All Tribes",
    gender: "male",
    dateOfBirth: "",
    maritalStatus: "SINGLE",
    partnerName: "",
    separationDate: "",
    occupation: "",
    isStudent: false,
    schoolName: "",
    salvationDate: "",
    waterBaptized: false,
    spiritBaptized: false,
    attendsCellGroup: false,
    cellGroupName: "",
    previousChurchMember: false,
    previousChurchName: "",
    reasonForLeaving: "",
    reasonForJoining: "",
    ministryInterests: [] as string[],
    spiritualInfo: "",
    region: "",
    country: "Zambia",
    city: "",
    street: "",
    photoBase64: "",
    commitmentSigned: false
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isAuthLoading && user && step === "AUTH") {
      router.push("/dashboard");
    }
  }, [user, isAuthLoading, router, step]);

  const handleAuthSuccess = async (uid: string) => {
    setUserId(uid);
    if (email) localStorage.setItem("last_login_email", email);
    if (phoneNumber) localStorage.setItem("last_login_phone", phoneNumber);

    try {
      const docRef = doc(firestore, "profiles", uid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists() && !isSignUp) {
        await updateDoc(docRef, { 
          lastLoginAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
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
      toast({ variant: "destructive", title: "Login Error", description: error.message });
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !phoneNumber) return;
    setLoading(true);
    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          'size': 'invisible'
        });
      }
      const result = await signInWithPhoneNumber(auth, phoneNumber, window.recaptchaVerifier);
      setConfirmationResult(result);
      toast({ title: "OTP Sent" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Login Error", description: error.message });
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

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const inputRef = e.target;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, photoBase64: reader.result as string }));
      toast({ title: "Signal Captured", description: "Identity image ready." });
      // Reset input so same file can be re-selected if retry needed
      if (inputRef) inputRef.value = "";
    };
    reader.readAsDataURL(file);
  };

  const handleFinalSubmit = async () => {
    if (!userId || !firestore || !auth?.currentUser) return;
    setLoading(true);
    try {
      // 1. Vault Dispatch for Profile Photo
      let photoId = "";
      if (formData.photoBase64) {
        photoId = `identity_${userId}_${Date.now()}`;
        await storeMedia(photoId, formData.photoBase64);
      }

      await updateProfile(auth.currentUser, {
        displayName: formData.fullName
      });

      const userEmail = email || auth.currentUser.email || "";
      const userPhone = phoneNumber || auth.currentUser.phoneNumber || "";
      const isAdminUser = checkIsAdmin(userEmail, userPhone);

      const profileData = {
        ...formData,
        id: userId,
        email: userEmail,
        phoneNumber: userPhone,
        photoURL: photoId, // Store ID instead of large base64
        photoBase64: "", // Clear base64
        roleId: isAdminUser ? "High Command" : (formData.role === "leader" ? "Coordinator" : formData.role === "partner" ? "Member" : "Member"),
        status: "Active",
        hubId: "Global Network",
        commitmentDate: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await setDoc(doc(firestore, "profiles", userId), profileData);

      await addDoc(collection(firestore, "posts"), {
        userId: userId,
        author: formData.fullName,
        role: profileData.roleId,
        avatar: photoId,
        content: formData.role === "partner" 
          ? `I have committed my stewardship as a ${formData.partnerCategory}! Excited to synchronize with the Global Hub Network.`
          : `I have committed my purpose to the body of Christ at Growing In Faith Global Church! Excited to serve with the ${formData.tribe} Tribe.`,
        createdAt: serverTimestamp(),
        type: "INTRODUCTION",
        verifiedBy: [],
        briefs: []
      });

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
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Email Address</Label>
                  <Input type="email" placeholder="member@church.net" className="bg-white/5 border-white/10 text-white h-12 rounded-xl" value={email || ""} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Password</Label>
                  <Input type="password" placeholder="••••••••" className="bg-white/5 border-white/10 text-white h-12 rounded-xl" value={password || ""} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <Button type="submit" disabled={loading} className="w-full h-14 bg-white text-black font-black uppercase text-[11px] rounded-full hover:bg-slate-100 transition-all">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (isSignUp ? "Establish Account" : "Log In")}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </form>
            </TabsContent>
            <TabsContent value="phone" className="mt-8 space-y-6">
              <div id="recaptcha-container"></div>
              {!confirmationResult ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Phone Number</Label>
                    <Input placeholder="+265..." className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={phoneNumber || ""} onChange={(e) => setPhoneNumber(e.target.value)} required />
                  </div>
                  <Button type="submit" disabled={loading || !phoneNumber} className="w-full h-14 bg-white text-black hover:bg-slate-100 rounded-full font-black text-[11px]">Request Signal</Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">OTP Code</Label>
                    <Input placeholder="Enter 6-digit code" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={otp || ""} onChange={(e) => setOtp(e.target.value)} required />
                  </div>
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
            <RadioGroup defaultValue="member" className="grid grid-cols-1 sm:grid-cols-3 gap-4" onValueChange={(v) => setFormData(prev => ({ ...prev, role: v }))}>
              <Label htmlFor="leader" className="flex flex-col items-center gap-4 rounded-3xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 peer-checked:border-primary transition-all cursor-pointer">
                <Shield className="h-8 w-8 text-primary" /><RadioGroupItem value="leader" id="leader" className="sr-only" />
                <span className="text-[10px] font-black uppercase">Leadership</span>
              </Label>
              <Label htmlFor="member" className="flex flex-col items-center gap-4 rounded-3xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 peer-checked:border-primary transition-all cursor-pointer">
                <Users className="h-8 w-8 text-primary" /><RadioGroupItem value="member" id="member" className="sr-only" />
                <span className="text-[10px] font-black uppercase">Member</span>
              </Label>
              <Label htmlFor="partner" className="flex flex-col items-center gap-4 rounded-3xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 peer-checked:border-primary transition-all cursor-pointer">
                <Handshake className="h-8 w-8 text-primary" /><RadioGroupItem value="partner" id="partner" className="sr-only" />
                <span className="text-[10px] font-black uppercase">Global Partner</span>
              </Label>
            </RadioGroup>
            <Button onClick={() => setStep(formData.role === "partner" ? "PARTNER_TYPE" : "TRIBE")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Next Phase</Button>
          </div>
        );
      case "PARTNER_TYPE":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <h2 className="text-2xl font-black uppercase italic">Partner Category</h2>
            <RadioGroup defaultValue="Growing In Faith Global Church Partner" className="grid grid-cols-1 gap-4" onValueChange={(v) => setFormData(prev => ({ ...prev, partnerCategory: v }))}>
              <Label htmlFor="cat-gifgc" className="flex items-center gap-4 rounded-2xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 cursor-pointer transition-all">
                <Globe className="h-6 w-6 text-primary" /><RadioGroupItem value="Growing In Faith Global Church Partner" id="cat-gifgc" className="sr-only" />
                <span className="text-[10px] font-black uppercase">Growing In Faith Global Church</span>
              </Label>
              <Label htmlFor="cat-bondservant" className="flex items-center gap-4 rounded-2xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 cursor-pointer transition-all">
                <Crown className="h-6 w-6 text-primary" /><RadioGroupItem value="Joseph & Norah Tryson Partner" id="cat-bondservant" className="sr-only" />
                <span className="text-[10px] font-black uppercase">Bondservants Joseph & Norah Tryson</span>
              </Label>
            </RadioGroup>
            <Button onClick={() => setStep("TRIBE")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Authorize Category</Button>
          </div>
        );
      case "TRIBE":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <h2 className="text-2xl font-black uppercase italic">Tribe Alignment</h2>
            <div className="grid grid-cols-2 gap-4">
              {TRIBES.map((tribe) => (
                <Label key={tribe.id} className={cn("flex flex-col items-center gap-3 p-6 rounded-2xl border-2 bg-white/5 hover:bg-white/10 cursor-pointer transition-all", formData.tribe === tribe.id ? "border-primary" : "border-white/5")}>
                  <tribe.icon className="h-6 w-6 text-primary" />
                  <input type="radio" className="sr-only" name="tribe" checked={formData.tribe === tribe.id} onChange={() => setFormData(prev => ({...prev, tribe: tribe.id}))} />
                  <span className="text-[10px] font-black uppercase">{tribe.label}</span>
                </Label>
              ))}
            </div>
            <Button onClick={() => setStep("PERSONAL")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Next Phase</Button>
          </div>
        );
      case "PERSONAL":
        return (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-black uppercase italic text-center">Personal Information</h2>
            <div className="space-y-4">
              <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Full Name</Label><Input value={formData.fullName || ""} onChange={e => setFormData(prev => ({...prev, fullName: e.target.value}))} className="bg-white/5 border-white/10 h-11 text-white" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Gender</Label><Select onValueChange={v => setFormData(prev => ({...prev, gender: v}))} defaultValue={formData.gender}><SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="male">MALE</SelectItem><SelectItem value="female">FEMALE</SelectItem></SelectContent></Select></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Date of Birth</Label><Input type="date" value={formData.dateOfBirth || ""} onChange={e => setFormData(prev => ({...prev, dateOfBirth: e.target.value}))} className="bg-white/5 border-white/10 h-11 text-white" /></div>
              </div>
              <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Occupation / School</Label><Input value={formData.occupation || ""} onChange={e => setFormData(prev => ({...prev, occupation: e.target.value}))} className="bg-white/5 border-white/10 h-11 text-white" placeholder="Profession or school name" /></div>
            </div>
            <Button onClick={() => setStep("STATUS")} disabled={!formData.fullName || !formData.dateOfBirth} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Next Phase</Button>
          </div>
        );
      case "STATUS":
        return (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-black uppercase italic text-center">Marital Integrity</h2>
            <div className="space-y-4">
              <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Marital Status</Label>
                <Select value={formData.maritalStatus} onValueChange={v => setFormData(prev => ({...prev, maritalStatus: v}))}>
                  <SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white">
                    {MARITAL_STATUS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {(formData.maritalStatus === "MARRIED" || formData.maritalStatus === "ENGAGED") && (
                <div className="space-y-2 animate-in slide-in-from-top-2"><Label className="text-[9px] font-black uppercase text-slate-500">Name of Partner</Label><Input value={formData.partnerName || ""} onChange={e => setFormData(prev => ({...prev, partnerName: e.target.value}))} className="bg-white/5 border-white/10 h-11 text-white" /></div>
              )}
              {(formData.maritalStatus === "DIVORCED" || formData.maritalStatus === "SEPARATED") && (
                <div className="space-y-2 animate-in slide-in-from-top-2"><Label className="text-[9px] font-black uppercase text-slate-500">Date of Separation</Label><Input type="date" value={formData.separationDate || ""} onChange={e => setFormData(prev => ({...prev, separationDate: e.target.value}))} className="bg-white/5 border-white/10 h-11 text-white" /></div>
              )}
            </div>
            <Button onClick={() => setStep("LOCATION")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Next Phase</Button>
          </div>
        );
      case "LOCATION":
        return (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-black uppercase italic text-center">Territorial Coordinates</h2>
            <div className="space-y-4">
              <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Country</Label>
                <Select value={formData.country} onValueChange={v => setFormData(prev => ({...prev, country: v}))}><SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-[#0b0e14] text-white h-[300px]">{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
              </div>
              <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">City</Label><Input value={formData.city || ""} onChange={e => setFormData(prev => ({...prev, city: e.target.value}))} className="bg-white/5 border-white/10 h-11 text-white" /></div>
              <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Street Address</Label><Input value={formData.street || ""} onChange={e => setFormData(prev => ({...prev, street: e.target.value}))} className="bg-white/5 border-white/10 h-11 text-white" /></div>
            </div>
            <Button onClick={() => setStep("SPIRITUAL")} disabled={!formData.city} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Next Phase</Button>
          </div>
        );
      case "SPIRITUAL":
        return (
          <div className="space-y-6 animate-fade-in">
             <ScrollArea className="h-[450px] pr-4">
              <div className="space-y-8 pb-10">
                <h2 className="text-2xl font-black uppercase italic text-center">Spiritual Dossier</h2>
                <div className="space-y-4">
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Salvation Date (Approximate)</Label><Input type="date" value={formData.salvationDate || ""} onChange={e => setFormData(prev => ({...prev, salvationDate: e.target.value}))} className="bg-white/5 border-white/10 h-11 text-white" /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                      <Label className="text-[8px] font-black uppercase">Water Baptized?</Label>
                      <Switch checked={formData.waterBaptized} onCheckedChange={v => setFormData(prev => ({...prev, waterBaptized: v}))} />
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                      <Label className="text-[8px] font-black uppercase">Holy Spirit Baptized?</Label>
                      <Switch checked={formData.spiritBaptized} onCheckedChange={v => setFormData(prev => ({...prev, spiritBaptized: v}))} />
                    </div>
                  </div>
                  <div className="space-y-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                    <div className="flex items-center justify-between"><Label className="text-[9px] font-black uppercase">Part of a Cell Group?</Label><Switch checked={formData.attendsCellGroup} onCheckedChange={v => setFormData(prev => ({...prev, attendsCellGroup: v}))} /></div>
                    {formData.attendsCellGroup && <Input placeholder="Cell Group Name" value={formData.cellGroupName || ""} onChange={e => setFormData(prev => ({...prev, cellGroupName: e.target.value}))} className="bg-white/10 border-white/10 h-10 text-white text-xs mt-2" />}
                  </div>
                  <div className="space-y-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                    <div className="flex items-center justify-between"><Label className="text-[9px] font-black uppercase">Previous Church Member?</Label><Switch checked={formData.previousChurchMember} onCheckedChange={v => setFormData(prev => ({...prev, previousChurchMember: v}))} /></div>
                    {formData.previousChurchMember && (
                      <div className="space-y-2 mt-2">
                        <Input placeholder="Church Name" value={formData.previousChurchName || ""} onChange={e => setFormData(prev => ({...prev, previousChurchName: e.target.value}))} className="bg-white/10 border-white/10 h-10 text-white text-xs" />
                        <Textarea placeholder="Reason for leaving" value={formData.reasonForLeaving || ""} onChange={e => setFormData(prev => ({...prev, reasonForLeaving: e.target.value}))} className="bg-white/10 border-white/10 text-xs min-h-[60px]" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Why join this commission?</Label><Textarea value={formData.reasonForJoining || ""} onChange={e => setFormData(prev => ({...prev, reasonForJoining: e.target.value}))} className="bg-white/5 border-white/10 text-xs min-h-[80px]" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Ministry Interests</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {INTEREST_AREAS.map(area => (
                        <div key={area} className="flex items-center gap-2">
                          <Checkbox checked={formData.ministryInterests.includes(area)} onCheckedChange={checked => {
                            const next = checked ? [...formData.ministryInterests, area] : formData.ministryInterests.filter(a => a !== area);
                            setFormData(prev => ({...prev, ministryInterests: next}));
                          }} />
                          <span className="text-[9px] font-bold uppercase text-slate-400">{area}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
             </ScrollArea>
             <Button onClick={() => setStep("COMMITMENT")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Next Phase</Button>
          </div>
        );
      case "COMMITMENT":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <h2 className="text-2xl font-black uppercase italic">Solemn Commitment</h2>
            <Card className="bg-white/5 border-white/10 p-6 rounded-3xl text-left">
              <p className="text-sm italic leading-relaxed text-slate-300 font-medium">
                "I <span className="text-primary font-black not-italic">{formData.fullName || "Citizen"}</span> desire to become a member of the Growing In Faith Global Church as to serve my purpose in the body of Christ according, to His will calling and election in me. I commit to live a life worthy of Christ and to fully please Him. Support the vision, mission, and leadership of the church. Attend services regularly and participate in church activities. Serve faithfully with my gifts, talents, and resources."
              </p>
            </Card>
            <div className="flex items-center justify-center gap-4 bg-primary/10 p-4 rounded-2xl border border-primary/20">
               <Checkbox id="confirm-commit" checked={formData.commitmentSigned} onCheckedChange={v => setFormData(prev => ({...prev, commitmentSigned: !!v}))} className="h-6 w-6 border-white" />
               <Label htmlFor="confirm-commit" className="font-black uppercase italic text-xs cursor-pointer">I Solemnly Commit</Label>
            </div>
            <Button onClick={() => setStep("PHOTO")} disabled={!formData.commitmentSigned} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">Acknowledge & Sign</Button>
          </div>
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
              <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Authorize Image Upload</p>
            </div>
            <Button onClick={handleFinalSubmit} disabled={loading} className="w-full h-14 bg-primary text-white font-black uppercase rounded-full">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Establish Identity"}</Button>
          </div>
        );
      case "COMPLETE":
        return (
          <div className="text-center space-y-8 py-10 animate-fade-in">
            <div className="inline-flex items-center justify-center p-6 bg-emerald-500 rounded-full shadow-2xl animate-bounce"><CheckCircle2 className="h-16 w-16 text-white" /></div>
            <h2 className="text-3xl font-black uppercase italic">Mantle Established</h2>
          </div>
        );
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