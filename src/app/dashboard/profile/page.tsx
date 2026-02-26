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
  ScanLine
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

      const updateData = {
        ...editForm,
        updatedAt: new Date().toISOString()
      };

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

      toast({ title: "Intelligence Updated", description: "Your dossiers have been synchronized." });
      setIsEditing(false);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Protocol Breach", description: error.message });
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user || !profileRef) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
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
        toast({ title: "Identity Verified", description: "Avatar updated in the grid." });
      } catch (error: any) {
        toast({ variant: "destructive", title: "Protocol Error", description: error.message });
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const displayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";
  const profilePhoto = previewUrl || profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/200/200`;
  const tribeData = TRIBES.find(t => t.id === (profile?.tribe || "All Tribes")) || TRIBES[3];
  const citizenId = `KHF-${user?.uid?.substring(0, 8).toUpperCase() || 'REF-SYNCING'}`;

  if (profileLoading) return <div className="p-20 text-center uppercase font-black text-slate-400">Syncing Profile...</div>;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20">
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
          <ShieldCheck className="h-5 w-5" />
          Command Profile
        </div>
        <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-[#1a202c]">Citizen Intel</h2>
      </header>

      <div className="grid grid-cols-1 gap-10">
        {/* PROFESSIONAL ID CARD */}
        <div className="space-y-8">
          <div className="relative group max-w-md mx-auto w-full">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-emerald-500 rounded-[2rem] blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
            <Card className="relative border-none bg-[#0b0e14] text-white overflow-hidden rounded-[2rem] shadow-2xl">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Shield className="h-64 w-64" />
              </div>
              
              <CardHeader className="p-8 pb-4 border-b border-white/5 relative z-10 flex flex-row justify-between items-center">
                <div className="space-y-1">
                  <span className="text-[10px] font-black tracking-[0.4em] text-primary uppercase">Identity Card</span>
                  <CardTitle className="text-xl font-black uppercase italic leading-none tracking-tight text-white">Kingdom Hub</CardTitle>
                </div>
                <div className="flex flex-col items-end gap-1">
                   <Badge className="bg-primary/20 text-primary border-primary/20 font-black text-[8px] px-3 py-1 uppercase tracking-widest">Official</Badge>
                   <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{citizenId}</span>
                </div>
              </CardHeader>

              <CardContent className="p-8 space-y-8 relative z-10">
                <div className="flex flex-col items-center text-center space-y-6">
                  <div className="relative cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <Avatar className="h-40 w-40 rounded-[2rem] ring-4 ring-white/5 shadow-2xl">
                      <AvatarImage src={profilePhoto} className="object-cover" />
                      <AvatarFallback className="bg-primary text-white text-4xl font-black">{displayName[0]}</AvatarFallback>
                    </Avatar>
                    <div className="absolute inset-0 bg-black/60 rounded-[2rem] opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Camera className="h-8 w-8 text-white" />
                    </div>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                  </div>

                  <div className="space-y-2 w-full">
                    <h3 className="text-2xl font-black uppercase italic text-white leading-none break-words px-2">
                      {displayName}
                    </h3>
                    <p className="text-sm font-bold text-primary uppercase tracking-[0.2em]">{tribeData.label} Tribe</p>
                  </div>

                  <div className="w-full grid grid-cols-2 gap-4 border-t border-white/5 pt-8">
                    <div className="text-left space-y-1">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">Clearance</span>
                      <p className="text-[10px] font-bold text-white uppercase">{profile?.roleId || "Member"}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block">Sector</span>
                      <p className="text-[10px] font-bold text-white uppercase truncate">{profile?.hubId || "Global Grid"}</p>
                    </div>
                  </div>

                  {/* QR CODE SECTION */}
                  <div className="pt-6 border-t border-white/5 w-full flex flex-col items-center gap-4">
                    <div className="p-4 bg-white rounded-3xl shadow-inner group-hover:scale-105 transition-transform">
                      <QrCode className="h-24 w-24 text-black" strokeWidth={1.5} />
                    </div>
                    <div className="flex items-center gap-2 text-[8px] font-black text-slate-500 uppercase tracking-widest animate-pulse">
                      <ScanLine className="h-3 w-3 text-primary" />
                      Encrypted Identity Link
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-[2rem] border-none bg-white shadow-xl p-8 space-y-4 max-w-md mx-auto w-full">
            <h3 className="font-black uppercase text-[10px] tracking-widest text-slate-400 mb-6 px-2">Account Management</h3>
            <div className="space-y-2">
              <Dialog open={isEditing} onOpenChange={setIsEditing}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full justify-start h-14 rounded-2xl font-bold text-sm bg-slate-50 border-none hover:bg-slate-100">
                    <Edit3 className="h-5 w-5 mr-4 text-primary" /> Edit Dossier
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
                  <DialogHeader>
                    <DialogTitle className="text-3xl font-black uppercase italic">Update Dossier</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleUpdateProfile} className="space-y-6 pt-6">
                    <div className="space-y-2">
                      <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Full Name</Label>
                      <Input 
                        className="bg-white/5 border-white/10 h-12 rounded-xl text-white" 
                        value={editForm.fullName} 
                        onChange={(e) => setEditForm({...editForm, fullName: e.target.value})} 
                        required 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Tribe Alignment</Label>
                      <Select onValueChange={(v) => setEditForm({...editForm, tribe: v})} defaultValue={editForm.tribe}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                          <SelectValue placeholder="Select Tribe" />
                        </SelectTrigger>
                        <SelectContent>
                          {TRIBES.map(t => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full tracking-widest text-xs shadow-xl">
                      Synchronize Records
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
              <Button asChild variant="ghost" className="w-full justify-start h-14 rounded-2xl font-bold text-sm hover:bg-slate-50">
                <Link href="/dashboard/giving" className="flex items-center">
                  <Wallet className="h-5 w-5 mr-4 text-primary" /> 
                  Stewardship Treasury
                </Link>
              </Button>
              <Button variant="ghost" onClick={handleLogout} className="w-full justify-start h-14 rounded-2xl hover:bg-red-50 text-red-600 font-bold text-sm">
                <LogOut className="h-5 w-5 mr-4" /> 
                Terminate Link
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}