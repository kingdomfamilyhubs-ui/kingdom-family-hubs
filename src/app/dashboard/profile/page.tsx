
"use client";

import React, { useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { 
  LogOut, 
  User as UserIcon, 
  ShieldCheck, 
  Bell, 
  Shield, 
  QrCode, 
  MapPin, 
  Calendar, 
  Wallet,
  Camera,
  Loader2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUser, useAuth, useFirestore } from "@/firebase";
import { signOut, updateProfile } from "firebase/auth";
import { doc, updateDoc, setDoc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

const ADMIN_EMAIL = "kingdomfamilyhubs@gmail.com";

export default function ProfilePage() {
  const { user } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    // Check file size (limit to 1MB for base64 storage in prototype)
    if (file.size > 1024 * 1024) {
      toast({
        variant: "destructive",
        title: "Signal Oversized",
        description: "Please select an image smaller than 1MB for the prototype link."
      });
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();

    reader.onload = async (e) => {
      const base64Image = e.target?.result as string;

      try {
        // 1. Update Firebase Auth Profile
        await updateProfile(user, { photoURL: base64Image });

        // 2. Update Firestore UserProfile
        const profileRef = doc(firestore, "users", user.uid, "profile", "UserProfile");
        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {
          await updateDoc(profileRef, { photoURL: base64Image, updatedAt: new Date().toISOString() });
        } else {
          // Initialize profile if it doesn't exist
          await setDoc(profileRef, {
            id: user.uid,
            email: user.email,
            photoURL: base64Image,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            status: "Active",
            roleId: user.email === ADMIN_EMAIL ? "Admin" : "Member",
            hubId: "London Central" // Default hub
          });
        }

        toast({
          title: "Identity Verified",
          description: "Your citizen avatar has been updated in the grid."
        });
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Protocol Error",
          description: "Failed to sync photo: " + error.message
        });
      } finally {
        setIsUploading(false);
      }
    };

    reader.readAsDataURL(file);
  };

  const isAdmin = user?.email === ADMIN_EMAIL;
  const displayName = user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";
  const userRole = isAdmin ? "Administrator" : "Citizen";

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in">
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
          <ShieldCheck className="h-5 w-5" />
          Command Profile
        </div>
        <h2 className="text-5xl md:text-8xl font-black italic uppercase leading-none">Citizen Intel</h2>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: ID Card & Quick Actions */}
        <div className="lg:col-span-5 space-y-8">
          {/* CITIZENSHIP IDENTITY CARD */}
          <div className="relative group perspective-1000">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-emerald-500 rounded-[3rem] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
            <Card className="relative border-none bg-[#0b0e14] text-white overflow-hidden rounded-[3rem] shadow-2xl">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <Shield className="h-48 w-48" />
              </div>
              
              <CardHeader className="p-8 pb-4 border-b border-white/5 relative z-10">
                <div className="flex justify-between items-center">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black tracking-[0.4em] text-primary uppercase">Identity Card</span>
                    <CardTitle className="text-2xl font-black uppercase italic leading-none tracking-tight">Kingdom Hub</CardTitle>
                  </div>
                  <Badge className="bg-primary text-white border-none font-black text-[9px] px-3 py-1 uppercase tracking-widest">Official</Badge>
                </div>
              </CardHeader>

              <CardContent className="p-8 space-y-8 relative z-10">
                <div className="flex gap-8">
                  <div className="space-y-4">
                    <div className="relative group/avatar cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                      <Avatar className="h-32 w-32 rounded-3xl ring-4 ring-white/5 shadow-2xl transition-transform group-hover/avatar:scale-95">
                        <AvatarImage src={user?.photoURL || `https://picsum.photos/seed/${user?.uid}/200/200`} />
                        <AvatarFallback className="bg-primary text-white text-3xl font-black">{displayName[0]}</AvatarFallback>
                      </Avatar>
                      <div className="absolute inset-0 bg-black/60 rounded-3xl opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center transition-opacity">
                        {isUploading ? (
                          <Loader2 className="h-8 w-8 text-white animate-spin" />
                        ) : (
                          <Camera className="h-8 w-8 text-white" />
                        )}
                      </div>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        className="hidden" 
                        accept="image/*"
                      />
                    </div>
                    <div className="bg-white/5 rounded-2xl p-3 flex items-center justify-center border border-white/5">
                      <QrCode className="h-10 w-10 text-slate-500" />
                    </div>
                  </div>
                  
                  <div className="flex-1 space-y-6">
                    <div className="space-y-1">
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Full Name</span>
                      <p className="text-xl font-black uppercase italic text-white leading-none">{displayName}</p>
                    </div>
                    
                    <div className="space-y-1">
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Assignment Role</span>
                      <p className="text-lg font-bold text-primary uppercase leading-none">{userRole}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Sector</span>
                        <p className="text-xs font-bold text-white uppercase tracking-tighter">London Central</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Clearance</span>
                        <p className="text-xs font-bold text-white uppercase tracking-tighter">{isAdmin ? "Admin Hub" : "Level 10"}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex items-end justify-between">
                  <div className="space-y-1">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Citizen ID</span>
                    <p className="text-[10px] font-mono text-slate-300 tracking-widest">KHF-{user?.uid?.substring(0, 8).toUpperCase()}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest block mb-1 italic">Authorized Signal</span>
                    <div className="h-6 w-24 bg-white/5 rounded-md border border-white/5 relative overflow-hidden">
                       <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/20 to-transparent animate-pulse" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* QUICK ACTIONS */}
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-8 space-y-4">
            <h3 className="font-black uppercase text-xs tracking-widest text-slate-400 mb-6 px-2">Account Management</h3>
            <div className="space-y-2">
              <Button asChild variant="ghost" className="w-full justify-start h-14 rounded-2xl hover:bg-slate-50 font-bold text-sm">
                <Link href="/dashboard/giving" className="flex items-center">
                  <Wallet className="h-5 w-5 mr-4 text-primary" />
                  Stewardship Treasury
                </Link>
              </Button>
              <Button variant="ghost" className="w-full justify-start h-14 rounded-2xl hover:bg-slate-50 font-bold text-sm">
                <Bell className="h-5 w-5 mr-4 text-primary" />
                Signal Notifications
              </Button>
              <Button variant="ghost" className="w-full justify-start h-14 rounded-2xl hover:bg-slate-50 font-bold text-sm">
                <ShieldCheck className="h-5 w-5 mr-4 text-primary" />
                Security Protocols
              </Button>
              <Button 
                variant="ghost" 
                onClick={handleLogout}
                className="w-full justify-start h-14 rounded-2xl hover:bg-red-50 text-red-600 font-bold text-sm"
              >
                <LogOut className="h-5 w-5 mr-4" />
                Terminate Link
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Column: Details & Academy */}
        <div className="lg:col-span-7 space-y-10">
          <Card className="rounded-[4rem] border-none bg-white shadow-xl overflow-hidden">
            <CardHeader className="p-12 pb-6 flex flex-row items-center justify-between">
              <div className="space-y-2">
                <CardTitle className="text-4xl font-black uppercase italic leading-none text-primary">Information</CardTitle>
                <CardDescription className="text-lg font-medium">Verify and update your citizen coordinates.</CardDescription>
              </div>
              <Button variant="outline" className="rounded-full px-8 h-12 font-black uppercase tracking-widest text-[10px]">Edit Dossier</Button>
            </CardHeader>
            <CardContent className="p-12 pt-0 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-2 p-6 rounded-3xl bg-slate-50 border border-slate-100">
                  <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    <UserIcon className="h-3 w-3" /> Digital Signal
                  </label>
                  <p className="text-lg font-bold">{user?.email || "No email verified"}</p>
                </div>
                <div className="space-y-2 p-6 rounded-3xl bg-slate-50 border border-slate-100">
                  <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    <MapPin className="h-3 w-3" /> Assigned Hub
                  </label>
                  <p className="text-lg font-bold">London Central Sector</p>
                </div>
                <div className="space-y-2 p-6 rounded-3xl bg-slate-50 border border-slate-100">
                  <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    <Calendar className="h-3 w-3" /> Enlistment Date
                  </label>
                  <p className="text-lg font-bold">October 2023</p>
                </div>
                <div className="space-y-2 p-6 rounded-3xl bg-slate-50 border border-slate-100">
                  <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    <Shield className="h-3 w-3" /> Authority Rank
                  </label>
                  <p className="text-lg font-bold">{isAdmin ? "High Command Admin" : "Global Coordinator"}</p>
                </div>
              </div>

              <div className="bg-[#0b0e14] rounded-[3rem] p-10 text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -mr-16 -mt-16" />
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="space-y-3 text-center md:text-left">
                    <h4 className="text-3xl font-black uppercase italic leading-none">Academy Progress</h4>
                    <p className="text-slate-400 font-medium">Strategic training completion status.</p>
                  </div>
                  <div className="w-full md:w-64 space-y-4">
                    <div className="flex justify-between text-[11px] font-black uppercase tracking-widest">
                      <span>Coursework</span>
                      <span className="text-primary">75%</span>
                    </div>
                    <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-primary w-3/4 rounded-full shadow-[0_0_15px_rgba(67,85,184,0.5)]" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
