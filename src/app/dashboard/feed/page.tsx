
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Heart, 
  Send, 
  Shield, 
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
  CheckCircle2,
  Quote as QuoteIcon,
  BookOpen,
  Megaphone,
  Flame,
  Zap,
  Radio,
  Gavel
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useResponsive } from "@/hooks/use-responsive";
import { cn } from "@/lib/utils";

const formatDate = (date: any) => {
  if (!date) return "Just now";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Just now";
    return d.toLocaleString('en-US', { 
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

function PostComments({ postId, authorId, postContent }: { postId?: string, authorId?: string, postContent?: string }) {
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
        userName: user.displayName || "Citizen",
        text: newComment,
        createdAt: serverTimestamp()
      });

      // Notify Author
      if (authorId && authorId !== user.uid) {
        sendNotification(firestore, authorId, {
          title: "New Reflection",
          message: `${user.displayName || 'A member'} shared a reflection on your post.`,
          type: "MESSAGE"
        });
      }

      setNewMessage("");
    } catch (e) {
      toast({ variant: "destructive", title: "Failed to post comment" });
    }
  };

  return (
    <div className="flex flex-col h-[400px] gap-4">
      <ScrollArea className="flex-1 pr-4">
        <div className="space-y-4">
          {(!comments || comments.length === 0) ? (
            <div className="text-center py-10 opacity-30">
              <MessageCircle className="h-8 w-8 mx-auto mb-2" />
              <p className="text-[10px] font-black uppercase">No reflections shared yet</p>
            </div>
          ) : comments.map((c) => (
            <div key={c.id} className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] font-black uppercase text-primary">{c.userName}</span>
                <span className="text-[8px] text-slate-500">{formatMsgTime(c.createdAt)}</span>
              </div>
              <p className="text-xs text-slate-300 font-medium italic leading-relaxed">"{c.text}"</p>
            </div>
          ))}
        </div>
      </ScrollArea>
      <form onSubmit={handlePostComment} className="relative mt-2">
        <Input 
          placeholder="Share your reflection..." 
          className="h-11 rounded-xl bg-white/5 border-white/10 text-white text-xs pr-12" 
          value={newComment}
          onChange={e => setNewMessage(e.target.value)}
        />
        <Button type="submit" size="icon" disabled={!newComment.trim()} className="absolute right-1 top-1 h-9 w-9 rounded-lg bg-primary">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}

export default function CommunityFeed() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const { isMobile } = useResponsive();
  
  const [newPostContent, setNewPostContent] = useState("");
  const [postType, setPostType] = useState<"NORMAL" | "QUOTE" | "TEACHING" | "NEWS" | "DECLARATION">("NORMAL");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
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

  const isAdmin = ["High Command", "Coordinator", "Secretary"].includes(profile?.roleId || "");

  const submitPost = () => {
    if (!newPostContent.trim()) return;
    if (!user) return;

    setIsSubmitting(true);
    const postData = {
      userId: user.uid,
      author: profile?.fullName || user?.displayName || "Member",
      role: profile?.roleId || "Member",
      avatar: profile?.photoURL || user?.photoURL || "",
      content: newPostContent,
      createdAt: serverTimestamp(),
      likes: [],
      verifiedBy: [],
      briefs: [],
      type: postType
    };

    addDocumentNonBlocking(collection(firestore, "posts"), postData);
    
    // Notify User
    sendNotification(firestore, user.uid, {
      title: "Post Dispatched",
      message: "Your update has been shared with the community.",
      type: "SUCCESS"
    });

    setNewPostContent("");
    setPostType("NORMAL");
    setIsSubmitting(false);
    toast({ title: "Post Shared" });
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
          title: "Post Liked",
          message: `${user.displayName || 'A member'} appreciated your update.`,
          type: "SUCCESS"
        });
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Operation failed" });
    }
  };

  const handleUpdatePost = async () => {
    if (!editingPost || !editContent.trim()) return;
    setIsSubmitting(true);
    try {
      await updateDoc(doc(firestore, "posts", editingPost.id), {
        content: editContent,
        updatedAt: serverTimestamp()
      });
      toast({ title: "Post Updated" });
      setEditingPost(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Update Failed" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePost = () => {
    if (!postToDelete) return;
    deleteDocumentNonBlocking(doc(firestore, "posts", postToDelete));
    setPostToDelete(null);
    toast({ title: "Post Deleted" });
  };

  const currentDisplayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Member";
  const currentPhoto = profile?.photoURL || user?.photoURL || "";

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-20">
      <header className="flex flex-col gap-6 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.push('/dashboard')} className="rounded-full h-11 px-6 text-[11px] font-black uppercase bg-slate-50 border border-slate-100">
            <ChevronLeft className="h-4 w-4 mr-2" /> Back to Dashboard
          </Button>
          <div className="flex items-center gap-2 text-primary font-black tracking-[0.2em] text-[11px] uppercase">
            <Sparkles className="h-4 w-4" />
            Community Updates
          </div>
        </div>
        <h2 className={cn("font-black italic uppercase leading-none text-slate-900", isMobile ? "text-4xl" : "text-6xl")}>
          Community Feed
        </h2>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">Connect with fellow members and see the latest updates from the church.</p>
      </header>

      <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden mx-2 border border-white/5 animate-in fade-in slide-in-from-top-4 duration-700">
        <CardContent className="p-8 md:p-12">
          <div className="flex flex-col md:flex-row gap-6">
            <Avatar className="h-14 w-14 shrink-0 ring-2 ring-primary/20"><AvatarImage src={currentPhoto} /><AvatarFallback>{currentDisplayName[0]}</AvatarFallback></Avatar>
            <div className="flex-1 space-y-6 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">New Dispatch</span>
                {isAdmin && (
                  <Tabs value={postType} onValueChange={(v: any) => setPostType(v)} className="w-full sm:w-auto">
                    <TabsList className="bg-white/5 p-1 rounded-xl h-10 grid grid-cols-5 gap-1">
                      <TabsTrigger value="NORMAL" className="rounded-lg text-[8px] font-black uppercase">Standard</TabsTrigger>
                      <TabsTrigger value="QUOTE" className="rounded-lg text-[8px] font-black uppercase">Quote</TabsTrigger>
                      <TabsTrigger value="TEACHING" className="rounded-lg text-[8px] font-black uppercase">Teaching</TabsTrigger>
                      <TabsTrigger value="NEWS" className="rounded-lg text-[8px] font-black uppercase">News</TabsTrigger>
                      <TabsTrigger value="DECLARATION" className="rounded-lg text-[8px] font-black uppercase">Decree</TabsTrigger>
                    </TabsList>
                  </Tabs>
                )}
              </div>
              <Textarea 
                placeholder={postType === 'QUOTE' ? "Enter wisdom quote..." : postType === 'DECLARATION' ? "Enter prophetic declaration..." : "What's on your mind?"} 
                className={cn(
                  "resize-none min-h-[120px] bg-white/5 border-none focus-visible:ring-0 text-white rounded-2xl p-6 placeholder:text-slate-600 mt-2 transition-all",
                  postType === 'QUOTE' ? "text-2xl font-black italic text-center" : postType === 'DECLARATION' ? "text-xl font-black uppercase italic text-primary" : "text-lg"
                )}
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
              />
              <div className="flex justify-end pt-6 border-t border-white/10">
                <Button onClick={submitPost} disabled={isSubmitting || !newPostContent.trim()} className="bg-white text-black px-10 rounded-full font-black uppercase text-[11px] h-14 shadow-2xl hover:bg-slate-100 transition-transform active:scale-95 w-full md:w-auto">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Send className="h-4 w-4 mr-2" /> Dispatch Signal</>}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-8 px-2">
        {postsLoading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <Loader2 className="h-12 w-12 animate-spin text-primary opacity-30" />
            <p className="text-[10px] font-black uppercase text-slate-400 mt-4 tracking-[0.3em]">Loading Feed...</p>
          </div>
        ) : (posts || []).map((post) => {
          const isIntro = post.type === "INTRODUCTION" || post.type === "WELCOME";
          const isQuote = post.type === "QUOTE";
          const isTeaching = post.type === "TEACHING";
          const isNews = post.type === "NEWS";
          const isDeclaration = post.type === "DECLARATION";
          const isLiked = user && (post.likes || []).includes(user.uid);
          
          return (
            <Card key={post.id} className={cn(
              "rounded-[3rem] border-none bg-[#0b0e14] text-white overflow-hidden shadow-xl group border border-white/5 hover:shadow-2xl transition-all duration-500 animate-in fade-in slide-in-from-bottom-6 duration-700",
              isIntro ? "border-primary/40 ring-2 ring-primary/20 bg-gradient-to-br from-[#0b0e14] via-[#0f172a] to-[#0b0e14]" : "",
              isDeclaration ? "bg-gradient-to-br from-red-950 via-[#0b0e14] to-black border-red-900/40 ring-1 ring-red-500/20" : "",
              isQuote ? "bg-gradient-to-br from-slate-900 via-[#0b0e14] to-slate-900 border-accent/20" : ""
            )}>
              <CardHeader className="flex flex-row items-center gap-4 md:gap-6 p-6 md:p-10 pb-2">
                <Avatar className="h-12 w-12 md:h-14 md:w-14 ring-4 ring-white/5 shrink-0"><AvatarImage src={post.avatar} className="object-cover" /><AvatarFallback className="bg-primary text-white font-black">{post.author?.[0]}</AvatarFallback></Avatar>
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center gap-2 md:gap-3 flex-wrap min-w-0">
                    <span className="font-black text-lg md:text-xl uppercase italic truncate max-w-[150px] md:max-w-[300px] text-white">{post.author}</span>
                    <Badge className="text-[8px] md:text-[9px] font-black uppercase bg-primary text-white border-none px-2 md:px-3 py-0.5 md:py-1 shrink-0 rounded-full">{post.role}</Badge>
                    
                    {isIntro && (
                      <Badge className="text-[8px] md:text-[9px] font-black uppercase bg-accent text-white border-none px-2 md:px-3 py-0.5 md:py-1 shrink-0 rounded-full flex items-center gap-1 shadow-[0_0_15px_rgba(212,175,55,0.3)]">
                        <UserPlus className="h-3 w-3" /> NEW CITIZEN
                      </Badge>
                    )}
                    {isNews && (
                      <Badge className="text-[8px] md:text-[9px] font-black uppercase bg-blue-600 text-white border-none px-2 md:px-3 py-0.5 md:py-1 shrink-0 rounded-full flex items-center gap-1">
                        <Megaphone className="h-3 w-3" /> BROADCAST
                      </Badge>
                    )}
                    {isDeclaration && (
                      <Badge className="text-[8px] md:text-[9px] font-black uppercase bg-red-600 text-white border-none px-2 md:px-3 py-0.5 md:py-1 shrink-0 rounded-full flex items-center gap-1 shadow-[0_0_15px_rgba(239,68,68,0.3)]">
                        <Flame className="h-3 w-3" /> PROPHETIC DECREE
                      </Badge>
                    )}
                    {isQuote && (
                      <Badge className="text-[8px] md:text-[9px] font-black uppercase bg-accent text-white border-none px-2 md:px-3 py-0.5 md:py-1 shrink-0 rounded-full flex items-center gap-1">
                        <QuoteIcon className="h-3 w-3" /> WISDOM
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1.5 text-slate-400 font-black text-[8px] md:text-[10px] uppercase tracking-widest">
                    <Clock className="h-3 w-3 md:h-3.5 md:w-3.5 text-primary" /> {formatDate(post.createdAt)}
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-white/20 hover:text-white rounded-full h-10 w-10">
                      <MoreHorizontal className="h-6 w-6" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64 bg-[#0b0e14] text-white rounded-[1.5rem] p-2 shadow-2xl border-white/10">
                    {user?.uid === post.userId && (
                      <DropdownMenuItem onClick={() => { setEditingPost(post); setEditContent(post.content); }} className="rounded-xl h-12 font-bold text-xs gap-3 px-4 focus:bg-white/5 cursor-pointer">
                        <Edit3 className="h-4 w-4 text-primary" /> Edit Signal
                      </DropdownMenuItem>
                    )}
                    {(user?.uid === post.userId || profile?.roleId === "High Command") && (
                      <DropdownMenuItem onClick={() => setPostToDelete(post.id)} className="text-red-500 focus:bg-red-500/10 cursor-pointer rounded-xl h-12 font-bold text-xs gap-3 px-4">
                        <Trash2 className="h-4 w-4" /> Terminate Signal
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>

              <CardContent className="px-6 md:px-10 py-6 md:py-8">
                {isQuote ? (
                  <div className="relative py-8 md:py-12">
                    <QuoteIcon className="absolute top-0 left-0 h-12 w-12 text-accent/10 -translate-x-4 -translate-y-4" />
                    <p className="text-2xl md:text-4xl font-black italic text-center text-white leading-tight break-words">
                      "{post.content}"
                    </p>
                    <QuoteIcon className="absolute bottom-0 right-0 h-12 w-12 text-accent/10 translate-x-4 translate-y-4 rotate-180" />
                  </div>
                ) : isDeclaration ? (
                  <div className="space-y-4 border-l-4 border-red-600 pl-6 md:pl-10 py-4">
                    <div className="flex items-center gap-2 text-red-500 font-black uppercase text-[10px] tracking-[0.4em]">
                      <Zap className="h-4 w-4 animate-pulse" /> Established Coordinate
                    </div>
                    <p className="text-xl md:text-3xl font-black uppercase italic text-white leading-[1.1] break-words drop-shadow-lg">
                      {post.content}
                    </p>
                  </div>
                ) : isTeaching ? (
                  <div className="space-y-6">
                    <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-[0.3em]">
                      <BookOpen className="h-4 w-4" /> Doctrinal Briefing
                    </div>
                    <p className="text-base md:text-xl text-slate-300 leading-relaxed font-medium italic border-l-4 border-primary/20 pl-6 md:pl-8 break-words">
                      "{post.content}"
                    </p>
                  </div>
                ) : (
                  <p className={cn(
                    "text-base md:text-lg text-slate-300 leading-relaxed whitespace-pre-wrap font-medium italic border-l-4 border-primary/20 pl-6 md:pl-8 break-words",
                    isIntro && "text-white drop-shadow-sm"
                  )}>
                    "{post.content}"
                  </p>
                )}
              </CardContent>

              <CardFooter className="px-6 md:px-10 py-6 md:py-8 border-t border-white/5 flex gap-4 md:gap-6">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={cn(
                    "rounded-full h-10 md:h-12 px-6 md:px-8 font-black text-[9px] md:text-[11px] uppercase transition-all border border-white/5",
                    isLiked ? "bg-red-600/10 text-red-500 border-red-500/20" : "bg-white/5 text-slate-400 hover:bg-primary/10 hover:text-primary"
                  )}
                  onClick={() => handleLikePost(post)}
                >
                  <Heart className={cn("h-3.5 w-3.5 md:h-4 md:w-4 mr-2", isLiked && "fill-current")} /> {post.likes?.length || 0}
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="rounded-full h-10 md:h-12 px-6 md:px-8 font-black text-[9px] md:text-[11px] uppercase bg-white/5 text-slate-400 hover:bg-primary/10 hover:text-primary transition-all border border-white/5"
                  onClick={() => setSelectedPostForComments(post)}
                >
                  <MessageCircle className="h-3.5 w-3.5 md:h-4 md:w-4 mr-2" /> Reflect
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* EDIT DIALOG */}
      <Dialog open={!!editingPost} onOpenChange={() => setEditingPost(null)}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase italic">Edit Signal</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 pt-4">
            <Textarea 
              className="bg-white/5 border-white/10 min-h-[150px] rounded-2xl text-white text-sm" 
              value={editContent} 
              onChange={e => setEditContent(e.target.value)} 
            />
            <Button onClick={handleUpdatePost} disabled={isSubmitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* COMMENT TERMINAL */}
      <Dialog open={!!selectedPostForComments} onOpenChange={(v) => !v && setSelectedPostForComments(null)}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-2xl h-[80vh] flex flex-col overflow-hidden shadow-2xl">
          <DialogHeader className="shrink-0 mb-6">
            <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] tracking-widest mb-2">
              <MessageCircle className="h-4 w-4" /> Post Reflections
            </div>
            <DialogTitle className="text-2xl font-black uppercase italic leading-none">Community Sync</DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="flex-1 pr-4 mb-6">
            <div className="space-y-8">
              <div className="p-6 rounded-3xl bg-white/5 border border-white/5 italic text-slate-300 text-sm leading-relaxed">
                "{selectedPostForComments?.content}"
              </div>
              <div className="h-px bg-white/5 w-full" />
              <PostComments 
                postId={selectedPostForComments?.id} 
                authorId={selectedPostForComments?.userId}
                postContent={selectedPostForComments?.content}
              />
            </div>
          </ScrollArea>
          
          <Button onClick={() => setSelectedPostForComments(null)} className="w-full h-14 bg-white text-black rounded-full font-black uppercase text-[10px] shrink-0">
            Acknowledge Signals
          </Button>
        </DialogContent>
      </Dialog>

      {/* DELETE ALERT */}
      <AlertDialog open={!!postToDelete} onOpenChange={() => setPostToDelete(null)}>
        <AlertDialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-white/10 p-10 md:p-12 shadow-2xl max-w-[90vw]">
          <AlertDialogHeader>
            <div className="h-16 w-16 md:h-20 md:w-20 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6">
              <Trash2 className="h-8 w-8 md:h-10 md:w-10 text-red-500" />
            </div>
            <AlertDialogTitle className="text-2xl md:text-3xl font-black uppercase italic leading-none text-center">Terminate Signal?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-sm md:text-base font-medium italic pt-4 text-center leading-relaxed">
              "This action will permanently remove this post from the global feed. This cannot be undone."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-8 md:pt-10 flex flex-col sm:flex-row gap-4">
            <AlertDialogCancel className="bg-white/5 border-none rounded-full h-14 md:h-16 flex-1 px-8 text-slate-400 font-black uppercase text-[10px] md:text-[11px] tracking-widest">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePost} className="bg-red-600 hover:bg-red-700 text-white rounded-full h-14 md:h-16 flex-1 px-10 font-black uppercase text-[10px] md:text-[11px] tracking-widest shadow-xl shadow-red-600/20">Terminate</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
