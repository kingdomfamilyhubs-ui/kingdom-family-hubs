
"use client";

import React, { useRef, useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { 
  LogOut, 
  User as UserIcon, 
  ShieldCheck, 
  Shield, 
  MapPin, 
  Wallet,
  Camera,
  Loader2,
  Edit3,
  Bird,
  Crown,
  Anchor,
  Globe,
  QrCode,
  ScanLine,
  BadgeCheck
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUser, useAuth, useFirestore, useDoc } from "@/firebase";
import { signOut, updateProfile } from "firebase/auth";
import { doc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useMemoFirebase } from "@/firebase/provider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { updateDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase/non-blocking-updates";

const ADMIN_EMAIL = "kingdomfamilyhubs@gmail.com";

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
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    fullName: "",
    username: "",
    tribe: "All Tribes"
  });

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "users", user.uid, "profile", "UserProfile") : null,
    [firestore, user]
  );
  
  const { data: profile, isLoading: profileLoading } = useDoc(profileRef);

  useEffect(() => {
    if (profile) {
      setEditForm({
        fullName: profile.fullName || "",
        username: profile.username || "",
        tribe: profile.tribe || "All Tribes"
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
      const updateData = { ...editForm, updatedAt: new Date().toISOString() };

      if (profile) {
        updateDocumentNonBlocking(profileRef, updateData);
      } else {
        setDocumentNonBlocking(profileRef, {
          ...updateData,
          id: user.uid,
          email: user.email,
          createdAt: new Date().toISOString(),
          status: "Active",
          roleId: user.email === ADMIN_EMAIL ? "Admin" : "Member",
          hubId: "Global Network"
        }, { merge: true });
      }

      toast({ title: "Dossier Updated" });
      setIsEditing(false);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Protocol Breach" });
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
        if (profile) {
          updateDocumentNonBlocking(profileRef, { photoURL: base64, updatedAt: new Date().toISOString() });
        } else {
          setDocumentNonBlocking(profileRef, {
            id: user.uid,
            email: user.email,
            photoURL: base64,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            status: "Active",
            roleId: user.email === ADMIN_EMAIL ? "Admin" : "Member",
            hubId: "Global Network",
            fullName: editForm.fullName || user.displayName || "",
            tribe: editForm.tribe
          }, { merge: true });
        }
        toast({ title: "Identity Updated" });
      } catch (error: any) {
        toast({ variant: "destructive", title: "Protocol Error" });
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";
  const profilePhoto = previewUrl || profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/200/200`;
  const tribeData = TRIBES.find(t => t.id === (profile?.tribe || "All Tribes")) || TRIBES[3];
  const citizenId = `KHF-${user?.uid?.substring(0, 8).toUpperCase() || 'REF-SYNC'}`;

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
        {/* PROFESSIONAL ID CARD */}
        <div className="relative group w-full max-w-sm">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary to-emerald-500 rounded-[2.5rem] blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
          <Card className="relative border-none bg-slate-900 text-white overflow-hidden rounded-[2.5rem] shadow-2xl shadow-black/40">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Shield className="h-64 w-64" />
            </div>
            
            <CardHeader className="p-8 pb-4 border-b border-white/5 relative z-10 flex flex-row justify-between items-start">
              <div className="space-y-1">
                <span className="text-[8px] font-black tracking-[0.4em] text-primary uppercase">Identity Card</span>
                <CardTitle className="text-lg font-black uppercase italic leading-none text-white">Kingdom Hub</CardTitle>
              </div>
              <div className="flex flex-col items-end">
                 <Badge className="bg-primary/20 text-primary border-primary/20 font-black text-[7px] px-2 py-0.5 uppercase tracking-widest mb-1 flex items-center gap-1">
                   <BadgeCheck className="h-2 w-2" /> Verified
                 </Badge>
                 <span className="text-[8px] font-black text-slate-500 font-mono tracking-tighter">{citizenId}</span>
              </div>
            </CardHeader>

            <CardContent className="p-8 space-y-8 relative z-10">
              <div className="flex flex-col items-center text-center space-y-6">
                <div className="relative cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  <Avatar className="h-32 w-32 rounded-3xl ring-4 ring-white/5 shadow-2xl overflow-hidden">
                    <AvatarImage src={profilePhoto} className="object-cover" />
                    <AvatarFallback className="bg-primary text-white text-3xl font-black">{displayName[0]}</AvatarFallback>
                  </Avatar>
                  <div className="absolute inset-0 bg-black/60 rounded-3xl opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Camera className="h-6 w-6 text-white" />
                  </div>
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                </div>

                <div className="space-y-2 w-full overflow-hidden">
                  <h3 className="text-2xl font-black uppercase italic text-white leading-[0.9] break-words id-text-wrap">
                    {displayName}
                  </h3>
                  <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">{tribeData.label} Tribe</p>
                </div>

                <div className="w-full grid grid-cols-2 gap-4 border-t border-white/5 pt-6">
                  <div className="text-left space-y-1 min-w-0">
                    <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest block">Clearance</span>
                    <p className="text-[10px] font-bold text-white uppercase truncate">{profile?.roleId || "Member"}</p>
                  </div>
                  <div className="text-right space-y-1 min-w-0">
                    <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest block">Sector</span>
                    <p className="text-[10px] font-bold text-white uppercase truncate">{profile?.hubId || "Global"}</p>
                  </div>
                </div>

                {/* QR CODE SECTION */}
                <div className="pt-6 border-t border-white/5 w-full flex flex-col items-center gap-4">
                  <div className="p-4 bg-white rounded-3xl shadow-inner group-hover:scale-105 transition-transform duration-500">
                    <QrCode className="h-20 w-20 text-black" strokeWidth={1.5} />
                  </div>
                  <div className="flex items-center gap-2 text-[8px] font-black text-slate-500 uppercase tracking-widest animate-pulse">
                    <ScanLine className="h-2.5 w-2.5 text-primary" />
                    Encrypted Signal ID: {citizenId}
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
                <Button variant="outline" className="w-full justify-start h-14 rounded-2xl font-bold text-xs bg-slate-50 border-none group">
                  <Edit3 className="h-4 w-4 mr-3 text-primary transition-transform group-hover:rotate-12" /> Update Dossier
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-slate-900 text-white border-none p-8 max-w-[90vw]">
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
                      <SelectContent>
                        {TRIBES.map(t => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full text-[11px] shadow-2xl">
                    Synchronize Coordinates
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
            <Button asChild variant="ghost" className="w-full justify-start h-14 rounded-2xl font-bold text-xs group">
              <Link href="/dashboard/giving" className="flex items-center">
                <Wallet className="h-4 w-4 mr-3 text-primary transition-transform group-hover:scale-110" /> Treasury & Stewardship
              </Link>
            </Button>
            <Button variant="ghost" onClick={handleLogout} className="w-full justify-start h-14 rounded-2xl text-red-600 font-bold text-xs group">
              <LogOut className="h-4 w-4 mr-3 transition-transform group-hover:translate-x-1" /> Terminate Signal Link
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
