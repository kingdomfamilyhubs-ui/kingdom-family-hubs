"use client";

import React, { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageSquare, Share2, Image as ImageIcon, Send, ShieldCheck, Shield, X, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { collection, doc, query, orderBy, serverTimestamp } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";

export default function CommunityFeed() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [newPostContent, setNewPostContent] = useState("");
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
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

  const submitPost = () => {
    if (!newPostContent.trim() && !attachedImage) return;
    if (!user) return;

    const authorName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";
    const authorPhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`;
    
    const postData = {
      userId: user.uid,
      author: authorName,
      role: profile?.roleId || (user?.email === "kingdomfamilyhubs@gmail.com" ? "High Command" : "Citizen"),
      avatar: authorPhoto,
      content: newPostContent,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      mediaUrl: attachedImage || null
    };

    addDocumentNonBlocking(collection(firestore, "posts"), postData);
    
    setNewPostContent("");
    setAttachedImage(null);
    toast({ title: "Intelligence Dispatched", description: "Your tactical report has been broadcast to the grid." });
  };

  const currentDisplayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";
  const currentPhoto = profile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in">
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-primary font-black tracking-[0.2em] text-xs uppercase">
          <ShieldCheck className="h-4 w-4" />
          The Network
        </div>
        <h2 className="text-5xl md:text-7xl font-black italic uppercase leading-none">Citizen Feed</h2>
        <p className="text-muted-foreground font-medium text-lg">Global intelligence and community updates from the Hub network.</p>
      </header>

      <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white overflow-hidden shadow-2xl relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
          <Shield className="h-64 w-64" />
        </div>
        <CardContent className="p-10 relative z-10">
          <div className="flex gap-6">
            <Avatar className="h-14 w-14 ring-2 ring-primary/20">
              <AvatarImage src={currentPhoto} className="object-cover" />
              <AvatarFallback>{currentDisplayName[0]?.toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-6">
              <Textarea 
                placeholder="Share a tactical report from your Hub..." 
                className="resize-none min-h-[120px] bg-white/5 border-none focus-visible:ring-0 text-xl placeholder:text-slate-500 text-white rounded-2xl p-4"
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
              />
              
              {attachedImage && (
                <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-video">
                  <img src={attachedImage} className="w-full h-full object-cover" alt="Attached preview" />
                  <button 
                    onClick={() => setAttachedImage(null)}
                    className="absolute top-4 right-4 p-2 bg-black/60 rounded-full hover:bg-black/80 transition-colors"
                  >
                    <X className="h-4 w-4 text-white" />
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
                  className="text-slate-400 hover:text-white hover:bg-white/5 rounded-full px-6 font-bold uppercase tracking-widest text-[10px]"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImageIcon className="h-4 w-4 mr-2" />
                  Attach Intel
                </Button>
                <Button onClick={submitPost} disabled={!newPostContent.trim() && !attachedImage} className="bg-white text-black hover:bg-slate-100 px-10 rounded-full font-black uppercase tracking-widest text-[11px] h-12 shadow-xl">
                  <Send className="h-4 w-4 mr-2" />
                  Post Report
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-10">
        {postsLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Scanning Network Grid...</p>
          </div>
        ) : (posts || []).map((post) => (
          <Card key={post.id} className="rounded-[3.5rem] border-none bg-[#0b0e14] text-white overflow-hidden shadow-2xl transition-all hover:scale-[1.01]">
            <CardHeader className="flex flex-row items-center gap-4 py-8 px-10">
              <Avatar className="h-12 w-12 ring-2 ring-white/10">
                <AvatarImage src={post.avatar} className="object-cover" />
                <AvatarFallback>{post.author?.[0] || '?'}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <div className="flex items-center gap-3">
                  <span className="font-black text-xl uppercase tracking-tight italic">{post.author}</span>
                  <Badge className="text-[9px] font-black uppercase tracking-widest bg-primary text-white border-none px-3 py-1">
                    {post.role}
                  </Badge>
                </div>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">
                  {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : 'Just now'}
                </span>
              </div>
            </CardHeader>
            <CardContent className="px-10 py-2">
              <p className="text-xl text-slate-300 leading-relaxed whitespace-pre-wrap font-medium">
                {post.content}
              </p>
              {post.mediaUrl && (
                <div className="mt-8 rounded-[2.5rem] overflow-hidden border border-white/5 shadow-inner relative group">
                  <img src={post.mediaUrl} alt="Report content" className="w-full object-cover max-h-[500px] transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                </div>
              )}
            </CardContent>
            <CardFooter className="px-10 py-8 border-t border-white/5 flex items-center justify-between mt-4">
              <div className="flex items-center gap-4">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="flex items-center gap-2 rounded-full h-11 px-6 transition-all font-black text-[11px] uppercase tracking-widest text-slate-400 hover:bg-white/5"
                >
                  <Heart className="h-4 w-4" />
                  Intel Verified
                </Button>
                <Button variant="ghost" size="sm" className="text-slate-400 hover:bg-white/5 rounded-full h-11 px-6 font-black text-[11px] uppercase tracking-widest">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Briefing
                </Button>
              </div>
              <Button variant="ghost" size="icon" className="text-slate-400 hover:bg-white/5 rounded-full">
                <Share2 className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}