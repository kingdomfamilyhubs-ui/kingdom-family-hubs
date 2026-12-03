"use client";

import React, { useState, useEffect } from "react";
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
  arrayUnion,
  arrayRemove
} from "firebase/firestore";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ShieldCheck, 
  MapPin, 
  ChevronLeft, 
  Loader2, 
  ImageIcon,
  Video,
  FileText,
  LayoutGrid,
  Zap,
  Heart,
  MessageCircle,
  Download,
  Flame,
  User,
  Crown,
  Globe,
  Home,
  CheckCircle2,
  Clock,
  Tag,
  Edit3,
  Calendar,
  Sparkles
} from "lucide-react";
import { SmartAvatar } from "@/components/smart-avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { toggleFollow } from "@/lib/social";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";
import { useResolvedMedia, getMediaUrl } from "@/lib/media-vault";
import { updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { StoryViewer } from "@/components/stories/StoryViewer";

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
    return d.toLocaleDateString('en-GB', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
  } catch (e) {
    return "Recently";
  }
};

const CATEGORIES = [
  { id: "GLOBAL", label: "GLOBAL HUB", color: "text-accent" },
  { id: "LOCAL", label: "LOCAL HUB", color: "text-slate-400" },
  { id: "ADMIN", label: "ADMIN HQ", color: "text-accent" },
  { id: "PROPHETIC", label: "PROPHETIC UPDATE", color: "text-accent" }
];

export default function UserProfileHub() {
  const { uid } = useParams();
  const { user: currentUser } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");
  const [isSyncing, setIsSyncing] = useState(false);
  const [isViewingStories, setIsViewingStories] = useState(false);

  const isMe = currentUser?.uid === uid;

  const userRef = useMemoFirebase(() => (uid && firestore) ? doc(firestore, "users", uid as string) : null, [firestore, uid]);
  const { data: targetUser, isLoading: userLoading } = useDoc(userRef);

  const legacyProfileRef = useMemoFirebase(() => (uid && firestore) ? doc(firestore, "profiles", uid as string) : null, [firestore, uid]);
  const { data: legacyProfile } = useDoc(legacyProfileRef);

  const postsQuery = useMemoFirebase(() => 
    (uid && firestore) ? query(collection(firestore, "posts"), where("userId", "==", uid), orderBy("createdAt", "desc"), limit(50)) : null,
    [firestore, uid]
  );
  const { data: posts } = useCollection(postsQuery);

  // TACTICAL STABILIZATION: Lock query time
  const [queryTime] = useState(() => new Date().toISOString());
  
  const storiesQuery = useMemoFirebase(() => 
    (uid && firestore) ? query(
      collection(firestore, "stories"), 
      where("userId", "==", uid),
      where("expiresAt", ">", queryTime),
      orderBy("expiresAt", "desc")
    ) : null,
    [firestore, uid, queryTime]
  );
  const { data: userStories } = useCollection(storiesQuery);

  const followCheckRef = useMemoFirebase(() => 
    (currentUser && uid && firestore) ? doc(firestore, "users", currentUser.uid, "following", uid as string) : null,
    [firestore, currentUser, uid]
  );
  const { data: followDoc } = useDoc(followCheckRef);

  useEffect(() => {
    setIsFollowing(!!followDoc);
  }, [followDoc]);

  const handleFollow = async () => {
    if (!currentUser || !firestore || isSyncing) return;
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

  const handleLikePost = (post: any) => {
    if (!currentUser || !firestore) return;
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
         <ShieldCheck className="h-10 w-10 text-slate-200 opacity-20" />
       </div>
       <h3 className="text-2xl font-black uppercase italic text-slate-900">Identity Not Established</h3>
       <Button onClick={() => router.push('/dashboard/feed')} variant="ghost" className="uppercase text-[10px] font-black tracking-widest">
         <ChevronLeft className="h-4 w-4 mr-2" /> Back to Grid
       </Button>
    </div>
  );

  const userPosts = posts || [];
  const photoPosts = userPosts.filter(p => p.mediaType === 'PHOTO' && p.mediaId);
  const videoPosts = userPosts.filter(p => p.mediaType === 'VIDEO' && p.mediaId);
  const hasStories = userStories && userStories.length > 0;

  return (
    <div className="max-w-4xl mx-auto animate-fade-in bg-white pb-32">
      <section className="relative h-[250px] md:h-[350px] overflow-hidden">
        <ProfileCover src={targetUser.coverPhotoUrl} />
        <div className="absolute bottom-4 left-6 md:left-10 z-30 flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.back()} className="h-10 px-4 bg-black/40 backdrop-blur-md text-white rounded-xl border border-white/10 hover:bg-black/60 font-black uppercase text-[9px] gap-2">
            <ChevronLeft className="h-4 w-4" /> Back
          </Button>
        </div>
      </section>

      <section className="pt-20 px-6 md:px-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div 
            className={cn(
              "relative -mt-36 md:-mt-44 mb-4",
              hasStories ? "cursor-pointer" : "cursor-default"
            )}
            onClick={() => hasStories && setIsViewingStories(true)}
          >
            <div className={cn(
              "p-1.5 rounded-full transition-all",
              hasStories ? "bg-primary shadow-[0_0_30px_rgba(30,108,49,0.3)] hover:scale-105" : ""
            )}>
              <SmartAvatar 
                src={targetUser.profilePhotoUrl} 
                fallback={targetUser.displayName?.[0]} 
                className="h-32 w-32 md:h-44 md:w-44 rounded-full border-[6px] border-white shadow-xl ring-1 ring-black/5" 
              />
            </div>
            {hasStories && (
              <div className="absolute -top-2 -right-2 bg-primary text-white p-2 rounded-full border-4 border-white shadow-lg animate-bounce">
                <Zap className="h-4 w-4 fill-current" />
              </div>
            )}
          </div>
          
          <div className="flex-1 min-w-0">
             <div className="flex items-center gap-3">
               <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tighter truncate">{targetUser.displayName}</h1>
               {targetUser.isVerified && <ShieldCheck className="h-6 w-6 text-blue-500 shrink-0" />}
             </div>
             <p className="text-[10px] font-black uppercase text-primary tracking-widest mt-1">{targetUser.category || "Christian Member"}</p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {!isMe && (
              <>
                <Button 
                  onClick={handleFollow} 
                  disabled={isSyncing}
                  className={cn("flex-1 h-12 rounded-xl font-black uppercase text-[10px] shadow-lg px-10 transition-all", isFollowing ? "bg-slate-100 text-slate-900" : "bg-primary text-white")}
                >
                  {isSyncing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : isFollowing ? <ShieldCheck className="h-4 w-4 mr-2" /> : <Zap className="h-4 w-4 mr-2" />}
                  {isFollowing ? "Following" : "Follow"}
                </Button>
                <Button onClick={() => router.push(`/dashboard/communications`)} variant="outline" className="flex-1 h-12 px-8 rounded-xl border-none bg-slate-100 font-black uppercase text-[10px] gap-2"><MessageSquare className="h-4 w-4" /> Message</Button>
              </>
            )}
            {isMe && (
              <Button onClick={() => router.push('/dashboard/profile')} className="flex-1 h-12 bg-[#0b0e14] text-white rounded-xl font-black uppercase text-[10px] shadow-lg px-8">
                <Edit3 className="h-4 w-4 mr-2" /> Manage My Dossier
              </Button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-6 pt-2">
          <div className="flex flex-col">
            <span className="text-lg font-black text-slate-900">{(targetUser.followersCount || 0).toLocaleString()}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">followers</span>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-black text-slate-900">{(targetUser.followingCount || 0).toLocaleString()}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">following</span>
          </div>
        </div>

        <p className="text-base text-slate-700 font-medium leading-relaxed whitespace-pre-wrap max-w-2xl">
          <AutoTranslate>{targetUser.bio || "The Bondservant of Christ. Transforming non extinct into existence."}</AutoTranslate>
        </p>

        <div className="flex flex-wrap gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-4 border-t border-slate-50">
           <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary shrink-0" /> <AutoTranslate>{targetUser.location || "Global Network"}</AutoTranslate></span>
           <span className="flex items-center gap-2"><Globe className="h-4 w-4 text-primary shrink-0" /> {targetUser.website ? <a href={targetUser.website} target="_blank" className="hover:text-primary transition-colors">Portfolio Link</a> : "Coordinate Pending"}</span>
           <span className="flex items-center gap-2"><Calendar className="h-4 w-4 text-primary shrink-0" /> Joined {formatDate(targetUser.createdAt)}</span>
        </div>
      </section>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full pt-12">
        <TabsList className="bg-white border-y border-slate-100 p-0 rounded-none h-14 w-full flex items-center px-4 overflow-x-auto scrollbar-hide">
           {[
             { id: "posts", label: "Posts", icon: FileText },
             { id: "photos", label: "Photos", icon: ImageIcon },
             { id: "videos", label: "Videos", icon: Video },
             { id: "about", label: "About", icon: User }
           ].map(tab => (
             <TabsTrigger key={tab.id} value={tab.id} className="h-full px-8 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-sm font-black uppercase text-slate-400 data-[state=active]:text-primary transition-all gap-2">
               <tab.icon className="h-4 w-4" />
               {tab.label}
             </TabsTrigger>
           ))}
        </TabsList>

        <div className="p-6 md:p-10 bg-slate-50/50 min-h-[500px]">
          <TabsContent value="posts" className="m-0 space-y-6 animate-fade-in">
             {userPosts.length === 0 ? (
               <div className="py-24 text-center opacity-20">
                  <FileText className="h-12 w-12 mx-auto mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-widest">No dispatches found.</p>
               </div>
             ) : userPosts.map((post) => {
               const isLiked = currentUser && (post.likes || []).includes(currentUser.uid);
               const catInfo = CATEGORIES.find(c => c.id === (post.category || "GLOBAL"));
               return (
                 <Card key={post.id} className="rounded-[2rem] border-none shadow-sm bg-white overflow-hidden border border-slate-100 group">
                    <CardHeader className="flex flex-row items-center gap-4 p-6 pb-2">
                       <SmartAvatar src={post.avatar} fallback={post.author[0]} className="h-10 w-10 rounded-full" />
                       <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                             <span className="font-black uppercase italic text-sm">{post.author}</span>
                             <Badge variant="ghost" className="p-0 h-auto text-[7px] font-black text-primary uppercase">{catInfo?.label}</Badge>
                          </div>
                          <span className="text-[8px] font-bold text-slate-400 uppercase">{formatDate(post.createdAt)}</span>
                       </div>
                    </CardHeader>
                    <CardContent className="p-6 md:p-8 space-y-6">
                      {post.title && <h3 className="text-lg font-black uppercase italic leading-none"><AutoTranslate>{post.title}</AutoTranslate></h3>}
                      <p className="text-sm text-slate-700 leading-relaxed font-medium italic border-l-4 border-primary/10 pl-6">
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

          <TabsContent value="photos" className="m-0 animate-fade-in">
             {photoPosts.length === 0 ? (
               <div className="py-24 text-center opacity-20">
                  <ImageIcon className="h-12 w-12 mx-auto mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-widest">No visual signals detected.</p>
               </div>
             ) : (
               <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {photoPosts.map((post) => (
                    <MessageMedia key={post.id} mediaId={post.mediaId} type="PHOTO" className="aspect-square rounded-2xl" />
                  ))}
               </div>
             )}
          </TabsContent>

          <TabsContent value="videos" className="m-0 animate-fade-in">
             {videoPosts.length === 0 ? (
               <div className="py-24 text-center opacity-20">
                  <Video className="h-12 w-12 mx-auto mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-widest">No video signals detected.</p>
               </div>
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {videoPosts.map((post) => (
                    <MessageMedia key={post.id} mediaId={post.mediaId} type="VIDEO" className="aspect-video rounded-2xl" />
                  ))}
               </div>
             )}
          </TabsContent>

          <TabsContent value="about" className="m-0 animate-fade-in space-y-10">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="rounded-[2rem] border-none shadow-sm bg-white p-8 space-y-8">
                   <h4 className="text-lg font-black uppercase italic border-b border-slate-50 pb-3 text-slate-900 flex items-center gap-3">
                     <ShieldCheck className="h-6 w-6 text-primary" /> Institutional Profile
                   </h4>
                   <div className="space-y-6">
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Nationality</span><p className="text-sm font-bold uppercase">{legacyProfile?.nationality || 'N/A'}</p></div>
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Residence Sector</span><p className="text-sm font-bold uppercase">{legacyProfile?.countryOfResidence || 'N/A'}</p></div>
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Marital Status</span><p className="text-sm font-bold uppercase">{legacyProfile?.maritalStatus || 'SINGLE'}</p></div>
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Mission Occupation</span><p className="text-sm font-bold uppercase">{legacyProfile?.occupation || 'N/A'}</p></div>
                   </div>
                </Card>

                <Card className="rounded-[2rem] border-none shadow-sm bg-white p-8 space-y-8">
                   <h4 className="text-lg font-black uppercase italic border-b border-slate-50 pb-3 text-slate-900 flex items-center gap-3">
                     <Flame className="h-6 w-6 text-red-500" /> Spiritual Dossier
                   </h4>
                   <div className="space-y-6">
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Salvation Coordinate</span><p className="text-sm font-black uppercase italic text-emerald-600">{legacyProfile?.salvationDate || 'N/A'}</p></div>
                      <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Tribe Sector</span><p className="text-sm font-black uppercase italic text-primary">{legacyProfile?.tribe || 'ALL TRIBES'}</p></div>
                      <div className="flex gap-4">
                        <Badge variant="outline" className={cn("px-4 py-1.5 rounded-full font-black text-[8px] uppercase", legacyProfile?.waterBaptized ? "border-emerald-500 text-emerald-600 bg-emerald-50" : "opacity-30")}>Water: {legacyProfile?.waterBaptized ? 'YES' : 'NO'}</Badge>
                        <Badge variant="outline" className={cn("px-4 py-1.5 rounded-full font-black text-[8px] uppercase", legacyProfile?.spiritBaptized ? "border-amber-500 text-amber-600 bg-amber-50" : "opacity-30")}>Spirit: {legacyProfile?.spiritBaptized ? 'YES' : 'NO'}</Badge>
                      </div>
                      <div className="space-y-1 pt-2"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Hub Alignment</span><p className="text-xs font-bold text-slate-500 uppercase">{legacyProfile?.hubId || 'GLOBAL NETWORK'}</p></div>
                   </div>
                </Card>

                <Card className="rounded-[2rem] border-none shadow-sm bg-white p-8 space-y-8 md:col-span-2">
                   <h4 className="text-lg font-black uppercase italic border-b border-slate-50 pb-3 text-slate-900 flex items-center gap-3">
                     <Sparkles className="h-6 w-6 text-accent" /> Ministry Alignment
                   </h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-4">
                         <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em]">Interests</span>
                         <div className="flex flex-wrap gap-2">
                            {legacyProfile?.ministryInterests?.map((i: string) => <Badge key={i} className="bg-primary/5 text-primary border-none text-[8px] font-black px-3 py-1">{i}</Badge>)}
                            {(!legacyProfile?.ministryInterests || legacyProfile.ministryInterests.length === 0) && <p className="text-xs text-slate-300 italic">No interests archived.</p>}
                         </div>
                      </div>
                      <div className="space-y-4">
                         <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em]">Giftings</span>
                         <div className="flex flex-wrap gap-2">
                            {legacyProfile?.skillsGifts?.map((s: string) => <Badge key={s} className="bg-accent/5 text-accent border-none text-[8px] font-black px-3 py-1">{s}</Badge>)}
                            {(!legacyProfile?.skillsGifts || legacyProfile.skillsGifts.length === 0) && <p className="text-xs text-slate-300 italic">No skills archived.</p>}
                         </div>
                      </div>
                   </div>
                </Card>
             </div>
          </TabsContent>
        </div>
      </Tabs>

      {hasStories && isViewingStories && (
        <StoryViewer 
          stories={userStories} 
          isOpen={isViewingStories} 
          onOpenChange={setIsViewingStories} 
        />
      )}
    </div>
  );
}
