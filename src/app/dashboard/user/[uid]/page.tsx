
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
  getDoc,
  Timestamp 
} from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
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
  FileText
} from "lucide-react";
import { SmartAvatar } from "@/components/smart-avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { toggleFollow } from "@/lib/social";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useResolvedMedia } from "@/lib/media-vault";

function ProfileCover({ src }: { src?: string }) {
  const resolved = useResolvedMedia(src);
  return (
    <div className="absolute inset-0 bg-[#0b0e14]">
      {resolved ? (
        <img src={resolved} className="w-full h-full object-cover opacity-60" alt="Cover" />
      ) : (
        <div className="w-full h-full sidebar-grid-pattern opacity-10" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#f8fafc] via-transparent to-transparent opacity-80" />
    </div>
  );
}

export default function UserProfileHub() {
  const { uid } = useParams();
  const { user: currentUser } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");
  const [isSyncing, setIsSyncing] = useState(false);

  const isMe = currentUser?.uid === uid;

  const userRef = useMemoFirebase(() => doc(firestore, "users", uid as string), [firestore, uid]);
  const { data: targetUser, isLoading: userLoading } = useDoc(userRef);

  const postsQuery = useMemoFirebase(() => 
    query(collection(firestore, "posts"), where("authorId", "==", uid), orderBy("createdAt", "desc"), limit(20)),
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

  const handleFollow = async () => {
    if (!currentUser || isSyncing) return;
    setIsSyncing(true);
    try {
      await toggleFollow(firestore, currentUser.uid, uid as string, isFollowing);
      setIsFollowing(!isFollowing);
      toast({ title: isFollowing ? "Unfollowed" : "Aligned", description: isFollowing ? "Signal terminated." : "Connected to citizen feed." });
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Error" });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast({ title: "Coordinate Copied", description: "Profile link synchronized to clipboard." });
  };

  if (userLoading) return <div className="h-full flex items-center justify-center py-40"><Loader2 className="animate-spin text-primary opacity-20" /></div>;
  if (!targetUser) return <div className="p-20 text-center uppercase font-black">Citizen Dossier Not Found</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-fade-in pb-24">
      {/* HEADER SECTOR */}
      <section className="relative h-[300px] md:h-[450px] rounded-[3.5rem] overflow-hidden shadow-2xl border-4 border-white">
        <ProfileCover src={targetUser.coverPhotoUrl} />
        
        {isMe && (
          <Button variant="ghost" size="icon" className="absolute top-10 right-10 z-30 bg-black/20 hover:bg-black/40 text-white rounded-2xl h-12 w-12 backdrop-blur-md">
            <Camera className="h-5 w-5" />
          </Button>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 flex flex-col md:flex-row items-end justify-between gap-8 z-20">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-6 md:gap-10 text-center md:text-left w-full md:w-auto">
            <div className="relative group shrink-0">
               <SmartAvatar src={targetUser.profilePhotoUrl} fallback={targetUser.displayName?.[0]} className="h-32 w-32 md:h-48 md:w-48 rounded-[3rem] border-8 border-white shadow-2xl ring-4 ring-primary/5" />
               {isMe && (
                 <div className="absolute inset-0 bg-black/40 rounded-[3rem] opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all cursor-pointer">
                    <Camera className="h-10 w-10 text-white" />
                 </div>
               )}
            </div>
            <div className="space-y-3 pb-2 min-w-0 flex-1">
              <div className="flex items-center justify-center md:justify-start gap-3">
                <h1 className="text-3xl md:text-5xl font-black uppercase italic tracking-tighter text-slate-900 truncate max-w-md">
                  {targetUser.displayName}
                </h1>
                {targetUser.isVerified && <ShieldCheck className="h-6 w-6 md:h-8 md:w-8 text-blue-500 shrink-0" />}
              </div>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                 <Badge className="bg-[#0b0e14] text-accent border-none font-black text-[9px] uppercase tracking-widest px-4 py-1 rounded-full">@{targetUser.username}</Badge>
                 <Badge variant="outline" className="border-slate-200 text-slate-400 font-bold uppercase text-[9px] px-4 py-1 rounded-full">{targetUser.category || "Citizen"}</Badge>
              </div>
              <div className="flex items-center justify-center md:justify-start gap-6 pt-2">
                 <div className="flex items-center gap-2"><span className="text-lg font-black text-slate-900">{targetUser.followersCount || 0}</span><span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Followers</span></div>
                 <div className="flex items-center gap-2"><span className="text-lg font-black text-slate-900">{targetUser.followingCount || 0}</span><span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Following</span></div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            {isMe ? (
              <>
                <Button onClick={() => router.push('/dashboard/profile')} className="flex-1 h-14 bg-[#0b0e14] text-white rounded-2xl font-black uppercase text-[10px] shadow-xl px-10"><Edit3 className="h-4 w-4 mr-2 text-primary" /> Edit Dossier</Button>
                <Button onClick={handleShare} variant="outline" className="h-14 w-14 rounded-2xl border-2 flex items-center justify-center"><Share2 className="h-5 w-5" /></Button>
              </>
            ) : (
              <>
                <Button 
                  onClick={handleFollow} 
                  disabled={isSyncing}
                  className={cn("flex-1 h-14 rounded-2xl font-black uppercase text-[10px] shadow-xl px-10 transition-all", isFollowing ? "bg-slate-100 text-slate-900" : "bg-primary text-white")}
                >
                  {isSyncing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : isFollowing ? <ShieldCheck className="h-4 w-4 mr-2" /> : <UserPlus className="h-4 w-4 mr-2" />}
                  {isFollowing ? "Following" : "Follow"}
                </Button>
                <Button onClick={() => router.push(`/dashboard/communications`)} variant="outline" className="h-14 px-8 rounded-2xl border-2 font-black uppercase text-[10px] gap-2"><MessageSquare className="h-4 w-4" /> Message</Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* CONTENT SECTOR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 px-2">
        {/* SIDEBAR INTEL */}
        <div className="lg:col-span-4 space-y-10">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-8 border border-slate-100">
            <div className="space-y-4">
              <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
                 <Shield className="h-5 w-5 text-primary" /> About
              </h3>
              <p className="text-sm font-medium italic text-slate-500 leading-relaxed border-l-4 border-primary/20 pl-6">
                 "<AutoTranslate>{targetUser.bio}</AutoTranslate>"
              </p>
            </div>
            
            <div className="space-y-6 pt-6 border-t border-slate-50">
               {[
                 { icon: MapPin, label: "Location", value: targetUser.location },
                 { icon: LinkIcon, label: "Website", value: targetUser.website, isLink: true },
                 { icon: Calendar, label: "Joined", value: formatDate(targetUser.createdAt) },
                 { icon: Users, label: "Tribe", value: targetUser.tribe || "Global" }
               ].map((info) => (
                 <div key={info.label} className="flex items-center gap-4">
                    <info.icon className="h-4 w-4 text-slate-300" />
                    <div className="flex flex-col">
                       <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">{info.label}</span>
                       <span className="text-xs font-bold text-slate-900 truncate max-w-[200px]">{info.value || "TBA"}</span>
                    </div>
                 </div>
               ))}
            </div>
          </Card>
        </div>

        {/* FEED SECTOR */}
        <div className="lg:col-span-8 space-y-10">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="bg-slate-100 p-1 rounded-[1.8rem] h-16 w-full flex overflow-x-auto scrollbar-hide mb-8 shadow-inner">
               {[
                 { id: "posts", label: "Posts", icon: FileText },
                 { id: "photos", label: "Photos", icon: ImageIcon },
                 { id: "videos", label: "Videos", icon: Video },
                 { id: "audio", label: "Audio", icon: Mic },
                 { id: "courses", label: "Courses", icon: BookOpen }
               ].map((tab) => (
                 <TabsTrigger key={tab.id} value={tab.id} className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2 data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white">
                   <tab.icon className="h-3.5 w-3.5" />
                   <span className="hidden sm:inline">{tab.label}</span>
                 </TabsTrigger>
               ))}
            </TabsList>

            <TabsContent value="posts" className="animate-fade-in space-y-6">
               {(!posts || posts.length === 0) ? (
                 <div className="py-20 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                    <p className="text-[10px] font-black uppercase text-slate-400">Signal Quiet • No Posts Detected</p>
                 </div>
               ) : posts.map((post) => (
                 <Card key={post.id} className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden border border-slate-50">
                    <CardContent className="p-8 space-y-6">
                       <p className="text-base text-slate-700 leading-relaxed font-medium italic border-l-4 border-primary/20 pl-8">
                         "<AutoTranslate>{post.content}</AutoTranslate>"
                       </p>
                       <div className="flex items-center gap-4 text-[9px] font-black text-slate-400 uppercase tracking-widest pt-4 border-t border-slate-50">
                          <span className="flex items-center gap-1.5"><Calendar className="h-3 w-3" /> {formatDate(post.createdAt)}</span>
                          <span className="flex items-center gap-1.5"><MessageSquare className="h-3 w-3" /> {post.commentsCount || 0} Reflections</span>
                       </div>
                    </CardContent>
                 </Card>
               ))}
            </TabsContent>

            <TabsContent value="photos" className="animate-fade-in">
               <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="aspect-square rounded-3xl bg-slate-100 overflow-hidden relative group">
                       <img src={`https://picsum.photos/seed/${uid}${i}/400/400`} className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-700" alt="" />
                       <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  ))}
               </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function formatDate(date: any) {
  if (!date) return "Recently";
  const d = date instanceof Timestamp ? date.toDate() : new Date(date);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
