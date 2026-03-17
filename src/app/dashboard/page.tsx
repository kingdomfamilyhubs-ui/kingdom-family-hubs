
"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Heart, 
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
  ArrowRight,
  Users,
  BookOpen,
  Crown,
  Zap,
  Clock,
  Share2,
  MessageSquare
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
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
import { useResponsive } from "@/hooks/use-responsive";
import { cn } from "@/lib/utils";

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
    <div className="space-y-4 mb-10 px-2">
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
              <div className="flex items-center gap-5 min-w-0 w-full flex-1">
                <div className="h-16 w-16 rounded-[1.5rem] bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center relative shrink-0">
                  <Video className="h-8 w-8 text-white" />
                  <div className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full border-2 border-primary animate-ping" />
                </div>
                <div className="space-y-1 min-w-0 flex-1">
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
                className="w-full md:w-auto h-14 px-8 bg-white text-primary font-black uppercase text-[10px] rounded-2xl shadow-2xl hover:bg-slate-100 shrink-0"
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
  const { isMobile } = useResponsive();
  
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

    if (!isVideo && !isImage) return;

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
    const postData = {
      userId: user.uid,
      author: profile?.fullName || user?.displayName || "Citizen",
      role: profile?.roleId || "Member",
      avatar: profile?.photoURL || user?.photoURL || "",
      content: newPostContent,
      createdAt: serverTimestamp(),
      mediaUrl: attachedMedia?.type === 'IMAGE' ? attachedMedia.url : null,
      videoUrl: attachedMedia?.type === 'VIDEO' ? attachedMedia.url : null,
      verifiedBy: [],
      briefs: []
    };

    addDocumentNonBlocking(collection(firestore, "posts"), postData);
    setNewPostContent("");
    setAttachedMedia(null);
    setIsSubmitting(false);
    toast({ title: "Signal Dispatched" });
  };

  const handleUpdatePost = () => {
    if (!editingPostId) return;
    updateDocumentNonBlocking(doc(firestore, "posts", editingPostId), { content: editingContent });
    setEditingPostId(null);
    toast({ title: "Intelligence Updated" });
  };

  const handleDeletePost = () => {
    if (!postToDelete) return;
    deleteDocumentNonBlocking(doc(firestore, "posts", postToDelete));
    setPostToDelete(null);
    toast({ title: "Signal Terminated" });
  };

  const currentDisplayName = profile?.fullName || user?.displayName || "Citizen";
  const currentPhoto = profile?.photoURL || user?.photoURL || "";

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden">
      <header className="flex flex-col gap-2 px-2">
        <div className="flex items-center gap-2 text-primary font-black tracking-[0.2em] text-[10px] uppercase">
          <ShieldCheck className="h-3 w-3" />
          Global Mission Grid
        </div>
        <h2 className={cn("font-black italic uppercase leading-none text-slate-900", isMobile ? "text-3xl" : "text-4xl")}>Citizen Feed</h2>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-2 mb-10">
        <Card className="rounded-[2.5rem] border-none bg-white shadow-2xl hover:scale-[1.02] transition-all cursor-pointer group overflow-hidden relative border border-slate-100 min-h-[180px] flex flex-col justify-end p-8" onClick={() => router.push('/dashboard/academy')}>
          <div className="absolute top-0 right-0 p-8 opacity-5"><BookOpen className="h-32 w-32" /></div>
          <div className="space-y-2 relative z-10 min-w-0">
            <h4 className={cn("font-black uppercase italic text-slate-900 leading-none truncate", isMobile ? "text-xl" : "text-2xl")}>Bible Institute</h4>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest leading-none truncate">Protocols & Equipment</p>
            <div className="pt-4 flex items-center gap-2 text-primary font-black uppercase text-[9px]">
              Access Institute <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </Card>

        <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-2xl hover:scale-[1.02] transition-all cursor-pointer group overflow-hidden relative min-h-[180px] flex flex-col justify-end p-8" onClick={() => router.push('/dashboard/mentorship')}>
          <div className="absolute top-0 right-0 p-8 opacity-5"><Crown className="h-32 w-32 text-primary" /></div>
          <div className="space-y-2 relative z-10 min-w-0">
            <h4 className={cn("font-black uppercase italic text-white leading-none truncate", isMobile ? "text-xl" : "text-2xl")}>Mantle Alignment</h4>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest leading-none truncate">Mentorship & Oversight</p>
            <div className="pt-4 flex items-center gap-2 text-primary font-black uppercase text-[9px]">
              Synchronize Mantle <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </Card>
      </div>

      <LiveHubSignals />

      <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-2xl mx-2 mb-10 overflow-hidden">
        <CardContent className="p-6 md:p-8">
          <div className="flex gap-4">
            <Avatar className="h-12 w-12 shrink-0"><AvatarImage src={currentPhoto} /><AvatarFallback>{currentDisplayName[0]}</AvatarFallback></Avatar>
            <div className="flex-1 space-y-4 min-w-0">
              <Textarea 
                placeholder="Dispatch tactical report..." 
                className="resize-none min-h-[100px] bg-white/5 border-none focus-visible:ring-0 text-base text-white rounded-2xl p-4"
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
              />
              <div className="flex justify-between items-center pt-4 border-t border-white/10">
                <input type="file" ref={fileInputRef} onChange={handleFileAttach} className="hidden" accept="image/*,video/*" />
                <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white rounded-full px-4 font-bold uppercase text-[9px]" onClick={() => fileInputRef.current?.click()}>
                  <ImageIcon className="h-3.5 w-3.5 mr-2" /> Media
                </Button>
                <Button onClick={submitPost} disabled={isSubmitting || !newPostContent.trim()} className="bg-white text-black px-8 rounded-full font-black uppercase text-[10px] h-12 shadow-xl shadow-white/5">
                  {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Send className="h-3.5 w-3.5 mr-2" /> Dispatch</>}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-8 px-2">
        {postsLoading ? (
          <div className="flex flex-col items-center justify-center py-20"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>
        ) : (posts || []).map((post) => (
          <Card key={post.id} className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white overflow-hidden shadow-2xl group">
            <CardHeader className="flex flex-row items-center gap-4 p-6 sm:p-8 pb-2">
              <Avatar className="h-12 w-12 ring-2 ring-white/10 shrink-0"><AvatarImage src={post.avatar} /><AvatarFallback>{post.author?.[0]}</AvatarFallback></Avatar>
              <div className="flex flex-col min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap min-w-0">
                  <span className="font-black text-lg uppercase italic truncate max-w-[180px]">{post.author}</span>
                  <Badge className="text-[8px] font-black uppercase bg-primary text-white border-none px-2 py-0.5 shrink-0">{post.role}</Badge>
                </div>
                <div className="flex items-center gap-2 mt-1 text-slate-500 font-black text-[9px] uppercase">
                  <Clock className="h-3 w-3" /> {formatSignalDate(post.createdAt)}
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="text-slate-500 hover:text-white rounded-full"><MoreVertical className="h-5 w-5" /></Button></DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-[#0b0e14] text-white border-white/10 rounded-2xl p-2">
                  <DropdownMenuItem onClick={() => setPostToDelete(post.id)} className="text-red-500 focus:bg-red-500/10 cursor-pointer rounded-xl h-11 font-bold text-xs gap-3">
                    <Trash2 className="h-4 w-4" /> Terminate Signal
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent className="px-6 sm:px-8 py-6">
              <p className="text-base md:text-lg text-slate-300 leading-relaxed whitespace-pre-wrap font-medium break-words italic">"{post.content}"</p>
              {post.mediaUrl && <img src={post.mediaUrl} alt="Intel" className="mt-8 rounded-3xl w-full object-cover shadow-inner" />}
            </CardContent>
            <CardFooter className="px-6 sm:px-8 py-8 border-t border-white/5 flex gap-4">
              <Button variant="ghost" size="sm" className="rounded-full h-12 px-5 font-black text-[10px] uppercase bg-white/5 text-slate-400 hover:text-white">
                <Heart className="h-4 w-4 mr-2" /> Verify
              </Button>
              <Button variant="ghost" size="sm" className="rounded-full h-12 px-5 font-black text-[10px] uppercase bg-white/5 text-slate-400 hover:text-white">
                <MessageSquare className="h-4 w-4 mr-2" /> Brief
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <AlertDialog open={!!postToDelete} onOpenChange={() => setPostToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-3xl font-black uppercase italic">Terminate Signal?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-base font-medium italic pt-2">
              "This action is definitive and cannot be rescinded."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-6">
            <AlertDialogCancel className="bg-white/5 border-none rounded-full h-14 px-8 text-slate-400 font-black uppercase text-[10px]">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePost} className="bg-red-600 hover:bg-red-700 text-white rounded-full h-14 px-10 font-black uppercase text-[10px]">Terminate</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
