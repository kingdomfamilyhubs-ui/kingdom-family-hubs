"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Heart, 
  Plus, 
  Users, 
  Clock, 
  CheckCircle2, 
  Shield, 
  Loader2, 
  Radio, 
  Video, 
  ChevronRight, 
  Flame, 
  Swords, 
  Gavel, 
  Zap,
  MoreHorizontal,
  Trash2,
  Edit3,
  Filter,
  MessageCircle,
  Send,
  X,
  Star,
  ImageIcon,
  Camera,
  Download
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, addDoc, updateDoc, arrayUnion, arrayRemove, where } from "firebase/firestore";
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { sendNotification } from "@/lib/notifications";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { storeMedia, useResolvedMedia, getMediaUrl } from "@/lib/media-vault";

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

function PrayerMedia({ mediaId }: { mediaId?: string }) {
  const url = useResolvedMedia(mediaId);

  if (!mediaId || !url) return null;

  return (
    <div className="rounded-2xl overflow-hidden mt-6 border border-white/5 shadow-xl relative group w-full h-auto bg-black">
      <img src={url} className="w-full h-auto block" alt="Prayer Evidence" />
    </div>
  );
}

function DailyPrayerMeeting({ tribe }: { tribe?: string }) {
  const router = useRouter();
  const MEETING_ID = "PRAYER-WALL-DAILY";

  const handleJoin = (type: 'PRAYER' | 'COURTS') => {
    const title = type === 'PRAYER' ? 'Prayer Meeting' : 'Prayer Session';
    router.push(`/dashboard/meetings/${MEETING_ID}?title=${encodeURIComponent(title)}`, { scroll: false });
  };

  return (
    <Card className="rounded-[2.5rem] border-none bg-red-950 text-white shadow-2xl overflow-hidden relative group mb-10 border-2 border-red-900/50 mx-2">
      <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
        <Flame className="h-48 w-48 animate-pulse" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-br from-red-950 via-[#0b0e14] to-black opacity-90" />
      
      <CardContent className="p-6 md:p-12 relative z-10 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 min-w-0 flex-1">
            <div className="flex items-center gap-3">
              <div className="h-3 w-3 bg-red-500 rounded-full animate-ping shrink-0" />
              <Badge className="bg-red-600 text-white border-none font-black text-[10px] uppercase tracking-[0.3em] px-4 py-1.5 rounded-full shrink-0">
                Daily Prayer Meeting
              </Badge>
            </div>
            <h2 className="text-4xl md:text-6xl font-black uppercase italic leading-[0.85] break-words">Join Our <br /> Prayer Line</h2>
            <p className="text-red-200/60 text-sm md:text-base font-medium max-w-xl leading-relaxed italic break-words">
              "Connect with the community daily for prayer and worship. Join the call to pray together."
            </p>
          </div>

          <div className="flex flex-col items-center lg:items-end gap-4 bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-[2rem] min-w-[240px] w-full lg:w-auto">
            <div className="text-center lg:text-right space-y-1 min-w-0 w-full">
              <span className="text-[10px] font-black uppercase text-red-500 tracking-widest">Active Group</span>
              <p className="text-2xl font-black uppercase italic truncate">{tribe || "GLOBAL"}</p>
            </div>
            <div className="h-px w-full bg-white/10" />
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-red-500" />
              <span className="text-[10px] font-black uppercase tracking-widest">Join Session</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Button 
            onClick={() => handleJoin('PRAYER')}
            className="h-16 md:h-20 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black uppercase italic text-xs md:text-sm shadow-2xl flex items-center justify-center gap-4 transition-all hover:scale-[1.02] w-full"
          >
            <Swords className="h-5 w-5 md:h-6 md:w-6 shrink-0" />
            <span className="truncate">Join Prayer Meeting</span>
          </Button>
          <Button 
            onClick={() => handleJoin('COURTS')}
            className="h-16 md:h-20 bg-white text-red-950 hover:bg-slate-100 rounded-2xl font-black uppercase italic text-xs md:text-sm shadow-2xl flex items-center justify-center gap-4 transition-all hover:scale-[1.02] w-full"
          >
            <Gavel className="h-5 w-5 md:h-6 md:w-6 shrink-0" />
            <span className="truncate">Enter Meeting Room</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function VictoryComments({ requestId, authorId, victoryTitle, isAdmin }: { requestId?: string, authorId?: string, victoryTitle?: string, isAdmin?: boolean }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [newComment, setNewMessage] = useState("");
  
  const commentsQuery = useMemoFirebase(() => {
    if (!firestore || !requestId) return null;
    return query(collection(firestore, "prayer_requests", requestId, "comments"), orderBy("createdAt", "asc"));
  }, [firestore, requestId]);
  
  const { data: comments } = useCollection(commentsQuery);

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user || !requestId) return;
    
    addDocumentNonBlocking(collection(firestore, "prayer_requests", requestId, "comments"), {
      userId: user.uid,
      userName: user.displayName || "Member",
      text: newComment,
      createdAt: serverTimestamp()
    });

    if (authorId && authorId !== user.uid) {
      sendNotification(firestore, authorId, {
        title: "New Reflection",
        message: `${user.displayName || 'A member'} replied to your post.`,
        type: "MESSAGE"
      });
    }

    setNewMessage("");
  };

  const handleDeleteComment = (commentId: string) => {
    if (!requestId) return;
    deleteDocumentNonBlocking(doc(firestore, "prayer_requests", requestId, "comments", commentId));
    toast({ title: "Reflection removed" });
  };

  return (
    <div className="flex flex-col h-full gap-4 overflow-hidden min-h-0">
      <ScrollArea className="flex-1 pr-4">
        <div className="space-y-4">
          {(!comments || comments.length === 0) ? (
            <div className="text-center py-10 opacity-30">
              <MessageCircle className="h-8 w-8 mx-auto mb-2" />
              <p className="text-[10px] font-black uppercase text-slate-400">No reflections yet</p>
            </div>
          ) : comments.map((c) => (
            <div key={c.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100 group">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] font-black uppercase text-slate-900">{c.userName}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[8px] text-slate-400">{formatDate(c.createdAt)}</span>
                  {(c.userId === user?.uid || isAdmin) && (
                    <Button variant="ghost" size="icon" className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity text-red-500" onClick={() => handleDeleteComment(c.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>
              <div className="text-xs text-slate-600 font-medium italic">
                <AutoTranslate>{c.text}</AutoTranslate>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
      <form onSubmit={handlePostComment} className="relative mt-2 shrink-0">
        <Input 
          placeholder="Write a reflection..." 
          className="h-11 rounded-xl bg-white border-slate-200 text-xs pr-12" 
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

export default function PrayerWall() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const mediaInputRef = useRef<HTMLInputElement>(null);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [filter, setFilter] = useState("ALL");
  const [formData, setFormData] = useState({ title: "", content: "", type: "PRAYER" });
  const [attachedMedia, setAttachedMedia] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const [editingRequest, setEditingRequest] = useState<any>(null);
  const [requestToDelete, setRequestToDelete] = useState<string | null>(null);
  const [selectedVictory, setSelectedVictory] = useState<any>(null);
  const [editFormData, setEditFormData] = useState({ title: "", content: "", type: "PRAYER" });

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const requestsQuery = useMemoFirebase(() => 
    query(collection(firestore, "prayer_requests"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: requests, isLoading } = useCollection(requestsQuery);

  const filteredRequests = (requests || []).filter(req => {
    if (filter === "ALL") return true;
    return req.type === filter;
  });

  const handleMediaAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setAttachedMedia(file);
  };

  const handlePray = (requestId: string, currentIntercessors: string[], reqUserId: string, reqTitle: string) => {
    if (!user) return;
    const hasPrayed = (currentIntercessors || []).includes(user.uid);
    const requestRef = doc(firestore, "prayer_requests", requestId);

    updateDocumentNonBlocking(requestRef, {
      intercessors: hasPrayed ? arrayRemove(user.uid) : arrayUnion(user.uid)
    });
    
    if (!hasPrayed && reqUserId !== user.uid) {
      sendNotification(firestore, reqUserId, {
        title: "Someone is praying for you",
        message: `${user.displayName || 'A member'} is praying for your request: ${reqTitle}`,
        type: "SUCCESS"
      });
    }

    toast({ 
      title: hasPrayed ? "Prayer Removed" : "Prayer Added", 
      description: hasPrayed ? "You are no longer marked as praying for this." : "You have joined in prayer for this request." 
    });
  };

  const handleCelebrate = (req: any) => {
    if (!user) return;
    const hasCelebrated = (req.likes || []).includes(user.uid);
    const requestRef = doc(firestore, "prayer_requests", req.id);

    updateDocumentNonBlocking(requestRef, {
      likes: hasCelebrated ? arrayRemove(user.uid) : arrayUnion(user.uid)
    });

    if (!hasCelebrated && req.userId !== user.uid) {
      sendNotification(firestore, req.userId, {
        title: "Victory Celebrated",
        message: `${user.displayName || 'A member'} celebrated your victory: ${req.title}`,
        type: "SUCCESS"
      });
    }

    toast({ title: hasCelebrated ? "Celebration Removed" : "Victory Celebrated!" });
  };

  const handleDownloadMedia = async (mediaId: string) => {
    const url = await getMediaUrl(mediaId);
    if (!url) {
      toast({ variant: "destructive", title: "Signal Lost", description: "Media coordinate not available." });
      return;
    }
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Prayer_Signal_${mediaId}.jpg`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: "Signal Captured" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsUploading(true);
    let mediaId = "";
    
    try {
      if (attachedMedia) {
        mediaId = `prayer_${user.uid}_${Date.now()}`;
        await storeMedia(mediaId, attachedMedia);
      }

      const authorName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Member";
      
      const newReq = {
        userId: user.uid,
        type: formData.type,
        title: formData.title,
        content: formData.content,
        author: authorName,
        intercessors: [],
        likes: [],
        mediaId,
        createdAt: serverTimestamp()
      };

      addDocumentNonBlocking(collection(firestore, "prayer_requests"), newReq);
      
      setIsDialogOpen(false);
      setFormData({ title: "", content: "", type: "PRAYER" });
      setAttachedMedia(null);
      toast({ title: "Prayer Shared", description: "Your post has been shared with the community." });
    } catch (err) {
      toast({ variant: "destructive", title: "Dispatch Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRequest) return;
    
    updateDocumentNonBlocking(doc(firestore, "prayer_requests", editingRequest.id), {
      ...editFormData,
      updatedAt: serverTimestamp()
    });
    
    setEditingRequest(null);
    toast({ title: "Post Updated" });
  };

  const handleDelete = () => {
    if (!requestToDelete) return;
    deleteDocumentNonBlocking(doc(firestore, "prayer_requests", requestToDelete));
    setRequestToDelete(null);
    toast({ title: "Post Removed" });
  };

  const isAdmin = ["High Command", "Admin", "Coordinator"].includes(profile?.roleId || "");

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      <header className="flex flex-col gap-6 px-2">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 min-w-0 flex-1">
            <div className="flex items-center gap-2 text-primary font-black tracking-[0.2em] text-[10px] uppercase">
              <Shield className="h-4 w-4" />
              Prayer Support
            </div>
            <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-[#1a202c] truncate">Prayer Wall</h2>
            <p className="text-muted-foreground text-sm font-medium leading-relaxed max-xl">Share prayer requests, victories, and pray for one another.</p>
          </div>
          
          <div className="flex gap-3 w-full md:w-auto">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-white rounded-2xl h-14 px-10 font-black uppercase text-[11px] shadow-2xl tracking-widest shrink-0 w-full md:w-auto">
                  <Plus className="h-4 w-4 mr-2" />
                  Share Prayer
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px] rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 overflow-y-auto max-h-[90vh] w-[95vw]">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black uppercase italic">Share Prayer</DialogTitle>
                  <DialogDescription className="text-slate-400 font-medium pt-2">
                    Post a prayer request or a testimony of victory.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-8 pt-6">
                  <div className="space-y-4">
                     <Label className="font-bold uppercase text-[10px] text-slate-500 tracking-widest">Post Type</Label>
                     <Tabs value={formData.type} onValueChange={(val) => setFormData({...formData, type: val})} className="w-full">
                       <TabsList className="grid w-full grid-cols-2 bg-white/5 p-1 rounded-xl h-12">
                         <TabsTrigger value="PRAYER" className="rounded-lg font-black uppercase text-[10px] italic">PRAYER REQUEST</TabsTrigger>
                         <TabsTrigger value="VICTORY" className="rounded-lg font-black uppercase text-[10px] italic">VICTORY REPORT</TabsTrigger>
                       </TabsList>
                     </Tabs>
                  </div>
                  <div className="space-y-2">
                    <Label className="font-bold uppercase text-[10px] text-slate-500">Subject</Label>
                    <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} />
                  </div>
                  
                  <div className="space-y-2">
                     <Label className="font-bold uppercase text-[10px] text-slate-500 tracking-widest">Visual Evidence (Optional)</Label>
                     <div 
                      onClick={() => mediaInputRef.current?.click()}
                      className="h-32 rounded-2xl border-2 border-dashed border-white/10 bg-white/5 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-white/10 transition-all relative overflow-hidden"
                     >
                       {attachedMedia ? (
                         <div className="flex flex-col items-center gap-2">
                            <CheckCircle2 className="h-6 w-6 text-primary" />
                            <span className="text-[10px] font-black uppercase text-white truncate px-4 max-w-[200px]">{attachedMedia.name}</span>
                         </div>
                       ) : (
                         <>
                          <Camera className="h-8 w-8 text-slate-600" />
                          <span className="text-[9px] font-black uppercase text-slate-500">Attach Visual Evidence</span>
                         </>
                       )}
                     </div>
                     <input ref={mediaInputRef} type="file" className="hidden" accept="image/*" onChange={handleMediaAttach} />
                  </div>

                  <div className="space-y-2">
                    <Label className="font-bold uppercase text-[10px] text-slate-500">Intelligence Details</Label>
                    <Textarea className="bg-white/5 border-white/10 min-h-[120px] rounded-xl text-white p-4" required value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} />
                  </div>
                  <Button type="submit" disabled={isUploading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                    {isUploading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Dispatch to Grid"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <DailyPrayerMeeting tribe={profile?.tribe} />

      <div className="space-y-8 px-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-primary" />
            <h3 className="text-xl font-black uppercase italic">Current Requests</h3>
          </div>
          
          <Tabs value={filter} onValueChange={setFilter} className="w-full md:w-auto">
            <TabsList className="bg-slate-100 p-1 rounded-2xl h-12 w-full md:w-auto grid grid-cols-3 md:flex">
              <TabsTrigger value="ALL" className="rounded-xl font-black uppercase italic text-[9px] px-6">ALL</TabsTrigger>
              <TabsTrigger value="PRAYER" className="rounded-xl font-black uppercase italic text-[9px] px-6">PRAYERS</TabsTrigger>
              <TabsTrigger value="VICTORY" className="rounded-xl font-black uppercase italic text-[9px] px-6">VICTORIES</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase text-slate-400 mt-4">Loading...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 mx-2">
            <Filter className="h-12 w-12 mx-auto text-slate-200 mb-4" />
            <h3 className="text-lg font-black uppercase italic text-slate-300">No prayer requests yet.</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8">
            {filteredRequests.map((req) => {
              const isVictory = req.type === "VICTORY";
              const isAuthor = user?.uid === req.userId;
              
              return (
                <Card key={req.id} className={cn(
                  "rounded-[2.5rem] border-none shadow-2xl flex flex-col relative group mx-2 overflow-hidden",
                  isVictory ? "bg-[#051a14] border-l-8 border-emerald-500" : "bg-[#0b0e14]"
                )}>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                    {isVictory ? <Zap className="h-64 w-64 text-emerald-500" /> : <Shield className="h-64 w-64 text-primary" />}
                  </div>
                  
                  <CardHeader className="flex flex-row items-center justify-between p-6 md:p-8 pb-4 relative z-10 gap-4">
                    <div className="flex items-center gap-3">
                      <Badge className={cn(
                        "border-none text-[8px] uppercase px-4 py-1.5 rounded-full shrink-0 font-black",
                        isVictory ? "bg-emerald-500 text-white" : "bg-primary text-white"
                      )}>
                        {req.type}
                      </Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-white/20 hover:text-white rounded-full h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 bg-[#0b0e14] text-white border-white/10 rounded-2xl p-2 shadow-2xl">
                          {req.mediaId && (
                            <DropdownMenuItem 
                              onClick={() => handleDownloadMedia(req.mediaId)}
                              className="rounded-xl h-10 font-bold text-xs gap-3 focus:bg-white/5 cursor-pointer"
                            >
                              <Download className="h-4 w-4 text-accent" /> Download Signal
                            </DropdownMenuItem>
                          )}
                          {(isAuthor || (profile?.roleId === "High Command")) && (
                            <>
                              <DropdownMenuItem 
                                onClick={() => {
                                  setEditingRequest(req);
                                  setEditFormData({ title: req.title, content: req.content, type: req.type });
                                }}
                                className="rounded-xl h-10 font-bold text-xs gap-3 focus:bg-white/5 cursor-pointer"
                              >
                                <Edit3 className="h-4 w-4 text-primary" /> Edit Post
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => setRequestToDelete(req.id)}
                                className="text-red-500 focus:bg-red-500/10 cursor-pointer rounded-xl h-10 font-bold text-xs gap-3"
                              >
                                <Trash2 className="h-4 w-4" /> Delete Post
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div className="flex items-center text-[10px] font-black text-slate-500 uppercase truncate max-w-[150px]">
                      <Clock className="h-3 w-3 mr-2 shrink-0" />
                      {formatDate(req.createdAt)}
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1 space-y-6 px-6 md:px-10 relative z-10 min-w-0">
                    <h3 className={cn(
                      "text-xl md:text-3xl font-black italic uppercase leading-tight group-hover:text-primary transition-colors truncate max-w-full",
                      isVictory ? "text-emerald-400" : "text-white"
                    )}>
                      <AutoTranslate>{req.title}</AutoTranslate>
                    </h3>
                    <div className="text-slate-400 font-medium italic text-sm md:text-base whitespace-pre-wrap break-words">
                      "<AutoTranslate>{req.content}</AutoTranslate>"
                    </div>
                    
                    <PrayerMedia mediaId={req.mediaId} />

                    <div className="flex items-center gap-3 pt-6 border-t border-white/5 min-w-0">
                      <Avatar className="h-10 w-10 ring-2 ring-white/5 shrink-0">
                        <AvatarFallback className="text-xs font-black bg-white/5">{req.author?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white leading-none truncate">{req.author}</span>
                        <span className="text-[8px] font-bold text-slate-500 uppercase mt-1 truncate">Member</span>
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="p-6 md:p-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-6 relative z-10 bg-white/[0.02] mt-6">
                    {isVictory ? (
                      <>
                        <div className="flex items-center gap-3 text-emerald-500/60 font-black text-[10px] uppercase w-full sm:w-auto">
                          <Star className="h-4 w-4 shrink-0 fill-emerald-500" />
                          <span className="truncate">{req.likes?.length || 0} celebrations</span>
                        </div>
                        <div className="flex gap-3 w-full sm:w-auto">
                          <Button 
                            className={cn(
                              "flex-1 sm:flex-none h-12 px-8 rounded-full font-black uppercase text-[10px] transition-all",
                              (req.likes || []).includes(user?.uid) ? 'bg-emerald-500 text-white' : 'bg-white text-black'
                            )}
                            onClick={() => handleCelebrate(req)}
                          >
                            <Heart className={cn("h-4 w-4 mr-2", (req.likes || []).includes(user?.uid) && "fill-current")} />
                            Celebrate
                          </Button>
                          <Button 
                            variant="outline"
                            className="flex-1 sm:flex-none h-12 px-8 rounded-full font-black uppercase text-[10px] bg-transparent border-white/10 text-white hover:bg-white/5"
                            onClick={() => setSelectedVictory(req)}
                          >
                            <MessageCircle className="h-4 w-4 mr-2" />
                            Reflections
                          </Button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-3 text-slate-400 font-black text-[10px] uppercase w-full sm:w-auto">
                          <div className="flex -space-x-2 shrink-0">
                            {[...Array(Math.min(3, req.intercessors?.length || 0))].map((_, i) => (
                              <div key={i} className="h-6 w-6 rounded-full border-2 border-[#0b0e14] bg-primary flex items-center justify-center text-[8px]">
                                <Users className="h-3 w-3 text-white" />
                              </div>
                            ))}
                          </div>
                          <span className="truncate">{req.intercessors?.length || 0} praying</span>
                        </div>
                        <Button 
                          className={cn(
                            "w-full sm:w-auto h-12 px-10 rounded-full font-black uppercase text-[10px] transition-all shadow-xl shrink-0",
                            (req.intercessors || []).includes(user?.uid) ? 'bg-primary text-white hover:bg-primary/90' : 'bg-white text-black hover:bg-slate-100'
                          )}
                          onClick={() => handlePray(req.id, req.intercessors, req.userId, req.title)}
                        >
                          {(req.intercessors || []).includes(user?.uid) ? <><CheckCircle2 className="h-4 w-4 mr-2" /> I've Prayed</> : <><Zap className="h-4 w-4 mr-2" /> I am Praying</>}
                        </Button>
                      </>
                    )}
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={!!editingRequest} onOpenChange={(v) => !v && setEditingRequest(null)}>
        <DialogContent className="sm:max-w-[500px] rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 w-[95vw]">
          <DialogHeader>
            <DialogTitle className="text-3xl font-black uppercase italic text-primary">Edit Post</DialogTitle>
            <DialogDescription className="text-slate-500">Update your prayer request details.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-8 pt-6">
            <div className="space-y-4">
               <Label className="font-bold uppercase text-[10px] text-slate-500 tracking-widest">Type</Label>
               <Tabs value={editFormData.type} onValueChange={(val) => setEditFormData({...editFormData, type: val})} className="w-full">
                 <TabsList className="grid w-full grid-cols-2 bg-white/5 p-1 rounded-xl h-12">
                   <TabsTrigger value="PRAYER" className="rounded-lg font-black uppercase text-[10px] italic">PRAYER</TabsTrigger>
                   <TabsTrigger value="VICTORY" className="rounded-lg font-black uppercase text-[10px] italic">VICTORY</TabsTrigger>
                 </TabsList>
               </Tabs>
            </div>
            <div className="space-y-2">
              <Label className="font-bold uppercase text-[10px] text-slate-500">Subject</Label>
              <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" required value={editFormData.title} onChange={(e) => setEditFormData({...editFormData, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label className="font-bold uppercase text-[10px] text-slate-500">Description</Label>
              <Textarea className="bg-white/5 border-white/10 min-h-[120px] rounded-xl text-white p-4" required value={editFormData.content} onChange={(e) => setEditFormData({...editFormData, content: e.target.value})} />
            </div>
            <Button type="submit" className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
              Update Post
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedVictory} onOpenChange={(v) => !v && setSelectedVictory(null)}>
        <DialogContent className="rounded-[2.5rem] bg-white border-none p-0 max-w-2xl h-[80vh] flex flex-col overflow-hidden shadow-2xl">
          <div className="p-8 bg-emerald-600 text-white shrink-0 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-20"><Star className="h-32 w-32" /></div>
            <div className="relative z-10 space-y-2">
              <Badge className="bg-white/20 text-white border-none font-black text-[9px] uppercase tracking-widest px-3 py-1">Victory Report</Badge>
              <DialogTitle className="text-2xl font-black uppercase italic leading-none"><AutoTranslate>{selectedVictory?.title}</AutoTranslate></DialogTitle>
              <p className="text-emerald-100 text-[9px] font-bold uppercase tracking-widest">Shared by {selectedVictory?.author}</p>
            </div>
          </div>
          <div className="flex-1 overflow-hidden flex flex-col">
            <ScrollArea className="flex-1 p-8">
              <div className="space-y-8">
                <div className="prose prose-slate max-w-none">
                  <div className="text-slate-600 font-medium italic leading-relaxed border-l-4 border-emerald-500/20 pl-6 text-sm">
                    "<AutoTranslate>{selectedVictory?.content}</AutoTranslate>"
                  </div>
                  {selectedVictory?.mediaId && <PrayerMedia mediaId={selectedVictory.mediaId} />}
                </div>
                <div className="pt-8 border-t border-slate-100">
                  <h4 className="text-sm font-black uppercase italic text-slate-900 mb-6 flex items-center gap-2">
                    <MessageCircle className="h-4 w-4 text-emerald-500" /> Member Reflections
                  </h4>
                  <VictoryComments 
                    requestId={selectedVictory?.id} 
                    authorId={selectedVictory?.userId}
                    victoryTitle={selectedVictory?.title}
                    isAdmin={isAdmin}
                  />
                </div>
              </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!requestToDelete} onOpenChange={(v) => !v && setRequestToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10 shadow-2xl">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6">
              <Trash2 className="h-8 w-8 text-red-500" />
            </div>
            <AlertDialogTitle className="text-2xl font-black uppercase italic text-center text-red-500">Terminate Post?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-center pt-4">
              "This action will permanently remove this prayer request or victory from the wall."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-8 flex gap-4">
            <AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1 h-12 text-[10px] font-black uppercase">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }} 
              className="bg-red-600 hover:bg-red-700 text-white rounded-full flex-1 h-12 text-[10px] font-black uppercase"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
