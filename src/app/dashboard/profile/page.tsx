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
    <div className="max-w-full mx-auto space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 text-center px-4">
        <div className="flex items-center justify-center gap-2 text-primary font-black uppercase tracking-widest text-[10px]">
          <ShieldCheck className="h-4 w-4" />
          Command Profile
        </div>
        <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Citizen Intel</h2>
      </header>

      <div className="flex flex-col items-center gap-10 px-4">
        <div className="relative group w-full max-w-sm">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary to-emerald-500 rounded-[2.5rem] blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
          <Card className="relative border-none bg-[#0b0e14] text-white overflow-hidden rounded-[2.5rem] shadow-2xl">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
              <Shield className="h-[400px] w-[400px]" />
            </div>
            
            <CardHeader className="p-8 pb-4 border-b border-white/5 relative z-10 flex flex-row justify-between items-start gap-4">
              <div className="space-y-1 min-w-0 flex-1">
                <span className="text-[8px] font-black tracking-[0.4em] text-primary uppercase">Identity Card</span>
                <CardTitle className="text-lg font-black uppercase italic leading-none text-white truncate">Kingdom Hub</CardTitle>
              </div>
              <div className="flex flex-col items-end shrink-0">
                 <Badge className={`${isVerified ? 'bg-emerald-500/20 text-emerald-500 border-emerald-500/20' : 'bg-yellow-500/20 text-yellow-500 border-yellow-500/20'} font-black text-[7px] px-2 py-0.5 uppercase tracking-widest mb-1 flex items-center gap-1`}>
                   {isVerified ? <BadgeCheck className="h-2 w-2" /> : <Zap className="h-2 w-2" />} 
                   {isVerified ? 'Verified' : 'Active'}
                 </Badge>
                 <span className="text-[8px] font-black text-slate-500 font-mono tracking-tighter">{citizenId}</span>
              </div>
            </CardHeader>

            <CardContent className="p-8 space-y-8 relative z-10">
              <div className="flex flex-col items-center text-center space-y-6">
                <div className="relative cursor-pointer shrink-0" onClick={() => fileInputRef.current?.click()}>
                  <Avatar className="h-32 w-32 rounded-3xl ring-4 ring-white/5 shadow-2xl overflow-hidden">
                    <AvatarImage src={profilePhoto} className="object-cover" />
                    <AvatarFallback className="bg-primary text-white text-3xl font-black">{displayName[0]}</AvatarFallback>
                  </Avatar>
                  <div className="absolute inset-0 bg-black/60 rounded-3xl opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Camera className="h-6 w-6 text-white" />
                  </div>
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                </div>

                <div className="space-y-2 w-full px-2">
                  <h3 className="text-2xl font-black uppercase italic text-white leading-[1.1] break-words id-text-wrap">
                    {displayName}
                  </h3>
                  <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">{tribeData.label} Tribe</p>
                </div>

                <div className="w-full grid grid-cols-2 gap-4 border-t border-white/5 pt-6">
                  <div className="text-left space-y-1 min-w-0">
                    <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest block">Clearance</span>
                    <p className="text-[10px] font-bold text-white uppercase truncate">{profile?.roleId || (isAdmin ? "High Command" : "Member")}</p>
                  </div>
                  <div className="text-right space-y-1 min-w-0">
                    <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest block">Sector</span>
                    <p className="text-[10px] font-bold text-white uppercase truncate">{profile?.hubId || "Global"}</p>
                  </div>
                </div>

                <div className="pt-6 border-t border-white/5 w-full flex flex-col items-center gap-4">
                  <div className="p-4 bg-white rounded-3xl shadow-inner shrink-0">
                    <QrCode className="h-20 w-20 text-black" strokeWidth={1.5} />
                  </div>
                  <div className="flex items-center gap-2 text-[8px] font-black text-slate-500 uppercase tracking-widest animate-pulse max-w-full">
                    <ScanLine className="h-2.5 w-2.5 text-primary shrink-0" />
                    <span className="truncate">Encrypted Signal ID: {citizenId}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="rounded-[2rem] border-none bg-white shadow-xl p-6 space-y-4 w-full max-w-sm">
          <h3 className="font-black uppercase text-[10px] tracking-widest text-slate-400 mb-2">Management Terminal</h3>
          <div className="space-y-2">
            <Dialog open={isEditing} onOpenChange={setIsEditing}>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full justify-start h-14 rounded-2xl font-bold text-xs bg-slate-50 border-none group px-6">
                  <Edit3 className="h-4 w-4 mr-3 text-primary transition-transform group-hover:rotate-12 shrink-0" /> <span className="truncate">Update Dossier</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-black uppercase italic">Update Coordinates</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleUpdateProfile} className="space-y-6 pt-4">
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500">Full Legal Name</Label>
                    <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={editForm.fullName} onChange={(e) => setEditForm({...editForm, fullName: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500">Tribe Alignment</Label>
                    <Select onValueChange={(v) => setEditForm({...editForm, tribe: v})} defaultValue={editForm.tribe}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                        <SelectValue placeholder="Select Tribe" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] text-white border-white/10">
                        {TRIBES.map(t => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500">Ministry & Spiritual Info</Label>
                    <Textarea 
                      className="bg-white/5 border-white/10 min-h-[100px] rounded-xl text-white text-xs" 
                      value={editForm.spiritualInfo} 
                      onChange={(e) => setEditForm({...editForm, spiritualInfo: e.target.value})} 
                      placeholder="Share giftings, ministry focus..."
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="uppercase text-[10px] font-black text-slate-500">Street</Label>
                      <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={editForm.street} onChange={(e) => setEditForm({...editForm, street: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label className="uppercase text-[10px] font-black text-slate-500">City</Label>
                      <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={editForm.city} onChange={(e) => setEditForm({...editForm, city: e.target.value})} />
                    </div>
                  </div>
                  <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full text-[11px] shadow-2xl">
                    Synchronize Coordinates
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            {isPasswordUser && (
              <Dialog open={isChangingPassword} onOpenChange={setIsChangingPassword}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full justify-start h-14 rounded-2xl font-bold text-xs bg-slate-50 border-none group px-6">
                    <KeyRound className="h-4 w-4 mr-3 text-primary transition-transform group-hover:rotate-12 shrink-0" /> <span className="truncate">Security Credentials</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
                  <DialogHeader>
                    <div className="flex items-center gap-3 text-primary font-black uppercase tracking-[0.3em] text-[10px] mb-2">
                      <Lock className="h-4 w-4" />
                      Encrypted Signal
                    </div>
                    <DialogTitle className="text-3xl font-black uppercase italic leading-none">Access Key Update</DialogTitle>
                    <DialogDescription className="text-slate-400 font-medium pt-2">Re-verify your current coordinates to modify your security access key.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleChangePassword} className="space-y-6 pt-6">
                    <div className="space-y-2">
                      <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Current Access Key</Label>
                      <Input type="password" required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={passwordForm.currentPassword} onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">New Tactical Key</Label>
                      <Input type="password" required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={passwordForm.newPassword} onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Verify New Key</Label>
                      <Input type="password" required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={passwordForm.confirmPassword} onChange={e => setPasswordForm({...passwordForm, confirmPassword: e.target.value})} />
                    </div>
                    <Button type="submit" disabled={passwordLoading} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                      {passwordLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Authorize Change"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            )}

            <Button variant="ghost" onClick={handleLogout} className="w-full justify-start h-14 rounded-2xl text-red-600 font-bold text-xs group px-6">
              <LogOut className="h-4 w-4 mr-3 transition-transform group-hover:translate-x-1 shrink-0" /> <span className="truncate">Terminate Signal Link</span>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
