"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
} from "firebase/auth";
import { useAuth, useFirestore, useUser, useDoc, useMemoFirebase } from "@/firebase";
import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { updateDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Camera, CheckCircle2, Zap, ShieldCheck, UserPlus, Globe, Crown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";
import { checkUsernameUnique } from "@/lib/social";

type SignupStep = "AUTH" | "ACCOUNT_TYPE" | "INFO" | "PHOTO" | "COMPLETE";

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
  const [userId, setUserId] = useState<string | null>(null);
  const [accountType, setAccountType] = useState<"CITIZEN" | "VISITOR">("VISITOR");

  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    bio: "The Bondservant of Christ. Transforming non extinct into existence.",
    category: "Visitor",
    location: "Lusaka, Zambia",
    website: "",
    role: "member",
    phoneNumber: "",
    photoBase64: ""
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch institutional landing settings for Logo Sync
  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings, isLoading: settingsLoading } = useDoc(landingSettingsRef);
  const logoUrl = useResolvedMedia(landingSettings?.logoImageUrl);

  useEffect(() => {
    if (!isAuthLoading && user && step === "AUTH") {
      const checkType = async () => {
        const snap = await getDoc(doc(firestore!, "users", user.uid));
        if (snap.exists()) {
          const data = snap.data();
          if (data.accountType === "VISITOR") router.push("/dashboard/visitor-centre");
          else router.push("/dashboard");
        }
      };
      checkType();
    }
  }, [user, isAuthLoading, router, step, firestore]);

  const handleAuthSuccess = async (uid: string) => {
    setUserId(uid);
    setLoading(true);
    try {
      const docRef = doc(firestore!, "users", uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists() && !isSignUp) {
        updateDocumentNonBlocking(docRef, { 
          lastSeen: serverTimestamp(), 
          updatedAt: serverTimestamp(), 
          isOnline: true 
        });
        const data = docSnap.data();
        if (data.accountType === "VISITOR") router.push("/dashboard/visitor-centre");
        else router.push("/dashboard");
      } else { 
        setStep("ACCOUNT_TYPE"); 
      }
    } catch (e) { 
      setStep("ACCOUNT_TYPE"); 
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth!, email, password);
        await handleAuthSuccess(userCredential.user.uid);
      } else {
        const userCredential = await signInWithEmailAndPassword(auth!, email, password);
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
        phoneNumber: formData.phoneNumber || auth.currentUser.phoneNumber || "",
        profilePhotoUrl: photoId,
        coverPhotoUrl: "",
        bio: formData.bio,
        accountType: accountType, 
        membershipStatus: accountType === "CITIZEN" ? "APPROVED" : "GUEST",
        location: formData.location,
        website: formData.website,
        followersCount: 0,
        followingCount: 0,
        postsCount: 0,
        isVerified: accountType === "CITIZEN",
        isOnline: true,
        lastSeen: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        privacy: {
          profileVisibility: "PUBLIC",
          postsVisibility: "PUBLIC"
        }
      };

      setDocumentNonBlocking(doc(firestore, "users", userId), userData, { merge: true });
      
      if (accountType === "VISITOR") {
        const visitorId = `VC-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
        setDocumentNonBlocking(doc(firestore, "visitors", userId), {
          id: visitorId,
          userId: userId,
          firstName: formData.fullName.split(' ')[0],
          lastName: formData.fullName.split(' ').slice(1).join(' '),
          fullName: formData.fullName,
          email: userData.email,
          phone: formData.phoneNumber,
          status: "ACTIVE",
          currentJourneyStage: "REGISTERED",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }, { merge: true });
      } else {
        setDocumentNonBlocking(doc(firestore, "profiles", userId), {
          id: userId,
          fullName: formData.fullName,
          email: userData.email,
          photoURL: photoId,
          roleId: "Member",
          status: "Active",
          accountType: "CITIZEN",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }, { merge: true });
      }

      setStep("COMPLETE");
      setTimeout(() => {
        if (accountType === "VISITOR") router.push("/dashboard/visitor-centre");
        else router.push("/dashboard");
      }, 1500);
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
              <TabsTrigger value="email" className="rounded-full font-bold uppercase text-[10px]">Email Access</TabsTrigger>
              <TabsTrigger value="phone" className="rounded-full font-bold uppercase text-[10px]">Phone Access</TabsTrigger>
            </TabsList>
            <TabsContent value="email" className="mt-8 space-y-6">
              <form onSubmit={handleEmailAuth} className="space-y-4">
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Email Coordinate</Label><Input type="email" placeholder="citizen@hub.net" className="bg-white/5 border-white/10 text-white h-12 rounded-xl" value={email} onChange={e => setEmail(e.target.value)} required /></div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Secure Password</Label><Input type="password" placeholder="••••••••" className="bg-white/5 border-white/10 text-white h-12 rounded-xl" value={password} onChange={e => setPassword(e.target.value)} required /></div>
                <Button type="submit" disabled={loading} className="w-full h-14 bg-white text-black font-black uppercase text-[11px] rounded-full shadow-2xl">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (isSignUp ? "Initialize Enrollment" : "Log In")}</Button>
              </form>
            </TabsContent>
            <TabsContent value="phone" className="mt-8 space-y-6 text-center opacity-40">
               <p className="text-xs text-slate-500 italic">SMS Authentication Protocol coming soon.</p>
            </TabsContent>
          </Tabs>
        );
      case "ACCOUNT_TYPE":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <div className="space-y-2">
              <h2 className="text-2xl md:text-3xl font-black uppercase italic leading-none">Select Mantle</h2>
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Choose your identity coordinate</p>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <Card 
                className={cn(
                  "p-8 rounded-[2.5rem] border-2 cursor-pointer transition-all flex flex-col items-center gap-4",
                  accountType === "CITIZEN" ? "bg-primary/20 border-primary shadow-xl" : "bg-white/5 border-white/10 hover:bg-white/10"
                )}
                onClick={() => setAccountType("CITIZEN")}
              >
                <div className="h-14 w-14 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg">
                  <Crown className="h-8 w-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-black uppercase italic text-lg">Kingdom Citizen</h4>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">Full Hub & Church Alignment</p>
                </div>
              </Card>

              <Card 
                className={cn(
                  "p-8 rounded-[2.5rem] border-2 cursor-pointer transition-all flex flex-col items-center gap-4",
                  accountType === "VISITOR" ? "bg-primary/20 border-primary shadow-xl" : "bg-white/5 border-white/10 hover:bg-white/10"
                )}
                onClick={() => setAccountType("VISITOR")}
              >
                <div className="h-14 w-14 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg">
                  <Globe className="h-8 w-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-black uppercase italic text-lg">Visitor / Guest</h4>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed">30-Day Orientation Path</p>
                </div>
              </Card>
            </div>

            <Button onClick={() => setStep("INFO")} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">Start Induction</Button>
          </div>
        );
      case "INFO":
        return (
          <div className="space-y-6 animate-fade-in">
             <div className="text-center space-y-1">
                <h2 className="text-2xl font-black uppercase italic leading-none">{accountType === 'CITIZEN' ? 'Citizen' : 'Visitor'} Dossier</h2>
                <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Personal Identification</p>
             </div>
             <div className="space-y-4">
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Legal Name *</Label><Input value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" required /></div>
                <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Contact Number</Label><Input value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" placeholder="+260..." /></div>
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase text-slate-500">Sector Goal</Label>
                  <Select value={formData.category} onValueChange={v => setFormData({...formData, category: v})}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-11 text-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-900 text-white border-white/10">
                      <SelectItem value="Visitor">General Visit</SelectItem>
                      <SelectItem value="Prayer">Prayer & Deliverance</SelectItem>
                      <SelectItem value="Training">Bible Training</SelectItem>
                      <SelectItem value="Leadership">Leadership Path</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
             </div>
             <Button onClick={() => setStep("PHOTO")} disabled={!formData.fullName} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">Next Step</Button>
          </div>
        );
      case "PHOTO":
        return (
          <div className="space-y-8 animate-fade-in text-center">
            <h2 className="text-2xl font-black uppercase italic">Visual Identity</h2>
            <div className="flex flex-col items-center gap-6">
              <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <Avatar className="h-40 w-40 rounded-[2.5rem] ring-4 ring-primary/20 shadow-2xl overflow-hidden border-4 border-white/5">
                  <AvatarImage src={formData.photoBase64} className="object-cover" />
                  <AvatarFallback className="bg-white/5 text-slate-500"><Camera className="h-10 w-10" /></AvatarFallback>
                </Avatar>
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-[2.5rem]">
                   <span className="text-[10px] font-black uppercase text-white">Upload</span>
                </div>
                <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} className="hidden" accept="image/*" />
              </div>
              <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Authorized Identity Signal</p>
            </div>
            <Button onClick={handleFinalSubmit} disabled={loading} className="w-full h-16 bg-primary text-white font-black uppercase rounded-full shadow-2xl">
              {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <ShieldCheck className="h-5 w-5 mr-2" />}
              Finalize Synchronization
            </Button>
          </div>
        );
      case "COMPLETE":
        return (
          <div className="text-center py-20 animate-fade-in space-y-6">
            <div className="h-20 w-20 bg-emerald-500 rounded-3xl mx-auto flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.3)]">
               <CheckCircle2 className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-3xl font-black uppercase italic text-white">Identity Established</h2>
            <p className="text-slate-400 text-sm italic">Synchronizing {accountType === 'CITIZEN' ? 'Mantle' : 'Orientation'} coordinates...</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4 bg-gradient-to-b from-slate-100 to-white overflow-y-auto">
      <div className="w-full max-w-xl space-y-12 py-10">
        <div className="text-center space-y-4">
           <div className="flex items-center justify-center mb-6 h-20 md:h-28">
              {logoUrl ? (
                <img src={logoUrl} className="h-full w-auto object-contain drop-shadow-[0_0_20px_rgba(255,122,0,0.2)]" alt="Logo" />
              ) : settingsLoading ? (
                <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
              ) : null}
           </div>
           <div className="space-y-1">
             <h2 className="text-[10px] font-black tracking-[0.5em] text-primary uppercase">GROWING IN FAITH GLOBAL CHURCH</h2>
             <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter italic text-slate-900 leading-none">Citizenship Hub</h1>
           </div>
        </div>
        <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative border-b-8 border-primary">
          <div className="p-8 md:p-14 pb-0 relative z-10">{renderStep()}</div>
          <CardFooter className="p-8 md:p-14 pt-8 relative z-10">
            {step === "AUTH" && (
              <Button 
                variant="link" 
                className="w-full text-slate-500 hover:text-white font-bold uppercase text-[9px] tracking-widest" 
                onClick={() => setIsSignUp(!isSignUp)}
              >
                {isSignUp ? "Already Registered? Log In" : "New Recruit? Join Mandate"}
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
