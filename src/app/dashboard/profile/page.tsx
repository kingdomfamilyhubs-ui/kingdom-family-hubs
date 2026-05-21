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
  Handshake
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUser, useAuth, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { signOut, updateProfile, updatePassword, updateEmail, sendPasswordResetEmail } from "firebase/auth";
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
import { cn } from "@/lib/utils";
import { storeMedia, getMediaUrl } from "@/lib/media-vault";
import { SmartAvatar } from "@/components/smart-avatar";

const TRIBES = [
  { id: "Eagles", label: "Eagles", icon: Bird },
  { id: "Lions", label: "Lions", icon: Crown },
  { id: "Authorities", label: "Authorities (Marines)", icon: Anchor },
  { id: "All Tribes", label: "All Tribes", icon: Globe },
];

const MARITAL_STATUS = ["SINGLE", "MARRIED", "ENGAGED", "DIVORCED", "SEPARATED", "WIDOWED"];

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

  useEffect(() => {
    if (profile) {
      setEditForm({ ...profile });
    }
    if (user?.email) setNewEmail(user.email);
  }, [profile, user]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/");
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profileRef) return;
    
    setIsEditing(false);

    setDocumentNonBlocking(profileRef, { 
      ...editForm, 
      updatedAt: serverTimestamp() 
    }, { merge: true });
    
    toast({ title: "Profile Synchronized" });
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !newPassword) return;
    setSubmittingAuth(true);
    try {
      await updatePassword(auth.currentUser, newPassword);
      toast({ title: "Access Key Updated", description: "Your new password is now active." });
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
      toast({ title: "Communication Signal Updated", description: `Your email is now ${newEmail}.` });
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
      
      await storeMedia(signalId, base64);
      
      setDocumentNonBlocking(profileRef, { 
        photoURL: signalId, 
        updatedAt: serverTimestamp() 
      }, { merge: true });
      
      setIsUploading(false);
      toast({ title: "Signal Photo Captured", description: "Identity archived in phone vault." });
    };
    reader.readAsDataURL(file);
  };

  if (profileLoading) return <div className="p-20 text-center uppercase font-black opacity-30"><Loader2 className="animate-spin mx-auto h-12 w-12" /></div>;

  const displayName = profile?.fullName || user?.displayName || "Member";
  const tribeData = TRIBES.find(t => t.id === (profile?.tribe || "All Tribes")) || TRIBES[3];
  const isOfficial = checkIsAdmin(user?.email);
  const isVerified = profile?.isVerified || isOfficial;

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <ShieldCheck className="h-4 w-4" /> Personnel Terminal
            </div>
            <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900">Command Identity</h2>
          </div>
          <Button onClick={handleLogout} variant="ghost" className="h-10 px-6 rounded-xl bg-red-50 text-red-600 font-black uppercase text-[10px]">Log Out</Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-2">
        <div className="lg:col-span-4 space-y-8">
           <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative border-t-4 border-accent p-10 flex flex-col items-center text-center">
             <div className="absolute top-0 right-0 p-8 opacity-5"><Shield className="h-48 w-48 text-accent" /></div>
             <div className="relative z-10 space-y-8 w-full">
               <div className="relative group cursor-pointer inline-block" onClick={() => fileInputRef.current?.click()}>
                 <SmartAvatar src={profile?.photoURL} fallback={displayName[0]} className="h-32 w-32 rounded-[2.5rem] border-4 border-white/10 ring-4 ring-primary/20 shadow-2xl transition-transform group-hover:scale-105" />
                 <div className="absolute inset-0 bg-black/60 rounded-[2.5rem] opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"><Camera className="h-6 w-6" /></div>
                 <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
               </div>
               <div className="space-y-2">
                 <div className="flex items-center justify-center gap-2">
                   <h3 className="text-2xl font-black uppercase italic leading-none">{displayName}</h3>
                   {isVerified && <div className="h-5 w-5 bg-blue-500 rounded-full flex items-center justify-center shadow-sm"><CheckCircle2 className="h-3.5 w-3.5 text-white" /></div>}
                 </div>
                 <p className="text-[10px] font-black uppercase text-accent tracking-[0.4em]">{profile?.role === "partner" ? "Global Partner" : `${tribeData.label} Tribe`}</p>
                 {isOfficial && (
                   <Badge className="bg-primary text-accent border-accent/20 font-black text-[8px] uppercase tracking-widest px-4 py-1 mt-2">
                     OFFICIAL COMMAND ACCOUNT
                   </Badge>
                 )}
               </div>
               <div className="pt-6 border-t border-white/5 w-full flex flex-col items-center gap-6">
                 <div className="p-4 bg-white rounded-3xl"><QrCode className="h-16 w-16 text-black" strokeWidth={1.5} /></div>
                 <Badge className="bg-emerald-500/20 text-emerald-500 border-none font-black text-[8px] uppercase tracking-widest px-4 py-1.5 rounded-full flex items-center gap-2">
                   <ShieldCheck className="h-3 w-3" /> VERIFIED PERSONNEL
                 </Badge>
               </div>
             </div>
           </Card>

           <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border border-slate-50 space-y-6">
              <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2">Security Terminal</h4>
              <div className="grid gap-3">
                <Dialog open={isChangingPassword} onOpenChange={setIsChangingPassword}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="h-12 w-full justify-start gap-4 rounded-xl border-2 font-black uppercase text-[10px] bg-slate-50 border-none hover:bg-slate-100 px-6">
                      <KeyRound className="h-4 w-4 text-primary" /> Change Password
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-md">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-black uppercase italic">Access Protocol</DialogTitle>
                      <DialogDescription className="text-slate-400">Establish a new high-security authentication key.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleChangePassword} className="space-y-6 pt-6">
                      <div className="space-y-2">
                        <Label className="text-[9px] font-black uppercase text-slate-500">New Password</Label>
                        <Input type="password" required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                      </div>
                      <Button type="submit" disabled={submittingAuth} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                        {submittingAuth ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Shield className="h-4 w-4 mr-2" />} Synchronize Key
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
                  <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-md">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-black uppercase italic">Communication Protocol</DialogTitle>
                      <DialogDescription className="text-slate-400">Update your primary signal coordinate.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleUpdateEmail} className="space-y-6 pt-6">
                      <div className="space-y-2">
                        <Label className="text-[9px] font-black uppercase text-slate-500">New Email Address</Label>
                        <Input type="email" required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={newEmail} onChange={e => setNewEmail(user?.email || "")} />
                      </div>
                      <Button type="submit" disabled={submittingAuth} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                        {submittingAuth ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2" />} Sync Signal
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>

                <Dialog open={isEditing} onOpenChange={setIsEditing}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="h-12 w-full justify-start gap-4 rounded-xl border-2 font-black uppercase text-[10px] bg-slate-50 border-none hover:bg-slate-100 px-6">
                      <Edit3 className="h-4 w-4 text-primary" /> Edit Dossier
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-0 max-w-4xl h-[85vh] flex flex-col overflow-hidden">
                    <DialogHeader className="p-8 shrink-0 border-b border-white/5"><DialogTitle className="text-3xl font-black uppercase italic">Update Dossier Coordinates</DialogTitle></DialogHeader>
                    <ScrollArea className="flex-1 p-10">
                      <form onSubmit={handleUpdateProfile} className="space-y-12">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                          <div className="space-y-6">
                            <h5 className="text-[9px] font-black uppercase text-primary tracking-[0.3em]">Personal Signals</h5>
                            <div className="space-y-4">
                              <div className="space-y-1.5"><Label className="text-[8px] uppercase text-slate-500">Full Name</Label><Input value={editForm.fullName || ""} onChange={e => setEditForm({...editForm, fullName: e.target.value})} className="bg-white/5 border-white/10" /></div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5"><Label className="text-[8px] uppercase text-slate-500">Occupation</Label><Input value={editForm.occupation || ""} onChange={e => setEditForm({...editForm, occupation: e.target.value})} className="bg-white/5 border-white/10" /></div>
                                <div className="space-y-1.5"><Label className="text-[8px] uppercase text-slate-500">Marital Status</Label>
                                  <Select onValueChange={v => setEditForm({...editForm, maritalStatus: v})} value={editForm.maritalStatus || "SINGLE"}><SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white">{MARITAL_STATUS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
                                </div>
                              </div>
                              <div className="space-y-1.5"><Label className="text-[8px] uppercase text-slate-500">Partner Name (Spouse/Fiancée)</Label><Input value={editForm.partnerName || ""} onChange={e => setEditForm({...editForm, partnerName: e.target.value})} className="bg-white/5 border-white/10" /></div>
                            </div>
                          </div>
                          <div className="space-y-6">
                            <h5 className="text-[9px] font-black uppercase text-primary tracking-[0.3em]">Institutional Signal</h5>
                            <div className="space-y-4">
                              <div className="space-y-1.5"><Label className="text-[8px] uppercase text-slate-500">Spiritual Info</Label><Textarea value={editForm.spiritualInfo || ""} onChange={e => setEditForm({...editForm, spiritualInfo: e.target.value})} className="bg-white/5 border-white/10 min-h-[100px] text-xs" /></div>
                              <div className="space-y-1.5"><Label className="text-[8px] uppercase text-slate-500">Reason for Joining</Label><Textarea value={editForm.reasonForJoining || ""} onChange={e => setEditForm({...editForm, reasonForJoining: e.target.value})} className="bg-white/5 border-white/10 min-h-[100px] text-xs" /></div>
                            </div>
                          </div>
                        </div>
                        <Button type="submit" className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">Authorize Sync</Button>
                      </form>
                    </ScrollArea>
                  </DialogContent>
                </Dialog>
              </div>
           </Card>
        </div>

        <div className="lg:col-span-8 space-y-10">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 border border-slate-50 space-y-8">
                 <h4 className="text-xl font-black uppercase italic flex items-center gap-3"><Zap className="h-6 w-6 text-accent" /> Stewardship Record</h4>
                 <div className="space-y-4">
                    {(!transactions || transactions.length === 0) ? (
                      <div className="py-10 text-center opacity-20 italic">No stewardship logged.</div>
                    ) : transactions.slice(0, 3).map(tx => (
                      <div key={tx.id} className="flex justify-between items-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
                        <div className="space-y-0.5"><span className="text-[8px] font-black text-slate-400 uppercase">{tx.type}</span><p className="text-xs font-bold">{new Date(tx.createdAt?.toDate ? tx.createdAt.toDate() : tx.createdAt).toLocaleDateString()}</p></div>
                        <span className="text-xs font-black text-emerald-600">K{tx.amount}</span>
                      </div>
                    ))}
                 </div>
                 <Button variant="ghost" onClick={() => router.push('/dashboard/giving')} className="w-full h-12 rounded-xl text-[9px] font-black uppercase text-slate-400 hover:text-primary">View Full Archive <ArrowRight className="ml-2 h-3 w-3" /></Button>
              </Card>

              <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 border border-slate-50 space-y-8">
                 <h4 className="text-xl font-black uppercase italic flex items-center gap-3"><BookOpen className="h-6 w-6 text-primary" /> Academy Progress</h4>
                 <div className="space-y-4">
                    {(!completedCourses || completedCourses.length === 0) ? (
                      <div className="py-10 text-center opacity-20 italic">No certifications mastered.</div>
                    ) : completedCourses.map(course => (
                      <div key={course.id} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary"><ShieldCheck className="h-4 w-4" /></div>
                        <div className="space-y-0.5 flex-1 min-w-0"><p className="text-xs font-black uppercase italic truncate">{course.courseTitle}</p><span className="text-[7px] font-black text-emerald-600 uppercase">CERTIFIED MASTERED</span></div>
                      </div>
                    ))}
                 </div>
                 <Button variant="ghost" onClick={() => router.push('/dashboard/academy')} className="w-full h-12 rounded-xl text-[9px] font-black uppercase text-slate-400 hover:text-primary">Enter Academy <ArrowRight className="ml-2 h-4 w-4" /></Button>
              </Card>
           </div>

           <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl p-10 md:p-16 relative overflow-hidden group border-l-8 border-accent">
              <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity"><Crown className="h-64 w-64" /></div>
              <div className="relative z-10 space-y-10">
                <div className="space-y-4">
                  <Badge className="bg-accent text-primary border-none px-6 py-2 font-black text-[10px] uppercase tracking-[0.4em] rounded-full">Commitment Seal</Badge>
                  <h4 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Mantle Alignment</h4>
                  <p className="text-slate-400 text-lg font-medium italic leading-relaxed border-l-4 border-accent/20 pl-8">
                    "I commit to live a life worthy of Christ and to fully please Him. Support the vision, mission, and leadership of the church."
                  </p>
                </div>
                <div className="flex items-center gap-6 pt-10 border-t border-white/5">
                   <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-emerald-500 flex items-center justify-center text-white"><CheckCircle2 className="h-6 w-6" /></div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Agreement Locked</span>
                   </div>
                   <p className="text-[8px] font-bold text-slate-600 uppercase tracking-widest">Digitally Authenticated: {profile?.commitmentDate?.toDate ? profile.commitmentDate.toDate().toLocaleString() : 'Permanent'}</p>
                </div>
              </div>
           </Card>
        </div>
      </div>
    </div>
  );
}
