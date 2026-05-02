"use client";

import React, { useRef, useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { 
  LogOut, 
  ShieldCheck, 
  Shield, 
  Camera, 
  Edit3, 
  Bird, 
  Crown, 
  Anchor, 
  Globe, 
  QrCode, 
  ScanLine, 
  BadgeCheck,
  Zap,
  Lock,
  KeyRound,
  Loader2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUser, useAuth, useFirestore, useDoc } from "@/firebase";
import { signOut, updateProfile, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from "firebase/auth";
import { doc, updateDoc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useMemoFirebase } from "@/firebase/provider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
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

const TRIBES = [
  { id: "Eagles", label: "Eagles", icon: Bird },
  { id: "Lions", label: "Lions", icon: Crown },
  { id: "Authorities", label: "Authorities (Marines)", icon: Anchor },
  { id: "All Tribes", label: "All Tribes", icon: Globe },
];

export default function ProfilePage() {
  const { user } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isUploading, setIsUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    fullName: "",
    username: "",
    tribe: "All Tribes",
    spiritualInfo: "",
    street: "",
    city: ""
  });

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  
  const { data: profile, isLoading: profileLoading } = useDoc(profileRef);

  useEffect(() => {
    if (profile) {
      setEditForm({
        fullName: profile.fullName || "",
        username: profile.username || "",
        tribe: profile.tribe || "All Tribes",
        spiritualInfo: profile.spiritualInfo || "",
        street: profile.street || "",
        city: profile.city || ""
      });
    }
  }, [profile]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/");
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profileRef) return;

    try {
      await updateProfile(user, { displayName: editForm.fullName });
      const isAdminUser = checkIsAdmin(user.email, user.phoneNumber);
      
      const updateData = { 
        ...editForm, 
        updatedAt: new Date().toISOString(),
        roleId: isAdminUser ? "High Command" : (profile?.roleId || "Member"),
        status: isAdminUser ? "Active" : (profile?.status || "Active")
      };

      if (profile) {
        await updateDoc(profileRef, updateData);
      } else {
        await setDoc(profileRef, {
          ...updateData,
          id: user.uid,
          email: user.email,
          phoneNumber: user.phoneNumber || "",
          createdAt: new Date().toISOString(),
          hubId: "Global Network"
        }, { merge: true });
      }

      toast({ title: "Dossier Updated" });
      setIsEditing(false);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Protocol Breach" });
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email) return;
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({ variant: "destructive", title: "Sync Error", description: "Passwords do not match." });
      return;
    }

    setPasswordLoading(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, passwordForm.currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, passwordForm.newPassword);
      
      toast({ title: "Credentials Updated", description: "Your security access key has been changed." });
      setIsChangingPassword(false);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Security Alert", description: error.message || "Failed to update access key." });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user || !profileRef) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = async (e) => {
      const base64 = e.target?.result as string;
      setPreviewUrl(base64);
      try {
        await updateDoc(profileRef, { photoURL: base64, updatedAt: new Date().toISOString() });
        toast({ title: "Identity Updated" });
      } catch (error: any) {
        toast({ variant: "destructive", title: "Protocol Error" });
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber) || 
                  checkIsAdmin(profile?.email, profile?.phoneNumber);
  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || user?.phoneNumber || "Citizen Admin";
  const profilePhoto = previewUrl || profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/200/200`;
  const tribeData = TRIBES.find(t => t.id === (profile?.tribe || "All Tribes")) || TRIBES[3];
  const citizenId = `KHF-${user?.uid?.substring(0, 8).toUpperCase() || 'REF-SYNC'}`;
  const isVerified = profile?.status === "Active" || isAdmin;

  const isPasswordUser = user?.providerData.some(p => p.providerId === 'password');

  if (profileLoading) return <div className="p-20 text-center uppercase font-black text-slate-400">Syncing Profile...</div>;

  return (
    <div className="max-w-full mx-auto space-y-10 animate-fade-in pb-20 px-1">
      <header className="space-y-2 text-center">
        <div className="flex items-center justify-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]">
          <ShieldCheck className="h-3.5 w-3.5" />
          Command Profile
        </div>
        <h2 className="text-3xl font-black italic uppercase leading-none text-slate-900">Citizen Intel</h2>
      </header>

      <div className="flex flex-col items-center gap-10">
        <div className="relative group w-full max-w-sm">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-[2.5rem] blur opacity-15 group-hover:opacity-30 transition duration-1000" />
          <Card className="relative border-none bg-[#0b0e14] text-white overflow-hidden rounded-[2.5rem] shadow-2xl border-t-2 border-accent/20">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
              <Shield className="h-64 w-64 text-accent" />
            </div>
            
            <CardHeader className="p-6 pb-2 border-b border-white/5 relative z-10 flex flex-row justify-between items-start">
              <div className="space-y-1">
                <span className="text-[7px] font-black tracking-[0.4em] text-accent uppercase">Identity Card</span>
                <CardTitle className="text-base font-black uppercase italic leading-none text-white">Kingdom Hub</CardTitle>
              </div>
              <Badge className={cn("font-black text-[7px] px-2 py-0.5 uppercase tracking-widest flex items-center gap-1 border-none", isVerified ? "bg-accent/20 text-accent" : "bg-yellow-500/20 text-yellow-500")}>
                {isVerified ? <BadgeCheck className="h-2 w-2" /> : <Zap className="h-2 w-2" />} 
                {isVerified ? 'Verified' : 'Active'}
              </Badge>
            </CardHeader>

            <CardContent className="p-8 space-y-6 relative z-10 text-center">
              <div className="flex flex-col items-center space-y-4">
                <div className="relative cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  <Avatar className="h-24 w-24 rounded-2xl ring-2 ring-accent/20 shadow-2xl overflow-hidden">
                    <AvatarImage src={profilePhoto} className="object-cover" />
                    <AvatarFallback className="bg-primary text-white text-2xl font-black">{displayName[0]}</AvatarFallback>
                  </Avatar>
                  <div className="absolute inset-0 bg-black/60 rounded-2xl opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Camera className="h-4 w-4 text-white" />
                  </div>
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-black uppercase italic text-white truncate max-w-[280px]">{displayName}</h3>
                  <p className="text-[8px] font-bold text-accent uppercase tracking-[0.3em]">{tribeData.label} Tribe</p>
                </div>

                <div className="w-full grid grid-cols-2 gap-4 border-t border-white/5 pt-6">
                  <div className="text-left space-y-0.5 min-w-0">
                    <span className="text-[6px] font-black text-slate-500 uppercase tracking-widest block">Clearance</span>
                    <p className="text-[9px] font-bold text-white uppercase truncate">{profile?.roleId || (isAdmin ? "High Command" : "Member")}</p>
                  </div>
                  <div className="text-right space-y-0.5 min-w-0">
                    <span className="text-[6px] font-black text-slate-500 uppercase tracking-widest block">Sector</span>
                    <p className="text-[9px] font-bold text-white uppercase truncate">{profile?.hubId || "Global"}</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-white/5 w-full flex flex-col items-center gap-4">
                  <div className="p-3 bg-white rounded-2xl shadow-inner"><QrCode className="h-14 w-14 text-black" strokeWidth={1.5} /></div>
                  <div className="flex items-center gap-1.5 text-[7px] font-black text-slate-500 uppercase tracking-widest animate-pulse">
                    <ScanLine className="h-2 w-2 text-accent" />
                    <span className="truncate">Signal ID: {citizenId}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-6 space-y-4 w-full max-w-sm border border-slate-100">
          <h3 className="font-black uppercase text-[9px] tracking-widest text-slate-400 mb-2 px-2">Management Terminal</h3>
          <div className="space-y-2">
            <Dialog open={isEditing} onOpenChange={setIsEditing}>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full justify-start h-11 rounded-xl font-bold text-[10px] bg-slate-50 border-none group px-5">
                  <Edit3 className="h-3.5 w-3.5 mr-3 text-accent transition-transform group-hover:rotate-12" /> <span className="truncate">Update Dossier</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
                <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">Update Coordinates</DialogTitle></DialogHeader>
                <form onSubmit={handleUpdateProfile} className="space-y-6 pt-4">
                  <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase">Full Legal Name</Label><Input className="bg-white/5 border-white/10 h-11 rounded-xl text-white text-xs" value={editForm.fullName} onChange={(e) => setEditForm({...editForm, fullName: e.target.value})} required /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase">Tribe Alignment</Label>
                    <Select onValueChange={(v) => setEditForm({...editForm, tribe: v})} defaultValue={editForm.tribe}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-11 rounded-xl text-white text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] text-white border-white/10">{TRIBES.map(t => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase">Ministry Info</Label><Textarea className="bg-white/5 border-white/10 min-h-[100px] rounded-xl text-white text-xs p-4" value={editForm.spiritualInfo} onChange={(e) => setEditForm({...editForm, spiritualInfo: e.target.value})} /></div>
                  <Button type="submit" className="w-full h-12 bg-white text-black font-black uppercase rounded-full text-[10px] shadow-xl">Synchronize Coordinates</Button>
                </form>
              </DialogContent>
            </Dialog>

            {isPasswordUser && (
              <Dialog open={isChangingPassword} onOpenChange={setIsChangingPassword}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full justify-start h-11 rounded-xl font-bold text-[10px] bg-slate-50 border-none group px-5">
                    <KeyRound className="h-3.5 w-3.5 mr-3 text-accent transition-transform group-hover:rotate-12" /> <span className="truncate">Security Credentials</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 shadow-2xl">
                  <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">Access Key Update</DialogTitle></DialogHeader>
                  <form onSubmit={handleChangePassword} className="space-y-6 pt-4">
                    <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase">Current Access Key</Label><Input type="password" required className="bg-white/5 border-white/10 h-11 rounded-xl text-white" value={passwordForm.currentPassword} onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})} /></div>
                    <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase">New Tactical Key</Label><Input type="password" required className="bg-white/5 border-white/10 h-11 rounded-xl text-white" value={passwordForm.newPassword} onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})} /></div>
                    <Button type="submit" disabled={passwordLoading} className="w-full h-12 bg-white text-black font-black uppercase rounded-full text-[10px] shadow-xl">{passwordLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Authorize Change"}</Button>
                  </form>
                </DialogContent>
              </Dialog>
            )}

            <Button variant="ghost" onClick={handleLogout} className="w-full justify-start h-11 rounded-xl text-red-600 font-bold text-[10px] group px-5">
              <LogOut className="h-3.5 w-3.5 mr-3 transition-transform group-hover:translate-x-1" /> <span className="truncate">Terminate Signal Link</span>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
