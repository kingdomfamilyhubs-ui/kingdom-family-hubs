"use client";

import React, { useState, useRef, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { 
  Heart, 
  Send, 
  Loader2, 
  MessageCircle, 
  Trash2,
  MoreHorizontal,
  Clock,
  Sparkles,
  ChevronLeft,
  Edit3,
  BookOpen,
  Megaphone,
  Flame,
  Zap,
  Type,
  Tag,
  Camera,
  Video,
  Download,
  CheckCircle2,
  X,
  UserPlus
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { updateDocumentNonBlocking, addDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { 
  collection, 
  doc, 
  query, 
  orderBy, 
  serverTimestamp, 
  arrayUnion,
  arrayRemove
} from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { sendNotification } from "@/lib/notifications";
import { storeMedia, useResolvedMedia, getMediaUrl } from "@/lib/media-vault";
import { SmartAvatar } from "@/components/smart-avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useResponsive } from "@/hooks/use-mobile";
import { useTranslation } from "@/context/LanguageContext";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";
import { toggleFollow } from "@/lib/social";
import { StoryStrip } from "@/components/stories/StoryStrip";
import { motion, AnimatePresence } from "framer-motion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const CATEGORIES = [
  { id: "GLOBAL", label: "GLOBAL HUB", color: "text-accent" },
  { id: "LOCAL", label: "LOCAL HUB", color: "text-slate-400" },
  { id: "ADMIN", label: "ADMIN HQ", color: "text-accent" },
  { id: "PROPHETIC", label: "PROPHETIC UPDATE", color: "text-accent" }
];

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null) => {
  return email && ADMIN_EMAILS.includes(email.toLowerCase());
};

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

const formatMsgTime = (date: any) => {
  if (!date) return "Just now";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Just now";
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return "Recently";
  }
};

function PostComments({ postId, authorId, isUserAdmin }: { postId?: string, authorId?: string, isUserAdmin?: boolean }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [newComment, setNewMessage] = useState("");
  
  const commentsQuery = useMemoFirebase(() => {
    if (!firestore || !postId) return null;
    return query(collection(firestore, "posts", postId, "comments"), orderBy("createdAt", "asc"));
  }, [firestore, postId]);
  
  const { data: comments } = useCollection(commentsQuery);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user || !postId || !firestore) return;
    try {
      const payload = {
        userId: user.uid,
        userName: user.displayName || "Member",
        text: newComment,
        createdAt: serverTimestamp()
      };
      
      addDocumentNonBlocking(collection(firestore, "posts", postId, "comments"), payload);

      if (authorId && authorId !== user.uid) {
        sendNotification(firestore, authorId, {
          title: "New Reflection",
          body: `${user.displayName || 'A member'} reflected on your update.`,
          type: "post_comment",
          destination: "post",
          destinationId: postId
        });
      }

      setNewMessage("");
    } catch (e) {
      toast({ variant: "destructive", title: "Comment Error" });
    }
  };

  const handleDeleteComment = (commentId: string) => {
    if (!postId) return;
    deleteDocumentNonBlocking(doc(firestore, "posts", postId, "comments", commentId));
    toast({ title: "Reflection removed" });
  };

  return (
    <div className="flex flex-col h-full gap-4">
      <ScrollArea className="flex-1 pr-4">
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {(!comments || comments.length === 0) ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-10 opacity-30">
                <MessageCircle className="h-8 w-8 mx-auto mb-2" />
                <p className="text-[10px] font-black uppercase text-slate-400">{t('reflections')} - Empty</p>
              </motion.div>
            ) : comments.map((c) => (
              <motion.div 
                key={c.id} 
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }} 
                exit={{ opacity: 0, x: 10 }}
                className="bg-white/5 p-4 rounded-xl border border-white/10 group"
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[9px] font-black uppercase text-accent">{c.userName}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] text-slate-400">{formatMsgTime(c.createdAt)}</span>
                    {(c.userId === user?.uid || isUserAdmin) && (
                      <Button variant="ghost" size="icon" className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity text-red-500" onClick={() => handleDeleteComment(c.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
                <div className="text-xs text-slate-200 font-medium italic leading-relaxed">
                  <AutoTranslate>{c.text}</AutoTranslate>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </ScrollArea>
      <form onSubmit={handlePostComment} className="relative mt-2 shrink-0">
        <Input 
          placeholder={t('comment')} 
          className="h-12 rounded-xl bg-white/5 border-white/10 text-white text-xs pr-12" 
          value={newComment}
          onChange={e => setNewMessage(e.target.value)}
        />
        <Button type="submit" size="icon" disabled={!newComment.trim()} className="absolute right-1.5 top-1.5 h-9 w-9 rounded-lg bg-primary">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}

function MessageMedia({ mediaId, type, className }: { mediaId: string, type: 'PHOTO' | 'VIDEO', className?: string }) {
  const url = useResolvedMedia(mediaId);

  if (!url) return <div className={cn("aspect-video bg-white/5 rounded-2xl flex items-center justify-center animate-pulse", className)}><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className={cn(
      "rounded-2xl overflow-hidden mt-4 border border-white/5 shadow-xl relative group w-full bg-black",
      type === 'VIDEO' ? "aspect-video" : "h-auto",
      className
    )}>
      {type === 'VIDEO' ? (
        <video src={url} controls playsInline className="w-full h-full object-contain" />
      ) : (
        <img src={url} className="w-full h-auto block" alt="Post media" />
      )}
    </div>
  );
}

function FeedContent() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isMobile = useResponsive();
  const mediaInputRef = useRef<HTMLInputElement>(null);
  
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostTitle, setNewPostTitle] = useState("");
  const [postType, setPostType] = useState<"NORMAL" | "QUOTE" | "TEACHING" | "NEWS" | "DECLARATION">("NORMAL");
  const [postCategory, setPostCategory] = useState("GLOBAL");
  const [isPriority, setIsPriority] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attachedMedia, setAttachedMedia] = useState<{ blob: Blob, type: 'PHOTO' | 'VIDEO' } | null>(null);
  
  const [postToDelete, setPostToDelete] = useState<string | null>(null);
  const [editingPost, setEditingPost] = useState<any>(null);
  const [editContent, setEditContent] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [selectedPostForComments, setSelectedPostForComments] = useState<any>(null);

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const postsQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "posts"), orderBy("createdAt", "desc")) : null, 
    [firestore]
  );
  const { data: posts, isLoading: postsLoading } = useCollection(postsQuery);

  const followingQuery = useMemoFirebase(() => 
    user && firestore ? query(collection(firestore, "users", user.uid, "following")) : null,
    [firestore, user]
  );
  const { data: followingList } = useCollection(followingQuery);
  const followingIds = new Set((followingList || []).map(f => f.id));

  const isUserAdmin = ["Admin", "High Command", "Coordinator", "Secretary"].includes(profile?.roleId || "") || checkIsAdmin(user?.email);

  // Deep-Link Anchor Logic
  useEffect(() => {
    const postIdParam = searchParams.get('post');
    if (postIdParam && posts) {
      const element = document.getElementById(`post-${postIdParam}`);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 500);
      }
    }
  }, [searchParams, posts]);

  const handleMediaAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const type = file.type.startsWith('video') ? 'VIDEO' : 'PHOTO';
    setAttachedMedia({ blob: file, type });
  };

  const handleRemoveMedia = () => {
    setAttachedMedia(null);
    if (mediaInputRef.current) mediaInputRef.current.value = "";
  };

  const submitPost = async () => {
    if (!newPostContent.trim() || !user || !firestore) return;
    setIsSubmitting(true);
    let mediaId = "";

    try {
      if (attachedMedia) {
        mediaId = `post_${Date.now()}`;
        await storeMedia(mediaId, attachedMedia.blob);
      }

      const postData = {
        userId: user.uid,
        author: profile?.fullName || user?.displayName || "Member",
        role: isUserAdmin ? "Admin" : (profile?.roleId || "Member"),
        avatar: profile?.photoURL || user?.photoURL || "",
        title: newPostTitle,
        content: newPostContent,
        createdAt: serverTimestamp(),
        likes: [],
        type: postType,
        category: postCategory,
        isPriority: isUserAdmin ? isPriority : false,
        isVerified: !!profile?.isVerified || checkIsAdmin(user?.email),
        mediaId,
        mediaType: attachedMedia?.type || null
      };

      addDocumentNonBlocking(collection(firestore, "posts"), postData);
      
      setNewPostContent("");
      setNewPostTitle("");
      setPostType("NORMAL");
      setPostCategory("GLOBAL");
      setIsPriority(false);
      setAttachedMedia(null);
      toast({ title: "Update Dispatched" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Transmission Error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLikePost = (post: any) => {
    if (!user || !firestore) return;
    const isLiked = (post.likes || []).includes(user.uid);
    const postRef = doc(firestore, "posts", post.id);

    updateDocumentNonBlocking(postRef, {
      likes: isLiked ? arrayRemove(user.uid) : arrayUnion(user.uid)
    });

    if (!isLiked && post.userId !== user.uid) {
      sendNotification(firestore, post.userId, {
        title: "Update Liked",
        body: `${user.displayName || 'A member'} appreciated your update.`,
        type: "post_like",
        destination: "post",
        destinationId: post.id
      });
    }
  };

  const handleWelcome = async (post: any) => {
    if (!user || !firestore) return;
    const hasWelcomed = (post.welcomes || []).includes(user.uid);
    const postRef = doc(firestore, "posts", post.id);
    
    updateDocumentNonBlocking(postRef, {
      welcomes: hasWelcomed ? arrayRemove(user.uid) : arrayUnion(user.uid)
    });

    if (!hasWelcomed && post.userId !== user.uid) {
      sendNotification(firestore, post.userId, {
        title: "You've been Welcomed!",
        body: `${user.displayName || 'A citizen'} welcomed you to the Family Hub grid.`,
        type: "church_announcement",
        destination: "post",
        destinationId: post.id
      });
    }
  };

  const handleToggleFollow = async (targetId: string, isFollowing: boolean) => {
    if (!user || !firestore) return;
    try {
      await toggleFollow(firestore, user.uid, targetId, isFollowing);
      toast({ title: isFollowing ? "Signal Rescinded" : "Mantle Aligned" });
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Error" });
    }
  };

  const handleDownloadMedia = async (mediaId: string, type: 'PHOTO' | 'VIDEO') => {
    const url = await getMediaUrl(mediaId);
    if (!url) {
      toast({ variant: "destructive", title: "Signal Lost", description: "Media coordinate not available." });
      return;
    }
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Dispatch_${mediaId}.${type === 'VIDEO' ? 'mp4' : 'jpg'}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: "Signal Captured" });
  };

  const startEdit = (post: any) => {
    setEditingPost(post);
    setEditContent(post.content);
    setEditTitle(post.title || "");
  };

  const handleUpdatePost = () => {
    if (!editingPost || !editContent.trim() || !firestore) return;
    updateDocumentNonBlocking(doc(firestore, "posts", editingPost.id), {
      title: editTitle,
      content: editContent,
      updatedAt: serverTimestamp()
    });
    setEditingPost(null);
    toast({ title: "Signal Corrected" });
  };

  const handleDeletePost = () => {
    if (!postToDelete || !firestore) return;
    deleteDocumentNonBlocking(doc(firestore, "posts", postToDelete));
    setPostToDelete(null);
    toast({ title: "Signal Terminated" });
  };

  const currentDisplayName = profile?.fullName || user?.displayName || "Member";

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-fade-in pb-20 text-black">
      <header className="flex flex-col gap-6 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.push('/dashboard')} className="rounded-full h-10 px-6 text-[10px] font-black uppercase bg-slate-50 border border-slate-100">
            <ChevronLeft className="h-4 w-4 mr-2" /> {t('back')}
          </Button>
          <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px]">
            <Sparkles className="h-4 w-4" /> {t('home_feed')}
          </div>
        </div>
        <h2 className={cn("font-black italic uppercase leading-none text-black", isMobile ? "text-2xl" : "text-4xl")}>{t('home_feed')}</h2>
      </header>

      <StoryStrip />

      <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden mx-2 transition-all hover:shadow-primary/5">
        <CardContent className="p-8 md:p-10">
          <div className="flex flex-col md:flex-row gap-8">
            <SmartAvatar src={profile?.photoURL} fallback={currentDisplayName[0]} className="h-14 w-14 shrink-0 ring-2 ring-primary/20" />
            <div className="flex-1 space-y-8 min-w-0">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <Tabs value={postType} onValueChange={(v: any) => setPostType(v)} className="w-full sm:w-auto">
                  <TabsList className="bg-white/5 p-1 rounded-xl h-11 grid grid-cols-5 gap-1">
                    <TabsTrigger value="NORMAL" className="rounded-lg h-9 w-9 p-0 data-[state=active]:bg-primary transition-all"><Type className="h-4 w-4" /></TabsTrigger>
                    <TabsTrigger value="NEWS" className="rounded-lg h-9 w-9 p-0 data-[state=active]:bg-primary transition-all"><Megaphone className="h-4 w-4" /></TabsTrigger>
                    <TabsTrigger value="TEACHING" className="rounded-lg h-9 w-9 p-0 data-[state=active]:bg-primary transition-all"><BookOpen className="h-4 w-4" /></TabsTrigger>
                    <TabsTrigger value="DECLARATION" className="rounded-lg h-9 w-9 p-0 data-[state=active]:bg-primary transition-all"><Flame className="h-4 w-4" /></TabsTrigger>
                    <TabsTrigger value="QUOTE" className="rounded-lg h-9 w-9 p-0 data-[state=active]:bg-primary transition-all"><Zap className="h-4 w-4" /></TabsTrigger>
                  </TabsList>
                </Tabs>
                
                <div className="w-full sm:w-48">
                  <Select value={postCategory} onValueChange={setPostCategory}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-10 rounded-xl text-white text-[9px] font-black uppercase">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                      {CATEGORIES.map(cat => (
                        <SelectItem key={cat.id} value={cat.id} className="text-[10px] font-black uppercase">{cat.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                {(postType === 'NEWS' || postType === 'TEACHING' || postType === 'DECLARATION') && (
                  <Input 
                    placeholder="Title..." 
                    className="bg-white/5 border-white/10 h-14 rounded-xl text-white font-black uppercase text-lg focus-visible:ring-primary"
                    value={newPostTitle}
                    onChange={e => setNewPostTitle(e.target.value)}
                  />
                )}
                <Textarea 
                  placeholder={t('share')} 
                  className="resize-none min-h-[160px] bg-white/5 border-none text-white rounded-2xl p-6 focus-visible:ring-primary fluid-transition"
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                />
                <div className="flex items-center gap-3">
                  <Button type="button" variant="ghost" onClick={() => mediaInputRef.current?.click()} className="h-10 rounded-xl bg-white/5 text-[10px] font-black uppercase gap-2 hover:bg-white/10">
                    {attachedMedia?.type === 'VIDEO' ? <Video className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
                    {attachedMedia ? "Change Media" : "Attach Photo/Video"}
                  </Button>
                  {attachedMedia && (
                    <Badge variant="outline" className="h-10 rounded-xl px-4 border-emerald-500/20 text-emerald-500 bg-emerald-500/5 flex items-center gap-2">
                       <CheckCircle2 className="h-3.5 w-3.5" /> {attachedMedia.type === 'VIDEO' ? 'Video' : 'Photo'} Selected
                       <button onClick={handleRemoveMedia} className="ml-2 hover:text-red-500"><X className="h-3.5 w-3.5" /></button>
                    </Badge>
                  )}
                  <input ref={mediaInputRef} type="file" className="hidden" accept="image/*,video/*" onChange={handleMediaAttach} />
                </div>
              </div>

              <div className="flex justify-between items-center pt-8 border-t border-white/10">
                {isUserAdmin && (
                  <div className="flex items-center space-x-2">
                    <input 
                      id="priority"
                      type="checkbox" 
                      checked={isPriority} 
                      onChange={e => setIsPriority(e.target.checked)}
                      className="h-4 w-4 rounded border-white/20 bg-white/10 text-primary focus:ring-primary"
                    />
                    <Label htmlFor="priority" className="text-[10px] font-black uppercase text-slate-500 tracking-widest cursor-pointer">Priority Dispatch</Label>
                  </div>
                )}
                <div className={cn(!isUserAdmin && "w-full flex justify-end")}>
                  <Button onClick={submitPost} disabled={isSubmitting || !newPostContent.trim()} className="bg-white text-black px-12 h-14 rounded-full font-black uppercase text-[11px] shadow-2xl transition-all hover:scale-105 active:scale-95">
                    {isSubmitting ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Transmitting Signal...</span>
                      </div>
                    ) : t('publish')}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-8 px-2">
        <div className="flex items-center gap-3 px-4">
           <div className="h-1 w-8 bg-primary rounded-full" />
           <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.4em]">Grid Updates</h3>
        </div>

        <AnimatePresence mode="popLayout">
          {postsLoading ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-40">
              <Loader2 className="h-10 w-10 animate-spin text-primary opacity-30" />
            </motion.div>
          ) : (posts || []).map((post) => {
            const isLiked = user && (post.likes || []).includes(user.uid);
            const isWelcomed = user && (post.welcomes || []).includes(user.uid);
            const catInfo = CATEGORIES.find(c => c.id === (post.category || "GLOBAL"));
            const canManage = isUserAdmin || post.userId === user?.uid;
            const isFollowing = followingIds.has(post.userId);
            const isAuthorMe = post.userId === user?.uid;
            
            return (
              <motion.div 
                key={post.id} 
                id={`post-${post.id}`}
                initial={{ opacity: 0, y: 30 }} 
                animate={{ opacity: 1, y: 0 }} 
                viewport={{ once: true }}
                layout
              >
                <Card className={cn(
                  "rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden border border-white/5 hover:border-white/10 transition-all",
                  post.isPriority && "ring-2 ring-primary border-primary/40"
                )}>
                  <CardHeader className="flex flex-row items-center gap-6 p-6 md:p-8 pb-4">
                    <div className="cursor-pointer transition-transform hover:scale-110" onClick={() => router.push(`/dashboard/user/${post.userId}`)}>
                      <SmartAvatar src={post.avatar} fallback={post.author?.[0]} className="h-14 w-14 ring-4 ring-white/5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-black text-base uppercase italic text-white truncate max-w-[150px] cursor-pointer hover:text-primary transition-colors" onClick={() => router.push(`/dashboard/user/${post.userId}`)}>{post.author}</span>
                            {post.isVerified && <div className="h-4 w-4 bg-blue-500 rounded-full flex items-center justify-center shrink-0"><CheckCircle2 className="h-2.5 w-2.5 text-white" /></div>}
                            {!isAuthorMe && !isFollowing && (
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-6 rounded-full text-[7px] font-black uppercase text-primary hover:bg-primary/10 px-2 border border-primary/20 shrink-0 ml-1"
                                onClick={() => handleToggleFollow(post.userId, false)}
                              >
                                Follow
                              </Button>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-slate-400 font-black text-[9px] uppercase">
                            <Tag className={cn("h-3 w-3", catInfo?.color)} /> <span>{catInfo?.label}</span>
                            <Clock className="h-3 w-3" /> <span>{formatDate(post.createdAt)}</span>
                          </div>
                        </div>
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-white/5">
                              <MoreHorizontal className="h-5 w-5 text-slate-500" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-[#0b0e14] text-white border-white/10 rounded-xl p-1 shadow-2xl">
                            {post.mediaId && (
                              <DropdownMenuItem 
                                onClick={() => handleDownloadMedia(post.mediaId, post.mediaType)} 
                                className="text-[10px] font-black uppercase gap-2 focus:bg-white/5 cursor-pointer py-2 px-3"
                              >
                                <Download className="h-3.5 w-3.5 text-accent" /> Download Signal
                              </DropdownMenuItem>
                            )}
                            {canManage && (
                              <>
                                <DropdownMenuItem onClick={() => startEdit(post)} className="text-[10px] font-black uppercase gap-2 focus:bg-white/5 cursor-pointer py-2 px-3">
                                  <Edit3 className="h-3.5 w-3.5 text-primary" /> Edit Signal
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setPostToDelete(post.id)} className="text-[10px] font-black uppercase gap-2 text-red-500 focus:bg-red-500/10 cursor-pointer py-2 px-3">
                                  <Trash2 className="h-3.5 w-3.5" /> Terminate Signal
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="px-8 md:px-16 py-8 relative">
                    {post.type === 'VISITOR_INTRO' ? (
                      <div className="bg-primary/10 border border-primary/20 p-8 rounded-3xl relative overflow-hidden group/intro shadow-inner">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group/intro:opacity-10 transition-opacity"><UserPlus className="h-24 w-24 text-primary" /></div>
                        <div className="space-y-4 relative z-10">
                           <Badge className="bg-primary text-white border-none font-black text-[8px] uppercase tracking-widest px-4 py-1.5 rounded-full mb-2 shadow-lg">New Member Identity Signal</Badge>
                           <div className="text-lg md:text-2xl text-white font-black italic leading-relaxed">
                              <AutoTranslate>{post.content}</AutoTranslate>
                           </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        {post.title && <h3 className="text-xl font-black uppercase italic mb-4"><AutoTranslate>{post.title}</AutoTranslate></h3>}
                        <div className="text-sm md:text-base text-slate-300 leading-relaxed italic border-l-4 border-accent/20 pl-6 break-words text-white">
                          <AutoTranslate>"{post.content}"</AutoTranslate>
                        </div>
                      </>
                    )}
                    {post.mediaId && <MessageMedia mediaId={post.mediaId} type={post.mediaType} />}
                  </CardContent>

                  <CardFooter className="px-6 md:px-10 py-6 border-t border-white/5 flex items-center gap-4">
                    {post.type === 'VISITOR_INTRO' ? (
                       <Button 
                        variant="ghost" 
                        className={cn(
                          "flex-1 rounded-full h-12 font-black text-[10px] uppercase gap-3 shadow-xl transition-all hover:scale-[1.02]", 
                          isWelcomed ? "bg-emerald-50 text-white" : "bg-white/5 hover:bg-white/10 text-emerald-500 border border-emerald-500/20"
                        )} 
                        onClick={() => handleWelcome(post)}
                       >
                        <Heart className={cn("h-4 w-4", isWelcomed && "fill-current")} /> 
                        {isWelcomed ? "Identity Verified" : "Welcome to the Family"}
                        <span className="ml-1 opacity-50">({post.welcomes?.length || 0})</span>
                      </Button>
                    ) : (
                      <Button variant="ghost" className={cn("flex-1 rounded-full h-11 font-black text-[10px] uppercase transition-all hover:scale-105 active:scale-95", isLiked ? "bg-accent text-primary" : "bg-white/5")} onClick={() => handleLikePost(post)}>
                        <Heart className={cn("h-4 w-4 mr-2", isLiked && "fill-current")} /> {post.likes?.length || 0}
                      </Button>
                    )}
                    <Button variant="ghost" className="flex-1 rounded-full h-11 font-black text-[10px] uppercase bg-white/5 transition-all hover:scale-105 active:scale-95" onClick={() => setSelectedPostForComments(post)}>
                      <MessageCircle className="h-4 w-4 mr-2" /> {t('reflections')}
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <Dialog open={!!editingPost} onOpenChange={(v) => !v && setEditingPost(null)}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white p-12 max-w-2xl border-white/10 shadow-2xl">
          <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">Edit Update</DialogTitle></DialogHeader>
          <div className="space-y-8 pt-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500">Title (Optional)</Label>
              <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={editTitle} onChange={e => setEditTitle(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500">Content</Label>
              <Textarea className="bg-white/5 border-white/10 min-h-[120px] rounded-[2rem] text-white focus-visible:ring-primary" value={editContent} onChange={e => setEditContent(e.target.value)} />
            </div>
            <Button onClick={handleUpdatePost} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl transition-all hover:scale-105 active:scale-95">
              Sync Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedPostForComments} onOpenChange={(v) => !v && setSelectedPostForComments(null)}>
        <DialogContent className="rounded-[3rem] bg-[#0b0e14] text-white p-10 max-w-2xl h-[85vh] flex flex-col border-white/10 shadow-2xl">
          <DialogHeader className="text-center">
            <DialogTitle className="text-2xl font-black uppercase italic">{t('reflections')}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 pr-4 mb-8">
            <div className="space-y-10">
              <PostComments 
                postId={selectedPostForComments?.id} 
                authorId={selectedPostForComments?.userId} 
                isUserAdmin={isUserAdmin}
              />
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!postToDelete} onOpenChange={(v) => !v && setPostToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10 shadow-2xl">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-3xl bg-red-600/10 flex items-center justify-center mx-auto mb-6">
              <Trash2 className="h-8 w-8 text-red-500" />
            </div>
            <AlertDialogTitle className="text-2xl font-black uppercase italic text-center text-red-500">Terminate Signal?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-center pt-4">
              "This action will permanently remove this update from the global grid. This cannot be undone."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-8 flex gap-4">
            <AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1 h-12 font-black uppercase text-[10px]">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePost} className="bg-red-600 hover:bg-red-700 text-white rounded-full flex-1 h-12 font-black uppercase text-[10px]">Terminate</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function CommunityFeed() {
  return (
    <Suspense fallback={<div className="py-40 text-center opacity-20"><Loader2 className="animate-spin h-10 w-10 mx-auto text-primary" /></div>}>
      <FeedContent />
    </Suspense>
  );
}
