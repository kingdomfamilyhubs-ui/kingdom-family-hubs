"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageSquare, Share2, Image as ImageIcon, Send, ShieldCheck, Shield, X, Loader2, Link2, MessageCircle, Facebook } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { collection, doc, query, orderBy, serverTimestamp, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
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

export default function CommunityFeed() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const [newPostContent, setNewPostContent] = useState("");
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [activeBriefingId, setActiveBriefingId] = useState<string | null>(null);
  const [briefingText, setBriefingText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "users", user.uid, "profile", "UserProfile") : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const postsQuery = useMemoFirebase(() => 
    query(collection(firestore, "posts"), orderBy("createdAt", "desc")), 
    [firestore]
  );
  const { data: posts, isLoading: postsLoading } = useCollection(postsQuery);

  const handleImageAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setAttachedImage(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const submitPost = (content?: string, media?: string | null) => {
    const finalContent = content ?? newPostContent;
    const finalMedia = media ?? attachedImage;

    if (!finalContent.trim() && !finalMedia) return;
    if (!user) return;

    const authorName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";
    const authorPhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`;
    
    const postData = {
      userId: user.uid,
      author: authorName,
      role: profile?.roleId || (user?.email === "kingdomfamilyhubs@gmail.com" ? "High Command" : "Citizen"),
      avatar: authorPhoto,
      content: finalContent,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      mediaUrl: finalMedia || null,
      verifiedBy: [],
      briefs: []
    };

    addDocumentNonBlocking(collection(firestore, "posts"), postData);
    
    if (!content) {
      setNewPostContent("");
      setAttachedImage(null);
    }
    toast({ title: "Intelligence Dispatched", description: "Your tactical report has been broadcast to the grid." });
  };

  const handleVerifyPost = async (postId: string, verifiedBy: string[]) => {
    if (!user) return;
    const isVerified = verifiedBy?.includes(user.uid);
    const postRef = doc(firestore, "posts", postId);
    
    try {
      await updateDoc(postRef, {
        verifiedBy: isVerified ? arrayRemove(user.uid) : arrayUnion(user.uid)
      });
      toast({ 
        title: isVerified ? "Signal Rescinded" : "Intel Verified", 
        description: isVerified ? "Verification status removed." : "You have verified this intelligence report." 
      });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Sync Failure", description: e.message });
    }
  };

  const handleAddBriefing = async (postId: string) => {
    if (!user || !briefingText.trim()) return;
    const postRef = doc(firestore, "posts", postId);
    const authorName = profile?.fullName || user?.displayName || "Citizen";

    try {
      await updateDoc(postRef, {
        briefs: arrayUnion({
          userId: user.uid,
          author: authorName,
          text: briefingText,
          createdAt: new Date().toISOString()
        })
      });
      setBriefingText("");
      setActiveBriefingId(null);
      toast({ title: "Briefing Added", description: "Your tactical update has been recorded." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Dispatch Error", description: e.message });
    }
  };

  const handleShareToTimeline = (post: any) => {
    submitPost(`Shared from ${post.author}:\n\n${post.content}`, post.mediaUrl);
    toast({ title: "Shared to Timeline", description: "This report has been added to your feed." });
  };

  const handleCopyLink = async (postId: string) => {
    const url = `${window.location.origin}/dashboard/post/${postId}`;
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Link Copied", description: "Direct coordinates saved to clipboard." });
    } catch (err) {
      toast({ variant: "destructive", title: "Copy Failed", description: "Clipboard access denied." });
    }
  };

  const shareExternally = (platform: 'whatsapp' | 'facebook', post: any) => {
    const text = `Kingdom Hub Intel from ${post.author}:\n\n${post.content}`;
    const url = encodeURIComponent(`${window.location.origin}/dashboard/post/${post.id}`);
    
    let shareUrl = '';
    if (platform === 'whatsapp') {
      shareUrl = `https://wa.me/?text=${encodeURIComponent(text + '\n\n' + window.location.origin)}`;
    } else {
      shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
    }
    window.open(shareUrl, '_blank');
  };

  const formatPostDate = (date: any) => {
    if (!date) return "Syncing...";
    try {
      const d = date?.toDate ? date.toDate() : new Date(date);
      if (isNaN(d.getTime())) return "Syncing...";
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch (e) {
      return "Active Signal";
    }
  };

  const currentDisplayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";
  const currentPhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`;

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-primary font-black tracking-[0.2em] text-[10px] uppercase">
          <ShieldCheck className="h-3 w-3" />
          The Network
        </div>
        <h2 className="text-4xl font-black italic uppercase leading-none text-[#1a202c]">Citizen Feed</h2>
        <p className="text-muted-foreground font-medium text-xs">Global intelligence and community updates.</p>
      </header>

      {/* Post Creation Card */}
      <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white overflow-hidden shadow-2xl relative">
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
                placeholder="Share a tactical report..." 
                className="resize-none min-h-[100px] bg-white/5 border-none focus-visible:ring-0 text-base md:text-lg placeholder:text-slate-500 text-white rounded-2xl p-4"
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
              />
              
              {attachedImage && (
                <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-video">
                  <img src={attachedImage} className="w-full h-full object-cover" alt="Attached preview" />
                  <button 
                    onClick={() => setAttachedImage(null)}
                    className="absolute top-3 right-3 p-1.5 bg-black/60 rounded-full hover:bg-black/80 transition-colors"
                  >
                    <X className="h-3.5 w-3.5 text-white" />
                  </button>
                </div>
              )}

              <div className="flex justify-between items-center pt-4 border-t border-white/10">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageAttach} 
                  className="hidden" 
                  accept="image/*"
                />
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-slate-400 hover:text-white hover:bg-white/5 rounded-full px-4 font-bold uppercase tracking-widest text-[9px]"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImageIcon className="h-3.5 w-3.5 mr-2" />
                  Attach Intel
                </Button>
                <Button onClick={() => submitPost()} disabled={!newPostContent.trim() && !attachedImage} className="bg-white text-black hover:bg-slate-100 px-6 rounded-full font-black uppercase tracking-widest text-[10px] h-11 shadow-xl shrink-0 ml-2">
                  <Send className="h-3.5 w-3.5 mr-2" />
                  Post
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Posts List */}
      <div className="space-y-6">
        {postsLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Scanning Network Grid...</p>
          </div>
        ) : (posts || []).map((post) => {
          const isVerified = post.verifiedBy?.includes(user?.uid);
          return (
            <Card key={post.id} className="rounded-[2rem] border-none bg-[#0b0e14] text-white overflow-hidden shadow-2xl transition-all">
              <CardHeader className="flex flex-row items-center gap-4 p-6 pb-2">
                <Avatar className="h-12 w-12 ring-2 ring-white/10 shrink-0">
                  <AvatarImage src={post.avatar} className="object-cover" />
                  <AvatarFallback className="bg-primary">{post.author?.[0] || '?'}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-black text-lg uppercase tracking-tight italic">{post.author}</span>
                    <Badge className="text-[8px] font-black uppercase tracking-widest bg-primary text-white border-none px-2 py-0.5 shrink-0">
                      {post.role}
                    </Badge>
                  </div>
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">
                    {formatPostDate(post.createdAt)}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="px-6 py-4">
                <p className="text-base text-slate-300 leading-relaxed whitespace-pre-wrap font-medium">
                  {post.content}
                </p>
                {post.mediaUrl && (
                  <div className="mt-6 rounded-2xl overflow-hidden border border-white/5 shadow-inner relative group">
                    <img src={post.mediaUrl} alt="Report content" className="w-full object-cover max-h-[400px]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  </div>
                )}

                {/* Briefings Section */}
                {post.briefs?.length > 0 && (
                  <div className="mt-6 space-y-3 pt-6 border-t border-white/5">
                    {post.briefs.map((brief: any, bIdx: number) => (
                      <div key={bIdx} className="bg-white/5 p-4 rounded-2xl space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-black text-primary uppercase tracking-widest">{brief.author}</span>
                          <span className="text-[8px] text-slate-500 font-bold">{new Date(brief.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-xs text-slate-400 font-medium">{brief.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
              <CardFooter className="px-6 py-6 border-t border-white/5 flex flex-col gap-4 mt-2">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleVerifyPost(post.id, post.verifiedBy || [])}
                      className={`flex items-center gap-2 rounded-full h-10 px-3 md:px-5 transition-all font-black text-[9px] uppercase tracking-widest ${isVerified ? 'bg-primary text-white' : 'text-slate-400 hover:bg-white/5'}`}
                    >
                      <Heart className={`h-4 w-4 ${isVerified ? 'fill-white' : ''}`} />
                      {post.verifiedBy?.length || 0} <span className="hidden sm:inline">Verified</span>
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setActiveBriefingId(activeBriefingId === post.id ? null : post.id)}
                      className={`text-slate-400 hover:bg-white/5 rounded-full h-10 px-3 md:px-5 font-black text-[9px] uppercase tracking-widest ${activeBriefingId === post.id ? 'bg-white/10 text-white' : ''}`}
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      {post.briefs?.length || 0} <span className="hidden sm:inline">Brief</span>
                    </Button>
                  </div>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-white/5 rounded-full h-10 w-10">
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 rounded-2xl bg-[#0b0e14] text-white border-white/10 shadow-2xl p-2">
                      <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-slate-500 px-3 py-3">Broadcast Intel</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => handleShareToTimeline(post)} className="rounded-xl h-11 font-bold text-xs gap-3 focus:bg-white/5 cursor-pointer">
                        <Share2 className="h-4 w-4 text-primary" /> Share to Timeline
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => router.push('/dashboard/communications')} className="rounded-xl h-11 font-bold text-xs gap-3 focus:bg-white/5 cursor-pointer">
                        <Send className="h-4 w-4 text-primary" /> Send to Inbox
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-white/5 mx-2" />
                      <DropdownMenuItem onClick={() => shareExternally('whatsapp', post)} className="rounded-xl h-11 font-bold text-xs gap-3 focus:bg-white/5 cursor-pointer">
                        <MessageCircle className="h-4 w-4 text-emerald-500" /> WhatsApp
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => shareExternally('facebook', post)} className="rounded-xl h-11 font-bold text-xs gap-3 focus:bg-white/5 cursor-pointer">
                        <Facebook className="h-4 w-4 text-blue-500" /> Facebook
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-white/5 mx-2" />
                      <DropdownMenuItem onClick={() => handleCopyLink(post.id)} className="rounded-xl h-11 font-bold text-xs gap-3 focus:bg-white/5 cursor-pointer">
                        <Link2 className="h-4 w-4 text-slate-400" /> Copy Specific Link
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {activeBriefingId === post.id && (
                  <div className="w-full flex gap-2 animate-in slide-in-from-top-2">
                    <Input 
                      placeholder="Add strategic briefing..." 
                      className="h-11 rounded-xl bg-white/5 border-none text-white text-xs"
                      value={briefingText}
                      onChange={(e) => setBriefingText(e.target.value)}
                    />
                    <Button 
                      size="icon" 
                      className="h-11 w-11 rounded-xl bg-primary text-white shrink-0"
                      onClick={() => handleAddBriefing(post.id)}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}