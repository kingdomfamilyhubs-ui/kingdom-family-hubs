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
  Zap, 
  Loader2, 
  User, 
  MapPin, 
  Sparkles, 
  CheckCircle2, 
  Star, 
  BookOpen, 
  Flame, 
  Home, 
  Check, 
  X, 
  Phone, 
  Calendar, 
  UserCheck, 
  Verified, 
  Handshake, 
  FileText, 
  Scale, 
  ImageIcon,
  Upload,
  RefreshCw
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { signOut } from "firebase/auth";
import { doc, serverTimestamp } from "firebase/firestore";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";
import { SmartAvatar } from "@/components/smart-avatar";
import { AutoTranslate } from "@/components/auto-translate";

const MARITAL_STATUS = ["SINGLE", "MARRIED", "DIVORCED", "WIDOWED"];
const COUNTRIES = ["Malawi", "South Africa", "Nigeria", "Kenya", "Ghana", "USA", "United Kingdom", "Canada", "Australia", "India", "Brazil", "Germany", "France", "Zambia", "Zimbabwe", "Tanzania", "Botswana", "Namibia", "Others"].sort();
const INTEREST_AREAS = [
  "Worship & Music Ministry", "Prayer & Intercession Ministry", "Evangelism & Missions", "Children's Ministry",
  "Youth & Teen Ministry", "Men's Ministry", "Women's Ministry", "Singles Ministry", "Marriage & Family Ministry",
  "Hospitality Ministry", "Protocol & Guest Relations", "Media & Communications", "Photography & Videography",
  "Information Technology (IT)", "Administration", "Leadership Development", "Community Outreach", "Royal Life TV",
  "Growing In Faith Global Bible Institute"
];
const SKILLS_AREAS = [
  "Teaching", "Leadership", "Administration", "Counseling", "Graphic Design", "Information Technology",
  "Writing & Publishing", "Public Speaking", "Accounting & Finance", "Event Management", "Music",
  "Media Production", "Business Development", "Healthcare", "Legal Services"
];

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com", "growinginfaithglobalchurch@gmail.com"];
const checkIsAdmin = (email?: string | null) => email && ADMIN_EMAILS.includes(email.toLowerCase());

function ProfileHeader({ src, className }: { src?: string, className?: string }) {
  const resolved = useResolvedMedia(src);
  return (
    <div className={cn("w-full h-full relative", className)}>
      {resolved ? (
        <img src={resolved} className="w-full h-full object-cover" alt="Header" />
      ) : (
        <div className="w-full h-full bg-[#0b0e14] sidebar-grid-pattern opacity-40" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-transparent to-transparent opacity-60" />
    </div>
  );
}

export default function ProfilePage() {
  const { user } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const headerInputRef = useRef<HTMLInputElement>(null);
  
  const [isUploading, setIsUploading] = useState<"AVATAR" | "HEADER" | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, "users", user.uid) : null, [firestore, user]);
  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  
  const { data: profile, isLoading: profileLoading } = useDoc(profileRef);

  useEffect(() => {
    if (profile && !isEditing) setEditForm({ ...profile });
  }, [profile, isEditing]);

  const handleLogout = async () => { await signOut(auth); router.push("/"); };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profileRef || !userDocRef) return;
    
    const { id, createdAt, updatedAt, ...sanitizedData } = editForm;
    const timestamp = serverTimestamp();
    
    // DUAL-WRITE PROTOCOL: Use set with merge to ensure document creation
    setDocumentNonBlocking(profileRef, { 
      ...sanitizedData, 
      title: "Saint", 
      updatedAt: timestamp 
    }, { merge: true });

    setDocumentNonBlocking(userDocRef, {
      displayName: editForm.fullName,
      bio: editForm.membershipReason || editForm.reasonForJoining,
      location: `${editForm.city}, ${editForm.countryOfResidence}`,
      updatedAt: timestamp
    }, { merge: true });
    
    setIsEditing(false);
    toast({ title: "Dossier Synchronized", description: "Your citizen record has been updated across the grid." });
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>, type: "AVATAR" | "HEADER") => {
    const file = event.target.files?.[0];
    if (!file || !user || !profileRef || !userDocRef) return;

    setIsUploading(type);
    try {
      const prefix = type === "AVATAR" ? "identity" : "header";
      const signalId = `${prefix}_${user.uid}_${Date.now()}`;
      
      console.log(`[IDENTITY] Capturing ${type} signal: ${signalId}`);
      await storeMedia(signalId, file);
      
      const profileField = type === "AVATAR" ? "photoURL" : "headerURL";
      const userField = type === "AVATAR" ? "profilePhotoUrl" : "coverPhotoUrl";
      const timestamp = serverTimestamp();

      // DUAL-WRITE SIGNAL with merge: true to ensure document creation
      setDocumentNonBlocking(profileRef, { 
        [profileField]: signalId, 
        updatedAt: timestamp 
      }, { merge: true });

      setDocumentNonBlocking(userDocRef, {
        [userField]: signalId,
        updatedAt: timestamp
      }, { merge: true });

      setEditForm(prev => ({ ...prev, [profileField]: signalId }));

      toast({ title: "Signal Synchronized", description: "Institutional asset successfully linked to your dossier." });
    } catch (e: any) { 
      console.error("[IDENTITY_SYNC_ERROR]", e);
      toast({ 
        variant: "destructive", 
        title: "Capture Failed", 
        description: "Grid access denied or signal interrupted." 
      }); 
    } finally { 
      setIsUploading(null); 
      if (event.target) event.target.value = "";
    }
  };

  if (profileLoading) return <div className="p-40 text-center"><Loader2 className="animate-spin h-10 w-10 mx-auto text-primary opacity-20" /></div>;

  const isVerified = profile?.isVerified || checkIsAdmin(user?.email);
  const displayName = profile?.fullName ? `${profile.title || 'Saint'} ${profile.fullName}` : (user?.displayName || "Member");

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 px-1">
      <header className="flex flex-col md:flex-row items-center justify-between gap-6 px-2">
        <div className="space-y-2 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]"><ShieldCheck className="h-4 w-4" /> <AutoTranslate>Citizen Dossier</AutoTranslate></div>
          <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900">Saint {profile?.fullName || "Citizen"}</h2>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setIsEditing(true)} className="h-11 px-8 rounded-xl bg-primary text-white font-black uppercase text-[10px] shadow-lg hover:brightness-110 transition-all"><Edit3 className="h-4 w-4 mr-2" /> <AutoTranslate>Edit Record</AutoTranslate></Button>
          <Button onClick={handleLogout} variant="ghost" className="h-11 px-6 rounded-xl bg-red-50 text-red-600 font-black uppercase text-[10px]"><LogOut className="h-4 w-4 mr-2" /> <AutoTranslate>End Session</AutoTranslate></Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-2">
        <div className="lg:col-span-4 space-y-8">
           <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative border-t-4 border-accent flex flex-col">
             <div className="h-32 w-full relative group cursor-pointer" onClick={() => !isUploading && headerInputRef.current?.click()}>
               <ProfileHeader src={profile?.headerURL} />
               <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity z-20">
                 {isUploading === "HEADER" ? <Loader2 className="h-6 w-6 animate-spin text-white" /> : <div className="flex flex-col items-center gap-2 text-white"><Camera className="h-6 w-6" /><span className="text-[8px] font-black uppercase tracking-widest">Change Banner</span></div>}
               </div>
               <input type="file" ref={headerInputRef} onChange={e => handleFileChange(e, "HEADER")} className="hidden" accept="image/*" />
             </div>
             
             <div className="relative z-10 space-y-8 w-full p-10 pt-0 -mt-12 flex flex-col items-center text-center">
               <div className="relative group cursor-pointer" onClick={() => !isUploading && fileInputRef.current?.click()}>
                 <div className="relative">
                    <SmartAvatar src={profile?.photoURL} fallback={profile?.fullName?.[0]} className="h-40 w-40 rounded-[2.5rem] border-4 border-[#0b0e14] ring-4 ring-primary/20 shadow-2xl" />
                    {isUploading === "AVATAR" && (
                      <div className="absolute inset-0 bg-black/60 rounded-[2.5rem] flex items-center justify-center z-20">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      </div>
                    )}
                 </div>
                 <div className="absolute inset-0 bg-black/60 rounded-[2.5rem] opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity z-10">
                   <Camera className="h-8 w-8 text-white mb-2" />
                   <span className="text-[8px] font-black uppercase text-white tracking-widest">Update Identity</span>
                 </div>
                 <input type="file" ref={fileInputRef} onChange={e => handleFileChange(e, "AVATAR")} className="hidden" accept="image/*" />
               </div>
               
               <div className="space-y-2">
                 <div className="flex items-center justify-center gap-2">
                   <h3 className="text-2xl md:text-3xl font-black uppercase italic leading-none">Saint {profile?.fullName}</h3>
                   {isVerified && <div className="h-5 w-5 bg-blue-500 rounded-full flex items-center justify-center shadow-sm"><CheckCircle2 className="h-3.5 w-3.5 text-white" /></div>}
                 </div>
                 <p className="text-[10px] font-black uppercase text-accent tracking-widest">{profile?.roleId || "Member"}</p>
               </div>
               <div className="pt-8 border-t border-white/5 w-full flex flex-col items-center gap-6">
                 <div className="p-5 bg-white rounded-3xl shadow-xl"><QrCode className="h-24 w-24 text-black" strokeWidth={1.5} /></div>
                 <p className="text-[8px] font-bold text-slate-600 uppercase tracking-[0.4em] break-all px-4">ID: {profile?.id?.toUpperCase()}</p>
               </div>
             </div>
           </Card>

           <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border border-slate-50">
              <h4 className="text-sm font-black uppercase italic mb-6 flex items-center gap-2"><Star className="h-4 w-4 text-primary" /> <AutoTranslate>Sector Status</AutoTranslate></h4>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-slate-50">
                  <span className="text-[10px] font-bold text-slate-400 uppercase"><AutoTranslate>Tribe Alignment</AutoTranslate></span>
                  <span className="text-[10px] font-black uppercase italic"><AutoTranslate>{profile?.tribe || "ALL TRIBES"}</AutoTranslate></span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-slate-50">
                  <span className="text-[10px] font-bold text-slate-400 uppercase"><AutoTranslate>Hub Sector</AutoTranslate></span>
                  <span className="text-[10px] font-black uppercase italic truncate max-w-[120px]"><AutoTranslate>{profile?.hubId || "GLOBAL NETWORK"}</AutoTranslate></span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase"><AutoTranslate>Presence Log</AutoTranslate></span>
                  <Badge className="bg-emerald-50 text-emerald-600 border-none text-[8px] font-black">{profile?.attendanceCount || 0} VISITS</Badge>
                </div>
              </div>
           </Card>
        </div>

        <div className="lg:col-span-8 space-y-10">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 md:p-12 border border-slate-50 space-y-12">
            <section className="space-y-8">
              <h4 className="text-xl font-black uppercase italic flex items-center gap-3 border-b border-slate-100 pb-4 text-slate-900">
                <User className="h-6 w-6 text-primary" /> <AutoTranslate>Section A: Personal Intelligence</AutoTranslate>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Title & Full Name</span><p className="text-sm font-bold uppercase italic text-slate-900">Saint {profile?.fullName}</p></div>
                <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Preferred Name</span><p className="text-sm font-medium text-slate-900">{profile?.preferredName || 'N/A'}</p></div>
                <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Date of Birth</span><p className="text-sm font-medium text-slate-900">{profile?.dateOfBirth || 'N/A'}</p></div>
                <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Nationality / Residence</span><p className="text-sm font-medium text-slate-900">{profile?.nationality} • {profile?.countryOfResidence}</p></div>
                <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">National ID / Passport</span><p className="text-sm font-bold text-primary">{profile?.idNumber || 'N/A'}</p></div>
                <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Profession / Employer</span><p className="text-sm font-medium text-slate-900">{profile?.occupation} @ {profile?.employer || 'N/A'}</p></div>
                <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Contact Coordinates</span><p className="text-sm font-bold text-slate-900">{profile?.mobileNumber || profile?.phoneNumber}</p><p className="text-xs text-primary font-bold">{profile?.email}</p></div>
                <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Residential Address</span><p className="text-sm font-medium text-slate-900">{profile?.residentialAddress || profile?.street}, {profile?.city}, {profile?.stateProvince}</p></div>
              </div>
            </section>

            <section className="space-y-8">
              <h4 className="text-xl font-black uppercase italic flex items-center gap-3 border-b border-slate-100 pb-4 text-slate-900">
                <Home className="h-6 w-6 text-primary" /> <AutoTranslate>Section B: Family Grid</AutoTranslate>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Marital Status</span><p className="text-sm font-bold uppercase italic text-slate-900">{profile?.maritalStatus}</p></div>
                {profile?.maritalStatus === "MARRIED" && (
                  <>
                    <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Spouse Name</span><p className="text-sm font-medium text-slate-900">{profile?.spouseName || 'N/A'}</p></div>
                    <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Anniversary</span><p className="text-sm font-medium text-slate-900">{profile?.weddingAnniversary || 'N/A'}</p></div>
                  </>
                )}
                <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Children</span><p className="text-sm font-black text-slate-900">{profile?.childrenCount || 0} Members</p></div>
                <div className="space-y-1 md:col-span-2"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Children Details</span><p className="text-xs text-slate-500 italic leading-relaxed">{profile?.childrenDetails || 'None listed'}</p></div>
              </div>
            </section>

            <section className="space-y-8">
              <h4 className="text-xl font-black uppercase italic flex items-center gap-3 border-b border-slate-100 pb-4 text-slate-900">
                <Flame className="h-6 w-6 text-red-500" /> <AutoTranslate>Section C: Spiritual Stand</AutoTranslate>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Salvation Date</span><p className="text-sm font-bold text-emerald-600 italic">{profile?.salvationDate || 'N/A'}</p></div>
                <div className="flex gap-4">
                  <Badge variant="outline" className={cn("px-4 py-1.5 rounded-full font-black text-[8px] uppercase", profile?.waterBaptized ? "border-emerald-500 text-emerald-600 bg-emerald-50" : "opacity-30")}>Water: {profile?.waterBaptized ? 'YES' : 'NO'}</Badge>
                  <Badge variant="outline" className={cn("px-4 py-1.5 rounded-full font-black text-[8px] uppercase", profile?.spiritBaptized ? "border-amber-500 text-amber-600 bg-amber-50" : "opacity-30")}>Spirit: {profile?.spiritBaptized ? 'YES' : 'NO'}</Badge>
                </div>
                <div className="space-y-1 md:col-span-2"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Membership Reason</span><p className="text-xs text-slate-500 italic leading-relaxed">"{profile?.membershipReason || profile?.reasonForJoining}"</p></div>
              </div>
            </section>

            <section className="space-y-8">
               <h4 className="text-xl font-black uppercase italic flex items-center gap-3 border-b border-slate-100 pb-4 text-slate-900">
                 <Sparkles className="h-6 w-6 text-accent" /> <AutoTranslate>Section D & E: Gifting</AutoTranslate>
               </h4>
               <div className="grid grid-cols-1 gap-8">
                 <div className="space-y-3">
                   <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Ministry Interests</span>
                   <div className="flex flex-wrap gap-2">
                     {profile?.ministryInterests?.map((i: string) => <Badge key={i} className="bg-primary text-white font-black text-[8px] uppercase px-3 py-1.5 rounded-xl">{i}</Badge>)}
                     {(!profile?.ministryInterests || profile.ministryInterests.length === 0) && <p className="text-xs text-slate-300 italic">No interests recorded.</p>}
                   </div>
                 </div>
                 <div className="space-y-3">
                   <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Professional Skills</span>
                   <div className="flex flex-wrap gap-2">
                     {profile?.skillsGifts?.map((s: string) => <Badge key={s} className="bg-[#0b0e14] text-white border border-white/10 font-black text-[8px] uppercase px-3 py-1.5 rounded-xl">{s}</Badge>)}
                     {(!profile?.skillsGifts || profile.skillsGifts.length === 0) && <p className="text-xs text-slate-300 italic">No skills recorded.</p>}
                   </div>
                 </div>
               </div>
            </section>
          </Card>

          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 md:p-12 relative overflow-hidden group border-l-8 border-accent">
            <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity"><Zap className="h-64 w-64 text-accent" /></div>
            <div className="relative z-10 space-y-8">
              <div className="space-y-4">
                <Badge className="bg-primary text-accent border-none px-6 py-2 font-black text-[10px] uppercase tracking-[0.4em] rounded-full">Section G: Declaration</Badge>
                <h4 className="text-3xl font-black uppercase italic leading-none">Solemn Commitment</h4>
                <p className="text-slate-400 text-lg font-medium italic leading-relaxed border-l-4 border-accent/20 pl-8 max-w-2xl">
                  "I desire to become a member of Growing In Faith Global Church and commit myself to serving my purpose in the body of Christ. I certify and consent to the institutional processing of my dossier."
                </p>
              </div>
              <div className="flex items-center gap-8 pt-10 border-t border-white/5">
                 <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-xl shadow-emerald-500/20"><Check className="h-6 w-6" /></div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Commitment Verified</span>
                 </div>
                 <div className="space-y-1">
                    <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest leading-none">Authorized Signature</p>
                    <p className="text-xl font-serif italic text-white leading-none mt-2">{profile?.declarationSignature || profile?.fullName}</p>
                 </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-0 max-w-5xl h-[92vh] flex flex-col overflow-hidden shadow-2xl">
          <DialogHeader className="p-8 md:p-10 shrink-0 border-b border-white/5 bg-slate-900/50">
             <div className="flex items-center gap-3 mb-2"><Edit3 className="h-5 w-5 text-primary" /><span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Record Adjustment</span></div>
             <DialogTitle className="text-3xl md:text-4xl font-black uppercase italic">Synchronize Dossier</DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 p-8 md:p-12">
            <form onSubmit={handleUpdateProfile} className="space-y-16 pb-20">
              {/* IDENTITY MEDIA SECTION */}
              <section className="space-y-10">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4">
                  <ImageIcon className="h-6 w-6 text-primary" />
                  <h5 className="text-xl font-black uppercase italic">Identity Media</h5>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Primary Avatar</Label>
                    <div className="flex items-center gap-6">
                      <div className="relative">
                        <SmartAvatar src={editForm.photoURL} fallback={profile?.fullName?.[0]} className="h-32 w-32 rounded-3xl ring-4 ring-white/5" />
                        {isUploading === "AVATAR" && (
                          <div className="absolute inset-0 bg-black/60 rounded-3xl flex items-center justify-center z-10">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                          </div>
                        )}
                      </div>
                      <Button 
                        type="button" 
                        onClick={() => !isUploading && fileInputRef.current?.click()}
                        className="h-11 px-6 rounded-xl bg-white/5 border border-white/10 text-white font-black uppercase text-[10px] gap-2 hover:bg-white/10"
                      >
                        <RefreshCw className="h-3.5 w-3.5" /> Replace Photo
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Sector Banner</Label>
                    <div className="space-y-4">
                      <div className="h-24 w-full rounded-2xl overflow-hidden border border-white/10 bg-slate-900 relative">
                        <ProfileHeader src={editForm.headerURL} />
                        {isUploading === "HEADER" && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                          </div>
                        )}
                      </div>
                      <Button 
                        type="button" 
                        onClick={() => !isUploading && headerInputRef.current?.click()}
                        className="h-11 px-6 rounded-xl bg-white/5 border border-white/10 text-white font-black uppercase text-[10px] gap-2 hover:bg-white/10 w-full"
                      >
                        <Upload className="h-3.5 w-3.5" /> Upload New Banner
                      </Button>
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-10">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4"><User className="h-6 w-6 text-primary" /><h5 className="text-xl font-black uppercase italic">Personal (Section A)</h5></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Full Legal Name</Label><Input value={editForm.fullName || ""} onChange={e => setEditForm({...editForm, fullName: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Preferred Name</Label><Input value={editForm.preferredName || ""} onChange={e => setEditForm({...editForm, preferredName: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Gender</Label><Select value={editForm.gender} onValueChange={v => setEditForm({...editForm, gender: v})}><SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white"><SelectItem value="male">MALE</SelectItem><SelectItem value="female">FEMALE</SelectItem></SelectContent></Select></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Date of Birth</Label><Input type="date" value={editForm.dateOfBirth || ""} onChange={e => setEditForm({...editForm, dateOfBirth: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">National ID/Passport</Label><Input value={editForm.idNumber || ""} onChange={e => setEditForm({...editForm, idNumber: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Occupation</Label><Input value={editForm.occupation || ""} onChange={e => setEditForm({...editForm, occupation: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Employer</Label><Input value={editForm.employer || ""} onChange={e => setEditForm({...editForm, employer: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Mobile Number</Label><Input value={editForm.mobileNumber || ""} onChange={e => setEditForm({...editForm, mobileNumber: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">WhatsApp Number</Label><Input value={editForm.whatsappNumber || ""} onChange={e => setEditForm({...editForm, whatsappNumber: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Residential Address</Label><Textarea value={editForm.residentialAddress || ""} onChange={e => setEditForm({...editForm, residentialAddress: e.target.value})} className="bg-white/5 border-white/10" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">City</Label><Input value={editForm.city || ""} onChange={e => setEditForm({...editForm, city: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Country of Residence</Label><Select value={editForm.countryOfResidence} onValueChange={v => setEditForm({...editForm, countryOfResidence: v})}><SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white h-60 overflow-y-auto">{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
                </div>
              </section>

              <div className="pt-10 border-t border-white/5">
                <Button type="submit" className="w-full h-16 bg-white text-black font-black uppercase italic text-sm rounded-full shadow-2xl transition-all hover:scale-[1.02] active:scale-95">
                  <ShieldCheck className="h-5 w-5 mr-2" />
                  <AutoTranslate>Authorize Record Sync</AutoTranslate>
                </Button>
              </div>
            </form>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* HIDDEN INPUTS FOR DIRECT PROFILE INTERACTION */}
      <input type="file" ref={fileInputRef} onChange={e => handleFileChange(e, "AVATAR")} className="hidden" accept="image/*" />
      <input type="file" ref={headerInputRef} onChange={e => handleFileChange(e, "HEADER")} className="hidden" accept="image/*" />
    </div>
  );
}
