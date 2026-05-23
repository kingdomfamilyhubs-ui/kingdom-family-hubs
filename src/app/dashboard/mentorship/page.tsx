
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Crown, 
  Bird, 
  Flame, 
  BookOpen, 
  ChevronRight, 
  Shield, 
  Users,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Target,
  ArrowRight,
  Activity,
  Calendar,
  Send,
  Library,
  BookMarked,
  Globe,
  ExternalLink,
  Download,
  HelpCircle,
  BarChart2,
  Clock,
  User,
  Zap,
  FileText,
  Edit3,
  Trash2,
  ShieldCheck,
  Heart,
  MoreVertical
} from "lucide-react";
import { useUser, useAuth, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, where, doc, setDoc, serverTimestamp, addDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { sendNotification } from "@/lib/notifications";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const OFFICES = [
  { id: "APOSTLE", title: "Apostolic", icon: Crown, color: "bg-amber-500", description: "Governance, strategy, and territorial oversight.", role: "The Builder" },
  { id: "PROPHET", title: "Prophetic", icon: Bird, color: "bg-purple-500", description: "Intelligence, vision, and spiritual alignment.", role: "The Voice" },
  { id: "EVANGELIST", title: "Evangelistic", icon: Flame, color: "bg-red-500", description: "Expansion, outreach, and grid growth.", role: "The Gatherer" },
  { id: "PASTOR", title: "Pastoral", icon: Shield, color: "bg-emerald-500", description: "Shepherding, care, and family stabilization.", role: "The Guardian" },
  { id: "TEACHER", title: "Teaching", icon: BookOpen, color: "bg-blue-500", description: "Instruction, doctrine, and system clarity.", role: "The Architect" }
];

const CATEGORIES = ["Mantle", "Office", "Character", "Doctrine", "Prophetic", "Global"];

function getCategoryPhoto(category: string, id: string) {
  const c = category?.toLowerCase() || "general";
  if (c.includes("mantle") || c.includes("office")) return `https://picsum.photos/seed/mantle_${id}/800/400`;
  if (c.includes("character")) return `https://picsum.photos/seed/char_${id}/800/400`;
  if (c.includes("prophetic")) return `https://picsum.photos/seed/prophet_${id}/800/400`;
  return `https://picsum.photos/seed/mentorship_${id}/800/400`;
}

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

function ArticleComments({ articleId, authorId, articleTitle }: { articleId?: string, authorId?: string, articleTitle?: string }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [newComment, setNewMessage] = useState("");
  
  const commentsQuery = useMemoFirebase(() => {
    if (!firestore || !articleId) return null;
    return query(collection(firestore, "mentorship_articles", articleId, "comments"), orderBy("createdAt", "asc"));
  }, [firestore, articleId]);
  
  const { data: comments } = useCollection(commentsQuery);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user || !articleId) return;
    try {
      await addDoc(collection(firestore, "mentorship_articles", articleId, "comments"), {
        userId: user.uid,
        userName: user.displayName || "Member",
        text: newComment,
        createdAt: serverTimestamp()
      });

      if (authorId && authorId !== user.uid) {
        sendNotification(firestore, authorId, {
          title: "New Reflection Received",
          message: `${user.displayName || 'A member'} shared a reflection on your briefing: ${articleTitle}`,
          type: "MESSAGE"
        });
      }

      setNewMessage("");
    } catch (e) {
      toast({ variant: "destructive", title: "Failed to post comment" });
    }
  };

  return (
    <div className="flex flex-col h-[500px] gap-4">
      <ScrollArea className="flex-1 pr-4">
        <div className="space-y-4">
          {(!comments || comments.length === 0) ? (
            <div className="text-center py-10 opacity-30">
              <MessageCircle className="h-8 w-8 mx-auto mb-2" />
              <p className="text-[10px] font-black uppercase text-slate-400">No reflections yet</p>
            </div>
          ) : comments.map((c) => (
            <div key={c.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] font-black uppercase text-slate-900">{c.userName}</span>
                <span className="text-[8px] text-slate-400">{formatMsgTime(c.createdAt)}</span>
              </div>
              <p className="text-xs text-slate-600 font-medium italic">"{c.text}"</p>
            </div>
          ))}
        </div>
      </ScrollArea>
      <form onSubmit={handlePostComment} className="relative mt-2 shrink-0">
        <Input 
          placeholder="Share your reflection..." 
          className="h-11 rounded-xl bg-white border-slate-200 text-xs pr-12" 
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

export default function MentorshipHub() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedOffice, setSelectedOffice] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [isRequestingSession, setIsRequestingSession] = useState(false);
  const [intent, setIntent] = useState("");
  const [sessionNote, setSessionNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedLibraryItem, setSelectedLibraryItem] = useState<any>(null);
  
  const [newMessage, setNewMessage] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [isAddingArticle, setIsAddingArticle] = useState(false);
  const [editingArticle, setEditingArticle] = useState<any>(null);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const [articleForm, setArticleForm] = useState({ title: "", content: "", category: "Mantle" });
  
  const [isCreatingPoll, setIsCreatingPoll] = useState(false);
  const [pollForm, setPollForm] = useState({ question: "", options: ["", ""] });

  // Answer state
  const [answeringItem, setAnsweringId] = useState<any>(null);
  const [answerText, setAnswerText] = useState("");

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const appsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "mentorship_applications"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: applications } = useCollection(appsQuery);

  const txQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "transactions"), where("userId", "==", user.uid), where("status", "==", "VERIFIED")) : null,
    [firestore, user]
  );
  const { data: userTransactions } = useCollection(txQuery);

  const isPartner = React.useMemo(() => {
    return userTransactions?.some(tx => ["GOLD", "PLATINUM", "SILVER", "BRONZE"].includes(tx.type));
  }, [userTransactions]);

  const globalLibraryQuery = useMemoFirebase(() => 
    query(collection(firestore, "global_library"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: globalLibrary, isLoading: libraryLoading } = useCollection(globalLibraryQuery);

  const messagesQuery = useMemoFirebase(() => query(collection(firestore, "mentorship_discussions"), orderBy("createdAt", "asc")), [firestore]);
  const { data: messages } = useCollection(messagesQuery);

  const articlesQuery = useMemoFirebase(() => query(collection(firestore, "mentorship_articles"), orderBy("createdAt", "desc")), [firestore]);
  const { data: articles } = useCollection(articlesQuery);

  const pollsQuery = useMemoFirebase(() => query(collection(firestore, "mentorship_polls"), orderBy("createdAt", "desc")), [firestore]);
  const { data: polls } = useCollection(pollsQuery);

  const qaQuery = useMemoFirebase(() => query(collection(firestore, "mentorship_qa"), orderBy("createdAt", "desc")), [firestore]);
  const { data: qaItems } = useCollection(qaQuery);

  const activeAlignment = applications?.find(a => a.status === "APPROVED");
  const isAdmin = ["Admin", "High Command", "Coordinator", "Secretary"].includes(profile?.roleId || "");

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;
    try {
      await addDoc(collection(firestore, "mentorship_discussions"), {
        senderId: user.uid,
        senderName: profile?.fullName || user.displayName || "Member",
        text: newMessage,
        createdAt: serverTimestamp()
      });
      setNewMessage("");
    } catch (e) { toast({ variant: "destructive", title: "Failed to send message" }); }
  };

  const handlePostQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim() || !user) return;
    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "mentorship_qa"), {
        userId: user.uid,
        userName: profile?.fullName || user.displayName || "Member",
        question: newQuestion,
        answer: "",
        status: "PENDING",
        createdAt: serverTimestamp()
      });
      setNewQuestion("");
      toast({ title: "Question Posted" });
    } catch (e) { toast({ variant: "destructive", title: "Failed to post question" }); }
    finally { setSubmitting(false); }
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!articleForm.title.trim() || !articleForm.content.trim()) return;
    setSubmitting(true);
    try {
      if (editingArticle) {
        await updateDoc(doc(firestore, "mentorship_articles", editingArticle.id), {
          ...articleForm,
          updatedAt: serverTimestamp()
        });
        toast({ title: "Briefing Updated" });
      } else {
        await addDoc(collection(firestore, "mentorship_articles"), {
          ...articleForm,
          author: profile?.fullName || "Mentorship HQ",
          authorId: user?.uid,
          likes: [],
          createdAt: serverTimestamp()
        });
        toast({ title: "Briefing Published" });
      }
      setIsAddingArticle(false);
      setEditingArticle(null);
      setArticleForm({ title: "", content: "", category: "Mantle" });
    } catch (e) { toast({ variant: "destructive", title: "Operation failed" }); }
    finally { setSubmitting(false); }
  };

  const handleDeleteArticle = async (id: string) => {
    try {
      await deleteDoc(doc(firestore, "mentorship_articles", id));
      toast({ title: "Article Removed" });
    } catch (e) { toast({ variant: "destructive", title: "Deletion failed" }); }
  };

  const handleLikeArticle = async (article: any) => {
    if (!user) return;
    const isLiked = (article.likes || []).includes(user.uid);
    const articleRef = doc(firestore, "mentorship_articles", article.id);
    try {
      await updateDoc(articleRef, {
        likes: isLiked ? arrayRemove(user.uid) : arrayUnion(user.uid)
      });

      if (!isLiked && article.authorId && article.authorId !== user.uid) {
        sendNotification(firestore, article.authorId, {
          title: "Mentorship Briefing Liked",
          message: `${user.displayName || 'A member'} appreciated your briefing: ${article.title}`,
          type: "SUCCESS"
        });
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Like failed" });
    }
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pollForm.question.trim() || pollForm.options.some(o => !o.trim())) return;
    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "mentorship_polls"), {
        question: pollForm.question,
        options: pollForm.options.map(o => ({ text: o, votes: [] })),
        createdAt: serverTimestamp()
      });
      setIsCreatingPoll(false);
      setPollForm({ question: "", options: ["", ""] });
      toast({ title: "Poll Created" });
    } catch (e) { toast({ variant: "destructive", title: "Failed to create poll" }); }
    finally { setSubmitting(false); }
  };

  const handleVote = async (pollId: string, optionIdx: number) => {
    if (!user) return;
    const pollRef = doc(firestore, "mentorship_polls", pollId);
    const poll = polls?.find(p => p.id === pollId);
    if (!poll) return;

    const newOptions = [...poll.options];
    newOptions.forEach((opt, idx) => {
      newOptions[idx].votes = (opt.votes || []).filter((id: string) => id !== user.uid);
    });
    newOptions[optionIdx].votes.push(user.uid);

    try {
      await updateDoc(pollRef, { options: newOptions });
      toast({ title: "Vote Recorded" });
    } catch (e) { toast({ variant: "destructive", title: "Vote Failed" }); }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedOffice || !intent.trim()) return;

    setSubmitting(true);
    try {
      const appId = `${user.uid}_${selectedOffice}_${Date.now()}`;
      await setDoc(doc(firestore, "mentorship_applications", appId), {
        id: appId,
        userId: user.uid,
        userName: profile?.fullName || user.displayName || "Member",
        office: selectedOffice,
        intent,
        status: "PENDING",
        isPriority: isPartner,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      toast({ title: "Mentorship Requested", description: "Your application is being reviewed by Leadership." });
      setIsApplying(false);
      setIntent("");
    } catch (e: any) {
      toast({ variant: "destructive", title: "Application Error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeAlignment) return;

    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "mentorship_requests"), {
        userId: user.uid,
        userName: profile?.fullName || user.displayName || "Member",
        office: activeAlignment.office,
        note: sessionNote,
        status: "PENDING",
        isPriority: isPartner,
        createdAt: serverTimestamp()
      });

      toast({ title: "Session Requested", description: isPartner ? "Priority signal dispatched to HQ." : "Leadership has been notified." });
      setIsRequestingSession(false);
      setSessionNote("");
    } catch (e) {
      toast({ variant: "destructive", title: "Failed to send request" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]">
              <Crown className="h-3.5 w-3.5" />
              The Five Fold
            </div>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Mentorship Hub</h2>
          </div>
          {isPartner && (
            <Badge className="bg-accent/20 text-accent border-none px-6 py-2 rounded-full font-black uppercase text-[9px] tracking-widest flex items-center gap-2 shadow-sm shrink-0">
               <Zap className="h-4 w-4 fill-accent" /> Accelerated Alignment Active
            </Badge>
          )}
        </div>
        <p className="text-muted-foreground text-xs font-medium leading-relaxed max-w-2xl">
          Discover and align with the Five Fold offices. Engage with resources and leadership for your spiritual development.
        </p>
      </header>

      <div className="px-1">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10 px-1">
          <TabsList className="bg-slate-100 p-1 rounded-[1.5rem] h-14 w-full flex overflow-x-auto scrollbar-hide">
            <TabsTrigger value="overview" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Overview</TabsTrigger>
            <TabsTrigger value="discussion" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Discussion</TabsTrigger>
            <TabsTrigger value="articles" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Articles</TabsTrigger>
            <TabsTrigger value="polls" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Polls</TabsTrigger>
            <TabsTrigger value="qa" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Q&A</TabsTrigger>
            <TabsTrigger value="library" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Library</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-10 animate-fade-in">
            {activeAlignment && (
              <Card className="rounded-[3rem] border-none bg-primary text-white p-8 md:p-10 relative overflow-hidden shadow-2xl border-l-4 border-accent">
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none"><Crown className="h-48 w-48" /></div>
                <div className="relative z-10 space-y-8">
                  <div className="space-y-4">
                    <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[10px] uppercase tracking-widest rounded-full">Active Alignment</Badge>
                    <h3 className="text-4xl md:text-6xl font-black uppercase italic leading-[0.85] break-words">Your Mantle: <br /> <span className="text-accent">{activeAlignment.office}</span></h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button onClick={() => router.push('/dashboard/communications')} className="h-16 bg-white text-primary hover:bg-slate-100 rounded-2xl font-black uppercase italic text-xs shadow-2xl flex items-center justify-center gap-3 w-full">
                      <MessageCircle className="h-5 w-5 shrink-0" /> Send Message
                    </Button>
                    <Dialog open={isRequestingSession} onOpenChange={setIsRequestingSession}>
                      <DialogTrigger asChild>
                        <Button className="h-16 bg-black/30 hover:bg-black/40 text-white rounded-2xl font-black uppercase italic text-xs border border-white/10 flex items-center justify-center gap-3 w-full relative">
                          {isPartner && <div className="absolute -top-2 -right-2 h-6 w-6 bg-accent rounded-full flex items-center justify-center text-primary animate-pulse shadow-lg"><Zap className="h-3.5 w-3.5 fill-primary" /></div>}
                          <Calendar className="h-5 w-5 shrink-0" /> Request {isPartner ? 'Priority' : 'Direct'} Session
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg">
                        <DialogHeader>
                          <DialogTitle className="text-2xl font-black uppercase italic">Meeting Request</DialogTitle>
                          <DialogDescription className="text-slate-400">
                            {isPartner ? "Initializing high-priority session signal for institutional partners." : "Request a private mentorship session with a church leader."}
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleRequestSession} className="space-y-6 pt-6">
                          <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Session Note</Label>
                            <Textarea required placeholder="What would you like to discuss?" className="bg-white/5 border-white/10 rounded-2xl text-sm p-4" value={sessionNote} onChange={(e) => setSessionNote(e.target.value)} />
                          </div>
                          <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">
                            {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />} Send {isPartner ? 'Priority' : ''} Request
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </Card>
            )}

            <div className="grid grid-cols-1 gap-6">
              <h3 className="text-xl font-black uppercase italic px-1 flex items-center gap-3">
                <Shield className="h-5 w-5 text-accent" />
                The Five Fold Offices
              </h3>
              {OFFICES.map((office) => {
                const currentApp = applications?.find(a => a.office === office.id);
                const isApproved = currentApp?.status === "APPROVED";
                const isPending = currentApp?.status === "PENDING";

                return (
                  <Card key={office.id} className={cn("group rounded-[2.5rem] border-none shadow-xl bg-[#0b0e14] text-white overflow-hidden relative transition-all hover:scale-[1.01] h-full", isApproved && "ring-4 ring-primary ring-inset")}>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity"><office.icon className="h-64 w-64" /></div>
                    <CardHeader className="p-8 md:p-10 pb-4 relative z-10">
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-3 min-w-0 flex-1">
                          <Badge className={cn("text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest shrink-0", office.color)}>{office.role}</Badge>
                          <CardTitle className="text-3xl md:text-4xl font-black uppercase italic leading-none group-hover:text-primary transition-colors truncate">{office.title}</CardTitle>
                        </div>
                        <div className="h-16 w-16 rounded-[1.5rem] bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                          <office.icon className={cn("h-8 w-8", office.color.replace('bg-', 'text-'))} />
                        </div>
                      </div>
                      <CardDescription className="text-slate-400 text-sm md:text-base font-medium mt-4 leading-relaxed italic line-clamp-2">"{office.description}"</CardDescription>
                    </CardHeader>
                    <CardContent className="px-8 md:px-10 pb-10 space-y-8 relative z-10">
                      <div className="pt-4">
                        {isApproved ? (
                          <div className="w-full h-14 rounded-2xl bg-primary text-white flex items-center justify-center gap-3 shadow-xl">
                            <CheckCircle2 className="h-5 w-5 text-accent shrink-0" />
                            <span className="font-black uppercase text-[10px] tracking-widest">Aligned & Synchronized</span>
                          </div>
                        ) : isPending ? (
                          <div className="w-full h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center gap-3">
                            <Loader2 className="h-5 w-5 text-emerald-500 animate-spin shrink-0" />
                            <span className="text-emerald-500 font-black uppercase text-[10px] tracking-widest">Reviewing Application...</span>
                          </div>
                        ) : (
                          <Dialog open={isApplying && selectedOffice === office.id} onOpenChange={(v) => { setIsApplying(v); setSelectedOffice(v ? office.id : null); }}>
                            <DialogTrigger asChild>
                              <Button className="w-full h-14 bg-white text-black font-black uppercase text-[11px] rounded-2xl shadow-2xl hover:bg-slate-100">
                                Request Mentorship {isPartner && <Zap className="h-3.5 w-3.5 ml-2 text-primary" />}
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg">
                              <DialogHeader>
                                <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] mb-2"><office.icon className="h-4 w-4" /> Office Alignment</div>
                                <DialogTitle className="text-3xl font-black uppercase italic leading-none">{office.title} Alignment</DialogTitle>
                                <DialogDescription className="text-slate-400 font-medium pt-2">
                                  {isPartner ? "Your partnership status entitles you to priority alignment vetting." : "Tell us about your heart for this specific office."}
                                </DialogDescription>
                              </DialogHeader>
                              <form onSubmit={handleApply} className="space-y-6 pt-6">
                                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Statement of Purpose</Label>
                                  <Textarea required placeholder="Share your calling and vision..." className="bg-white/5 border-white/10 rounded-2xl text-sm p-4 text-white" value={intent} onChange={(e) => setIntent(e.target.value)} />
                                </div>
                                <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                                  {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />} Dispatch Application
                                </Button>
                              </form>
                            </DialogContent>
                          </Dialog>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="discussion" className="animate-fade-in space-y-6">
            <Card className="rounded-[2.5rem] border-none bg-white shadow-xl flex flex-col h-[550px] border border-slate-100">
              <ScrollArea className="flex-1 p-8">
                <div className="space-y-6">
                  {(!messages || messages.length === 0) ? (
                    <div className="text-center py-20 opacity-20">
                      <MessageCircle className="h-12 w-12 mx-auto mb-4" />
                      <p className="text-[10px] font-black uppercase text-slate-400">No global mentorship discussion started.</p>
                    </div>
                  ) : messages.map((msg) => {
                    const isMe = msg.senderId === user?.uid;
                    return (
                      <div key={msg.id} className={cn("flex flex-col max-w-[80%]", isMe ? "ml-auto items-end" : "items-start")}>
                        {!isMe && <span className="text-[8px] font-black uppercase text-slate-400 mb-1 px-4">{msg.senderName}</span>}
                        <div className={cn("p-4 rounded-2xl shadow-sm", isMe ? "bg-slate-900 text-white rounded-tr-none" : "bg-slate-50 text-slate-900 rounded-tl-none border border-slate-100")}>
                          <p className="text-sm font-medium">{msg.text}</p>
                          <span className="text-[7px] font-black uppercase opacity-30 mt-2 block">{formatMsgTime(msg.createdAt)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
              <form onSubmit={handleSendMessage} className="p-6 border-t border-slate-50 bg-slate-50/50 shrink-0">
                <div className="relative">
                  <Input placeholder="Share an insight..." className="h-12 bg-white rounded-xl pr-12 shadow-inner" value={newMessage} onChange={e => setNewMessage(e.target.value)} />
                  <Button type="submit" size="icon" disabled={!newMessage.trim()} className="absolute right-1 top-1 h-10 w-10 rounded-lg bg-accent text-white"><Send className="h-4 w-4" /></Button>
                </div>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="articles" className="animate-fade-in space-y-6">
            <div className="flex justify-between items-center px-2">
              <h3 className="text-xl font-black uppercase italic">Mentorship Briefings</h3>
              {isAdmin && (
                <Dialog open={isAddingArticle || !!editingArticle} onOpenChange={(v) => { if(!v) { setIsAddingArticle(false); setEditingArticle(null); setArticleForm({ title: "", content: "", category: "Mantle" }); } else { setIsAddingArticle(true); } }}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="h-10 bg-accent text-white font-black uppercase text-[9px] rounded-xl shadow-lg">Add Briefing</Button>
                  </DialogTrigger>
                  <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-3xl">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-black uppercase italic">{editingArticle ? 'Edit Briefing' : 'New Briefing'}</DialogTitle>
                      <DialogDescription className="text-slate-400">Publish professional mentorship content for all members.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSaveArticle} className="space-y-6 pt-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Category</Label>
                        <Select value={articleForm.category} onValueChange={(v) => setArticleForm({...articleForm, category: v})}>
                          <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                            <SelectItem value="Mantle" className="uppercase font-bold text-[10px]">Mantle</SelectItem>
                            <SelectItem value="Office" className="uppercase font-bold text-[10px]">Office</SelectItem>
                            <SelectItem value="Character" className="uppercase font-bold text-[10px]">Character</SelectItem>
                            <SelectItem value="Doctrine" className="uppercase font-bold text-[10px]">Doctrine</SelectItem>
                            <SelectItem value="Prophetic" className="uppercase font-bold text-[10px]">Prophetic</SelectItem>
                            <SelectItem value="Global" className="uppercase font-bold text-[10px]">Global</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Title</Label><Input required className="bg-white/5 border-white/10 h-11 text-white" value={articleForm.title} onChange={e => setArticleForm({...articleForm, title: e.target.value})} /></div>
                      <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Content</Label><Textarea required className="bg-white/5 border-white/10 min-h-[300px] text-white text-sm leading-relaxed p-6" value={articleForm.content} onChange={e => setArticleForm({...articleForm, content: e.target.value})} /></div>
                      <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                        {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                        {editingArticle ? 'Update Publication' : 'Publish Briefing'}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(!articles || articles.length === 0) ? (
                <div className="col-span-full p-20 text-center bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100">
                  <FileText className="h-10 w-10 mx-auto text-slate-200 mb-2" />
                  <p className="text-[10px] font-black uppercase text-slate-400">No briefings published yet.</p>
                </div>
              ) : (
                articles.map((article) => {
                  const isLiked = user && (article.likes || []).includes(user.uid);
                  return (
                    <Card key={article.id} className="rounded-[2rem] border-none shadow-md bg-white overflow-hidden border border-slate-50 group transition-all hover:shadow-xl flex flex-col h-full">
                      <div className="aspect-video relative overflow-hidden bg-slate-100">
                        <img src={getCategoryPhoto(article.category, article.id)} alt="" className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700" />
                        <div className="absolute top-4 right-4">
                          <Badge className="bg-primary text-white border-none font-black text-[7px] uppercase px-3 py-1 rounded-full">{article.category || 'Mantle'}</Badge>
                        </div>
                      </div>
                      <div className="p-6 space-y-4 flex-1 flex flex-col">
                        <div className="flex justify-between items-start gap-4">
                          <h4 className="text-xl font-headline font-black uppercase italic text-slate-900 leading-[0.9] tracking-tighter truncate">
                            {article.title}
                          </h4>
                          {isAdmin && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-slate-100"><MoreVertical className="h-4 w-4 text-slate-400" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-32 rounded-xl">
                                <DropdownMenuItem onClick={() => { setEditingArticle(article); setArticleForm({ title: article.title, content: article.content, category: article.category || "Mantle" }); }} className="text-[10px] font-black uppercase py-2">Edit</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDeleteArticle(article.id)} className="text-[10px] font-black uppercase text-red-500 py-2">Delete</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                          <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-accent" /> {article.author}</span>
                          <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-accent" /> {calculateReadingTime(article.content)}</span>
                        </div>

                        <p className="text-xs text-slate-500 italic line-clamp-2 mt-2">"{article.content?.substring(0, 100)}..."</p>
                        
                        <div className="mt-auto pt-6 flex flex-col gap-3">
                          <Button 
                            onClick={() => setSelectedArticle(article)}
                            className="w-full h-11 bg-primary text-white rounded-xl font-black uppercase text-[10px] shadow-lg hover:bg-accent transition-all"
                          >
                            Read Full Publication
                          </Button>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm" className={cn("flex-1 h-9 rounded-xl font-black text-[9px] uppercase gap-2", isLiked ? "bg-red-50 text-red-500" : "bg-slate-50 text-slate-400")} onClick={() => handleLikeArticle(article)}>
                              <Heart className={cn("h-3 w-3", isLiked && "fill-current")} /> {article.likes?.length || 0}
                            </Button>
                            <Button variant="ghost" size="sm" className="flex-1 h-9 rounded-xl font-black text-[9px] uppercase gap-2 bg-slate-50 text-slate-400" onClick={() => setSelectedArticle(article)}>
                              <MessageCircle className="h-3 w-3" /> Reflections
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })
              )}
            </div>
          </TabsContent>

          <TabsContent value="polls" className="animate-fade-in space-y-6">
            <div className="flex justify-between items-center px-2">
              <h3 className="text-xl font-black uppercase italic">Mentorship Polls</h3>
              {isAdmin && (
                <Dialog open={isCreatingPoll} onOpenChange={setIsCreatingPoll}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="h-10 bg-accent text-white font-black uppercase text-[9px] rounded-xl shadow-lg">Create Poll</Button>
                  </DialogTrigger>
                  <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10">
                    <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">Group Inquiry</DialogTitle></DialogHeader>
                    <form onSubmit={handleCreatePoll} className="space-y-6 pt-4">
                      <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Question</Label><Input required className="bg-white/5 border-white/10 h-11 text-white" value={pollForm.question} onChange={e => setPollForm({...pollForm, question: e.target.value})} /></div>
                      <div className="space-y-4">
                        {pollForm.options.map((opt, idx) => (
                          <Input key={idx} required placeholder={`Option ${idx+1}`} className="bg-white/5 border-white/10 h-11 text-white text-xs" value={opt} onChange={e => {
                            const next = [...pollForm.options]; next[idx] = e.target.value; setPollForm({...pollForm, options: next});
                          }} />
                        ))}
                        <Button variant="ghost" className="text-accent text-[10px] font-black uppercase p-0" onClick={() => setPollForm({...pollForm, options: [...pollForm.options, ""]})}>+ Add Option</Button>
                      </div>
                      <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">Create Poll</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(!polls || polls.length === 0) ? (
                <div className="col-span-full p-20 text-center bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100">
                  <BarChart2 className="h-10 w-10 mx-auto text-slate-200 mb-2" />
                  <p className="text-[10px] font-black uppercase text-slate-400">No active polls.</p>
                </div>
              ) : (
                polls.map((poll) => (
                  <Card key={poll.id} className="rounded-[2rem] border-none shadow-lg bg-[#0b0e14] text-white p-8 space-y-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5"><Activity className="h-16 w-16" /></div>
                    <div className="space-y-1 relative z-10">
                      <Badge className="bg-accent/20 text-accent border-none text-[7px] font-black uppercase tracking-widest">Community Poll</Badge>
                      <h4 className="text-lg font-black uppercase italic leading-tight">{poll.question}</h4>
                    </div>
                    <div className="space-y-3 relative z-10">
                      {poll.options.map((opt: any, idx: number) => {
                        const votes = opt.votes?.length || 0;
                        const totalVotes = poll.options.reduce((acc: number, curr: any) => acc + (curr.votes?.length || 0), 0);
                        const percent = totalVotes > 0 ? (votes / totalVotes) * 100 : 0;
                        const hasVoted = user && opt.votes?.includes(user.uid);

                        return (
                          <div key={idx} className="space-y-1">
                            <Button 
                              onClick={() => handleVote(poll.id, idx)}
                              variant="ghost" 
                              className={cn("w-full h-12 justify-between rounded-xl border border-white/5 font-bold text-[10px] hover:bg-white/10", hasVoted && "bg-accent/30 border-accent")}
                            >
                              <span className="truncate pr-2">{opt.text}</span>
                              <span className="opacity-50">{votes} votes</span>
                            </Button>
                            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-accent" style={{ width: `${percent}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="qa" className="animate-fade-in space-y-10">
            <Card className="rounded-[2rem] border-none bg-primary text-white p-8 relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 p-4 opacity-5"><HelpCircle className="h-24 w-24" /></div>
              <form onSubmit={handlePostQuestion} className="space-y-4 relative z-10">
                <h3 className="text-xl font-black uppercase italic">Ask a Question</h3>
                <Textarea 
                  placeholder="Submit a question for leadership oversight..." 
                  className="bg-white/10 border-none rounded-2xl min-h-[100px] text-white p-4 focus:ring-1 focus:ring-white/20"
                  value={newQuestion}
                  onChange={e => setNewQuestion(e.target.value)}
                />
                <div className="flex justify-end">
                  <Button type="submit" disabled={submitting || !newQuestion.trim()} className="h-11 px-8 bg-white text-primary rounded-xl font-black uppercase text-[10px] shadow-xl">
                    Post Question
                  </Button>
                </div>
              </form>
            </Card>

            <div className="space-y-4">
              {qaItems?.map((item) => (
                <Card key={item.id} className="rounded-3xl border-none shadow-sm bg-white overflow-hidden border border-slate-100 p-6 space-y-4 group hover:shadow-md transition-all">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8"><AvatarFallback className="bg-slate-100 text-primary text-[8px] font-black">{item.userName?.[0] || '?'}</AvatarFallback></Avatar>
                      <div className="flex flex-col">
                        <span className="text-xs font-black uppercase italic">{item.userName}</span>
                        <span className="text-[7px] font-bold text-slate-400 uppercase">{formatMsgTime(item.createdAt)}</span>
                      </div>
                    </div>
                    {item.answer && <Badge className="bg-emerald-500 text-white border-none text-[7px] font-black px-2 py-0.5 rounded-full">ANSWERED</Badge>}
                  </div>
                  <p className="text-sm font-bold text-slate-900 leading-relaxed italic border-l-2 border-accent/20 pl-4">Q: {item.question}</p>
                  
                  {item.answer && (
                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-2 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-5"><CheckCircle2 className="h-12 w-12 text-primary" /></div>
                      <div className="flex items-center gap-2 text-primary font-black uppercase text-[8px] tracking-widest">
                        <CheckCircle2 className="h-3 w-3" /> Answer:
                      </div>
                      <p className="text-xs text-slate-600 italic leading-relaxed font-medium">"{item.answer}"</p>
                    </div>
                  )}

                  {isAdmin && !item.answer && (
                    <Dialog open={answeringItem?.id === item.id} onOpenChange={(open) => {
                      if (!open) {
                        setAnsweringId(null);
                        setAnswerText("");
                      }
                    }}>
                      <DialogTrigger asChild>
                        <Button 
                          variant="ghost" 
                          onClick={() => {
                            setAnsweringId(item);
                            setAnswerText("");
                          }}
                          className="h-9 px-4 text-accent font-black uppercase text-[9px] hover:bg-accent/5 rounded-lg border border-accent/10"
                        >
                          Provide Answer
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="rounded-[2rem] bg-[#0b0e14] text-white border-none p-10 shadow-2xl">
                        <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">Official Response</DialogTitle></DialogHeader>
                        <div className="space-y-6 mt-4">
                          <p className="text-xs text-slate-400 italic">"Q: {item.question}"</p>
                          <div className="space-y-2">
                            <Label className="text-[9px] font-black uppercase text-slate-500">Response</Label>
                            <Textarea 
                              className="bg-white/5 border-white/10 rounded-xl text-white text-sm p-4 min-h-[150px]" 
                              placeholder="Type your official response..." 
                              value={answerText}
                              onChange={(e) => setAnswerText(e.target.value)}
                            />
                          </div>
                          <Button 
                            className="w-full bg-white text-black font-black uppercase h-14 rounded-full shadow-xl" 
                            disabled={!answerText.trim() || submitting}
                            onClick={async () => {
                              setSubmitting(true);
                              try {
                                await updateDoc(doc(firestore, "mentorship_qa", item.id), { 
                                  answer: answerText, 
                                  status: "ANSWERED",
                                  answeredAt: serverTimestamp(),
                                  answeredBy: user?.uid
                                });
                                
                                sendNotification(firestore, item.userId, {
                                  title: "Mentorship Signal Received",
                                  message: "A leader has provided an official response to your inquiry in the Mentorship Hub.",
                                  type: "SUCCESS"
                                });

                                toast({ title: "Answer Posted" });
                                setAnsweringId(null);
                              } catch (e) {
                                toast({ variant: "destructive", title: "Sync Failed" });
                              } finally {
                                setSubmitting(false);
                              }
                            }}
                          >
                            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit Response"}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="library" className="animate-fade-in space-y-8">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3">
                <Library className="h-5 w-5 text-primary" />
                <h3 className="text-xl font-black uppercase italic">Institutional Library</h3>
              </div>
              {libraryLoading && <Loader2 className="h-4 w-4 animate-spin text-primary opacity-40" />}
            </div>
            
            {(!globalLibrary || globalLibrary.length === 0) && !libraryLoading ? (
              <div className="p-12 text-center bg-white/50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                <BookMarked className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Library Empty</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {globalLibrary?.map((item) => (
                  <Card key={item.id} className="rounded-3xl border-none shadow-xl bg-white p-6 group hover:scale-[1.02] transition-all cursor-pointer flex flex-col justify-between h-full">
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
                          <BookMarked className="h-5 w-5" />
                        </div>
                        <Badge className="bg-slate-100 text-slate-500 border-none text-[7px] font-black uppercase shrink-0">{item.type}</Badge>
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h4 className="text-sm font-black uppercase italic text-slate-900 leading-none truncate">{item.title}</h4>
                        <p className="text-[10px] text-slate-400 font-medium italic line-clamp-2 mt-2">"{item.description || 'Core institutional text.'}"</p>
                      </div>
                    </div>
                    <Button 
                      onClick={() => setSelectedLibraryItem(item)}
                      variant="ghost" 
                      className="w-full mt-6 h-9 rounded-xl border border-slate-100 text-[9px] font-black uppercase text-primary group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all shrink-0"
                    >
                      Read More
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={!!selectedArticle} onOpenChange={(v) => !v && setSelectedArticle(null)}>
        <DialogContent className="rounded-[2.5rem] bg-white border-none p-0 max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
          <div className="p-8 md:p-12 bg-[#0b0e14] text-white shrink-0 relative overflow-hidden">
            <div className="absolute inset-0 z-0">
               <img src={getCategoryPhoto(selectedArticle?.category, selectedArticle?.id)} className="w-full h-full object-cover opacity-20" alt="" />
               <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/60 to-transparent" />
            </div>
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3">
                <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full">
                  {selectedArticle?.category || 'Mantle'}
                </Badge>
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] truncate">Growing In Faith Global Church</span>
              </div>
              <DialogTitle className="text-3xl md:text-5xl font-headline font-black uppercase italic leading-[0.9] tracking-tighter">
                {selectedArticle?.title}
              </DialogTitle>
              <div className="flex items-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-4">
                <span className="flex items-center gap-2"><User className="h-4 w-4 text-accent" /> {selectedArticle?.author}</span>
                <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-accent" /> {calculateReadingTime(selectedArticle?.content)}</span>
              </div>
            </div>
          </div>
          
          <div className="flex-1 overflow-hidden flex flex-col">
            <ScrollArea className="flex-1 p-8 md:p-16 bg-white">
              <div className="max-w-3xl mx-auto space-y-12">
                <div className="prose prose-slate max-w-none">
                  <p className="text-lg md:text-xl text-slate-700 font-medium leading-relaxed italic border-l-4 border-accent/20 pl-8 whitespace-pre-wrap break-words">
                    {selectedArticle?.content}
                  </p>
                </div>

                <div className="pt-12 border-t border-slate-100">
                  <h4 className="text-xl font-black uppercase italic text-slate-900 mb-8 flex items-center gap-3">
                    <MessageCircle className="h-6 w-6 text-accent" /> Member Reflections
                  </h4>
                  <ArticleComments 
                    articleId={selectedArticle?.id} 
                    authorId={selectedArticle?.authorId}
                    articleTitle={selectedArticle?.title}
                  />
                </div>
              </div>
            </ScrollArea>
          </div>
          
          <div className="p-8 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center shrink-0 gap-4">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0" />
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] truncate">Verified Mentorship Publication</span>
            </div>
            <Button onClick={() => setSelectedArticle(null)} className="w-full sm:w-auto h-12 px-10 bg-black text-white rounded-xl font-black uppercase text-[10px] shrink-0">
              Acknowledge Briefing
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedLibraryItem} onOpenChange={(v) => !v && setSelectedLibraryItem(null)}>
        <DialogContent className="rounded-[2.5rem] bg-white border-none p-0 max-w-4xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
          <div className="p-8 md:p-10 bg-[#0b0e14] text-white shrink-0">
            <div className="flex items-center gap-3 mb-4">
              <Badge className="bg-primary text-white border-none font-black text-[8px] uppercase tracking-widest px-3 py-1 shrink-0">
                {selectedLibraryItem?.type}
              </Badge>
              <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] truncate">Institutional Text</span>
            </div>
            <DialogTitle className="text-2xl md:text-4xl font-black uppercase italic leading-none break-words">{selectedLibraryItem?.title}</DialogTitle>
          </div>
          
          <div className="flex-1 overflow-hidden flex flex-col">
            <ScrollArea className="flex-1 p-8 md:p-16">
              <div className="max-w-none prose prose-slate text-slate-700 font-medium leading-loose text-base md:text-lg italic whitespace-pre-wrap break-words">
                {selectedLibraryItem?.content || selectedLibraryItem?.description}
                
                {selectedLibraryItem?.link && (
                  <div className="mt-12 p-8 rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 text-center space-y-6">
                    <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm shrink-0">
                      <Download className="h-8 w-8 text-primary" />
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-xl font-black uppercase italic text-slate-900">External Document</h4>
                      <p className="text-sm text-slate-500">"This resource is available for download or external reading."</p>
                    </div>
                    <Button asChild className="h-14 px-10 rounded-full bg-primary text-white font-black uppercase text-xs shadow-xl w-full sm:w-auto">
                      <a href={selectedLibraryItem.link} target="_blank" rel="noopener noreferrer">
                        Open Resource <ExternalLink className="ml-2 h-4 w-4 shrink-0" />
                      </a>
                    </Button>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
          
          <div className="p-8 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center shrink-0 gap-4">
            <div className="flex items-center gap-2 min-w-0">
              <Shield className="h-4 w-4 text-primary shrink-0" />
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] truncate">Growing In Faith Global Church</span>
            </div>
            <Button onClick={() => setSelectedLibraryItem(null)} className="w-full sm:w-auto h-12 px-8 bg-black text-white rounded-xl font-black uppercase text-[10px] shrink-0">
              Close Document
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
