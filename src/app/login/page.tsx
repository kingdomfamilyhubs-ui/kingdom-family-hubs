
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPhoneNumber, 
  RecaptchaVerifier,
  ConfirmationResult,
  updateProfile
} from "firebase/auth";
import { useAuth, useFirestore } from "@/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Mail, Phone, Shield, ArrowRight, Loader2, ChevronLeft, Camera, MapPin, User as UserIcon, Globe, Calendar as CalendarIcon, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// Tactical Data
const CONTINENTS = [
  "Africa", "Asia", "Europe", "North America", "South America", "Oceania", "Antarctica"
];

const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
  "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic",
  "Denmark", "Djibouti", "Dominica", "Dominican Republic",
  "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia",
  "Fiji", "Finland", "France",
  "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Honduras", "Hungary",
  "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy",
  "Jamaica", "Japan", "Jordan",
  "Kazakhstan", "Kenya", "Kiribati", "Korea, North", "Korea, South", "Kosovo", "Kuwait", "Kyrgyzstan",
  "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
  "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
  "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Macedonia", "Norway",
  "Oman",
  "Pakistan", "Palau", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal",
  "Qatar",
  "Romania", "Russia", "Rwanda",
  "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria",
  "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu",
  "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan",
  "Vanuatu", "Vatican City", "Venezuela", "Vietnam",
  "Yemen",
  "Zambia", "Zimbabwe"
];

type SignupStep = "AUTH" | "ROLE" | "PERSONAL" | "LOCATION" | "PHOTO" | "COMPLETE";

export default function LoginPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [step, setStep] = useState<SignupStep>("AUTH");
  
  // Auth State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  // Profile State
  const [formData, setFormData] = useState({
    fullName: "",
    role: "member",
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
    if (auth && !isSignUp) {
      (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible'
      });
    }
  }, [auth, isSignUp]);

  const handleAuthSuccess = (uid: string) => {
    setUserId(uid);
    if (isSignUp) {
      setStep("ROLE");
    } else {
      router.push("/dashboard");
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setLoading(true);
    try {
      if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        handleAuthSuccess(userCredential.user.uid);
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        handleAuthSuccess(userCredential.user.uid);
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "Authentication Failed", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!auth || !phoneNumber) return;
    setLoading(true);
    try {
      const verifier = (window as any).recaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, phoneNumber, verifier);
      setConfirmationResult(result);
      toast({ title: "Code Dispatched", description: "Check your mobile device for the verification signal." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Signal Blocked", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!confirmationResult || !verificationCode) return;
    setLoading(true);
    try {
      const result = await confirmationResult.confirm(verificationCode);
      handleAuthSuccess(result.user.uid);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Verification Error", description: "Invalid code provided." });
    } finally {
      setLoading(false);
    }
  };

  const handleFinalSubmit = async () => {
    if (!userId || !firestore || !auth?.currentUser) return;
    setLoading(true);
    try {
      // Update Auth Profile
      await updateProfile(auth.currentUser, {
        displayName: formData.fullName,
        photoURL: formData.photoBase64 || null
      });

      // Save to Firestore
      await setDoc(doc(firestore, "users", userId), {
        id: userId,
        fullName: formData.fullName,
        email: email || auth.currentUser.email || "",
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth,
        region: formData.region,
        country: formData.country,
        city: formData.city,
        street: formData.street,
        profilePhotoUrl: formData.photoBase64,
        roleId: formData.role,
        status: "active",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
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
              <TabsTrigger value="email" className="rounded-full font-bold uppercase text-[10px] tracking-widest data-[state=active]:bg-white data-[state=active]:text-black">Email</TabsTrigger>
              <TabsTrigger value="phone" className="rounded-full font-bold uppercase text-[10px] tracking-widest data-[state=active]:bg-white data-[state=active]:text-black">Phone</TabsTrigger>
            </TabsList>
            
            <TabsContent value="email" className="mt-8 space-y-6">
              <form onSubmit={handleEmailAuth} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Email Address</Label>
                  <Input 
                    type="email" 
                    placeholder="citizen@hub.net" 
                    className="bg-white/5 border-white/10 text-white h-12 rounded-xl focus-visible:ring-primary"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Access Key</Label>
                  <Input 
                    type="password" 
                    placeholder="••••••••" 
                    className="bg-white/5 border-white/10 text-white h-12 rounded-xl focus-visible:ring-primary"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" disabled={loading} className="w-full h-14 bg-white text-black hover:bg-slate-100 rounded-full font-black uppercase tracking-widest text-[11px] shadow-xl mt-4">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (isSignUp ? "Establish Citizenship" : "Establish Link")}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="phone" className="mt-8 space-y-6">
              {!confirmationResult ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Global Phone Link</Label>
                    <Input 
                      type="tel" 
                      placeholder="+1 234 567 8900" 
                      className="bg-white/5 border-white/10 text-white h-12 rounded-xl focus-visible:ring-primary"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>
                  <Button onClick={handleSendOtp} disabled={loading || !phoneNumber} className="w-full h-14 bg-white text-black hover:bg-slate-100 rounded-full font-black uppercase tracking-widest text-[11px] shadow-xl">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Dispatch Signal"}
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Verification Signal</Label>
                    <Input 
                      type="text" 
                      placeholder="6-digit code" 
                      className="bg-white/5 border-white/10 text-white h-12 rounded-xl focus-visible:ring-primary text-center tracking-[0.5em]"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                    />
                  </div>
                  <Button onClick={handleVerifyOtp} disabled={loading} className="w-full h-14 bg-white text-black hover:bg-slate-100 rounded-full font-black uppercase tracking-widest text-[11px] shadow-xl">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify Identity"}
                  </Button>
                  <Button variant="link" onClick={() => setConfirmationResult(null)} className="w-full text-slate-500 text-[10px] font-black uppercase">Resend Signal</Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        );

      case "ROLE":
        return (
          <div className="space-y-8 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black uppercase italic">Select Clearance</h2>
              <p className="text-slate-400 text-xs font-medium">Choose your primary mandate within the Hub network.</p>
            </div>
            <RadioGroup 
              defaultValue="member" 
              className="grid grid-cols-2 gap-4"
              onValueChange={(v) => setFormData({ ...formData, role: v })}
            >
              <div>
                <RadioGroupItem value="leader" id="leader" className="peer sr-only" />
                <Label
                  htmlFor="leader"
                  className="flex flex-col items-center justify-between rounded-3xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 transition-all cursor-pointer"
                >
                  <Shield className="mb-3 h-8 w-8 text-primary" />
                  <span className="text-sm font-black uppercase italic">Leader</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="member" id="member" className="peer sr-only" />
                <Label
                  htmlFor="member"
                  className="flex flex-col items-center justify-between rounded-3xl border-2 border-white/5 bg-white/5 p-6 hover:bg-white/10 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 transition-all cursor-pointer"
                >
                  <Users className="mb-3 h-8 w-8 text-primary" />
                  <span className="text-sm font-black uppercase italic">Member</span>
                </Label>
              </div>
            </RadioGroup>
            <Button onClick={() => setStep("PERSONAL")} className="w-full h-14 bg-white text-black font-black uppercase rounded-full tracking-widest text-[11px]">
              Proceed to Personal Dossier
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        );

      case "PERSONAL":
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black uppercase italic">Personal Identification</h2>
              <p className="text-slate-400 text-xs font-medium">Verify your primary coordinates.</p>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Full Legal Name</Label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <Input 
                    placeholder="Enter full name" 
                    className="pl-12 bg-white/5 border-white/10 h-12 rounded-xl"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Gender</Label>
                <Select onValueChange={(v) => setFormData({ ...formData, gender: v })}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Date of Birth</Label>
                <div className="relative">
                  <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <Input 
                    type="date"
                    className="pl-12 bg-white/5 border-white/10 h-12 rounded-xl"
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-4">
              <Button variant="ghost" onClick={() => setStep("ROLE")} className="flex-1 h-14 rounded-full font-black uppercase tracking-widest text-[10px] text-slate-500 hover:text-white">
                <ChevronLeft className="h-4 w-4 mr-2" /> Back
              </Button>
              <Button onClick={() => setStep("LOCATION")} disabled={!formData.fullName || !formData.dateOfBirth} className="flex-[2] h-14 bg-white text-black font-black uppercase rounded-full tracking-widest text-[11px]">
                Define Location
              </Button>
            </div>
          </div>
        );

      case "LOCATION":
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black uppercase italic">Geographic Coordinates</h2>
              <p className="text-slate-400 text-xs font-medium">Establish your physical Hub position.</p>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Continent</Label>
                  <Select onValueChange={(v) => setFormData({ ...formData, region: v })}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl">
                      <SelectValue placeholder="Region" />
                    </SelectTrigger>
                    <SelectContent>
                      {CONTINENTS.map(c => <SelectItem key={v} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Country</Label>
                  <Select onValueChange={(v) => setFormData({ ...formData, country: v })}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl">
                      <SelectValue placeholder="Country" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">City</Label>
                  <Input 
                    placeholder="City" 
                    className="bg-white/5 border-white/10 h-12 rounded-xl"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Street</Label>
                  <Input 
                    placeholder="Street Address" 
                    className="bg-white/5 border-white/10 h-12 rounded-xl"
                    value={formData.street}
                    onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-4">
              <Button variant="ghost" onClick={() => setStep("PERSONAL")} className="flex-1 h-14 rounded-full font-black uppercase tracking-widest text-[10px] text-slate-500 hover:text-white">
                <ChevronLeft className="h-4 w-4 mr-2" /> Back
              </Button>
              <Button onClick={() => setStep("PHOTO")} disabled={!formData.region || !formData.country || !formData.city} className="flex-[2] h-14 bg-white text-black font-black uppercase rounded-full tracking-widest text-[11px]">
                Identity Capture
              </Button>
            </div>
          </div>
        );

      case "PHOTO":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <div className="space-y-2">
              <h2 className="text-2xl font-black uppercase italic">Visual Verification</h2>
              <p className="text-slate-400 text-xs font-medium">Capture your citizen avatar.</p>
            </div>
            
            <div className="flex flex-col items-center gap-6">
              <div 
                className="relative group cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <Avatar className="h-40 w-40 rounded-[2.5rem] ring-4 ring-primary/20 shadow-2xl transition-transform group-hover:scale-95">
                  <AvatarImage src={formData.photoBase64} className="object-cover" />
                  <AvatarFallback className="bg-white/5 text-slate-500">
                    <Camera className="h-12 w-12" />
                  </AvatarFallback>
                </Avatar>
                <div className="absolute inset-0 bg-black/60 rounded-[2.5rem] opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <span className="text-[10px] font-black uppercase tracking-widest text-white">Upload Signal</span>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handlePhotoUpload} 
                  className="hidden" 
                  accept="image/*"
                />
              </div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Recommended: Standard tactical portrait</p>
            </div>

            <div className="flex gap-4">
              <Button variant="ghost" onClick={() => setStep("LOCATION")} className="flex-1 h-14 rounded-full font-black uppercase tracking-widest text-[10px] text-slate-500 hover:text-white">
                <ChevronLeft className="h-4 w-4 mr-2" /> Back
              </Button>
              <Button 
                onClick={handleFinalSubmit} 
                disabled={loading}
                className="flex-[2] h-14 bg-primary text-white font-black uppercase rounded-full tracking-widest text-[11px] shadow-xl shadow-primary/20"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Globe className="h-4 w-4 mr-2" />}
                Finalize Citizenship
              </Button>
            </div>
          </div>
        );

      case "COMPLETE":
        return (
          <div className="text-center space-y-8 py-10 animate-fade-in">
            <div className="inline-flex items-center justify-center p-6 bg-emerald-500 rounded-[3rem] shadow-2xl shadow-emerald-500/20 animate-bounce">
              <CheckCircle2 className="h-16 w-16 text-white" />
            </div>
            <div className="space-y-3">
              <h2 className="text-4xl font-black uppercase italic italic">Verified</h2>
              <p className="text-slate-400 font-medium">Welcome to the Kingdom grid, Citizen {formData.fullName.split(' ')[0]}.</p>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Establishing Command Link...</span>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 bg-gradient-to-b from-slate-50 to-white">
      <div id="recaptcha-container"></div>
      
      <div className="w-full max-w-lg space-y-8">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-primary rounded-2xl shadow-xl shadow-primary/20 mb-4">
            <Users className="h-8 w-8 text-white" />
          </div>
          <div className="space-y-1">
            <h1 className="text-4xl font-black uppercase tracking-tighter">Kingdom Hub</h1>
            <p className="text-[10px] font-black tracking-[0.4em] text-primary uppercase">Identity Verification</p>
          </div>
        </div>

        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
            <Shield className="h-[500px] w-[500px]" />
          </div>
          
          <CardHeader className="p-10 pb-0 relative z-10">
            {renderStep()}
          </CardHeader>
          
          <CardFooter className="p-10 pt-6 relative z-10 flex flex-col gap-4">
            {step === "AUTH" && (
              <div className="w-full border-t border-white/5 pt-6">
                <Button 
                  variant="link" 
                  className="w-full text-slate-400 hover:text-white font-bold uppercase tracking-widest text-[10px]"
                  onClick={() => setIsSignUp(!isSignUp)}
                >
                  {isSignUp ? "Already a citizen? Login" : "New to the Vision? Apply Now"}
                </Button>
              </div>
            )}
            {step !== "AUTH" && step !== "COMPLETE" && (
              <div className="w-full flex justify-center gap-2">
                {["ROLE", "PERSONAL", "LOCATION", "PHOTO"].map((s, idx) => (
                  <div 
                    key={s} 
                    className={`h-1 rounded-full transition-all duration-500 ${
                      (["ROLE", "PERSONAL", "LOCATION", "PHOTO"].indexOf(step) >= idx) ? "w-8 bg-primary" : "w-2 bg-white/10"
                    }`}
                  />
                ))}
              </div>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
