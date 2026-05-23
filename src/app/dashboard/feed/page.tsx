
"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  UserPlus,
  ShieldCheck,
  Quote as QuoteIcon,
  BookOpen,
  Megaphone,
  Flame,
  Zap,
  Type,
  Tag,
  Camera,
  Video,
  Play,
  Download,
  CheckCircle2,
  X
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { 
  collection, 
  doc, 
  query, 
  orderBy, 
  serverTimestamp, 
  updateDoc,
  arrayUnion,
  arrayRemove,
  addDoc
} from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { sendNotification } from "@/lib/notifications";
import { storeMedia, getMediaUrl, useResolvedMedia } from "@/lib/media-vault";
import { SmartAvatar } from "@/components/smart-avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { useResponsive } from "@/hooks/use-responsive";
import { cn } from "@/lib/utils";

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
    return d.toLocaleString('en-GB', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  } catch (e) {
    return "Recently";
  }
};

const formatMsgTime = (date: any) => {
  if (!date) return "Just now";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return "Recently";
  }
};

const calculateReadingTime = (content: string) => {
  const wordsPerMinute = 200;
  const words = content?.split(/\s+/).length || 0;
  const minutes = Math.ceil(words / wordsPerMinute);
  return `${minutes} min read`;
};

function PostComments({ postId, authorId }: { postId?: string, authorId?: string }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [newComment, setNewMessage] = useState("");
  
  const commentsQuery = useMemoFirebase(() => {
    if (!firestore || !postId) return null;
    return query(collection(firestore, "posts", postId, "comments"), orderBy("createdAt", "asc"));
  }, [firestore, postId]);
  
  const { data: comments } = useCollection(commentsQuery);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user || !postId) return;
    try {
      await addDoc(collection(firestore, "posts", postId, "comments"), {
        userId: user.uid,
        userName: user.displayName || "Member",
        text: newComment,
        createdAt: serverTimestamp()
      });

      if (authorId && authorId !== user.uid) {
        sendNotification(firestore, authorId, {
          title: "New Reflection",
          message: `${user.displayName || 'A member'} commented on your update.`,
          type: "MESSAGE"
        });
      }

      setNewMessage("");
    } catch (e) {
      toast({ variant: "destructive", title: "Comment Error", description: "Failed to post reflection." });
    }
  };

  return (
    <div className="flex flex-col h-[500px] gap-4">
      <ScrollArea className="flex-1 pr-4">
        <div className="space-y-4">
          {(!comments || comments.length === 0) ? (
            <div className="text-center py-10 opacity-30">
              <MessageCircle className="h-8 w-8 mx-auto mb-2" />
              <p className="text-[10px] font-black uppercase text-slate-400">No reflections shared yet</p>
            </div>
          ) : comments.map((c) => (
            <div key={c.id} className="bg-white/5 p-4 rounded-xl border border-white/5">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] font-black uppercase text-accent">{c.userName}</span>
                <span className="text-[8px] text-slate-500">{formatMsgTime(c.createdAt)}</span>
              </div>
              <p className="text-xs text-slate-300 font-medium italic leading-relaxed">"{c.text}"</p>
            </div>
          ))}
        </div>
      </ScrollArea>
      <form onSubmit={handlePostComment} className="relative mt-2 shrink-0">
        <Input 
          placeholder="Write a reflection..." 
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

function PostMedia({ mediaId, type }: { mediaId: string, type: 'PHOTO' | 'VIDEO' }) {
  const url = useResolvedMedia(mediaId);
  const { toast } = useToast();

  const handleDownload = () => {
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `GIFGC_Media_${mediaId}.${type === 'VIDEO' ? 'mp4' : 'jpg'}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: "Intelligence Captured", description: "Media archived to local device." });
  };

  if (!url) return <div className="aspect-video bg-white/5 rounded-2xl flex items-center justify-center animate-pulse"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="rounded-2xl overflow-hidden mt-4 border border-white/5 shadow-xl relative group">
      {type === 'VIDEO' ? (
        <video src={url} controls className="w-full h-full object-cover" />
      ) : (
        <img src={url} className="w-full h-full object-cover" alt="Post media" />
      )}
      <div className="absolute top-4 right-4 flex gap-2 z-20">
        <Button 
          size="icon" 
          variant="secondary" 
          onClick={handleDownload}
          className="h-10 w-10 rounded-xl bg-black/60 backdrop-blur-md text-white border-white/10 hover:bg-black/80 shadow-lg"
        >
          <Download className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}

export default function CommunityFeed() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const { isMobile } = useResponsive();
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
  const [selectedPostForComments, setSelectedPostForComments] = useState<any>(null);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const postsQuery = useMemoFirebase(() => 
    query(collection(firestore, "posts"), orderBy("createdAt", "desc")), 
    [firestore]
  );
  const { data: posts, isLoading: postsLoading } = useCollection(postsQuery);

  const isUserAdmin = ["Admin", "High Command", "Coordinator", "Secretary"].includes(profile?.roleId || "") || checkIsAdmin(user?.email);

  const handleMediaAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const type = file.type.startsWith('video') ? 'VIDEO' : 'PHOTO';
    setAttachedMedia({ blob: file, type });
    toast({ title: "Media Attached", description: "Signal coordinate linked locally." });
  };

  const handleRemoveMedia = () => {
    setAttachedMedia(null);
    if (mediaInputRef.current) mediaInputRef.current.value = "";
    toast({ title: "Media Removed" });
  };

  const submitPost = async () => {
    if (!newPostContent.trim()) return;
    if ((postType === 'NEWS' || postType === 'TEACHING') && !newPostTitle.trim()) {
      toast({ variant: "destructive", title: "Headline Required", description: "Please enter a title for this update." });
      return;
    }
    if (!user) return;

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
        verifiedBy: [],
        briefs: [],
        type: postType,
        category: postCategory,
        isPriority: isUserAdmin ? isPriority : false,
        isVerified: !!profile?.isVerified || checkIsAdmin(user?.email),
        mediaId,
        mediaType: attachedMedia?.type || null
      };

      addDocumentNonBlocking(collection(firestore, "posts"), postData);
      
      sendNotification(firestore, user.uid, {
        title: "Update Shared",
        message: "Your update has been shared with the community.",
        type: "SUCCESS"
      });

      setNewPostContent("");
      setNewPostTitle("");
      setPostType("NORMAL");
      setIsPriority(false);
      setAttachedMedia(null);
      toast({ title: "Update Dispatched", description: "Post shared successfully." });
    } catch (err) {
      toast({ variant: "destructive", title: "Transmission Error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLikePost = async (post: any) => {
    if (!user) return;
    const isLiked = (post.likes || []).includes(user.uid);
    const postRef = doc(firestore, "posts", post.id);

    try {
      await updateDoc(postRef, {
        likes: isLiked ? arrayRemove(user.uid) : arrayUnion(user.uid)
      });

      if (!isLiked && post.userId && post.userId !== user.uid) {
        sendNotification(firestore, post.userId, {
          title: "Update Liked",
          message: `${user.displayName || 'A member'} liked your update.`,
          type: "SUCCESS"
        });
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Interaction failed" });
    }
  };

  const handleUpdatePost = () => {
    if (!editingPost || !editContent.trim()) return;
    
    updateDocumentNonBlocking(doc(firestore, "posts", editingPost.id), {
      content: editContent,
      updatedAt: serverTimestamp()
    });

    setEditingPost(null);
    toast({ title: "Signal Corrected" });
  };

  const handleDeletePost = () => {
    if (!postToDelete) return;
    deleteDocumentNonBlocking(doc(firestore, "posts", postToDelete));
    setPostToDelete(null);
    toast({ title: "Signal Terminated" });
  };

  const currentDisplayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Member";

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-fade-in pb-20">
      <header className="flex flex-col gap-6 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.push('/dashboard')} className="rounded-full h-10 px-6 text-[10px] font-black uppercase bg-slate-50 border border-slate-100">
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <div className="flex items-center gap-2 text-primary font-black tracking-[0.2em] text-[10px] uppercase">
            <Sparkles className="h-4 w-4" />
            Community Updates
          </div>
        </div>
        <h2 className={cn("font-black italic uppercase leading-none text-slate-900", isMobile ? "text-2xl" : "text-4xl")}>
          Community Feed
        </h2>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">Realms Global News, teachings, and member updates from across the network.</p>
      </header>

      <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden mx-2 border border-white/5 animate-in fade-in slide-in-from-top-4 duration-700">
        <CardContent className="p-8 md:p-10">
          <div className="flex flex-col md:flex-row gap-8">
            <SmartAvatar src={profile?.photoURL} fallback={currentDisplayName[0]} className="h-14 w-14 shrink-0 ring-2 ring-primary/20 shadow-2xl" />
            <div className="flex-1 space-y-8 min-w-0">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="flex items-center gap-3">
                  <Badge className="bg-primary text-white border-none text-[8px] font-black uppercase tracking-[0.4em] px-4 py-1.5 rounded-full">New Update</Badge>
                  {isUserAdmin && isPriority && <Badge className="bg-accent text-white border-none text-[8px] font-black uppercase tracking-[0.4em] px-4 py-1.5 rounded-full animate-pulse">Important</Badge>}
                </div>
                
                <Tabs value={postType} onValueChange={(v: any) => setPostType(v)} className="w-full sm:w-auto">
                  <TabsList className="bg-white/5 p-1 rounded-xl h-11 grid grid-cols-5 gap-1">
                    <TabsTrigger value="NORMAL" title="Standard" className="rounded-lg h-9 w-9 p-0"><Type className="h-4 w-4" /></TabsTrigger>
                    <TabsTrigger value="NEWS" title="Realms Global News" className="rounded-lg h-9 w-9 p-0"><Megaphone className="h-4 w-4" /></TabsTrigger>
                    <TabsTrigger value="TEACHING" title="Teaching" className="rounded-lg h-9 w-9 p-0"><BookOpen className="h-4 w-4" /></TabsTrigger>
                    <TabsTrigger value="DECLARATION" title="Prophetic Decree" className="rounded-lg h-9 w-9 p-0"><Flame className="h-4 w-4" /></TabsTrigger>
                    <TabsTrigger value="QUOTE" title="Wisdom" className="rounded-lg h-9 w-9 p-0"><QuoteIcon className="h-4 w-4" /></TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <div className="space-y-4">
                {isUserAdmin && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Category</Label>
                      <Select value={postCategory} onValueChange={setPostCategory}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white text-[10px] font-black">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                          {CATEGORIES.map(cat => (
                            <SelectItem key={cat.id} value={cat.id} className="text-[10px] font-black uppercase py-3">{cat.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/5 h-20 self-end">
                      <div className="space-y-1">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Highlight Post?</Label>
                        <p className="text-[8px] text-slate-600 font-bold uppercase">Mark as priority</p>
                      </div>
                      <Switch checked={isPriority} onCheckedChange={setIsPriority} className="data-[state=checked]:bg-accent" />
                    </div>
                  </div>
                )}

                {(postType === 'NEWS' || postType === 'TEACHING' || postType === 'DECLARATION') && (
                  <div className="space-y-2 animate-in slide-in-from-left-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Title</Label>
                    <Input 
                      placeholder="Enter title..." 
                      className="bg-white/5 border-white/10 h-14 rounded-xl text-white font-black italic uppercase text-lg"
                      value={newPostTitle}
                      onChange={e => setNewPostTitle(e.target.value)}
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Message</Label>
                  <Textarea 
                    placeholder={postType === 'QUOTE' ? "Share a wisdom quote..." : "Share what's on your heart..."} 
                    className={cn(
                      "resize-none min-h-[160px] bg-white/5 border-none focus-visible:ring-1 focus-visible:ring-primary/20 text-white rounded-2xl p-6 placeholder:text-slate-600 transition-all text-sm md:text-base",
                      postType === 'QUOTE' && "italic text-center"
                    )}
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                  />
                </div>
                
                <div className="flex items-center gap-3">
                  <Button type="button" variant="ghost" onClick={() => mediaInputRef.current?.click()} className="h-10 rounded-xl bg-white/5 border border-white/5 text-[10px] font-black uppercase gap-2 hover:bg-white/10">
                    {attachedMedia?.type === 'VIDEO' ? <Video className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
                    {attachedMedia ? "Change Media" : "Attach Media"}
                  </Button>
                  {attachedMedia && (
                    <div className="flex items-center gap-2 animate-in fade-in">
                      <Badge className="bg-emerald-500 text-white border-none text-[8px] font-black uppercase">MEDIA LINKED</Badge>
                      <Button variant="ghost" size="icon" onClick={handleRemoveMedia} className="h-6 w-6 rounded-full bg-red-500/20 text-red-500">
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                  <input ref={mediaInputRef} type="file" className="hidden" accept="image/*,video/*" onChange={handleMediaAttach} />
                </div>
              </div>

              <div className="flex justify-end pt-8 border-t border-white/10">
                <Button onClick={submitPost} disabled={isSubmitting || !newPostContent.trim()} className="bg-white text-black px-12 h-14 rounded-full font-black uppercase text-[10px] shadow-2xl hover:bg-slate-100 transition-all active:scale-95 group/submit w-full sm:w-auto">
                  {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Send className="h-4 w-4 mr-2 text-primary transition-transform group-hover/submit:translate-x-1" /> Share Update</>}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-8 px-2">
        {postsLoading ? (
          <div className="flex flex-col items-center justify-center py-40">
            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-30" />
            <p className="text-[10px] font-black uppercase text-slate-400 mt-4 tracking-[0.4em]">Loading Feed...</p>
          </div>
        ) : (posts || []).map((post) => {
          const isIntro = post.type === "INTRODUCTION";
          const isQuote = post.type === "QUOTE";
          const isTeaching = post.type === "TEACHING";
          const isNews = post.type === "NEWS";
          const isDeclaration = post.type === "DECLARATION";
          const isLiked = user && (post.likes || []).includes(user.uid);
          const catInfo = CATEGORIES.find(c => c.id === (post.category || "GLOBAL"));
          const isVerifiedAccount = !!post.isVerified; 
          
          return (
            <Card key={post.id} className={cn(
              "rounded-[2.5rem] border-none bg-[#0b0e14] text-white overflow-hidden shadow-2xl group border border-white/5 transition-all duration-700 animate-in fade-in slide-in-from-bottom-8",
              post.isPriority ? "ring-2 ring-accent/40" : "",
              isIntro ? "border-primary/40 bg-gradient-to-br from-[#0b0e14] via-[#0f172a] to-[#0b0e14]" : ""
            )}>
              <CardHeader className="flex flex-row items-center gap-6 p-6 md:p-8 pb-4 relative z-10">
                <div className="relative shrink-0">
                  <SmartAvatar src={post.avatar} fallback={post.author?.[0]} className="h-14 w-14 md:h-16 md:w-16 ring-4 ring-white/5 shadow-2xl" />
                  {post.isPriority && (
                    <div className="absolute -top-1 -right-1 h-5 w-5 bg-accent rounded-full border-2 border-[#0b0e14] flex items-center justify-center animate-pulse">
                      <Zap className="h-2.5 w-2.5 text-primary fill-current" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-4 w-full">
                    <div className="flex flex-col min-w-0 flex-1">
                      <div className="flex items-center gap-3 flex-wrap mb-1">
                        <span className="font-black text-base uppercase italic text-white tracking-tighter leading-none break-words">
                          {post.author}
                        </span>
                        {isVerifiedAccount && (
                          <div className="h-4 w-4 bg-blue-500 rounded-full flex items-center justify-center shrink-0 shadow-sm">
                            <CheckCircle2 className="h-2.5 w-2.5 text-white" />
                          </div>
                        )}
                        <Badge className={cn("text-[7px] font-black uppercase border-none px-2 py-0.5 shrink-0 rounded-full", post.isPriority ? "bg-accent text-primary" : "bg-primary text-white")}>
                          {post.role === "Admin" ? "Admin" : post.role}
                        </Badge>
                        {isIntro && <Badge className="bg-accent text-primary border-none px-2 py-0.5 font-black text-[7px] uppercase tracking-widest rounded-full flex items-center gap-1"><UserPlus className="h-2 w-2" /> NEW MEMBER</Badge>}
                        {isNews && <Badge className="bg-slate-700 text-white border-none px-2 py-0.5 font-black text-[7px] uppercase tracking-widest rounded-full flex items-center gap-1"><Megaphone className="h-2 w-2" /> REALMS GLOBAL NEWS</Badge>}
                        {isDeclaration && <Badge className="bg-accent text-primary border-none px-2 py-0.5 font-black text-[7px] uppercase tracking-widest rounded-full flex items-center gap-1"><Flame className="h-2 w-2" /> PROPHETIC DECREE</Badge>}
                        {isQuote && <Badge className="bg-accent text-primary border-none px-2 py-0.5 font-black text-[7px] uppercase tracking-widest rounded-full flex items-center gap-1"><Sparkles className="h-2 w-2" /> WISDOM</Badge>}
                      </div>
                      
                      <div className="flex items-center gap-3 text-slate-400 font-black text-[9px] uppercase tracking-widest flex-wrap">
                        <div className="flex items-center gap-1.5">
                          <Tag className={cn("h-3 w-3", catInfo?.color)} />
                          <span className={catInfo?.color}>{catInfo?.label}</span>
                        </div>
                        <span className="opacity-20">•</span>
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3 w-3 text-primary" /> 
                          {formatDate(post.createdAt)}
                        </div>
                      </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-white/20 hover:text-white rounded-full h-10 w-10 transition-all shrink-0">
                          <MoreHorizontal className="h-5 w-5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-64 bg-[#0b0e14] text-white rounded-[1.5rem] p-2 shadow-2xl border-white/10">
                        {user?.uid === post.userId && (
                          <DropdownMenuItem onClick={() => { setEditingPost(post); setEditContent(post.content); }} className="rounded-xl h-12 font-bold text-xs gap-3 px-4 focus:bg-white/5 cursor-pointer">
                            <Edit3 className="h-4 w-4 text-primary" /> Edit Post
                          </DropdownMenuItem>
                        )}
                        {(user?.uid === post.userId || isUserAdmin) && (
                          <DropdownMenuItem onClick={() => setPostToDelete(post.id)} className="text-red-500 focus:bg-red-500/10 cursor-pointer rounded-xl h-12 font-bold text-xs gap-3 px-4">
                            <Trash2 className="h-4 w-4" /> Remove Post
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="px-8 md:px-16 py-8 relative z-10">
                {isQuote ? (
                  <div className="relative py-4">
                    <QuoteIcon className="absolute top-0 left-0 h-10 w-10 text-accent/10 -translate-x-4 -translate-y-4" />
                    <p className="text-base md:text-xl font-black italic text-center text-white leading-relaxed break-words px-4">
                      "{post.content}"
                    </p>
                    <QuoteIcon className="absolute bottom-0 right-0 h-10 w-10 text-accent/10 translate-x-4 translate-y-4 rotate-180" />
                  </div>
                ) : (isNews || isTeaching || isDeclaration) ? (
                  <div className="space-y-6">
                    {post.title && (
                      <div className="space-y-2">
                         <h3 className={cn(
                           "text-xl md:text-2xl font-black uppercase italic leading-tight tracking-tighter break-words",
                           isDeclaration ? "text-accent" : "text-white"
                         )}>
                           {post.title}
                         </h3>
                         <div className="h-1 w-12 bg-accent/40 rounded-full" />
                      </div>
                    )}
                    <p className="text-sm md:text-base text-slate-300 leading-relaxed font-medium italic border-l-4 border-accent/20 pl-6 whitespace-pre-wrap break-words">
                      "{post.content}"
                    </p>
                  </div>
                ) : (
                  <p className="text-sm md:text-base text-slate-300 leading-relaxed whitespace-pre-wrap font-medium italic border-l-4 border-white/10 pl-6 break-words">
                    "{post.content}"
                  </p>
                )}

                {post.mediaId && (
                  <PostMedia mediaId={post.mediaId} type={post.mediaType} />
                )}
              </CardContent>

              <CardFooter className="px-6 md:px-10 py-6 border-t border-white/5 flex items-center gap-4 bg-white/[0.01] relative z-10">
                <Button 
                  variant="ghost" 
                  className={cn(
                    "flex-1 rounded-full h-11 px-6 font-black text-[10px] uppercase transition-all border border-white/5 shadow-xl",
                    isLiked ? "bg-accent text-primary border-accent shadow-accent/20" : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                  )}
                  onClick={() => handleLikePost(post)}
                >
                  <Heart className={cn("h-4 w-4 mr-2", isLiked && "fill-current")} /> 
                  <span className="truncate">{isLiked ? 'Liked' : 'Like'} ({post.likes?.length || 0})</span>
                </Button>
                <Button 
                  variant="ghost" 
                  className="flex-1 rounded-full h-11 px-6 font-black text-[10px] uppercase bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white transition-all border border-white/5 shadow-xl"
                  onClick={() => setSelectedPostForComments(post)}
                >
                  <MessageCircle className="h-4 w-4 mr-2" /> 
                  <span className="truncate">Comments</span>
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!editingPost} onOpenChange={(v) => !v && setEditingPost(null)}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-12 max-w-2xl shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase italic">Edit Post</DialogTitle>
            <DialogDescription className="text-slate-500">Update the content of your shared update.</DialogDescription>
          </DialogHeader>
          <div className="space-y-8 pt-6">
            <Textarea 
              className="bg-white/5 border-white/10 min-h-[200px] rounded-[2rem] text-white text-base p-8 leading-relaxed italic" 
              value={editContent} 
              onChange={e => setEditContent(e.target.value)} 
            />
            <Button onClick={handleUpdatePost} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl text-xs transition-all hover:scale-105">
              Authorize Correction
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedPostForComments} onOpenChange={(v) => !v && setSelectedPostForComments(null)}>
        <DialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-none p-10 max-w-2xl h-[85vh] flex flex-col overflow-hidden shadow-2xl">
          <DialogHeader className="shrink-0 mb-8 text-center">
            <div className="flex items-center justify-center gap-3 text-primary font-black uppercase text-[10px] tracking-[0.4em] mb-4">
              <MessageCircle className="h-5 w-5" /> Comments
            </div>
            <DialogTitle className="text-2xl font-black uppercase italic leading-none tracking-tighter">Reflections</DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-hidden flex flex-col">
            <ScrollArea className="flex-1 pr-4 mb-8">
              <div className="space-y-10">
                <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/5 italic text-slate-300 text-base leading-relaxed shadow-inner">
                  "{selectedPostForComments?.content}"
                </div>
                <div className="h-px bg-white/10 w-full" />
                <PostComments 
                  postId={selectedPostForComments?.id} 
                  authorId={selectedPostForComments?.userId}
                />
              </div>
            </ScrollArea>
          </div>
          
          <Button onClick={() => setSelectedPostForComments(null)} className="w-full h-16 bg-white text-black rounded-full font-black uppercase text-xs shrink-0 shadow-2xl hover:scale-[1.02] transition-all">
            Close Feed
          </Button>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!postToDelete} onOpenChange={(v) => !v && setPostToDelete(null)}>
        <AlertDialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-white/10 p-12 shadow-2xl max-w-md">
          <AlertDialogHeader>
            <div className="h-20 w-20 rounded-[2rem] bg-red-600/10 flex items-center justify-center mx-auto mb-8 border border-red-600/20">
              <Trash2 className="h-10 w-10 text-red-600" />
            </div>
            <AlertDialogTitle className="text-2xl font-black uppercase italic leading-none text-center tracking-tighter">Remove Update?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-500 text-sm font-medium italic pt-4 text-center leading-relaxed">
              "This action will permanently remove this update from the network."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-10 flex flex-col sm:flex-row gap-4">
            <AlertDialogCancel className="bg-white/5 border-none rounded-full h-16 flex-1 px-8 text-slate-400 font-black uppercase text-[10px] tracking-widest">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePost} className="bg-red-600 hover:bg-red-700 text-white rounded-full h-16 flex-1 px-10 font-black uppercase text-[10px] tracking-widest shadow-xl shadow-red-600/20">Confirm Removal</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
