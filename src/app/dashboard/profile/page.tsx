"use client";

import React, { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { signOut } from "firebase/auth";
import { doc, serverTimestamp, query, collection, where, orderBy, limit, arrayRemove, arrayUnion } from "firebase/firestore";
import { setDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  LogOut, 
  ShieldCheck, 
  Camera, 
  Edit3, 
  Zap, 
  Loader2, 
  User, 
  MapPin, 
  Sparkles, 
  CheckCircle2, 
  FileText, 
  ImageIcon,
  Heart,
  MessageCircle,
  Download,
  Video,
  Trash2,
  LayoutGrid,
  Flame,
  QrCode,
  Clock
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";
import { SmartAvatar } from "@/components/smart-avatar";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com", "growinginfaithglobalchurch@gmail.com", "norahtryson0@gmail.com"];

const checkIsAdmin = (email?: string | null) => email && ADMIN_EMAILS.includes(email.toLowerCase());

const COUNTRIES = ["Malawi", "South Africa", "Nigeria", "Kenya", "Ghana", "USA", "United Kingdom", "Canada", "Australia", "India", "Brazil", "Germany", "France", "Zambia", "Zimbabwe", "Tanzania", "Botswana", "Namibia", "Others"].sort();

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

function MessageMedia({ mediaId, type, className }: { mediaId: string, type: 'PHOTO' | 'VIDEO', className?: string }) {
  const url = useResolvedMedia(mediaId);
  const { toast } = useToast();

  const handleDownload = () => {
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Signal_${mediaId}.${type === 'VIDEO' ? 'mp4' : 'jpg'}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: "Signal Captured" });
  };

  if (!url) return <div className={cn("aspect-square bg-white/5 rounded-2xl flex items-center justify-center animate-pulse", className)}><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className={cn(
      "rounded-2xl overflow-hidden border border-white/5 shadow-xl relative group", 
      !className?.includes('aspect-') && type !== 'VIDEO' ? "h-auto" : "",
      className
    )}>
      {type === 'VIDEO' ? (
        <video src={url} controls className="w-full h-full object-cover" crossOrigin="anonymous" />
      ) : (
        <img src={url} className={cn("w-full block", className?.includes('aspect-') ? "h-full object-cover" : "h-auto")} alt="Post media" />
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

const formatDate = (date: any) => {
  if (!date) return "Just now";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Just now";
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch (e) {
    return "Recently";
  }
};

export default function ProfilePage() {
  const { user } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const headerInputRef = useRef<HTMLInputElement>(null);
  
  const [isUploading, setIsUploading] = useState<"AVATAR" | "HEADER" | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("dossier");
  const [editForm, setEditForm] = useState<any>({});

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  const postsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "posts"), where("userId", "==", user.uid), orderBy("createdAt", "desc"), limit(100)) : null,
    [firestore, user]
  );
  const { data: posts } = useCollection(postsQuery);

  useEffect(() => {
    if (profile && !isEditing) setEditForm({ ...profile });
  }, [profile, isEditing]);

  const handleLogout = async () => { await signOut(auth); router.push("/"); };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profileRef) return;
    
    const { id, createdAt, updatedAt, ...sanitizedData } = editForm;
    const timestamp = serverTimestamp();
    
    setDocumentNonBlocking(profileRef, { ...sanitizedData, updatedAt: timestamp }, { merge: true });
    
    setIsEditing(false);
    toast({ title: "Dossier Synchronized" });
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>, type: "AVATAR" | "HEADER") => {
    const file = event.target.files?.[0];
    if (!file || !user || !profileRef) return;

    setIsUploading(type);
    try {
      const signalId = `${type.toLowerCase()}_${user.uid}_${Date.now()}`;
      await storeMedia(signalId, file);
      const field = type === "AVATAR" ? "photoURL" : "headerURL";
      setDocumentNonBlocking(profileRef, { [field]: signalId, updatedAt: serverTimestamp() }, { merge: true });
      toast({ title: "Signal Captured" });
    } catch (e: any) { 
      toast({ variant: "destructive", title: "Capture Failed" }); 
    } finally { 
      setIsUploading(null); 
    }
  };

  const handleLikePost = (post: any) => {
    if (!user) return;
    const isLiked = (post.likes || []).includes(user.uid);
    const postRef = doc(firestore, "posts", post.id);
    updateDocumentNonBlocking(postRef, {
      likes: isLiked ? arrayRemove(user.uid) : arrayUnion(user.uid)
    });
  };

  if (profileLoading) return <div className="p-40 text-center"><Loader2 className="animate-spin h-10 w-10 mx-auto text-primary opacity-20" /></div>;

  const isVerified = profile?.isVerified || checkIsAdmin(user?.email);
  const userPosts = posts || [];
  const photoPosts = userPosts.filter(p => p.mediaType === 'PHOTO' && p.mediaId);
  const videoPosts = userPosts.filter(p => p.mediaType === 'VIDEO' && p.mediaId);

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 px-1">
      <header className="flex flex-col md:flex-row items-center justify-between gap-6 px-2">
        <div className="space-y-2 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]"><ShieldCheck className="h-4 w-4" /> <AutoTranslate>My Profile Terminal</AutoTranslate></div>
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
                 {isUploading === "HEADER" ? <Loader2 className="h-6 w-6 animate-spin text-white" /> : <Camera className="h-6 w-6 text-white" />}
               </div>
               <input type="file" ref={headerInputRef} onChange={e => handleFileChange(e, "HEADER")} className="hidden" accept="image/*" />
             </div>
             
             <div className="relative z-10 space-y-8 w-full p-10 pt-0 -mt-12 flex flex-col items-center text-center">
               <div className="relative group cursor-pointer" onClick={() => !isUploading && fileInputRef.current?.click()}>
                 <SmartAvatar src={profile?.photoURL} fallback={profile?.fullName?.[0]} className="h-40 w-40 rounded-[2.5rem] border-4 border-[#0b0e14] ring-4 ring-primary/20 shadow-2xl" />
                 <div className="absolute inset-0 bg-black/60 rounded-[2.5rem] opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity z-10">
                   {isUploading === "AVATAR" ? <Loader2 className="h-8 w-8 animate-spin text-white" /> : <Camera className="h-8 w-8 text-white" />}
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
        </div>

        <div className="lg:col-span-8 space-y-10">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full flex mb-8 overflow-x-auto scrollbar-hide">
              <TabsTrigger value="dossier" className="flex-1 rounded-xl font-black uppercase italic text-[9px] md:text-[10px] gap-2 whitespace-nowrap px-4">
                <FileText className="h-4 w-4" /> Dossier
              </TabsTrigger>
              <TabsTrigger value="posts" className="flex-1 rounded-xl font-black uppercase italic text-[9px] md:text-[10px] gap-2 whitespace-nowrap px-4">
                <LayoutGrid className="h-4 w-4" /> My Posts
              </TabsTrigger>
              <TabsTrigger value="photos" className="flex-1 rounded-xl font-black uppercase italic text-[9px] md:text-[10px] gap-2 whitespace-nowrap px-4">
                <ImageIcon className="h-4 w-4" /> My Photos
              </TabsTrigger>
              <TabsTrigger value="videos" className="flex-1 rounded-xl font-black uppercase italic text-[9px] md:text-[10px] gap-2 whitespace-nowrap px-4">
                <Video className="h-4 w-4" /> My Videos
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dossier" className="animate-fade-in space-y-10">
              <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 md:p-12 border border-slate-50 space-y-12">
                <section className="space-y-8">
                  <h4 className="text-xl font-black uppercase italic flex items-center gap-3 border-b border-slate-100 pb-4 text-slate-900">
                    <User className="h-6 w-6 text-primary" /> Personal
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
                    <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Nationality</span><p className="font-bold uppercase">{profile?.nationality || 'N/A'}</p></div>
                    <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Residence</span><p className="font-bold uppercase">{profile?.countryOfResidence || 'N/A'}</p></div>
                    <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Occupation</span><p className="font-bold uppercase">{profile?.occupation || 'N/A'}</p></div>
                    <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Contact</span><p className="font-bold">{profile?.email}</p></div>
                  </div>
                </section>

                <section className="space-y-8">
                  <h4 className="text-xl font-black uppercase italic flex items-center gap-3 border-b border-slate-100 pb-4 text-slate-900">
                    <Flame className="h-6 w-6 text-red-500" /> Spiritual Standing
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
                    <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Salvation Date</span><p className="font-bold uppercase italic text-emerald-600">{profile?.salvationDate || 'N/A'}</p></div>
                    <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Hub Sector</span><p className="font-bold uppercase text-primary">{profile?.hubId || 'GLOBAL NETWORK'}</p></div>
                    <div className="flex gap-4">
                      <Badge variant="outline" className={cn("px-4 py-1.5 rounded-full font-black text-[8px] uppercase", profile?.waterBaptized ? "border-emerald-500 text-emerald-600 bg-emerald-50" : "opacity-30")}>Water: {profile?.waterBaptized ? 'YES' : 'NO'}</Badge>
                      <Badge variant="outline" className={cn("px-4 py-1.5 rounded-full font-black text-[8px] uppercase", profile?.spiritBaptized ? "border-amber-500 text-amber-600 bg-amber-50" : "opacity-30")}>Spirit: {profile?.spiritBaptized ? 'YES' : 'NO'}</Badge>
                    </div>
                  </div>
                </section>
              </Card>
            </TabsContent>

            <TabsContent value="posts" className="animate-fade-in space-y-6">
               {userPosts.length === 0 ? (
                 <div className="py-24 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                    <FileText className="h-10 w-10 mx-auto text-slate-200 mb-4" />
                    <p className="text-[10px] font-black uppercase text-slate-400">No dispatches logged.</p>
                 </div>
               ) : userPosts.map(post => {
                 const isLiked = user && (post.likes || []).includes(user.uid);
                 return (
                   <Card key={post.id} className="rounded-3xl border-none shadow-sm bg-white overflow-hidden border border-slate-100">
                      <CardHeader className="p-6 pb-2 flex flex-row items-center justify-between">
                         <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{formatDate(post.createdAt)}</span>
                            <Badge className="bg-primary/5 text-primary border-none text-[7px] font-black uppercase">{post.category}</Badge>
                         </div>
                         <Button variant="ghost" size="icon" onClick={() => deleteDocumentNonBlocking(doc(firestore, "posts", post.id))} className="text-slate-300 hover:text-red-500">
                            <Trash2 className="h-4 w-4" />
                         </Button>
                      </CardHeader>
                      <CardContent className="p-6 md:p-8 space-y-4">
                        {post.title && <h4 className="text-lg font-black uppercase italic"><AutoTranslate>{post.title}</AutoTranslate></h4>}
                        <p className="text-sm text-slate-600 italic leading-relaxed border-l-2 border-primary/10 pl-6">
                           <AutoTranslate>{post.content}</AutoTranslate>
                        </p>
                        {post.mediaId && <MessageMedia mediaId={post.mediaId} type={post.mediaType === 'VIDEO' ? 'VIDEO' : 'PHOTO'} />}
                      </CardContent>
                      <CardFooter className="px-6 py-4 border-t border-slate-50 bg-slate-50/30 flex gap-4">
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

            <TabsContent value="photos" className="animate-fade-in">
               {photoPosts.length === 0 ? (
                 <div className="py-24 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                    <ImageIcon className="h-10 w-10 mx-auto text-slate-200 mb-4" />
                    <p className="text-[10px] font-black uppercase text-slate-400">Gallery Empty</p>
                 </div>
               ) : (
                 <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {photoPosts.map(post => (
                      <MessageMedia key={post.id} mediaId={post.mediaId} type="PHOTO" className="aspect-square rounded-2xl" />
                    ))}
                 </div>
               )}
            </TabsContent>

            <TabsContent value="videos" className="animate-fade-in">
               {videoPosts.length === 0 ? (
                 <div className="py-24 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                    <Video className="h-10 w-10 mx-auto text-slate-200 mb-4" />
                    <p className="text-[10px] font-black uppercase text-slate-400">Video Vault Empty</p>
                 </div>
               ) : (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {videoPosts.map(post => (
                      <MessageMedia key={post.id} mediaId={post.mediaId} type="VIDEO" className="aspect-video rounded-2xl" />
                    ))}
                 </div>
               )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-0 max-w-5xl h-[92vh] flex flex-col overflow-hidden shadow-2xl">
          <DialogHeader className="p-8 md:p-10 shrink-0 border-b border-white/5 bg-slate-900/50">
             <DialogTitle className="text-3xl md:text-4xl font-black uppercase italic">Synchronize My Dossier</DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 p-8 md:p-12">
            <form onSubmit={handleUpdateProfile} className="space-y-16 pb-20">
              <section className="space-y-10">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4"><User className="h-6 w-6 text-primary" /><h5 className="text-xl font-black uppercase italic">Personal (Section A)</h5></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Full Legal Name</Label><Input value={editForm.fullName || ""} onChange={e => setEditForm({...editForm, fullName: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Occupation</Label><Input value={editForm.occupation || ""} onChange={e => setEditForm({...editForm, occupation: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">City</Label><Input value={editForm.city || ""} onChange={e => setEditForm({...editForm, city: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" /></div>
                  <div className="space-y-2"><Label className="text-[9px) font-black uppercase text-slate-500">Country of Residence</Label>
                    <Select value={editForm.countryOfResidence} onValueChange={v => setEditForm({...editForm, countryOfResidence: v})}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-11 text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-slate-900 text-white h-60 overflow-y-auto">{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">About Me / Membership Reason</Label><Textarea value={editForm.membershipReason || ""} onChange={e => setEditForm({...editForm, membershipReason: e.target.value})} className="bg-white/5 border-white/10 text-white" /></div>
                </div>
              </section>
              <Button type="submit" className="w-full h-16 bg-white text-black font-black uppercase italic text-sm rounded-full shadow-2xl">Authorize Record Sync</Button>
            </form>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
