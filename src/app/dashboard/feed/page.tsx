
"use client";

import React, { useState } from "react";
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
  MoreVertical,
  Clock,
  Sparkles,
  ChevronLeft
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { 
  collection, 
  doc, 
  query, 
  orderBy, 
  serverTimestamp, 
} from "firebase/firestore";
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
import { useResponsive } from "@/hooks/use-responsive";
import { cn } from "@/lib/utils";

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

export default function CitizenFeed() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const { isMobile } = useResponsive();
  
  const [newPostContent, setNewPostContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [postToDelete, setPostToDelete] = useState<string | null>(null);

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

  const submitPost = () => {
    if (!newPostContent.trim()) return;
    if (!user) return;

    setIsSubmitting(true);
    const postData = {
      userId: user.uid,
      author: profile?.fullName || user?.displayName || "Citizen",
      role: profile?.roleId || "Member",
      avatar: profile?.photoURL || user?.photoURL || "",
      content: newPostContent,
      createdAt: serverTimestamp(),
      verifiedBy: [],
      briefs: []
    };

    addDocumentNonBlocking(collection(firestore, "posts"), postData);
    setNewPostContent("");
    setIsSubmitting(false);
    toast({ title: "Signal Dispatched" });
  };

  const handleDeletePost = () => {
    if (!postToDelete) return;
    deleteDocumentNonBlocking(doc(firestore, "posts", postToDelete));
    setPostToDelete(null);
    toast({ title: "Signal Terminated" });
  };

  const currentDisplayName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen";
  const currentPhoto = profile?.photoURL || user?.photoURL || "";

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-20 overflow-x-hidden">
      <header className="flex flex-col gap-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.push('/dashboard')} className="rounded-full h-10 px-4 text-[10px] font-black uppercase">
            <ChevronLeft className="h-4 w-4 mr-2" /> Dashboard
          </Button>
          <div className="flex items-center gap-2 text-primary font-black tracking-[0.2em] text-[10px] uppercase">
            <Sparkles className="h-3 w-3" />
            Live Intelligence Feed
          </div>
        </div>
        <h2 className={cn("font-black italic uppercase leading-none text-slate-900", isMobile ? "text-3xl" : "text-5xl")}>
          Citizen Feed
        </h2>
        <p className="text-muted-foreground text-xs font-medium leading-relaxed">The global pulse of the network. Share reports and verify strategic coordinates.</p>
      </header>

      {/* DISPATCH TERMINAL */}
      <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden mx-2">
        <CardContent className="p-6 md:p-8">
          <div className="flex gap-4">
            <Avatar className="h-12 w-12 shrink-0"><AvatarImage src={currentPhoto} /><AvatarFallback>{currentDisplayName[0]}</AvatarFallback></Avatar>
            <div className="flex-1 space-y-4 min-w-0">
              <Textarea 
                placeholder="Dispatch tactical report to the grid..." 
                className="resize-none min-h-[100px] bg-white/5 border-none focus-visible:ring-0 text-base text-white rounded-2xl p-4"
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
              />
              <div className="flex justify-end pt-4 border-t border-white/10">
                <Button onClick={submitPost} disabled={isSubmitting || !newPostContent.trim()} className="bg-white text-black px-8 rounded-full font-black uppercase text-[10px] h-12 shadow-xl shadow-white/5">
                  {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Send className="h-3.5 w-3.5 mr-2" /> Dispatch Signal</>}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* FEED */}
      <div className="space-y-6 px-2">
        {postsLoading ? (
          <div className="flex flex-col items-center justify-center py-20"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>
        ) : (posts || []).map((post) => (
          <Card key={post.id} className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white overflow-hidden shadow-sm group border border-white/5">
            <CardHeader className="flex flex-row items-center gap-4 p-6 sm:p-8 pb-2">
              <Avatar className="h-12 w-12 ring-2 ring-primary/5 shrink-0"><AvatarImage src={post.avatar} /><AvatarFallback>{post.author?.[0]}</AvatarFallback></Avatar>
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
                <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="text-slate-600 hover:text-primary rounded-full"><MoreVertical className="h-5 w-5" /></Button></DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-[#0b0e14] text-white rounded-2xl p-2 shadow-2xl border-white/10">
                  <DropdownMenuItem onClick={() => setPostToDelete(post.id)} className="text-red-500 focus:bg-red-500/10 cursor-pointer rounded-xl h-11 font-bold text-xs gap-3">
                    <Trash2 className="h-4 w-4" /> Terminate Signal
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent className="px-6 sm:px-8 py-6">
              <p className="text-base text-slate-300 leading-relaxed whitespace-pre-wrap font-medium break-words">"{post.content}"</p>
            </CardContent>
            <CardFooter className="px-6 sm:px-8 py-6 border-t border-white/5 flex gap-4">
              <Button variant="ghost" size="sm" className="rounded-full h-10 px-5 font-black text-[10px] uppercase bg-white/5 text-slate-400 hover:text-primary transition-all">
                <Heart className="h-4 w-4 mr-2" /> Verify
              </Button>
              <Button variant="ghost" size="sm" className="rounded-full h-10 px-5 font-black text-[10px] uppercase bg-white/5 text-slate-400 hover:text-primary transition-all">
                <MessageCircle className="h-4 w-4 mr-2" /> Brief
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* DELETE DIALOG */}
      <AlertDialog open={!!postToDelete} onOpenChange={() => setPostToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="h-8 w-8 text-red-500" />
            </div>
            <AlertDialogTitle className="text-3xl font-black uppercase italic leading-none">Terminate Signal?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-base font-medium italic pt-2">
              "This action will permanently remove this intelligence report from the global grid. This action is definitive and cannot be rescinded."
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
