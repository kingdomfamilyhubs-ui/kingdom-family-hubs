
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  useUser, 
  useFirestore, 
  useDoc, 
  useCollection, 
  useMemoFirebase 
} from "@/firebase";
import { 
  doc, 
  query, 
  collection, 
  where, 
  orderBy, 
  limit, 
  Timestamp,
  serverTimestamp,
  setDoc,
  writeBatch
} from "firebase/firestore";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ShieldCheck, 
  Users, 
  MapPin, 
  Link as LinkIcon, 
  Calendar, 
  Edit3, 
  Share2, 
  MessageSquare, 
  UserPlus, 
  MoreHorizontal,
  Loader2,
  Camera,
  Image as ImageIcon,
  Video,
  Mic,
  BookOpen,
  X,
  FileText,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  Globe,
  Briefcase,
  Zap,
  RefreshCw,
  AlertCircle,
  Plus,
  User,
  Activity,
  AtSign,
  Home,
  Flame,
  Sparkles,
  Scale,
  Save,
  CheckCircle2
} from "lucide-react";
import { SmartAvatar } from "@/components/smart-avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { toggleFollow, checkUsernameUnique } from "@/lib/social";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useResolvedMedia, storeMedia } from "@/lib/media-vault";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

const COUNTRIES = ["Malawi", "South Africa", "Nigeria", "Kenya", "Ghana", "USA", "United Kingdom", "Canada", "Australia", "India", "Brazil", "Germany", "France", "Zambia", "Zimbabwe", "Tanzania", "Botswana", "Namibia", "Others"].sort();
const MARITAL_STATUS = ["SINGLE", "MARRIED", "ENGAGED", "DIVORCED", "SEPARATED", "WIDOWED"];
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

function ProfileCover({ src, className }: { src?: string, className?: string }) {
  const resolved = useResolvedMedia(src);
  return (
    <div className={cn("absolute inset-0 bg-[#0b0e14]", className)}>
      {resolved ? (
        <img src={resolved} className="w-full h-full object-cover opacity-80" alt="Cover" />
      ) : (
        <div className="w-full h-full bg-[#0b0e14] sidebar-grid-pattern opacity-10" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent opacity-40" />
    </div>
  );
}

export default function UserProfileHub() {
  const { uid } = useParams();
  const { user: currentUser } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");
  const [isSyncing, setIsSyncing] = useState(false);
  const [isUploading, setIsUploading] = useState<"AVATAR" | "HEADER" | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});

  const isMe = currentUser?.uid === uid;

  const userRef = useMemoFirebase(() => doc(firestore, "users", uid as string), [firestore, uid]);
  const { data: targetUser, isLoading: userLoading } = useDoc(userRef);

  const legacyProfileRef = useMemoFirebase(() => doc(firestore, "profiles", uid as string), [firestore, uid]);
  const { data: legacyProfile } = useDoc(legacyProfileRef);

  const postsQuery = useMemoFirebase(() => 
    query(collection(firestore, "posts"), where("userId", "==", uid), orderBy("createdAt", "desc"), limit(20)),
    [firestore, uid]
  );
  const { data: posts } = useCollection(postsQuery);

  const followCheckRef = useMemoFirebase(() => 
    currentUser ? doc(firestore, "users", currentUser.uid, "following", uid as string) : null,
    [firestore, currentUser, uid]
  );
  const { data: followDoc } = useDoc(followCheckRef);

  useEffect(() => {
    setIsFollowing(!!followDoc);
  }, [followDoc]);

  // Load all data into edit form when dialog opens
  useEffect(() => {
    if (isEditing && targetUser) {
      setEditForm({
        ...legacyProfile,
        ...targetUser,
        fullName: legacyProfile?.fullName || targetUser.displayName || "",
        bio: targetUser.bio || legacyProfile?.membershipReason || "",
        location: targetUser.location || `${legacyProfile?.city || ""}, ${legacyProfile?.countryOfResidence || ""}`,
        ministryInterests: legacyProfile?.ministryInterests || [],
        skillsGifts: legacyProfile?.skillsGifts || []
      });
    }
  }, [isEditing, targetUser, legacyProfile]);

  const handleFollow = async () => {
    if (!currentUser || isSyncing) return;
    setIsSyncing(true);
    try {
      await toggleFollow(firestore, currentUser.uid, uid as string, isFollowing);
      setIsFollowing(!isFollowing);
      toast({ title: isFollowing ? "Signal Rescinded" : "Mantle Aligned", description: isFollowing ? "Alignment terminated." : "Connected to citizen feed." });
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Error" });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleUpdateDossier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !isMe || !userRef || !legacyProfileRef) return;

    setIsSyncing(true);
    try {
      // 1. Validate Username
      if (editForm.username !== targetUser?.username) {
        const isUnique = await checkUsernameUnique(firestore, editForm.username, currentUser.uid);
        if (!isUnique) {
          toast({ variant: "destructive", title: "Handle Taken", description: "This username coordinate is already assigned." });
          setIsSyncing(false);
          return;
        }
      }

      const timestamp = serverTimestamp();
      const batch = writeBatch(firestore);

      // 2. Prepare Social Sync (Users collection)
      const userData = {
        displayName: editForm.fullName || editForm.displayName,
        username: editForm.username.toLowerCase(),
        bio: editForm.bio,
        category: editForm.category || "Member",
        location: editForm.location,
        website: editForm.website,
        updatedAt: timestamp
      };

      // 3. Prepare Institutional Sync (Profiles collection)
      const profileData = {
        ...editForm,
        fullName: editForm.fullName || editForm.displayName,
        updatedAt: timestamp
      };

      // Atomic Dispatch
      batch.set(userRef, userData, { merge: true });
      batch.set(legacyProfileRef, profileData, { merge: true });

      await batch.commit();

      toast({ title: "Grid Synchronized", description: "Identity coordinates successfully updated." });
      setIsEditing(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleInitializeIdentity = async () => {
    if (!currentUser || !isMe || !firestore) return;
    setIsSyncing(true);
    try {
      const uRef = doc(firestore, "users", currentUser.uid);
      await setDoc(uRef, {
        uid: currentUser.uid,
        displayName: currentUser.displayName || "Kingdom Member",
        username: `user_${currentUser.uid.substring(0, 5)}`,
        email: currentUser.email || "",
        profilePhotoUrl: currentUser.photoURL || "",
        coverPhotoUrl: "",
        bio: "",
        accountType: "PERSONAL",
        category: "Member",
        location: "Global Hub",
        website: "",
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
      }, { merge: true });
      toast({ title: "Identity Synchronized" });
    } catch (e) {
      toast({ variant: "destructive", title: "Initialization Failed" });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>, type: "AVATAR" | "HEADER") => {
    const file = event.target.files?.[0];
    if (!file || !currentUser || !isMe || !userRef || !legacyProfileRef) return;

    setIsUploading(type);
    try {
      const prefix = type === "AVATAR" ? "identity" : "header";
      const signalId = `${prefix}_${currentUser.uid}_${Date.now()}`;
      
      await storeMedia(signalId, file);
      
      const userField = type === "AVATAR" ? "profilePhotoUrl" : "coverPhotoUrl";
      const profileField = type === "AVATAR" ? "photoURL" : "headerURL";
      const timestamp = serverTimestamp();

      const batch = writeBatch(firestore);
      batch.set(userRef, { [userField]: signalId, updatedAt: timestamp }, { merge: true });
      batch.set(legacyProfileRef, { [profileField]: signalId, updatedAt: timestamp }, { merge: true });
      await batch.commit();

      toast({ title: "Signal Synchronized", description: "Identity coordinate successfully archived." });
    } catch (e: any) { 
      toast({ variant: "destructive", title: "Capture Failed" }); 
    } finally { 
      setIsUploading(null); 
      if (event.target) event.target.value = "";
    }
  };

  if (userLoading) return (
    <div className="h-full flex flex-col items-center justify-center py-40 gap-4">
      <Loader2 className="animate-spin h-10 w-10 text-primary opacity-20" />
      <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">Syncing Identity...</span>
    </div>
  );
  
  if (!targetUser) return (
    <div className="p-20 flex flex-col items-center justify-center gap-8 text-center animate-fade-in">
      <div className="h-24 w-24 rounded-[2rem] bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center">
        <AlertCircle className="h-10 w-10 text-slate-300" />
      </div>
      <div className="space-y-2">
        <h3 className="text-2xl font-black uppercase italic text-slate-900">User Profile Not Found</h3>
        <p className="text-sm text-slate-500 italic max-w-xs mx-auto">"This identity coordinate has not yet been synchronized with the global grid."</p>
      </div>
      {isMe && (
        <Button onClick={handleInitializeIdentity} disabled={isSyncing} className="h-14 px-10 bg-primary text-white rounded-2xl font-black uppercase text-xs shadow-xl">
          {isSyncing ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Zap className="h-4 w-4 mr-2" />}
          Initialize Identity Now
        </Button>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto animate-fade-in bg-white pb-32">
      {/* HEADER SECTOR */}
      <section className="relative h-[250px] md:h-[350px] overflow-hidden group">
        <ProfileCover src={targetUser.coverPhotoUrl} />
        
        {isMe && (
          <Button 
            onClick={() => !isUploading && coverInputRef.current?.click()}
            variant="ghost" 
            size="icon" 
            className="absolute bottom-4 right-4 z-30 bg-white/20 hover:bg-white/40 text-white rounded-full h-10 w-10 backdrop-blur-md border border-white/20"
          >
            {isUploading === "HEADER" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
          </Button>
        )}
        <input type="file" ref={coverInputRef} onChange={e => handleFileChange(e, "HEADER")} className="hidden" accept="image/*" />

        <div className="absolute -bottom-16 left-6 md:left-10 z-30">
          <div className="relative inline-block">
            <div className="relative group">
               <SmartAvatar src={targetUser.profilePhotoUrl} fallback={targetUser.displayName?.[0]} className="h-32 w-32 md:h-44 md:w-44 rounded-full border-[6px] border-white shadow-xl ring-1 ring-black/5" />
               {isMe && (
                 <div 
                  onClick={() => !isUploading && avatarInputRef.current?.click()}
                  className="absolute bottom-2 right-2 h-9 w-9 bg-slate-100 rounded-full border-2 border-white flex items-center justify-center shadow-lg cursor-pointer hover:bg-white transition-colors z-40"
                 >
                    {isUploading === "AVATAR" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4 text-slate-900" />}
                 </div>
               )}
            </div>
            <input type="file" ref={avatarInputRef} onChange={e => handleFileChange(e, "AVATAR")} className="hidden" accept="image/*" />
          </div>
        </div>
      </section>

      {/* IDENTITY INFO SECTOR */}
      <section className="pt-20 px-6 md:px-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tighter">
                {targetUser.displayName}
              </h1>
              {targetUser.isVerified && <div className="h-6 w-6 bg-blue-500 rounded-full flex items-center justify-center shadow-sm"><ShieldCheck className="h-4 w-4 text-white" /></div>}
            </div>
            <div className="flex items-center gap-2">
              <p className="text-lg font-black text-slate-900">{(targetUser.followersCount || 0).toLocaleString()} <span className="font-medium text-slate-400 lowercase">followers</span></p>
              <span className="text-slate-300">•</span>
              <p className="text-lg font-black text-slate-900">{(targetUser.followingCount || 0).toLocaleString()} <span className="font-medium text-slate-400 lowercase">following</span></p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            {isMe ? (
              <>
                <Dialog open={isEditing} onOpenChange={setIsEditing}>
                  <DialogTrigger asChild>
                    <Button className="flex-1 h-12 bg-primary text-white rounded-xl font-black uppercase text-[10px] shadow-lg px-8">
                      <Edit3 className="h-4 w-4 mr-2" /> Edit Profile
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-0 max-w-5xl h-[92vh] flex flex-col overflow-hidden shadow-2xl">
                    <DialogHeader className="p-8 md:p-10 shrink-0 border-b border-white/5 bg-slate-900/50">
                      <div className="flex items-center gap-3 mb-2"><AtSign className="h-5 w-5 text-primary" /><span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Mantle Intelligence Sync</span></div>
                      <DialogTitle className="text-3xl md:text-4xl font-black uppercase italic">Edit Citizen Dossier</DialogTitle>
                    </DialogHeader>
                    <ScrollArea className="flex-1 p-8 md:p-12">
                      <form onSubmit={handleUpdateDossier} className="space-y-16 pb-20">
                        {/* SOCIAL SECTION */}
                        <section className="space-y-10">
                          <div className="flex items-center gap-4 border-b border-white/10 pb-4"><Globe className="h-6 w-6 text-primary" /><h5 className="text-xl font-black uppercase italic">Social Metadata</h5></div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Display Name</Label><Input value={editForm.displayName || ""} onChange={e => setEditForm({...editForm, displayName: e.target.value})} className="bg-white/5 border-white/10 h-11" required /></div>
                            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Handle (@username)</Label><Input value={editForm.username || ""} onChange={e => setEditForm({...editForm, username: e.target.value.toLowerCase().replace(/\s+/g, '')})} className="bg-white/5 border-white/10 h-11" required /></div>
                            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Mantle Category</Label>
                              <Select value={editForm.category} onValueChange={v => setEditForm({...editForm, category: v})}>
                                <SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger>
                                <SelectContent className="bg-slate-900 text-white">
                                  <SelectItem value="Member">Christian Member</SelectItem>
                                  <SelectItem value="Pastor">Pastor</SelectItem>
                                  <SelectItem value="Teacher">Teacher</SelectItem>
                                  <SelectItem value="Artist">Artist / Musician</SelectItem>
                                  <SelectItem value="Ministry">Church / Ministry</SelectItem>
                                  <SelectItem value="Business">Kingdom Business</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Location Coordinate</Label><Input value={editForm.location || ""} onChange={e => setEditForm({...editForm, location: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                            <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Website / Link</Label><Input value={editForm.website || ""} onChange={e => setEditForm({...editForm, website: e.target.value})} className="bg-white/5 border-white/10 h-11" placeholder="https://..." /></div>
                            <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Biography Brief</Label><Textarea value={editForm.bio || ""} onChange={e => setEditForm({...editForm, bio: e.target.value})} className="bg-white/5 border-white/10 min-h-[100px]" /></div>
                          </div>
                        </section>

                        {/* DOSSIER SECTION (Institutional) */}
                        <section className="space-y-10">
                          <div className="flex items-center gap-4 border-b border-white/10 pb-4"><User className="h-6 w-6 text-primary" /><h5 className="text-xl font-black uppercase italic">Dossier Intelligence (Section A)</h5></div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Legal Full Name</Label><Input value={editForm.fullName || ""} onChange={e => setEditForm({...editForm, fullName: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Phone Signal</Label><Input value={editForm.phoneNumber || ""} onChange={e => setEditForm({...editForm, phoneNumber: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Town / City</Label><Input value={editForm.city || ""} onChange={e => setEditForm({...editForm, city: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Country of Residence</Label>
                              <Select value={editForm.countryOfResidence || "Zambia"} onValueChange={v => setEditForm({...editForm, countryOfResidence: v})}>
                                <SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger>
                                <SelectContent className="bg-slate-900 text-white max-h-60 overflow-y-auto">{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Marital Status</Label>
                              <Select value={editForm.maritalStatus || "SINGLE"} onValueChange={v => setEditForm({...editForm, maritalStatus: v})}>
                                <SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger>
                                <SelectContent className="bg-slate-900 text-white">{MARITAL_STATUS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Profession / Occupation</Label><Input value={editForm.occupation || ""} onChange={e => setEditForm({...editForm, occupation: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                          </div>
                        </section>

                        {/* SPIRITUAL SECTION */}
                        <section className="space-y-10">
                          <div className="flex items-center gap-4 border-b border-white/10 pb-4"><Flame className="h-6 w-6 text-red-500" /><h5 className="text-xl font-black uppercase italic">Spiritual Stand (Section C)</h5></div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Salvation Date</Label><Input type="date" value={editForm.salvationDate || ""} onChange={e => setEditForm({...editForm, salvationDate: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                            <div className="flex items-center gap-10">
                               <div className="flex items-center gap-2"><Checkbox id="f-water" checked={editForm.waterBaptized} onCheckedChange={v => setEditForm({...editForm, waterBaptized: !!v})} className="border-white" /><Label htmlFor="f-water" className="text-[10px] font-black uppercase">Water Baptized</Label></div>
                               <div className="flex items-center gap-2"><Checkbox id="f-spirit" checked={editForm.spiritBaptized} onCheckedChange={v => setEditForm({...editForm, spiritBaptized: !!v})} className="border-white" /><Label htmlFor="f-spirit" className="text-[10px] font-black uppercase">Spirit Baptized</Label></div>
                            </div>
                          </div>
                        </section>

                        <div className="pt-10 border-t border-white/5">
                          <Button type="submit" disabled={isSyncing} className="w-full h-16 bg-white text-black font-black uppercase italic text-sm rounded-full shadow-2xl transition-all hover:scale-[1.02] active:scale-95">
                            {isSyncing ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <ShieldCheck className="h-5 w-5 mr-2 text-primary" />}
                            Authorize Signal Sync
                          </Button>
                        </div>
                      </form>
                    </ScrollArea>
                  </DialogContent>
                </Dialog>
                <Button variant="outline" className="flex-1 h-12 bg-slate-100 border-none rounded-xl font-black uppercase text-[10px] gap-2 px-8">
                  <Share2 className="h-4 w-4" /> Share
                </Button>
                <Button variant="outline" className="h-12 w-12 rounded-xl border-none bg-slate-100 flex items-center justify-center">
                  <MoreHorizontal className="h-5 w-5" />
                </Button>
              </>
            ) : (
              <>
                <Button 
                  onClick={handleFollow} 
                  disabled={isSyncing}
                  className={cn("flex-1 h-12 rounded-xl font-black uppercase text-[10px] shadow-lg px-10 transition-all", isFollowing ? "bg-slate-100 text-slate-900" : "bg-primary text-white")}
                >
                  {isSyncing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : isFollowing ? <ShieldCheck className="h-4 w-4 mr-2" /> : <UserPlus className="h-4 w-4 mr-2" />}
                  {isFollowing ? "Following" : "Follow"}
                </Button>
                <Button onClick={() => router.push(`/dashboard/communications`)} variant="outline" className="flex-1 h-12 px-8 rounded-xl border-none bg-slate-100 font-black uppercase text-[10px] gap-2"><MessageSquare className="h-4 w-4" /> Message</Button>
              </>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-base text-slate-700 font-medium leading-relaxed whitespace-pre-wrap">
            <AutoTranslate>{targetUser.bio || "The Bondservant of Christ. Transforming non extinct into existence."}</AutoTranslate>
          </p>
        </div>

        <div className="flex flex-col gap-4 pt-6 border-t border-slate-100">
           <h3 className="text-lg font-black uppercase italic text-slate-900">Details</h3>
           <div className="space-y-4">
              <div className="flex items-center gap-4">
                 <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"><User className="h-5 w-5" /></div>
                 <p className="text-sm font-medium"><span className="font-black text-slate-900">Profile</span> · <AutoTranslate>{targetUser.category || "Christian Member"}</AutoTranslate></p>
              </div>
              {targetUser.website && (
                <div className="flex items-center gap-4">
                   <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"><LinkIcon className="h-5 w-5" /></div>
                   <a href={targetUser.website} target="_blank" className="text-sm font-bold text-primary hover:underline truncate">{targetUser.website.replace('https://', '')}</a>
                </div>
              )}
              {targetUser.location && (
                <div className="flex items-center gap-4">
                   <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"><MapPin className="h-5 w-5" /></div>
                   <p className="text-sm font-medium"><AutoTranslate>{targetUser.location}</AutoTranslate></p>
                </div>
              )}
              <div className="flex items-center gap-4">
                 <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"><Activity className="h-5 w-5" /></div>
                 <p className="text-sm font-medium uppercase font-black tracking-widest text-slate-400">Joined Grid: {formatDate(targetUser.createdAt)}</p>
              </div>
           </div>
        </div>
      </section>

      {/* TABS SECTOR */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full pt-10">
        <TabsList className="bg-white border-y border-slate-100 p-0 rounded-none h-14 w-full flex items-center px-4 overflow-x-auto scrollbar-hide sticky top-16 md:top-20 z-40">
           {[
             { id: "posts", label: "Posts" },
             { id: "about", label: "About" },
             { id: "photos", label: "Photos" },
             { id: "videos", label: "Videos" }
           ].map((tab) => (
             <TabsTrigger key={tab.id} value={tab.id} className="h-full px-6 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-sm font-black uppercase text-slate-400 data-[state=active]:text-primary transition-all">
               {tab.label}
             </TabsTrigger>
           ))}
        </TabsList>

        <div className="p-6 md:p-8 bg-slate-50/50 min-h-[500px]">
          <TabsContent value="posts" className="m-0 space-y-6">
             {(!posts || posts.length === 0) ? (
               <div className="py-24 text-center">
                  <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm"><FileText className="h-8 w-8 text-slate-200" /></div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">No signals dispatched yet.</p>
               </div>
             ) : posts.map((post) => (
               <Card key={post.id} className="rounded-3xl border-none shadow-sm bg-white overflow-hidden border border-slate-100">
                  <CardContent className="p-6 md:p-8 space-y-6">
                    <div className="flex items-center gap-4">
                       <SmartAvatar src={targetUser.profilePhotoUrl} fallback={targetUser.displayName?.[0]} className="h-10 w-10" />
                       <div className="flex flex-col">
                          <span className="text-sm font-black uppercase italic">{targetUser.displayName}</span>
                          <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{formatDate(post.createdAt)}</span>
                       </div>
                    </div>
                    <p className="text-base text-slate-700 leading-relaxed font-medium italic border-l-4 border-primary/10 pl-6">
                      <AutoTranslate>{post.content}</AutoTranslate>
                    </p>
                  </CardContent>
               </Card>
             ))}
          </TabsContent>

          <TabsContent value="about" className="m-0">
             <Card className="rounded-[2.5rem] border-none bg-white p-8 md:p-12 shadow-sm border border-slate-100 space-y-12">
                <div className="space-y-6">
                   <h4 className="text-xl font-black uppercase italic border-b border-slate-100 pb-4 flex items-center gap-3"><Globe className="h-6 w-6 text-primary" /> Citizenship Intel</h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Joined Grid</span><p className="text-sm font-bold">{formatDate(targetUser.createdAt)}</p></div>
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Identity Handle</span><p className="text-sm font-black text-primary">@{targetUser.username}</p></div>
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Account Class</span><p className="text-sm font-bold uppercase">{targetUser.category || 'Member'}</p></div>
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Sector Coordinate</span><p className="text-sm font-bold uppercase">{targetUser.location || 'Global Hub'}</p></div>
                   </div>
                </div>
                {legacyProfile && (
                  <div className="space-y-6 pt-6 border-t border-slate-50">
                    <h4 className="text-xl font-black uppercase italic border-b border-slate-100 pb-4 flex items-center gap-3"><ShieldCheck className="h-6 w-6 text-primary" /> Dossier Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Profession</span><p className="text-sm font-medium">{legacyProfile.occupation || 'N/A'}</p></div>
                       <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Tribe Alignment</span><p className="text-sm font-bold uppercase">{legacyProfile.tribe || 'ALL TRIBES'}</p></div>
                    </div>
                  </div>
                )}
             </Card>
          </TabsContent>

          <TabsContent value="photos" className="m-0">
             <div className="grid grid-cols-3 md:grid-cols-4 gap-2 md:gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="aspect-square rounded-2xl bg-slate-100 overflow-hidden border border-slate-200">
                     <img src={`https://pub-dadacedb73f34c978c4ea0c3729c2556.r2.dev/media/vault_${uid}_${i}`} className="w-full h-full object-cover opacity-20" alt="" />
                  </div>
                ))}
             </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

function formatDate(date: any) {
  if (!date) return "Recently";
  const d = date instanceof Timestamp ? date.toDate() : new Date(date);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
