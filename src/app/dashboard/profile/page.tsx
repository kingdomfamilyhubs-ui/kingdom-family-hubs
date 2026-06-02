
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
  Loader2,
  Heart,
  User,
  MapPin,
  Sparkles,
  CheckCircle2,
  Star,
  BookOpen,
  FileText,
  ArrowRight,
  Mail,
  Handshake,
  Compass,
  Briefcase,
  Flame,
  Home,
  Check
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUser, useAuth, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { signOut, updateProfile, updatePassword, updateEmail } from "firebase/auth";
import { doc, query, collection, where, orderBy, serverTimestamp } from "firebase/firestore";
import { setDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { storeMedia } from "@/lib/media-vault";
import { SmartAvatar } from "@/components/smart-avatar";

const TRIBES = [
  { id: "Eagles", label: "Eagles", icon: Bird },
  { id: "Lions", label: "Lions", icon: Crown },
  { id: "Authorities", label: "Authorities (Marines)", icon: Anchor },
  { id: "All Tribes", label: "All Tribes", icon: Globe },
];

const MARITAL_STATUS = ["SINGLE", "MARRIED", "ENGAGED", "DIVORCED", "SEPARATED", "WIDOWED"];
const COUNTRIES = ["Malawi", "South Africa", "Nigeria", "Kenya", "Ghana", "USA", "United Kingdom", "Canada", "Australia", "India", "Brazil", "Germany", "France", "Zambia", "Zimbabwe", "Tanzania", "Botswana", "Namibia", "Others"].sort();
const INTEREST_AREAS = ["Worship", "Media", "Intercession", "Outreach", "Kids", "Hospitality", "Finance", "Leadership"];

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null) => {
  return email && ADMIN_EMAILS.includes(email.toLowerCase());
};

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
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);
  const [submittingAuth, setSubmittingAuth] = useState(false);
  
  const [editForm, setEditForm] = useState<any>({});
  const [newPassword, setNewPassword] = useState("");
  const [newEmail, setNewEmail] = useState("");

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile, isLoading: profileLoading } = useDoc(profileRef);

  const txQuery = useMemoFirebase(() => user ? query(collection(firestore, "transactions"), where("userId", "==", user.uid), orderBy("createdAt", "desc")) : null, [firestore, user]);
  const { data: transactions } = useCollection(txQuery);

  const progressQuery = useMemoFirebase(() => user ? query(collection(firestore, "progress"), where("userId", "==", user.uid), where("isCompleted", "==", true)) : null, [firestore, user]);
  const { data: completedCourses } = useCollection(progressQuery);

  // Synchronize form only when NOT editing to prevent UI jitter/freeze
  useEffect(() => {
    if (profile && !isEditing) {
      setEditForm({ ...profile });
    }
    if (user?.email && !isUpdatingEmail) setNewEmail(user.email);
  }, [profile, user, isEditing, isUpdatingEmail]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/");
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profileRef) return;
    
    // Close dialog immediately to prevent user interaction during save
    setIsEditing(false);

    // Dispatch update to Firestore
    setDocumentNonBlocking(profileRef, { 
      ...editForm, 
      updatedAt: serverTimestamp() 
    }, { merge: true });
    
    toast({ title: "Profile Updated", description: "Your institutional record has been synchronized." });
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !newPassword) return;
    setSubmittingAuth(true);
    try {
      await updatePassword(auth.currentUser, newPassword);
      toast({ title: "Password Updated", description: "Your new password is now active." });
      setIsChangingPassword(false);
      setNewPassword("");
    } catch (error: any) {
      toast({ variant: "destructive", title: "Update Failed", description: error.message || "Re-authentication required." });
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleUpdateEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !newEmail) return;
    setSubmittingAuth(true);
    try {
      await updateEmail(auth.currentUser, newEmail);
      if (profileRef) {
        setDocumentNonBlocking(profileRef, { email: newEmail }, { merge: true });
      }
      toast({ title: "Email Updated", description: `Your email is now ${newEmail}.` });
      setIsUpdatingEmail(false);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Update Failed", description: error.message || "Re-authentication required." });
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user || !profileRef) return;
    setIsUploading(true);
    
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      const signalId = `identity_${user.uid}_${Date.now()}`;
      
      try {
        await storeMedia(signalId, base64);
        
        setDocumentNonBlocking(profileRef, { 
          photoURL: signalId, 
          updatedAt: serverTimestamp() 
        }, { merge: true });
        
        toast({ title: "Photo Updated", description: "Your profile picture has been saved." });
      } catch (e) {
        toast({ variant: "destructive", title: "Upload Failed" });
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleInterest = (area: string) => {
    const current = editForm.ministryInterests || [];
    const next = current.includes(area) 
      ? current.filter((a: string) => a !== area)
      : [...current, area];
    setEditForm({ ...editForm, ministryInterests: next });
  };

  if (profileLoading) return <div className="p-20 text-center uppercase font-black opacity-30 flex flex-col items-center gap-4"><Loader2 className="animate-spin h-10 w-10 text-primary" /><p className="text-[10px] tracking-[0.5em]">Synchronizing Dossier...</p></div>;

  const displayName = profile?.fullName || user?.displayName || "Member";
  const tribeData = TRIBES.find(t => t.id === (profile?.tribe || "All Tribes")) || TRIBES[3];
  const isOfficial = checkIsAdmin(user?.email);
  const isVerified = profile?.isVerified || isOfficial;

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-2">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <ShieldCheck className="h-4 w-4" /> Account Command
            </div>
            <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900">My Profile</h2>
          </div>
          <div className="flex gap-3">
             <Button onClick={() => setIsEditing(true)} className="h-11 px-8 rounded-xl bg-primary text-white font-black uppercase text-[10px] shadow-lg">
                <Edit3 className="h-4 w-4 mr-2" /> Edit Dossier
             </Button>
             <Button onClick={handleLogout} variant="ghost" className="h-11 px-6 rounded-xl bg-red-50 text-red-600 font-black uppercase text-[10px]">
                <LogOut className="h-4 w-4 mr-2" /> Terminate Session
             </Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-2">
        <div className="lg:col-span-4 space-y-8">
           {/* CITIZEN IDENTITY CARD */}
           <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative border-t-4 border-accent p-10 flex flex-col items-center text-center">
             <div className="absolute top-0 right-0 p-8 opacity-5"><Shield className="h-48 w-48 text-accent" /></div>
             <div className="relative z-10 space-y-8 w-full">
               <div className="relative group cursor-pointer inline-block" onClick={() => fileInputRef.current?.click()}>
                 <div className="relative">
                    <SmartAvatar src={profile?.photoURL} fallback={displayName[0]?.toUpperCase()} className="h-40 w-40 rounded-[2.5rem] border-4 border-white/10 ring-4 ring-primary/20 shadow-2xl transition-transform group-hover:scale-105" />
                    {isUploading && <div className="absolute inset-0 bg-black/60 rounded-[2.5rem] flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}
                 </div>
                 <div className="absolute inset-0 bg-black/60 rounded-[2.5rem] opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"><Camera className="h-6 w-6" /></div>
                 <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
               </div>
               <div className="space-y-2">
                 <div className="flex items-center justify-center gap-2">
                   <h3 className="text-2xl md:text-3xl font-black uppercase italic leading-none">{displayName}</h3>
                   {isVerified && <div className="h-5 w-5 bg-blue-500 rounded-full flex items-center justify-center shadow-sm"><CheckCircle2 className="h-3.5 w-3.5 text-white" /></div>}
                 </div>
                 <p className="text-[10px] font-black uppercase text-accent tracking-widest">{profile?.roleId === "Coordinator" ? "Sector Coordinator" : profile?.roleId === "High Command" ? "High Command" : `${tribeData.label} Tribe`}</p>
               </div>
               <div className="pt-8 border-t border-white/5 w-full flex flex-col items-center gap-6">
                 <div className="p-5 bg-white rounded-3xl shadow-xl"><QrCode className="h-24 w-24 text-black" strokeWidth={1.5} /></div>
                 <div className="space-y-2">
                    <Badge className="bg-emerald-500/20 text-emerald-500 border-none font-black text-[9px] uppercase tracking-widest px-5 py-2 rounded-full flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4" /> CITIZEN VERIFIED
                    </Badge>
                    <p className="text-[7px] font-bold text-slate-600 uppercase tracking-[0.4em]">SIGNAL ID: {user?.uid.substring(0, 12).toUpperCase()}</p>
                 </div>
               </div>
             </div>
           </Card>

           <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border border-slate-50 space-y-6">
              <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2">Account Security</h4>
              <div className="grid gap-3">
                <Dialog open={isChangingPassword} onOpenChange={setIsChangingPassword}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="h-12 w-full justify-start gap-4 rounded-xl border-2 font-black uppercase text-[10px] bg-slate-50 border-none hover:bg-slate-100 px-6">
                      <KeyRound className="h-4 w-4 text-primary" /> Change Password
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-md shadow-2xl">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-black uppercase italic">Security Protocol</DialogTitle>
                      <DialogDescription className="text-slate-400 font-medium pt-2">Update your account access coordinates.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleChangePassword} className="space-y-6 pt-6">
                      <div className="space-y-2">
                        <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">New Password</Label>
                        <Input type="password" required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                      </div>
                      <Button type="submit" disabled={submittingAuth} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                        {submittingAuth ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Shield className="h-4 w-4 mr-2" />} Save New Password
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>

                <Dialog open={isUpdatingEmail} onOpenChange={setIsUpdatingEmail}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="h-12 w-full justify-start gap-4 rounded-xl border-2 font-black uppercase text-[10px] bg-slate-50 border-none hover:bg-slate-100 px-6">
                      <Mail className="h-4 w-4 text-primary" /> Update Email
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-md shadow-2xl">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-black uppercase italic">Signal Sync</DialogTitle>
                      <DialogDescription className="text-slate-400 font-medium pt-2">Update your primary communication coordinate.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleUpdateEmail} className="space-y-6 pt-6">
                      <div className="space-y-2">
                        <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">New Email Signal</Label>
                        <Input type="email" required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={newEmail} onChange={e => setNewEmail(e.target.value)} />
                      </div>
                      <Button type="submit" disabled={submittingAuth} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                        {submittingAuth ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2" />} Synchronize Email
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
           </Card>
        </div>

        <div className="lg:col-span-8 space-y-10">
           {/* DETAILED DOSSIER DISPLAY */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 border border-slate-50 space-y-8">
                 <h4 className="text-xl font-black uppercase italic flex items-center gap-3"><MapPin className="h-6 w-6 text-primary" /> Territorial Link</h4>
                 <div className="space-y-6">
                    <div className="flex flex-col gap-1">
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Current Sector</span>
                      <p className="text-sm font-bold uppercase italic">{profile?.city || 'Unassigned'}, {profile?.country || 'Zambia'}</p>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Home Coordinate</span>
                      <p className="text-sm font-medium text-slate-600">{profile?.street || 'Not provided'}</p>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Contact Frequency</span>
                      <p className="text-sm font-medium text-slate-600">{profile?.phoneNumber || 'No phone sync'}</p>
                      <p className="text-[10px] font-bold text-primary mt-1 truncate">{user?.email}</p>
                    </div>
                 </div>
              </Card>

              <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 border border-slate-50 space-y-8">
                 <h4 className="text-xl font-black uppercase italic flex items-center gap-3"><Flame className="h-6 w-6 text-red-500" /> Spiritual Dossier</h4>
                 <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                       <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center">
                          <span className="text-[8px] font-black text-slate-400 uppercase block mb-1">Water Baptized</span>
                          {profile?.waterBaptized ? <CheckCircle2 className="h-5 w-5 text-emerald-500 mx-auto" /> : <X className="h-5 w-5 text-slate-300 mx-auto" />}
                       </div>
                       <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center">
                          <span className="text-[8px] font-black text-slate-400 uppercase block mb-1">Spirit Baptized</span>
                          {profile?.spiritBaptized ? <Zap className="h-5 w-5 text-amber-500 mx-auto fill-current" /> : <X className="h-5 w-5 text-slate-300 mx-auto" />}
                       </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Salvation Signal</span>
                      <p className="text-sm font-bold uppercase italic text-emerald-600">{profile?.salvationDate || 'Synchronizing...'}</p>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Cell Group Sync</span>
                      <p className="text-sm font-medium text-slate-600">{profile?.attendsCellGroup ? `Active in ${profile.cellGroupName}` : 'Awaiting alignment'}</p>
                    </div>
                 </div>
              </Card>
           </div>

           <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 md:p-12 border border-slate-50 space-y-8">
              <div className="flex items-center justify-between">
                <h4 className="text-xl font-black uppercase italic flex items-center gap-3"><Sparkles className="h-6 w-6 text-accent" /> Ministry Interests</h4>
                <Badge className="bg-primary/5 text-primary border-none text-[8px] font-black uppercase px-3 py-1 rounded-full">{profile?.ministryInterests?.length || 0} Areas Aligned</Badge>
              </div>
              <div className="flex flex-wrap gap-3">
                 {(!profile?.ministryInterests || profile.ministryInterests.length === 0) ? (
                   <p className="text-xs text-slate-400 italic">No specific ministry sectors aligned yet.</p>
                 ) : profile.ministryInterests.map((interest: string) => (
                   <Badge key={interest} className="bg-slate-900 text-white border-none font-black text-[10px] uppercase tracking-widest px-6 py-2 rounded-2xl shadow-md">
                     {interest}
                   </Badge>
                 ))}
              </div>
           </Card>

           <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl p-10 md:p-16 relative overflow-hidden group border-l-8 border-accent">
              <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity"><Crown className="h-64 w-64 text-accent" /></div>
              <div className="relative z-10 space-y-10">
                <div className="space-y-4">
                  <Badge className="bg-primary text-accent border-none px-6 py-2 font-black text-[10px] uppercase tracking-[0.4em] rounded-full">Member Covenant</Badge>
                  <h4 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Institutional Protocol</h4>
                  <p className="text-slate-400 text-lg font-medium italic leading-relaxed border-l-4 border-accent/20 pl-8 max-w-2xl">
                    "I solemnly commit to the discovery and deployment of my God-given purpose within this commission. I align with the vision to transform the non-extinct into existence."
                  </p>
                </div>
                <div className="flex items-center gap-8 pt-10 border-t border-white/5">
                   <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-xl shadow-emerald-500/20"><Check className="h-6 w-6" /></div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Mantle Verified</span>
                   </div>
                   <div className="space-y-1">
                      <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Alignment Cycle</p>
                      <p className="text-xs font-bold text-white uppercase italic">{profile?.commitmentDate?.toDate ? profile.commitmentDate.toDate().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '2026 Mandate'}</p>
                   </div>
                </div>
              </div>
           </Card>
        </div>
      </div>

      {/* FULL CITIZEN DOSSIER EDIT TERMINAL */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-0 max-w-5xl h-[92vh] flex flex-col overflow-hidden shadow-2xl">
          <DialogHeader className="p-8 md:p-10 shrink-0 border-b border-white/5 bg-slate-900/50">
             <div className="flex items-center gap-3 mb-2">
                <Edit3 className="h-5 w-5 text-primary" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Coordinate Adjustment</span>
             </div>
             <DialogTitle className="text-3xl md:text-4xl font-black uppercase italic leading-none">Synchronize Dossier</DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="flex-1 p-8 md:p-12">
            <form onSubmit={handleUpdateProfile} className="space-y-16 pb-20">
              {/* SECTION 1: IDENTITY */}
              <div className="space-y-10">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4">
                   <User className="h-6 w-6 text-primary" />
                   <h5 className="text-xl font-black uppercase italic">Citizen Identity</h5>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest ml-1">Full Legal Name</Label>
                    <Input value={editForm.fullName || ""} onChange={e => setEditForm({...editForm, fullName: e.target.value})} className="bg-white/5 border-white/10 h-12 rounded-xl text-white font-bold" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest ml-1">Current Occupation</Label>
                    <Input value={editForm.occupation || ""} onChange={e => setEditForm({...editForm, occupation: e.target.value})} className="bg-white/5 border-white/10 h-12 rounded-xl text-white" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest ml-1">Marital Status</Label>
                      <Select value={editForm.maritalStatus || "SINGLE"} onValueChange={v => setEditForm({...editForm, maritalStatus: v})}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-12 text-white"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-slate-900 text-white">{MARITAL_STATUS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest ml-1">Date of Birth</Label>
                      <Input type="date" value={editForm.dateOfBirth || ""} onChange={e => setEditForm({...editForm, dateOfBirth: e.target.value})} className="bg-white/5 border-white/10 h-12 text-white" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest ml-1">Partner Name (Spouse/Fiancée)</Label>
                    <Input value={editForm.partnerName || ""} onChange={e => setEditForm({...editForm, partnerName: e.target.value})} className="bg-white/5 border-white/10 h-12 rounded-xl text-white" />
                  </div>
                </div>
              </div>

              {/* SECTION 2: TERRITORY */}
              <div className="space-y-10">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4">
                   <MapPin className="h-6 w-6 text-primary" />
                   <h5 className="text-xl font-black uppercase italic">Territorial Coordinates</h5>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest ml-1">Country of Residence</Label>
                    <Select value={editForm.country || "Zambia"} onValueChange={v => setEditForm({...editForm, country: v})}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-12 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 text-white h-80">{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest ml-1">City / Sector</Label>
                    <Input value={editForm.city || ""} onChange={e => setEditForm({...editForm, city: e.target.value})} className="bg-white/5 border-white/10 h-12 rounded-xl text-white" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest ml-1">Street Address</Label>
                    <Input value={editForm.street || ""} onChange={e => setEditForm({...editForm, street: e.target.value})} className="bg-white/5 border-white/10 h-12 rounded-xl text-white" />
                  </div>
                </div>
              </div>

              {/* SECTION 3: SPIRITUAL */}
              <div className="space-y-10">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4">
                   <Flame className="h-6 w-6 text-red-500" />
                   <h5 className="text-xl font-black uppercase italic">Spiritual Intelligence</h5>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-6">
                      <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                        <Label className="text-[10px] font-black uppercase">Water Baptized?</Label>
                        <Switch checked={editForm.waterBaptized} onCheckedChange={v => setEditForm({...editForm, waterBaptized: v})} />
                      </div>
                      <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                        <Label className="text-[10px] font-black uppercase">Holy Spirit Baptized?</Label>
                        <Switch checked={editForm.spiritBaptized} onCheckedChange={v => setEditForm({...editForm, spiritBaptized: v})} />
                      </div>
                      <div className="space-y-4 p-6 rounded-3xl bg-white/5 border border-white/5">
                        <div className="flex items-center justify-between">
                          <Label className="text-[10px] font-black uppercase">Part of a Cell Group?</Label>
                          <Switch checked={editForm.attendsCellGroup} onCheckedChange={v => setEditForm({...editForm, attendsCellGroup: v})} />
                        </div>
                        {editForm.attendsCellGroup && (
                          <Input placeholder="Cell Group Name" value={editForm.cellGroupName || ""} onChange={e => setEditForm({...editForm, cellGroupName: e.target.value})} className="bg-white/10 border-white/10 h-11 text-xs mt-4" />
                        )}
                      </div>
                   </div>
                   <div className="space-y-6">
                      <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest ml-1">Salvation Date</Label><Input type="date" value={editForm.salvationDate || ""} onChange={e => setEditForm({...editForm, salvationDate: e.target.value})} className="bg-white/5 border-white/10 h-12 text-white" /></div>
                      <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest ml-1">Tribe Alignment</Label>
                        <Select value={editForm.tribe || "All Tribes"} onValueChange={v => setEditForm({...editForm, tribe: v})}>
                          <SelectTrigger className="bg-white/5 border-white/10 h-12 text-white"><SelectValue /></SelectTrigger>
                          <SelectContent className="bg-slate-900 text-white">{TRIBES.map(t => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                   </div>
                </div>

                <div className="space-y-6 pt-6">
                  <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest ml-1">Ministry Sector Interests</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {INTEREST_AREAS.map(area => {
                      const isSelected = editForm.ministryInterests?.includes(area);
                      return (
                        <div 
                          key={area} 
                          onClick={() => toggleInterest(area)}
                          className={cn(
                            "p-4 rounded-2xl border-2 transition-all cursor-pointer text-center",
                            isSelected ? "bg-primary border-primary text-white shadow-lg" : "bg-white/5 border-white/5 text-slate-500 hover:bg-white/10"
                          )}
                        >
                          <span className="text-[9px] font-black uppercase tracking-widest">{area}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest ml-1">Spiritual Growth Briefing</Label>
                  <Textarea value={editForm.spiritualInfo || ""} onChange={e => setEditForm({...editForm, spiritualInfo: e.target.value})} placeholder="How has your growth been?" className="bg-white/5 border-white/10 min-h-[150px] rounded-[2rem] text-sm p-6" />
                </div>
              </div>

              <div className="pt-10 border-t border-white/10 flex flex-col items-center gap-8">
                 <div className="flex items-center gap-4 bg-primary/10 p-6 rounded-[2rem] border border-primary/20 max-w-xl w-full">
                    <ShieldCheck className="h-8 w-8 text-primary shrink-0" />
                    <p className="text-xs italic text-slate-400 leading-relaxed font-medium">
                      "By authorizing these adjustments, I re-affirm my synchronization with the institutional mandate and mission paths of GIFsGC."
                    </p>
                 </div>
                 <Button type="submit" className="w-full h-16 bg-white text-black font-black uppercase italic text-sm rounded-full shadow-2xl transition-all hover:scale-[1.02] active:scale-95">
                    Authorize Dossier Synchronization
                 </Button>
              </div>
            </form>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}

