
"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Heart, 
  MessageSquare, 
  Share2, 
  ImageIcon, 
  Send, 
  ShieldCheck, 
  Shield, 
  X, 
  Loader2, 
  MessageCircle, 
  Edit3, 
  Trash2,
  MoreVertical,
  Radio,
  Video,
  ChevronRight,
  Users,
  BookOpen,
  Crown,
  Zap,
  Target,
  Tv
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection, addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { 
  collection, 
  doc, 
  query, 
  orderBy, 
  serverTimestamp, 
  arrayUnion, 
  arrayRemove,
  where
} from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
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

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com"];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

const formatSignalDate = (date: any) => {
  if (!date) return "Dispatching...";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Active Signal";
    return d.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  } catch (e) {
    return "Active Signal";
  }
};

function LiveHubSignals() {
  const firestore = useFirestore();
  const router = useRouter();
  
  const liveHubsQuery = useMemoFirebase(() => 
    query(collection(firestore, "hubs"), where("isLive", "==", true)),
    [firestore]
  );
  const { data: liveHubs } = useCollection(liveHubsQuery);

  if (!liveHubs || liveHubs.length === 0) return null;

  return (
    <div className="space-y-4 mb-10">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.2em] text-[10px]">
          <Radio className="h-3 w-3 animate-pulse" />
          Active Hub Signals
        </div>
        <Badge className="bg-red-600 text-white text-[8px] font-black uppercase animate-pulse border-none">Live Grid</Badge>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        {liveHubs.map((hub) => (
          <Card key={hub.id} className="rounded-[2rem] border-none bg-primary text-white shadow-xl overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Radio className="h-20 w-20" />
            </div>
            <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
              <div className="flex items-center gap-5 min-w-0">
                <div className="h-16 w-16 rounded-[1.5rem] bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center relative shrink-0">
                  <Video className="h-8 w-8 text-white" />
                  <div className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full border-2 border-primary animate-ping" />
                </div>
                <div className="space-y-1 min-w-0">
                  <h4 className="text-xl font-black uppercase italic leading-none truncate">{hub.name}</h4>
                  <div className="flex items-center gap-3 text-[10px] font-bold text-white/60 uppercase truncate">
                    <span className="flex items-center gap-1 shrink-0"><Users className="h-3 w-3" /> {hub.membersCount || 1}</span>
                    <span>•</span>
                    <span className="truncate">{hub.city} Sector</span>
                  </div>
                </div>
              </div>
              <Button 
                onClick={() => router.push(`/dashboard/meetings/${hub.onlineMeetingId || hub.id}?title=${encodeURIComponent(hub.name + ' Briefing')}`, { scroll: false })}
                className="w-full md:w-auto h-14 px-8 bg-white text-primary font-black uppercase text-[10px] rounded-2xl shadow-2xl hover:bg-slate-100"
              >
                Join Briefing
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function CommunityFeed() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  
  const [newPostContent, setNewPostContent] = useState("");
  const [attachedMedia, setAttachedMedia] = useState<{ url: string, type: 'IMAGE' | 'VIDEO' } | null>(null);
  const [activeBriefingId, setActiveBriefingId] = useState<string | null>(null);
  const [briefingText, setBriefingText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [postToDelete, setPostToDelete] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber) || checkIsAdmin(profile?.email, profile?.phoneNumber);

  const postsQuery = useMemoFirebase(() => 
    query(collection(firestore, "posts"), orderBy("createdAt", "desc")), 
    [firestore]
  );
  const { data: posts, isLoading: postsLoading } = useCollection(postsQuery);

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');

    if (!isVideo && !isImage) {
      toast({ variant: "destructive", title: "Format Error", description: "Only images and videos are supported." });
      return;
    }

    if (file.size > 800000) {
      toast({ 
        variant: "destructive", 
        title: "Signal Overload", 
        description: "Media exceeds tactical limit (800KB). Please compress for secure dispatch." 
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setAttachedMedia({
        url: event.target?.result as string,
        type: isVideo ? 'VIDEO' : 'IMAGE'
      });
    };
    reader.readAsDataURL(file);
  };

  const submitPost = () => {
    if (!newPostContent.trim() && !attachedMedia) return;
    if (!user) return;

    setIsSubmitting(true);
    const authorName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";
    const authorPhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`;
    
    const postData = {
      userId: user.uid,
      author: authorName,
      role: profile?.roleId || (isAdmin ? "High Command" : "Citizen"),
      avatar: authorPhoto,
      content: newPostContent,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      mediaUrl: attachedMedia?.type === 'IMAGE' ? attachedMedia.url : null,
      videoUrl: attachedMedia?.type === 'VIDEO' ? attachedMedia.url : null,
      verifiedBy: [],
      briefs: []
    };

    addDocumentNonBlocking(collection(firestore, "posts"), postData);
    
    setNewPostContent("");
    setAttachedMedia(null);
    setIsSubmitting(false);
    toast({ title: "Intelligence Dispatched" });
  };

  const handleUpdatePost = () => {
    if (!editingPostId || !editingContent.trim()) return;
    const postRef = doc(firestore, "posts", editingPostId);
    
    updateDocumentNonBlocking(postRef, {
      content: editingContent,
      updatedAt: serverTimestamp()
    });

    setEditingPostId(null);
    toast({ title: "Intelligence Corrected" });
  };

  const handleDeletePost = () => {
    if (!postToDelete) return;
    deleteDocumentNonBlocking(doc(firestore, "posts", postToDelete));
    setPostToDelete(null);
    toast({ title: "Signal Terminated" });
  };

  const handleVerifyPost = (postId: string, verifiedBy: string[]) => {
    if (!user) return;
    const isVerified = (verifiedBy || []).includes(user.uid);
    const postRef = doc(firestore, "posts", postId);
    
    updateDocumentNonBlocking(postRef, {
      verifiedBy: isVerified ? arrayRemove(user.uid) : arrayUnion(user.uid)
    });

    toast({ title: isVerified ? "Signal Rescinded" : "Intel Verified" });
  };

  const handleAddBriefing = (postId: string) => {
    if (!user || !briefingText.trim()) return;
    const postRef = doc(firestore, "posts", postId);
    const authorName = profile?.fullName || user?.displayName || "Citizen";

    updateDocumentNonBlocking(postRef, {
      briefs: arrayUnion({
        userId: user.uid,
        author: authorName,
        text: briefingText,
        createdAt: new Date().toISOString()
      })
    });

    setBriefingText("");
    setActiveBriefingId(null);
    toast({ title: "Briefing Added" });
  };

  const currentDisplayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";
  const currentPhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`;

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden">
      <header className="flex flex-col gap-2 px-2">
        <div className="flex items-center gap-2 text-primary font-black tracking-[0.2em] text-[10px] uppercase">
          <ShieldCheck className="h-3 w-3" />
          The Network
        </div>
        <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Citizen Feed</h2>
        <p className="text-muted-foreground font-medium text-xs">Global intelligence and multi-media updates.</p>
      </header>

      {/* QUICK ACCESS MISSION SECTORS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-2 mb-6">
        <Card 
          className="rounded-[2rem] border-none bg-white shadow-xl hover:bg-slate-50 transition-all cursor-pointer group overflow-hidden border border-slate-100"
          onClick={() => router.push('/dashboard/academy')}
        >
          <CardContent className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform shrink-0">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-black uppercase italic text-slate-900 leading-none">School of Ministry</h4>
                <p className="text-slate-400 text-[9px] font-bold uppercase mt-1">Bible Institute Protocols</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-200" />
          </CardContent>
        </Card>

        <Card 
          className="rounded-[2rem] border-none bg-white shadow-xl hover:bg-slate-50 transition-all cursor-pointer group overflow-hidden border border-slate-100"
          onClick={() => router.push('/dashboard/mentorship')}
        >
          <CardContent className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform shrink-0">
                <Crown className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-black uppercase italic text-slate-900 leading-none">Mantle Alignment</h4>
                <p className="text-slate-400 text-[9px] font-bold uppercase mt-1">Five-Fold Mentorship</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-200" />
          </CardContent>
        </Card>

        <a href="https://royallifetelevision.online.church/" target="_blank" rel="noopener noreferrer" className="block">
          <Card 
            className="rounded-[2rem] border-none bg-primary text-white shadow-xl hover:bg-primary/90 transition-all cursor-pointer group overflow-hidden"
          >
            <CardContent className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center text-white group-hover:scale-110 transition-transform shrink-0">
                  <Tv className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-black uppercase italic leading-none">Royal Life TV</h4>
                  <p className="text-white/60 text-[9px] font-bold uppercase mt-1">Live Global Signal</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-white/40" />
            </CardContent>
          </Card>
        </a>
      </div>

      <LiveHubSignals />

      <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white overflow-hidden shadow-2xl relative mx-2">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
          <Shield className="h-48 w-48" />
        </div>
        <CardContent className="p-6 md:p-8 relative z-10">
          <div className="flex gap-4">
            <Avatar className="h-12 w-12 ring-2 ring-primary/20 shrink-0">
              <AvatarImage src={currentPhoto} className="object-cover" />
              <AvatarFallback className="bg-primary">{currentDisplayName[0]?.toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-4 min-w-0">
              <Textarea 
                placeholder="Share tactical report (Max 800KB)..." 
                className="resize-none min-h-[100px] bg-white/5 border-none focus-visible:ring-0 text-base placeholder:text-slate-500 text-white rounded-2xl p-4"
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
              />
              
              {attachedMedia && (
                <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-video bg-black/20">
                  {attachedMedia.type === 'IMAGE' ? (
                    <img src={attachedMedia.url} className="w-full h-full object-cover" alt="Preview" />
                  ) : (
                    <video src={attachedMedia.url} className="w-full h-full object-cover" controls />
                  )}
                  <button onClick={() => setAttachedMedia(null)} className="absolute top-3 right-3 p-1.5 bg-black/60 rounded-full z-20">
                    <X className="h-3.5 w-3.5 text-white" />
                  </button>
                </div>
              )}

              <div className="flex justify-between items-center pt-4 border-t border-white/10">
                <input type="file" ref={fileInputRef} onChange={handleFileAttach} className="hidden" accept="image/*,video/*" />
                <div className="flex gap-2">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-slate-400 hover:text-white rounded-full px-4 font-bold uppercase text-[9px]"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <ImageIcon className="h-3.5 w-3.5 mr-2" /> Media
                  </Button>
                </div>
                <Button onClick={submitPost} disabled={isSubmitting || (!newPostContent.trim() && !attachedMedia)} className="bg-white text-black px-6 rounded-full font-black uppercase text-[10px] h-11">
                  {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Send className="h-3.5 w-3.5 mr-2" /> Dispatch</>}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6 px-2">
        {postsLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase text-slate-500 mt-4">Scanning Grid...</p>
          </div>
        ) : (posts || []).map((post) => {
          const isVerified = (post.verifiedBy || []).includes(user?.uid);
          const isOwner = user?.uid === post.userId;
          const canManage = isOwner || isAdmin;

          return (
            <Card key={post.id} className="rounded-[2rem] border-none bg-[#0b0e14] text-white overflow-hidden shadow-2xl">
              <CardHeader className="flex flex-row items-center gap-4 p-6 pb-2">
                <Avatar className="h-12 w-12 ring-2 ring-white/10 shrink-0">
                  <AvatarImage src={post.avatar} className="object-cover" />
                  <AvatarFallback className="bg-primary">{post.author?.[0] || '?'}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-black text-lg uppercase italic truncate max-w-[150px]">{post.author}</span>
                    <Badge className="text-[8px] font-black uppercase tracking-widest bg-primary text-white border-none px-2 py-0.5 shrink-0">{post.role}</Badge>
                  </div>
                  <span className="text-[9px] font-black text-slate-500 uppercase mt-1">{formatSignalDate(post.createdAt)}</span>
                </div>
                
                {canManage && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-slate-500 hover:text-white rounded-full">
                        <MoreVertical className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 bg-[#0b0e14] border-white/10 text-white rounded-2xl p-2 shadow-2xl">
                      {isOwner && (
                        <DropdownMenuItem onClick={() => { setEditingPostId(post.id); setEditingContent(post.content); }} className="focus:bg-white/10 cursor-pointer rounded-xl h-10 font-bold text-xs gap-3">
                          <Edit3 className="h-4 w-4 text-primary" /> Edit Report
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => setPostToDelete(post.id)} className="text-red-500 focus:bg-red-500/10 cursor-pointer rounded-xl h-10 font-bold text-xs gap-3">
                        <Trash2 className="h-4 w-4" /> Terminate Signal
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </CardHeader>

              <CardContent className="px-6 py-4">
                {editingPostId === post.id ? (
                  <div className="space-y-4 animate-in slide-in-from-top-2">
                    <Textarea 
                      className="bg-white/5 border-white/10 text-white rounded-xl min-h-[100px]"
                      value={editingContent}
                      onChange={(e) => setEditingContent(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button onClick={handleUpdatePost} className="bg-primary text-white text-[10px] h-9 px-4 rounded-full">Sync Changes</Button>
                      <Button onClick={() => setEditingPostId(null)} variant="ghost" className="text-[10px] h-9 px-4 rounded-full text-slate-400">Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm md:text-base text-slate-300 leading-relaxed whitespace-pre-wrap font-medium break-words">
                    {post.content}
                  </p>
                )}

                {post.mediaUrl && (
                  <div className="mt-6 rounded-2xl overflow-hidden border border-white/5 relative bg-black/20">
                    <img src={post.mediaUrl} alt="Report content" className="w-full object-cover max-h-[500px]" />
                  </div>
                )}

                {post.videoUrl && (
                  <div className="mt-6 rounded-2xl overflow-hidden border border-white/5 relative bg-black/20 aspect-video">
                    <video src={post.videoUrl} className="w-full h-full object-cover" controls />
                  </div>
                )}

                {(post.briefs || []).length > 0 && (
                  <div className="mt-6 space-y-3 pt-6 border-t border-white/5">
                    {post.briefs.map((brief: any, bIdx: number) => (
                      <div key={bIdx} className="bg-white/5 p-4 rounded-2xl space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-black text-primary uppercase">{brief.author}</span>
                          <span className="text-[8px] text-slate-500 font-bold">
                            {formatSignalDate(brief.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 font-medium break-words">{brief.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>

              <CardFooter className="px-6 py-6 border-t border-white/5 flex flex-col gap-4">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleVerifyPost(post.id, post.verifiedBy || [])}
                      className={`rounded-full h-10 px-4 font-black text-[9px] uppercase ${isVerified ? 'bg-primary text-white' : 'text-slate-400 hover:bg-white/5'}`}
                    >
                      <Heart className={`h-4 w-4 mr-2 ${isVerified ? 'fill-white' : ''}`} />
                      {(post.verifiedBy || []).length} Verify
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setActiveBriefingId(activeBriefingId === post.id ? null : post.id)}
                      className={`text-slate-400 hover:bg-white/5 rounded-full h-10 px-4 font-black text-[9px] uppercase ${activeBriefingId === post.id ? 'bg-white/10 text-white' : ''}`}
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      {(post.briefs || []).length} Brief
                    </Button>
                  </div>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white rounded-full h-10 w-10">
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 rounded-2xl bg-[#0b0e14] text-white border-white/10 p-2 shadow-2xl">
                      <DropdownMenuLabel className="text-[10px] font-black uppercase text-slate-500 px-3 py-3">Broadcast Intel</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => router.push('/dashboard/communications')} className="rounded-xl h-11 font-bold text-xs gap-3 focus:bg-white/10 cursor-pointer">
                        <Send className="h-4 w-4 text-primary" /> Send to Inbox
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-white/5 mx-2" />
                      <DropdownMenuItem onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(post.content + '\n\nShared via Kingdom Hub')}`, '_blank')} className="rounded-xl h-11 font-bold text-xs gap-3 focus:bg-white/10 cursor-pointer">
                        <MessageCircle className="h-4 w-4 text-emerald-500" /> WhatsApp
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {activeBriefingId === post.id && (
                  <div className="w-full flex gap-2 animate-in slide-in-from-top-2">
                    <Input 
                      placeholder="Add briefing..." 
                      className="h-11 rounded-xl bg-white/5 border-none text-white text-xs"
                      value={briefingText}
                      onChange={(e) => setBriefingText(e.target.value)}
                    />
                    <Button size="icon" className="h-11 w-11 rounded-xl bg-primary" onClick={() => handleAddBriefing(post.id)}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <AlertDialog open={!!postToDelete} onOpenChange={(open) => !open && setPostToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-black uppercase italic">Terminate Signal?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              This will permanently remove this intelligence report from the grid. This action cannot be rescinded.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-white/5 border-none rounded-full text-slate-400 hover:bg-white/10 hover:text-white">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePost} className="bg-red-600 hover:bg-red-700 text-white rounded-full">Terminate Protocol</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
