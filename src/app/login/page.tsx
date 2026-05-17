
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
import { Users, Shield, ArrowRight, Loader2, Camera, Globe, CheckCircle2, Crown, Bird, Anchor, Phone, ShieldCheck, MapPin, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { sendNotification } from "@/lib/notifications";
import { cn } from "@/lib/utils";

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com"];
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

type SignupStep = "AUTH" | "ROLE" | "TRIBE" | "PERSONAL" | "SPIRITUAL" | "LOCATION" | "PHOTO" | "COMPLETE";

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
    tribe: "All Tribes",
    gender: "male",
    dateOfBirth: "",
    spiritualInfo: "",
    region: "",
    country: "",
    city: "",
    street: "",
    photoBase64: ""
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isAuthLoading && user && step === "AUTH") {
      router.push("/dashboard");
    }
  }, [user, isAuthLoading, router, step]);

  useEffect(() => {
    const savedEmail = localStorage.getItem("last_login_email");
    const savedPhone = localStorage.getItem("last_login_phone");
    if (savedEmail) setEmail(savedEmail);
    if (savedPhone) setPhoneNumber(savedPhone);
  }, []);

  useEffect(() => {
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
      setupRecaptcha();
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

  const handleFinalSubmit = async () => {
    if (!userId || !firestore || !auth?.currentUser) return;
    setLoading(true);
    try {
      await updateProfile(auth.currentUser, {
        displayName: formData.fullName
      });

      const userEmail = email || auth.currentUser.email || "";
      const userPhone = phoneNumber || auth.currentUser.phoneNumber || "";
      const isAdmin = checkIsAdmin(userEmail, userPhone);

      const profileData = {
        id: userId,
        fullName: formData.fullName,
        email: userEmail,
        phoneNumber: userPhone,
        gender: formData.gender,
        tribe: formData.tribe,
        dateOfBirth: formData.dateOfBirth,
        spiritualInfo: formData.spiritualInfo,
        region: formData.region,
        country: formData.country,
        city: formData.city,
        street: formData.street,
        photoURL: formData.photoBase64,
        roleId: isAdmin ? "Admin" : (formData.role === "leader" ? "Coordinator" : "Member"),
        status: isAdmin ? "Active" : "Pending Verification",
        hubId: "Global Network",
        lastLoginAt: serverTimestamp(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await setDoc(doc(firestore, "profiles", userId), profileData);

      // 1. Create Introduction Post for the Community
      await addDoc(collection(firestore, "posts"), {
        userId: userId,
        author: formData.fullName,
        role: profileData.roleId,
        avatar: formData.photoBase64,
        content: `Grace and peace! I am ${formData.fullName}, and I have just joined the Growing In Faith Global Church network. I am aligned with the ${formData.tribe} Tribe. Looking forward to our collective growth!`,
        createdAt: serverTimestamp(),
        type: "INTRODUCTION",
        verifiedBy: [],
        briefs: []
      });

      // 2. Send Private Welcome Notification
      await sendNotification(firestore, userId, {
        title: "Account Established",
        message: `Welcome to the network, ${formData.fullName.split(' ')[0]}! Your identity is verified. Access the Academy or find a local Hub to begin your journey.`,
        type: "SUCCESS"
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
              <TabsTrigger value="email" className="rounded-full font-bold uppercase text-[10px]">Email</TabsTrigger>
              <TabsTrigger value="phone" className="rounded-full font-bold uppercase text-[10px]">Phone</TabsTrigger>
            </TabsList>
            
            <TabsContent value="email" className="mt-8 space-y-6">
              <form onSubmit={handleEmailAuth} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Email Address</Label>
                  <Input type="email" placeholder="member@church.net" className="bg-white/5 border-white/10 text-white h-12 rounded-xl focus:ring-primary" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Password</Label>
                  <Input type="password" placeholder="••••••••" className="bg-white/5 border-white/10 text-white h-12 rounded-xl focus:ring-primary" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <Button type="submit" disabled={loading} className="w-full h-14 bg-white text-black font-black uppercase text-[11px] shadow-xl mt-4 rounded-full hover:bg-slate-100 transition-all">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (isSignUp ? "Create Account" : "Log In")}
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
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <Input placeholder="+265..." className="pl-12 bg-white/5 border-white/10 h-12 rounded-xl text-white focus:ring-primary" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required />
                    </div>
                  </div>
                  <Button type="submit" disabled={loading || !phoneNumber} className="w-full h-14 bg-white text-black hover:bg-slate-100 rounded-full font-black uppercase text-[11px] shadow-xl mt-4">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Request Code"}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Verification Code</Label>
                    <div className="relative">
                      <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <Input placeholder="Enter 6-digit code" className="pl-12 bg-white/5 border-white/10 h-12 rounded-xl text-white focus:ring-primary" value={otp} onChange={(e) => setOtp(e.target.value)} required />
                    </div>
                  </div>
                  <Button type="submit" disabled={loading || !otp} className="w-full h-14 bg-primary text-white rounded-full font-black uppercase text-[11px] shadow-xl">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify Identity"}
                  </Button>
                </form>
              )}
            </TabsContent>
          </Tabs>
        );
      case "ROLE":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <div className="space-y-2">
              <h2 className="text-2xl font-black uppercase italic">Select Role</h2>
              <p className="text-slate-400 text-xs font-medium">Choose your primary involvement.</p>
            </div>
            <RadioGroup defaultValue="member" className="grid grid-cols-2 gap-4" onValueChange={(v) => setFormData({ ...formData, role: v })}>
              <div>
                <RadioGroupItem value="leader" id="leader" className="peer sr-only" />
                <Label htmlFor="leader" className="flex flex-col items-center justify-between rounded-3xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 transition-all cursor-pointer h-full text-center">
                  <Shield className="mb-3 h-8 w-8 text-primary" />
                  <span className="text-[10px] font-black uppercase italic">Leader</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="member" id="member" className="peer sr-only" />
                <Label htmlFor="member" className="flex flex-col items-center justify-between rounded-3xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 transition-all cursor-pointer h-full text-center">
                  <Users className="mb-3 h-8 w-8 text-primary" />
                  <span className="text-[10px] font-black uppercase italic">Member</span>
                </Label>
              </div>
            </RadioGroup>
            <Button onClick={() => setStep("TRIBE")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full text-[11px]">Next <ArrowRight className="h-4 w-4 ml-2" /></Button>
          </div>
        );
      case "TRIBE":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <div className="space-y-2"><h2 className="text-2xl font-black uppercase italic">Tribe Alignment</h2></div>
            <div className="grid grid-cols-2 gap-4">
              {TRIBES.map((tribe) => (
                <div key={tribe.id}>
                  <input type="radio" id={tribe.id} name="tribe" value={tribe.id} className="peer sr-only" checked={formData.tribe === tribe.id} onChange={() => setFormData({...formData, tribe: tribe.id})} />
                  <Label htmlFor={tribe.id} className="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-white/5 bg-white/5 hover:bg-white/10 peer-checked:border-primary peer-checked:bg-primary/10 cursor-pointer transition-all h-full text-center min-h-[100px] justify-center">
                    <tribe.icon className="h-6 w-6 text-primary" />
                    <span className="text-[10px] font-black uppercase">{tribe.label}</span>
                  </Label>
                </div>
              ))}
            </div>
            <Button onClick={() => setStep("PERSONAL")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full text-[11px]">Next <ArrowRight className="h-4 w-4 ml-2" /></Button>
          </div>
        );
      case "PERSONAL":
        return (
          <div className="space-y-6 animate-fade-in text-center">
            <div className="space-y-2"><h2 className="text-2xl font-black uppercase italic">Personal Details</h2></div>
            <div className="space-y-4 text-left">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Full Name</Label>
                <Input placeholder="Enter full name" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Gender</Label>
                  <Select onValueChange={(v) => setFormData({ ...formData, gender: v })} defaultValue={formData.gender}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white"><SelectValue placeholder="Gender" /></SelectTrigger>
                    <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Date of Birth</Label>
                  <Input type="date" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={formData.dateOfBirth} onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })} />
                </div>
              </div>
            </div>
            <Button onClick={() => setStep("SPIRITUAL")} disabled={!formData.fullName || !formData.dateOfBirth} className="w-full h-14 bg-white text-black font-black uppercase rounded-full text-[11px]">Next <ArrowRight className="h-4 w-4 ml-2" /></Button>
          </div>
        );
      case "SPIRITUAL":
        return (
          <div className="space-y-6 animate-fade-in text-center">
            <div className="space-y-2"><h2 className="text-2xl font-black uppercase italic">Ministry Background</h2></div>
            <div className="space-y-2 text-left">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Spiritual Info / Gifts</Label>
              <Textarea 
                placeholder="Share your spiritual journey, gifts, or ministry interests..." 
                className="bg-white/5 border-white/10 min-h-[150px] rounded-xl text-white text-xs leading-relaxed p-4" 
                value={formData.spiritualInfo} 
                onChange={(e) => setFormData({ ...formData, spiritualInfo: e.target.value })} 
              />
            </div>
            <Button onClick={() => setStep("LOCATION")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full text-[11px]">Next <ArrowRight className="h-4 w-4 ml-2" /></Button>
          </div>
        );
      case "LOCATION":
        return (
          <div className="space-y-6 animate-fade-in text-center">
            <div className="space-y-2"><h2 className="text-2xl font-black uppercase italic">Location</h2></div>
            <div className="space-y-4 text-left">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Country</Label>
                <Select onValueChange={(v) => setFormData({ ...formData, country: v })}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white"><SelectValue placeholder="Select Country" /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] border-white/10 text-white h-[300px]">{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <Input placeholder="City" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} />
              <Input placeholder="Street Address" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={formData.street} onChange={(e) => setFormData({ ...formData, street: e.target.value })} />
            </div>
            <Button onClick={() => setStep("PHOTO")} disabled={!formData.country || !formData.city} className="w-full h-14 bg-white text-black font-black uppercase rounded-full text-[11px]">Next <ArrowRight className="h-4 w-4 ml-2" /></Button>
          </div>
        );
      case "PHOTO":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <div className="space-y-2"><h2 className="text-2xl font-black uppercase italic">Profile Photo</h2></div>
            <div className="flex flex-col items-center gap-6">
              <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <Avatar className="h-40 w-40 rounded-[2.5rem] ring-4 ring-primary/20 shadow-2xl overflow-hidden">
                  <AvatarImage src={formData.photoBase64} className="object-cover" />
                  <AvatarFallback className="bg-white/5 text-slate-500"><Camera className="h-12 w-12" /></AvatarFallback>
                </Avatar>
                <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} className="hidden" accept="image/*" />
              </div>
              <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Click to upload your photo</p>
            </div>
            <Button onClick={handleFinalSubmit} disabled={loading} className="w-full h-14 bg-primary text-white font-black uppercase rounded-full text-[11px] shadow-xl">{loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "Finish Registration"}</Button>
          </div>
        );
      case "COMPLETE":
        return (
          <div className="text-center space-y-8 py-10 animate-fade-in">
            <div className="inline-flex items-center justify-center p-6 bg-emerald-500 rounded-[3rem] shadow-2xl animate-bounce"><CheckCircle2 className="h-16 w-16 text-white" /></div>
            <div className="space-y-3"><h2 className="text-4xl font-black uppercase italic">Registration Complete</h2><p className="text-slate-400 font-medium">Welcome to the church network.</p></div>
          </div>
        );
    }
  };

  if (isAuthLoading && step === "AUTH") {
    return (
      <div className="min-h-screen bg-[#0b0e14] flex flex-col items-center justify-center p-6 text-white">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4 bg-gradient-to-b from-slate-50 to-white overflow-y-auto">
      <div className="w-full max-w-lg space-y-8 py-10">
        <div className="text-center space-y-6">
          <div className="inline-flex items-center justify-center p-3 bg-primary rounded-2xl shadow-xl shadow-primary/20 mb-2">
            <Users className="h-8 w-8 text-white" />
          </div>
          <div className="space-y-2">
            <h2 className="text-[10px] font-black tracking-[0.5em] text-primary uppercase">Growing In Faith Global Church</h2>
            <h1 className="text-4xl font-black uppercase tracking-tighter">Kingdom Hub</h1>
            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em]">Member Portal • Digital Signal</p>
          </div>
        </div>
        
        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none"><Shield className="h-[500px] w-[500px]" /></div>
          
          <div className="p-6 md:p-10 pb-0 relative z-10">
            {renderStep()}
          </div>
          
          <CardFooter className="p-6 md:p-10 pt-6 relative z-10 flex flex-col gap-6">
            {step === "AUTH" && (
              <div className="w-full border-t border-white/5 pt-6">
                <Button 
                  variant="link" 
                  className="w-full text-slate-400 hover:text-white font-bold uppercase tracking-widest text-[10px]" 
                  onClick={() => setIsSignUp(!isSignUp)}
                >
                  {isSignUp ? "Already have an account? Log In" : "New to the Church? Join Now"}
                </Button>
              </div>
            )}
            
            {step !== "AUTH" && step !== "COMPLETE" && (
              <div className="w-full flex justify-center gap-2">
                {["ROLE", "TRIBE", "PERSONAL", "SPIRITUAL", "LOCATION", "PHOTO"].map((s, idx) => {
                  const stepIndex = ["ROLE", "TRIBE", "PERSONAL", "SPIRITUAL", "LOCATION", "PHOTO"].indexOf(step);
                  return (
                    <div 
                      key={s} 
                      className={cn(
                        "h-1 rounded-full transition-all duration-500",
                        stepIndex >= idx ? "w-8 bg-primary" : "w-2 bg-white/10"
                      )} 
                    />
                  );
                })}
              </div>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
