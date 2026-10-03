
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
  serverTimestamp,
  writeBatch,
  setDoc,
  arrayUnion,
  arrayRemove
} from "firebase/firestore";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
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
  ImageIcon,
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
  CheckCircle2,
  Key,
  ShieldAlert,
  Database,
  Heart,
  MessageCircle,
  Tag,
  Clock,
  Download,
  Trash2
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
import { AddStoryDialog } from "@/components/stories/AddStoryDialog";
import { updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useTranslation } from "@/context/LanguageContext";

const CATEGORIES = [
  { id: "GLOBAL", label: "GLOBAL HUB", color: "text-accent" },
  { id: "LOCAL", label: "LOCAL HUB", color: "text-slate-400" },
  { id: "ADMIN", label: "ADMIN HQ", color: "text-accent" },
  { id: "PROPHETIC", label: "PROPHETIC UPDATE", color: "text-accent" }
];

const MARITAL_STATUS = ["SINGLE", "MARRIED", "ENGAGED", "DIVORCED", "SEPARATED", "WIDOWED"];
const COUNTRIES = ["Malawi", "South Africa", "Nigeria", "Kenya", "Ghana", "USA", "United Kingdom", "Canada", "Australia", "India", "Brazil", "Germany", "France", "Zambia", "Zimbabwe", "Tanzania", "Botswana", "Namibia", "Others"].sort();

const formatDate = (date: any) => {
  if (!date) return "Just now";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Just now";
    return d.toLocaleString('en-GB', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
  } catch (e) {
    return "Recently";
  }
};

function MessageMedia({ mediaId, type, className }: { mediaId: string, type: 'PHOTO' | 'VIDEO', className?: string }) {
  const url = useResolvedMedia(mediaId);
  const { toast } = useToast();

  const handleDownload = () => {
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Dispatch_${mediaId}.${type === 'VIDEO' ? 'mp4' : 'jpg'}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: "Signal Captured" });
  };

  if (!url) return <div className={cn("aspect-square bg-white/5 rounded-2xl flex items-center justify-center animate-pulse", className)}><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className={cn("rounded-2xl overflow-hidden border border-white/5 shadow-xl relative group", className)}>
      {type === 'VIDEO' ? (
        <video src={url} controls className="w-full h-full object-cover" crossOrigin="anonymous" />
      ) : (
        <img src={url} className="w-full h-full object-cover" alt="Post media" />
      )}
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
        <Button 
          size="icon" 
          variant="secondary" 
          onClick={handleDownload}
          className="h-8 w-8 rounded-lg bg-black/60 backdrop-blur-md text-white border-white/10"
        >
          <Download className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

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
  const { t } = useTranslation();
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");
  const [isSyncing, setIsSyncing] = useState(false);
  const [isUploading, setIsUploading] = useState<"AVATAR" | "HEADER" | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isAddStoryOpen, setIsAddStoryOpen] = useState(false);
  const [editForm, setEditForm] = useState<any>({});

  const isMe = currentUser?.uid === uid;

  const userRef = useMemoFirebase(() => doc(firestore, "users", uid as string), [firestore, uid]);
  const { data: targetUser, isLoading: userLoading } = useDoc(userRef);

  const legacyProfileRef = useMemoFirebase(() => doc(firestore, "profiles", uid as string), [firestore, uid]);
  const { data: legacyProfile } = useDoc(legacyProfileRef);

  const postsQuery = useMemoFirebase(() => 
    query(collection(firestore, "posts"), where("userId", "==", uid), orderBy("createdAt", "desc"), limit(50)),
    [firestore, uid]
  );
  const { data: posts, isLoading: postsLoading } = useCollection(postsQuery);

  const followCheckRef = useMemoFirebase(() => 
    currentUser ? doc(firestore, "users", currentUser.uid, "following", uid as string) : null,
    [firestore, currentUser, uid]
  );
  const { data: followDoc } = useDoc(followCheckRef);

  useEffect(() => {
    setIsFollowing(!!followDoc);
  }, [followDoc]);

  useEffect(() => {
    if (isEditing && targetUser) {
      setEditForm({
        ...legacyProfile,
        ...targetUser,
        fullName: legacyProfile?.fullName || targetUser.displayName || "",
        username: targetUser.username || "",
        bio: targetUser.bio || legacyProfile?.membershipReason || "",
        category: targetUser.category || legacyProfile?.roleId || "Member",
        location: targetUser.location || `${legacyProfile?.city || ""}, ${legacyProfile?.countryOfResidence || ""}`,
        website: targetUser.website || "",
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
      toast({ title: isFollowing ? "Signal Rescinded" : "Mantle Aligned" });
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
      if (editForm.username && editForm.username !== targetUser?.username) {
        const isUnique = await checkUsernameUnique(firestore, editForm.username, currentUser.uid);
        if (!isUnique) {
          toast({ variant: "destructive", title: "Handle Taken" });
          setIsSyncing(false);
          return;
        }
      }

      const timestamp = serverTimestamp();
      const batch = writeBatch(firestore);

      batch.set(userRef, {
        displayName: editForm.fullName || editForm.displayName,
        username: (editForm.username || "").toLowerCase(),
        bio: editForm.bio || "",
        category: editForm.category || "Member",
        location: editForm.location || "",
        website: editForm.website || "",
        updatedAt: timestamp
      }, { merge: true });

      batch.set(legacyProfileRef, {
        ...editForm,
        fullName: editForm.fullName || editForm.displayName,
        updatedAt: timestamp
      }, { merge: true });

      await batch.commit();
      toast({ title: "Grid Synchronized" });
      setIsEditing(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleInitializeIdentity = async () => {
    if (!currentUser || !isMe) return;
    setIsSyncing(true);
    try {
      const timestamp = serverTimestamp();
      const userData = {
        uid: currentUser.uid,
        displayName: currentUser.displayName || "Kingdom Member",
        username: `user_${currentUser.uid.substring(0, 5)}`,
        email: currentUser.email || "",
        phoneNumber: currentUser.phoneNumber || "",
        profilePhotoUrl: currentUser.photoURL || "",
        coverPhotoUrl: "",
        bio: "",
        accountType: "PERSONAL",
        category: "Member",
        location: "Lusaka, Zambia",
        website: "",
        followersCount: 0,
        followingCount: 0,
        postsCount: 0,
        isVerified: false,
        isOnline: true,
        lastSeen: timestamp,
        createdAt: timestamp,
        updatedAt: timestamp,
        privacy: {
          profileVisibility: "PUBLIC",
          postsVisibility: "PUBLIC"
        }
      };
      await setDoc(userRef, userData, { merge: true });
      toast({ title: "Identity Established" });
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Error" });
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

      toast({ title: "Identity Captured" });
    } catch (e: any) { 
      toast({ variant: "destructive", title: "Capture Failed" }); 
    } finally { 
      setIsUploading(null); 
    }
  };

  const handleLikePost = (post: any) => {
    if (!currentUser) return;
    const isLiked = (post.likes || []).includes(currentUser.uid);
    const postRef = doc(firestore, "posts", post.id);
    updateDocumentNonBlocking(postRef, {
      likes: isLiked ? arrayRemove(currentUser.uid) : arrayUnion(currentUser.uid)
    });
  };

  if (userLoading) return (
    <div className="h-full flex flex-col items-center justify-center py-40 gap-4">
      <Loader2 className="animate-spin h-10 w-10 text-primary opacity-20" />
      <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">Syncing Identity...</span>
    </div>
  );

  if (!targetUser) return (
    <div className="flex flex-col items-center justify-center py-40 gap-6 text-center px-6">
       <div className="h-24 w-24 rounded-[2.5rem] bg-slate-50 flex items-center justify-center border-2 border-dashed border-slate-200">
         <ShieldAlert className="h-10 w-10 text-slate-200" />
       </div>
       <div className="space-y-2">
         <h3 className="text-2xl font-black uppercase italic text-slate-900">Identity Not Found</h3>
         <p className="text-slate-400 text-sm italic max-w-xs mx-auto">"This coordinate does not exist in the citizenship registry or is still synchronizing."</p>
       </div>
       {isMe ? (
         <Button onClick={handleInitializeIdentity} disabled={isSyncing} className="h-14 bg-primary text-white font-black uppercase rounded-2xl px-10 shadow-xl">
           {isSyncing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2" />}
           Initialize My Identity
         </Button>
       ) : (
         <Button onClick={() => router.push('/dashboard')} variant="ghost" className="uppercase text-[10px] font-black tracking-widest">
           <ChevronLeft className="h-4 w-4 mr-2" /> Return to Terminal
         </Button>
       )}
    </div>
  );

  const userPosts = posts || [];
  const photoPosts = userPosts.filter(p => p.mediaType === 'PHOTO' && p.mediaId);
  const videoPosts = userPosts.filter(p => p.mediaType === 'VIDEO' && p.mediaId);

  return (
    <div className="max-w-4xl mx-auto animate-fade-in bg-white pb-32">
      <section className="relative h-[250px] md:h-[350px] overflow-hidden group">
        <ProfileCover src={targetUser.coverPhotoUrl} />
        {isMe && (
          <Button 
            onClick={() => !isUploading && coverInputRef.current?.click()}
            className="absolute bottom-4 right-4 z-30 bg-black/40 hover:bg-black/60 text-white rounded-full h-10 w-10 backdrop-blur-md border border-white/10"
          >
            {isUploading === "HEADER" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
          </Button>
        )}
        <input type="file" ref={coverInputRef} onChange={e => handleFileChange(e, "HEADER")} className="hidden" accept="image/*" />

        <div className="absolute -bottom-16 left-6 md:left-10 z-30">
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
      </section>

      <section className="pt-20 px-6 md:px-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tighter">{targetUser.displayName}</h1>
              {targetUser.isVerified && <ShieldCheck className="h-6 w-6 text-blue-500" />}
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
                      <DialogTitle className="text-3xl font-black uppercase italic">Edit Citizen Dossier</DialogTitle>
                    </DialogHeader>
                    <ScrollArea className="flex-1 p-8 md:p-12">
                      <form onSubmit={handleUpdateDossier} className="space-y-16 pb-20">
                        <section className="space-y-10">
                          <div className="flex items-center gap-4 border-b border-white/10 pb-4"><Globe className="h-6 w-6 text-primary" /><h5 className="text-xl font-black uppercase italic">Metadata</h5></div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Display Name</Label><Input value={editForm.displayName || ""} onChange={e => setEditForm({...editForm, displayName: e.target.value})} className="bg-white/5 border-white/10 h-11" required /></div>
                            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Handle</Label><Input value={editForm.username || ""} onChange={e => setEditForm({...editForm, username: e.target.value.toLowerCase()})} className="bg-white/5 border-white/10 h-11" required /></div>
                            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Category</Label>
                              <Select value={editForm.category} onValueChange={v => setEditForm({...editForm, category: v})}>
                                <SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger>
                                <SelectContent className="bg-slate-900 text-white">
                                  {["Member", "Pastor", "Teacher", "Artist", "Ministry", "Business"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Location</Label><Input value={editForm.location || ""} onChange={e => setEditForm({...editForm, location: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                            <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Bio</Label><Textarea value={editForm.bio || ""} onChange={e => setEditForm({...editForm, bio: e.target.value})} className="bg-white/5 border-white/10 min-h-[100px]" /></div>
                          </div>
                        </section>

                        <section className="space-y-10">
                          <div className="flex items-center gap-4 border-b border-white/10 pb-4"><Home className="h-6 w-6 text-primary" /><h5 className="text-xl font-black uppercase italic">Family & Personal</h5></div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Marital Status</Label>
                               <Select value={editForm.maritalStatus || "SINGLE"} onValueChange={v => setEditForm({...editForm, maritalStatus: v})}>
                                 <SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger>
                                 <SelectContent className="bg-slate-900 text-white">{MARITAL_STATUS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                               </Select>
                             </div>
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Occupation</Label><Input value={editForm.occupation || ""} onChange={e => setEditForm({...editForm, occupation: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                          </div>
                        </section>

                        <Button type="submit" disabled={isSyncing} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                          {isSyncing ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />} Authorize Sync
                        </Button>
                      </form>
                    </ScrollArea>
                  </DialogContent>
                </Dialog>
                <Button onClick={() => setIsAddStoryOpen(true)} variant="outline" className="flex-1 h-12 bg-slate-100 border-none rounded-xl font-black uppercase text-[10px] gap-2 px-8"><Plus className="h-4 w-4" /> Story</Button>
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

        <p className="text-base text-slate-700 font-medium leading-relaxed whitespace-pre-wrap">
          <AutoTranslate>{targetUser.bio || "The Bondservant of Christ. Transforming non extinct into existence."}</AutoTranslate>
        </p>

        <div className="flex flex-col gap-4 pt-6 border-t border-slate-100">
           <div className="space-y-4">
              <div className="flex items-center gap-4">
                 <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"><User className="h-5 w-5" /></div>
                 <p className="text-sm font-medium"><span className="font-black text-slate-900">Profile</span> · <AutoTranslate>{targetUser.category || "Christian Member"}</AutoTranslate></p>
              </div>
              {targetUser.location && (
                <div className="flex items-center gap-4">
                   <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"><MapPin className="h-5 w-5" /></div>
                   <p className="text-sm font-medium"><AutoTranslate>{targetUser.location}</AutoTranslate></p>
                </div>
              )}
           </div>
        </div>
      </section>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full pt-10">
        <TabsList className="bg-white border-y border-slate-100 p-0 rounded-none h-14 w-full flex items-center px-4 overflow-x-auto scrollbar-hide">
           {[
             { id: "posts", label: "Posts", icon: FileText },
             { id: "photos", label: "Photos", icon: ImageIcon },
             { id: "videos", label: "Videos", icon: Video },
             { id: "about", label: "About", icon: User }
           ].map(tab => (
             <TabsTrigger key={tab.id} value={tab.id} className="h-full px-6 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-sm font-black uppercase text-slate-400 data-[state=active]:text-primary transition-all gap-2">
               <tab.icon className="h-4 w-4" />
               {tab.label}
             </TabsTrigger>
           ))}
        </TabsList>

        <div className="p-6 md:p-8 bg-slate-50/50 min-h-[500px]">
          <TabsContent value="posts" className="m-0 space-y-6 animate-fade-in">
             {userPosts.length === 0 ? (
               <div className="py-24 text-center">
                  <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm"><FileText className="h-8 w-8 text-slate-200" /></div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">No dispatches found.</p>
               </div>
             ) : userPosts.map((post) => {
               const isLiked = currentUser && (post.likes || []).includes(currentUser.uid);
               return (
                 <Card key={post.id} className="rounded-3xl border-none shadow-sm bg-white overflow-hidden border border-slate-100 group">
                    <CardHeader className="flex flex-row items-center gap-4 p-6 pb-2">
                       <SmartAvatar src={post.avatar} fallback={post.author[0]} className="h-10 w-10 rounded-full" />
                       <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                             <span className="font-black uppercase italic text-sm">{post.author}</span>
                             <Badge variant="ghost" className="p-0 h-auto text-[7px] font-black text-primary uppercase">{post.category}</Badge>
                          </div>
                          <span className="text-[8px] font-bold text-slate-400 uppercase">{formatDate(post.createdAt)}</span>
                       </div>
                    </CardHeader>
                    <CardContent className="p-6 md:p-8 space-y-6">
                      {post.title && <h3 className="text-lg font-black uppercase italic leading-none"><AutoTranslate>{post.title}</AutoTranslate></h3>}
                      <p className="text-sm text-slate-700 leading-relaxed font-medium italic border-l-4 border-primary/10 pl-6">
                        <AutoTranslate>{post.content}</AutoTranslate>
                      </p>
                      {post.mediaId && <MessageMedia mediaId={post.mediaId} type={post.mediaType} />}
                    </CardContent>
                    <CardFooter className="px-6 py-4 border-t border-slate-50 flex gap-4">
                       <Button variant="ghost" size="sm" className={cn("text-[9px] font-black uppercase gap-2", isLiked ? "text-primary" : "text-slate-400")} onClick={() => handleLikePost(post)}>
                         <Heart className={cn("h-4 w-4", isLiked && "fill-current")} /> {post.likes?.length || 0}
                       </Button>
                       <Button variant="ghost" size="sm" className="text-[9px] font-black uppercase gap-2 text-slate-400">
                         <MessageCircle className="h-4 w-4" /> Reflections
                       </Button>
                    </CardFooter>
                 </Card>
               );
             })}
          </TabsContent>

          <TabsContent value="photos" className="m-0 animate-fade-in">
             {photoPosts.length === 0 ? (
               <div className="py-24 text-center">
                  <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm"><ImageIcon className="h-8 w-8 text-slate-200" /></div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">No visual signals detected.</p>
               </div>
             ) : (
               <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {photoPosts.map((post) => (
                    <div key={post.id} className="cursor-pointer" onClick={() => setSelectedArticle(post)}>
                       <MessageMedia mediaId={post.mediaId} type="PHOTO" className="aspect-square rounded-2xl" />
                    </div>
                  ))}
               </div>
             )}
          </TabsContent>

          <TabsContent value="videos" className="m-0 animate-fade-in">
             {videoPosts.length === 0 ? (
               <div className="py-24 text-center">
                  <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm"><Video className="h-8 w-8 text-slate-200" /></div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">No video signals detected.</p>
               </div>
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {videoPosts.map((post) => (
                    <div key={post.id} className="cursor-pointer">
                       <MessageMedia mediaId={post.mediaId} type="VIDEO" className="aspect-video rounded-2xl" />
                    </div>
                  ))}
               </div>
             )}
          </TabsContent>

          <TabsContent value="about" className="m-0 animate-fade-in space-y-10">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="rounded-[2rem] border-none shadow-sm bg-white p-8 space-y-6">
                   <h4 className="text-lg font-black uppercase italic border-b border-slate-50 pb-3 text-slate-900 flex items-center gap-3">
                     <ShieldCheck className="h-5 w-5 text-primary" /> Personal
                   </h4>
                   <div className="space-y-4">
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Nationality</span><p className="text-sm font-bold uppercase">{legacyProfile?.nationality || 'N/A'}</p></div>
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Residence</span><p className="text-sm font-bold uppercase">{legacyProfile?.countryOfResidence || 'N/A'}</p></div>
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Marital Status</span><p className="text-sm font-bold uppercase">{legacyProfile?.maritalStatus || 'SINGLE'}</p></div>
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Occupation</span><p className="text-sm font-bold uppercase">{legacyProfile?.occupation || 'N/A'}</p></div>
                   </div>
                </Card>

                <Card className="rounded-[2rem] border-none shadow-sm bg-white p-8 space-y-6">
                   <h4 className="text-lg font-black uppercase italic border-b border-slate-50 pb-3 text-slate-900 flex items-center gap-3">
                     <Flame className="h-5 w-5 text-red-500" /> Spiritual
                   </h4>
                   <div className="space-y-4">
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Salvation Date</span><p className="text-sm font-bold uppercase italic text-emerald-600">{legacyProfile?.salvationDate || 'N/A'}</p></div>
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Hub Sector</span><p className="text-sm font-bold uppercase italic text-primary">{legacyProfile?.hubId || 'GLOBAL NETWORK'}</p></div>
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Water Baptized</span><p className="text-sm font-bold uppercase">{legacyProfile?.waterBaptized ? 'YES' : 'NO'}</p></div>
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Holy Spirit</span><p className="text-sm font-bold uppercase">{legacyProfile?.spiritBaptized ? 'YES' : 'NO'}</p></div>
                   </div>
                </Card>

                <Card className="rounded-[2rem] border-none shadow-sm bg-white p-8 space-y-6 md:col-span-2">
                   <h4 className="text-lg font-black uppercase italic border-b border-slate-50 pb-3 text-slate-900 flex items-center gap-3">
                     <Sparkles className="h-5 w-5 text-accent" /> Ministry & Skills
                   </h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                         <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em]">Interests</span>
                         <div className="flex flex-wrap gap-2">
                            {legacyProfile?.ministryInterests?.map((i: string) => <Badge key={i} className="bg-primary/5 text-primary border-none text-[7px] font-black">{i}</Badge>)}
                            {(!legacyProfile?.ministryInterests || legacyProfile.ministryInterests.length === 0) && <p className="text-xs text-slate-300 italic">No interests logged.</p>}
                         </div>
                      </div>
                      <div className="space-y-3">
                         <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em]">Professional Expertise</span>
                         <div className="flex flex-wrap gap-2">
                            {legacyProfile?.skillsGifts?.map((s: string) => <Badge key={s} className="bg-accent/5 text-accent border-none text-[7px] font-black">{s}</Badge>)}
                            {(!legacyProfile?.skillsGifts || legacyProfile.skillsGifts.length === 0) && <p className="text-xs text-slate-300 italic">No skills logged.</p>}
                         </div>
                      </div>
                   </div>
                </Card>
             </div>
          </TabsContent>
        </div>
      </Tabs>

      <AddStoryDialog isOpen={isAddStoryOpen} onOpenChange={setIsAddStoryOpen} />
    </div>
  );
}

