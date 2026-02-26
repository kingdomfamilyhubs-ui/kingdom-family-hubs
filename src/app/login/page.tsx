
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
import { useAuth, useFirestore } from "@/firebase";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Shield, ArrowRight, Loader2, Camera, User as UserIcon, Globe, CheckCircle2, Crown, Bird, Anchor, Phone, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const ADMIN_EMAIL = "kingdomfamilyhubs@gmail.com";
const CONTINENTS = ["Africa", "Asia", "Europe", "North America", "South America", "Oceania", "Antarctica"];
const TRIBES = [
  { id: "Eagles", label: "Eagles", icon: Bird, description: "Strategic vision and spiritual oversight." },
  { id: "Lions", label: "Lions", icon: Crown, description: "Frontline leadership and authority." },
  { id: "Authorities", label: "Authorities (Marines)", icon: Anchor, description: "Specialized spiritual operations." },
  { id: "All Tribes", label: "All Tribes", icon: Globe, description: "Global unity and inter-tribal coordination." },
];
const COUNTRIES = ["Malawi", "South Africa", "Nigeria", "Kenya", "Ghana", "USA", "United Kingdom", "Canada", "Australia", "India", "Brazil", "Germany", "France", "Zambia", "Zimbabwe", "Tanzania", "Botswana", "Namibia", "Others"].sort();

type SignupStep = "AUTH" | "ROLE" | "TRIBE" | "PERSONAL" | "LOCATION" | "PHOTO" | "COMPLETE";

declare global {
  interface Window {
    recaptchaVerifier: any;
  }
}

export default function LoginPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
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
    tribe: "All Tribes",
    gender: "male",
    dateOfBirth: "",
    region: "",
    country: "",
    city: "",
    street: "",
    photoBase64: ""
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Ensure recaptcha verifier is cleaned up on unmount
    return () => {
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = null;
      }
    };
  }, []);

  const setupRecaptcha = () => {
    if (!auth) return;
    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          'size': 'invisible',
          'callback': () => {}
        });
      }
    } catch (e) {
      console.error("Recaptcha init error", e);
    }
  };

  const handleAuthSuccess = async (uid: string) => {
    setUserId(uid);
    try {
      const docRef = doc(firestore, "profiles", uid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists() && !isSignUp) {
        router.push("/dashboard");
      } else {
        setStep("ROLE");
      }
    } catch (e) {
      // If profile fetch fails, assume it's a new registration flow
      setStep("ROLE");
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
      let message = error.message;
      if (error.code === 'auth/operation-not-allowed') {
        message = "Authentication provider not enabled. High Command must enable Email/Password in the Firebase Console.";
      }
      toast({ variant: "destructive", title: "Signal Error", description: message });
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !phoneNumber) return;
    setLoading(true);
    try {
      setupRecaptcha();
      const result = await signInWithPhoneNumber(auth, phoneNumber, window.recaptchaVerifier);
      setConfirmationResult(result);
      toast({ title: "OTP Dispatched", description: "Verification signal sent to your device." });
    } catch (error: any) {
      let message = error.message;
      if (error.code === 'auth/operation-not-allowed') {
        message = "Phone Authentication is not enabled. High Command must enable 'Phone' in the Firebase Console.";
      }
      toast({ variant: "destructive", title: "Signal Error", description: message });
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
      toast({ variant: "destructive", title: "Verification Failed", description: "Incorrect OTP signal." });
    } finally {
      setLoading(false);
    }
  };

  const handleFinalSubmit = async () => {
    if (!userId || !firestore || !auth?.currentUser) return;
    setLoading(true);
    try {
      await updateProfile(auth.currentUser, {
        displayName: formData.fullName,
        photoURL: formData.photoBase64 || null
      });

      const userEmail = email || auth.currentUser.email || "";
      const isAdmin = (userEmail === ADMIN_EMAIL);

      await setDoc(doc(firestore, "profiles", userId), {
        id: userId,
        fullName: formData.fullName,
        email: userEmail,
        phoneNumber: phoneNumber || auth.currentUser.phoneNumber || "",
        gender: formData.gender,
        tribe: formData.tribe,
        dateOfBirth: formData.dateOfBirth,
        region: formData.region,
        country: formData.country,
        city: formData.city,
        street: formData.street,
        photoURL: formData.photoBase64,
        roleId: isAdmin ? "High Command" : (formData.role === "leader" ? "Coordinator" : "Member"),
        status: isAdmin ? "Active" : "Pending Verification",
        hubId: "Global Network",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      setStep("COMPLETE");
      setTimeout(() => {
        router.push("/dashboard");
      }, 2000);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Registration Error", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData({ ...formData, photoBase64: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const renderStep = () => {
    switch (step) {
      case "AUTH":
        return (
          <Tabs defaultValue="email" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-white/5 rounded-full p-1 h-12">
              <TabsTrigger value="email" className="rounded-full font-bold uppercase text-[10px] tracking-widest">Email</TabsTrigger>
              <TabsTrigger value="phone" className="rounded-full font-bold uppercase text-[10px] tracking-widest">Phone</TabsTrigger>
            </TabsList>
            
            <TabsContent value="email" className="mt-8 space-y-6">
              <form onSubmit={handleEmailAuth} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Email Address</Label>
                  <Input type="email" placeholder="citizen@hub.net" className="bg-white/5 border-white/10 text-white h-12 rounded-xl" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Access Key</Label>
                  <Input type="password" placeholder="••••••••" className="bg-white/5 border-white/10 text-white h-12 rounded-xl" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <Button type="submit" disabled={loading} className="w-full h-14 bg-white text-black hover:bg-slate-100 rounded-full font-black uppercase tracking-widest text-[11px] shadow-xl mt-4">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (isSignUp ? "Establish Citizenship" : "Establish Link")}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="phone" className="mt-8 space-y-6">
              <div id="recaptcha-container"></div>
              {!confirmationResult ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Phone Number (with country code)</Label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <Input placeholder="+265 888 000 000" className="pl-12 bg-white/5 border-white/10 h-12 rounded-xl text-white" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required />
                    </div>
                  </div>
                  <Button type="submit" disabled={loading || !phoneNumber} className="w-full h-14 bg-white text-black hover:bg-slate-100 rounded-full font-black uppercase tracking-widest text-[11px] shadow-xl mt-4">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Request Verification Code"}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Verification Code (OTP)</Label>
                    <div className="relative">
                      <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <Input placeholder="Enter 6-digit code" className="pl-12 bg-white/5 border-white/10 h-12 rounded-xl text-white" value={otp} onChange={(e) => setOtp(e.target.value)} required />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button type="submit" disabled={loading || !otp} className="w-full h-14 bg-primary text-white rounded-full font-black uppercase tracking-widest text-[11px] shadow-xl">
                      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify Identity"}
                    </Button>
                    <Button variant="link" className="text-[9px] text-slate-500 uppercase font-bold" onClick={() => setConfirmationResult(null)}>Edit Phone Number</Button>
                  </div>
                </form>
              )}
            </TabsContent>
          </Tabs>
        );
      case "ROLE":
        return (
          <div className="space-y-8 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black uppercase italic">Select Clearance</h2>
              <p className="text-slate-400 text-xs font-medium">Choose your primary mandate within the grid.</p>
            </div>
            <RadioGroup defaultValue="member" className="grid grid-cols-2 gap-4" onValueChange={(v) => setFormData({ ...formData, role: v })}>
              <div>
                <RadioGroupItem value="leader" id="leader" className="peer sr-only" />
                <Label htmlFor="leader" className="flex flex-col items-center justify-between rounded-3xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 transition-all cursor-pointer">
                  <Shield className="mb-3 h-8 w-8 text-primary" />
                  <span className="text-sm font-black uppercase italic">Leader</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="member" id="member" className="peer sr-only" />
                <Label htmlFor="member" className="flex flex-col items-center justify-between rounded-3xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 transition-all cursor-pointer">
                  <Users className="mb-3 h-8 w-8 text-primary" />
                  <span className="text-sm font-black uppercase italic">Member</span>
                </Label>
              </div>
            </RadioGroup>
            <Button onClick={() => setStep("TRIBE")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full tracking-widest text-[11px]">Next: Tribe Alignment <ArrowRight className="h-4 w-4 ml-2" /></Button>
          </div>
        );
      case "TRIBE":
        return (
          <div className="space-y-8 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black uppercase italic">Tribe Alignment</h2>
              <p className="text-slate-400 text-xs font-medium">Align with your spiritual Tribe of War.</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {TRIBES.map((tribe) => (
                <div key={tribe.id}>
                  <input type="radio" id={tribe.id} name="tribe" value={tribe.id} className="peer sr-only" checked={formData.tribe === tribe.id} onChange={() => setFormData({...formData, tribe: tribe.id})} />
                  <Label htmlFor={tribe.id} className="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-white/5 bg-white/5 hover:bg-white/10 peer-checked:border-primary peer-checked:bg-primary/10 cursor-pointer transition-all h-full text-center">
                    <tribe.icon className="h-6 w-6 text-primary" />
                    <span className="text-[10px] font-black uppercase">{tribe.label}</span>
                    <span className="text-[8px] text-slate-500 font-medium leading-tight">{tribe.description}</span>
                  </Label>
                </div>
              ))}
            </div>
            <Button onClick={() => setStep("PERSONAL")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full tracking-widest text-[11px]">Next: Personal Dossier <ArrowRight className="h-4 w-4 ml-2" /></Button>
          </div>
        );
      case "PERSONAL":
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black uppercase italic">Personal Identification</h2>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Full Legal Name</Label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <Input placeholder="Enter full name" className="pl-12 bg-white/5 border-white/10 h-12 rounded-xl text-white" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Gender</Label>
                <Select onValueChange={(v) => setFormData({ ...formData, gender: v })}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white"><SelectValue placeholder="Select gender" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Date of Birth</Label>
                <Input type="date" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={formData.dateOfBirth} onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })} />
              </div>
            </div>
            <Button onClick={() => setStep("LOCATION")} disabled={!formData.fullName || !formData.dateOfBirth} className="w-full h-14 bg-white text-black font-black uppercase rounded-full tracking-widest text-[11px]">Define Coordinates</Button>
          </div>
        );
      case "LOCATION":
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black uppercase italic">Geographic Coordinates</h2>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Select onValueChange={(v) => setFormData({ ...formData, region: v })}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white"><SelectValue placeholder="Continent" /></SelectTrigger>
                  <SelectContent>{CONTINENTS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
                <Select onValueChange={(v) => setFormData({ ...formData, country: v })}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white"><SelectValue placeholder="Country" /></SelectTrigger>
                  <SelectContent>{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <Input placeholder="City" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} />
              <Input placeholder="Street Address" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={formData.street} onChange={(e) => setFormData({ ...formData, street: e.target.value })} />
            </div>
            <Button onClick={() => setStep("PHOTO")} disabled={!formData.region || !formData.country || !formData.city} className="w-full h-14 bg-white text-black font-black uppercase rounded-full tracking-widest text-[11px]">Identity Capture</Button>
          </div>
        );
      case "PHOTO":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <div className="space-y-2"><h2 className="text-2xl font-black uppercase italic">Visual Verification</h2></div>
            <div className="flex flex-col items-center gap-6">
              <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <Avatar className="h-40 w-40 rounded-[2.5rem] ring-4 ring-primary/20 shadow-2xl transition-transform group-hover:scale-95">
                  <AvatarImage src={formData.photoBase64} className="object-cover" />
                  <AvatarFallback className="bg-white/5 text-slate-500"><Camera className="h-12 w-12" /></AvatarFallback>
                </Avatar>
                <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} className="hidden" accept="image/*" />
              </div>
              <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Click to upload tactical avatar</p>
            </div>
            <Button onClick={handleFinalSubmit} disabled={loading} className="w-full h-14 bg-primary text-white font-black uppercase rounded-full tracking-widest text-[11px] shadow-xl shadow-primary/20">{loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Globe className="h-4 w-4 mr-2" />} Finalize Citizenship</Button>
          </div>
        );
      case "COMPLETE":
        return (
          <div className="text-center space-y-8 py-10 animate-fade-in">
            <div className="inline-flex items-center justify-center p-6 bg-emerald-500 rounded-[3rem] shadow-2xl animate-bounce"><CheckCircle2 className="h-16 w-16 text-white" /></div>
            <div className="space-y-3"><h2 className="text-4xl font-black uppercase italic">Verified</h2><p className="text-slate-400 font-medium">Welcome to the network, Citizen {formData.fullName.split(' ')[0] || 'Member'}.</p></div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 bg-gradient-to-b from-slate-50 to-white">
      <div className="w-full max-w-lg space-y-8">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-primary rounded-2xl shadow-xl shadow-primary/20 mb-4"><Users className="h-8 w-8 text-white" /></div>
          <div className="space-y-1"><h1 className="text-4xl font-black uppercase tracking-tighter">Kingdom Hub</h1><p className="text-[10px] font-black tracking-[0.4em] text-primary uppercase">Identity Verification</p></div>
        </div>
        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none"><Shield className="h-[500px] w-[500px]" /></div>
          <CardHeader className="p-10 pb-0 relative z-10">{renderStep()}</CardHeader>
          <CardFooter className="p-10 pt-6 relative z-10 flex flex-col gap-4">
            {step === "AUTH" && (<div className="w-full border-t border-white/5 pt-6"><Button variant="link" className="w-full text-slate-400 hover:text-white font-bold uppercase tracking-widest text-[10px]" onClick={() => setIsSignUp(!isSignUp)}>{isSignUp ? "Already a citizen? Login" : "New to the Vision? Apply Now"}</Button></div>)}
            {step !== "AUTH" && step !== "COMPLETE" && (<div className="w-full flex justify-center gap-2">{["ROLE", "TRIBE", "PERSONAL", "LOCATION", "PHOTO"].map((s, idx) => (<div key={s} className={`h-1 rounded-full transition-all duration-500 ${(["ROLE", "TRIBE", "PERSONAL", "LOCATION", "PHOTO"].indexOf(step) >= idx) ? "w-8 bg-primary" : "w-2 bg-white/10"}`} />))}</div>)}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
