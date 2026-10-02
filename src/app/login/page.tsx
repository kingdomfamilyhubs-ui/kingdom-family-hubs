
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
import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Shield, Loader2, Camera, Globe, CheckCircle2, Handshake, Zap, User, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { storeMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

type SignupStep = "AUTH" | "ROLE" | "INFO" | "PHOTO" | "COMPLETE";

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
    username: "",
    bio: "The Bondservant of Christ. Transforming non extinct into existence.",
    category: "Member",
    location: "Lusaka, Zambia",
    website: "",
    role: "member",
    photoBase64: ""
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isAuthLoading && user && step === "AUTH") router.push("/dashboard");
  }, [user, isAuthLoading, router, step]);

  const handleAuthSuccess = async (uid: string) => {
    setUserId(uid);
    setLoading(true);
    try {
      const docRef = doc(firestore, "users", uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists() && !isSignUp) {
        await updateDoc(docRef, { lastSeen: serverTimestamp(), updatedAt: serverTimestamp(), isOnline: true });
        router.push("/dashboard");
      } else { 
        setStep("ROLE"); 
      }
    } catch (e) { 
      setStep("ROLE"); 
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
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

  const handleFinalSubmit = async () => {
    if (!userId || !firestore || !auth?.currentUser) return;
    setLoading(true);
    try {
      let photoId = "";
      if (formData.photoBase64) {
        photoId = `profile_${userId}_${Date.now()}`;
        photoId = await storeMedia(photoId, formData.photoBase64);
      }
      
      await updateProfile(auth.currentUser, { displayName: formData.fullName });
      
      const userData = {
        uid: userId,
        displayName: formData.fullName,
        username: formData.username.toLowerCase() || `user_${userId.substring(0, 5)}`,
        email: email || auth.currentUser.email || "",
        phoneNumber: phoneNumber || auth.currentUser.phoneNumber || "",
        profilePhotoUrl: photoId,
        coverPhotoUrl: "",
        bio: formData.bio,
        accountType: "PERSONAL",
        category: formData.category,
        location: formData.location,
        website: formData.website,
        followersCount: 0,
        followingCount: 0,
        postsCount: 0,
        isVerified: false,
        isOnline: true,
        lastSeen: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        privacy: {
          profileVisibility: "PUBLIC",
          postsVisibility: "PUBLIC"
        }
      };

      await setDoc(doc(firestore, "users", userId), userData);
      
      // Also sync legacy profiles collection for backward compatibility
      await setDoc(doc(firestore, "profiles", userId), {
        id: userId,
        fullName: formData.fullName,
        email: userData.email,
        photoURL: photoId,
        roleId: formData.role === 'leader' ? 'Coordinator' : 'Member',
        status: 'Active',
        createdAt: serverTimestamp()
      });

      setStep("COMPLETE");
      setTimeout(() => router.push("/dashboard"), 1500);
    } catch (error: any) { 
      toast({ variant: "destructive", title: "Sync Error", description: error.message }); 
    } finally { 
      setLoading(false); 
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setFormData(prev => ({ ...prev, photoBase64: reader.result as string }));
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
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Email Address</Label><Input type="email" placeholder="citizen@hub.net" className="bg-white/5 border-white/10 text-white h-12 rounded-xl" value={email} onChange={e => setEmail(e.target.value)} required /></div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Password</Label><Input type="password" placeholder="••••••••" className="bg-white/5 border-white/10 text-white h-12 rounded-xl" value={password} onChange={e => setPassword(e.target.value)} required /></div>
                <Button type="submit" disabled={loading} className="w-full h-14 bg-white text-black font-black uppercase text-[11px] rounded-full shadow-2xl">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (isSignUp ? "Begin Enrollment" : "Engage Terminal")}</Button>
              </form>
            </TabsContent>
            <TabsContent value="phone" className="mt-8 space-y-6 text-center">
               <p className="text-xs text-slate-500 italic">SMS Authentication is active for global citizens.</p>
            </TabsContent>
          </Tabs>
        );
      case "ROLE":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <h2 className="text-2xl font-black uppercase italic">Involvement</h2>
            <div className="grid grid-cols-1 gap-4">
              <Button onClick={() => { setFormData({...formData, role: 'member'}); setStep("INFO"); }} className="h-14 bg-white/5 border border-white/10 text-white font-black uppercase">Standard Citizen</Button>
              <Button onClick={() => { setFormData({...formData, role: 'leader'}); setStep("INFO"); }} className="h-14 bg-primary text-white font-black uppercase">Leadership / Ministry</Button>
            </div>
          </div>
        );
      case "INFO":
        return (
          <div className="space-y-6 animate-fade-in">
             <div className="text-center space-y-1">
                <h2 className="text-2xl font-black uppercase italic leading-none">Citizen Dossier</h2>
                <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Public Information Sync</p>
             </div>
             <div className="space-y-4">
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Full Name</Label><Input value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="bg-white/5 border-white/10 h-11" required /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Username</Label><Input placeholder="@handle" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value.replace(/\s+/g, '').toLowerCase()})} className="bg-white/5 border-white/10 h-11" required /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Account Category</Label>
                  <Select value={formData.category} onValueChange={v => setFormData({...formData, category: v})}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white">
                      <SelectItem value="Member">Christian / Member</SelectItem>
                      <SelectItem value="Pastor">Pastor / Leader</SelectItem>
                      <SelectItem value="Teacher">Instructional Teacher</SelectItem>
                      <SelectItem value="Artist">Creative Artist</SelectItem>
                      <SelectItem value="Ministry">Organization / Ministry</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Mission Bio</Label><Textarea value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} className="bg-white/5 border-white/10 h-24" /></div>
             </div>
             <Button onClick={() => setStep("PHOTO")} disabled={!formData.fullName || !formData.username} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Continue Setup</Button>
          </div>
        );
      case "PHOTO":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <h2 className="text-2xl font-black uppercase italic">Identity Capture</h2>
            <div className="flex flex-col items-center gap-6">
              <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <Avatar className="h-40 w-40 rounded-[2.5rem] ring-4 ring-primary/20 shadow-2xl overflow-hidden border-4 border-white/5">
                  <AvatarImage src={formData.photoBase64} className="object-cover" />
                  <AvatarFallback className="bg-white/5 text-slate-500"><Camera className="h-10 w-10" /></AvatarFallback>
                </Avatar>
                <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} className="hidden" accept="image/*" />
              </div>
              <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Verify Primary Identity Signal</p>
            </div>
            <Button onClick={handleFinalSubmit} disabled={loading || !formData.photoBase64} className="w-full h-14 bg-primary text-white font-black uppercase rounded-full">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Establish Mantle"}</Button>
          </div>
        );
      case "COMPLETE":
        return <div className="text-center py-20 animate-fade-in space-y-6"><div className="h-20 w-20 bg-emerald-500 rounded-3xl mx-auto flex items-center justify-center shadow-2xl"><CheckCircle2 className="h-10 w-10 text-white" /></div><h2 className="text-3xl font-black uppercase italic">Grid Aligned</h2></div>;
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4 bg-gradient-to-b from-slate-100 to-white overflow-y-auto">
      <div className="w-full max-w-xl space-y-12 py-10">
        <div className="text-center space-y-4">
           <div className="inline-flex items-center justify-center p-4 bg-[#0b0e14] rounded-2xl shadow-2xl mb-2"><Users className="h-8 w-8 text-primary" /></div>
           <div className="space-y-1">
             <h2 className="text-[10px] font-black tracking-[0.5em] text-primary uppercase">Global Church Network</h2>
             <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter italic text-slate-900 leading-none">Citizenship Hub</h1>
           </div>
        </div>
        <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative border-b-8 border-primary">
          <div className="p-8 md:p-14 pb-0 relative z-10">{renderStep()}</div>
          <CardFooter className="p-8 md:p-14 pt-8 relative z-10">
            {step === "AUTH" && <Button variant="link" className="w-full text-slate-500 hover:text-white font-bold uppercase text-[9px] tracking-widest" onClick={() => setIsSignUp(!isSignUp)}>{isSignUp ? "Already Registered? Log In" : "New Recruit? Join Mandate"}</Button>}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
