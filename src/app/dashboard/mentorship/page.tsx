"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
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
  Send,
  Calendar,
  Zap,
  User,
  Clock,
  Heart,
  MoreVertical,
  Edit3,
  Trash2,
  HelpCircle,
  Video,
  MonitorPlay,
  Quote,
  Type,
  Megaphone,
  Lock,
  ShieldAlert
} from "lucide-react";
import { useUser, useAuth, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, where, doc, serverTimestamp, addDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove, setDoc } from "firebase/firestore";
import { deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];
const checkIsAdmin = (email?: string | null) => email && ADMIN_EMAILS.includes(email.toLowerCase());

const OFFICES = [
  { id: "APOSTLE", title: "Apostolic", icon: Crown, color: "bg-amber-500", description: "Governance, strategy, and organizational oversight.", role: "The Builder" },
  { id: "PROPHET", title: "Prophetic", icon: Bird, color: "bg-purple-500", description: "Insight, vision, and organizational alignment.", role: "The Voice" },
  { id: "EVANGELIST", title: "Evangelistic", icon: Flame, color: "bg-red-500", description: "Expansion, outreach, and church growth.", role: "The Gatherer" },
  { id: "PASTOR", title: "Pastoral", icon: Shield, color: "bg-emerald-500", description: "Shepherding, care, and local hub stability.", role: "The Guardian" },
  { id: "TEACHER", title: "Teaching", icon: BookOpen, color: "bg-blue-500", description: "Instruction, doctrine, and structural clarity.", role: "The Architect" }
];

const formatMsgTime = (date: any) => {
  if (!date) return "Just now";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return "Recently";
  }
};

function getCategoryPhoto(category: string, id: string) {
  const c = category?.toLowerCase() || "general";
  if (c.includes("mantle") || c.includes("office")) return `https://picsum.photos/seed/mantle_${id}/800/400`;
  if (c.includes("character")) return `https://picsum.photos/seed/char_${id}/800/400`;
  if (c.includes("prophetic")) return `https://picsum.photos/seed/prophet_${id}/800/400`;
  return `https://picsum.photos/seed/mentorship_${id}/800/400`;
}

const calculateReadingTime = (content: string) => {
  const wordsPerMinute = 200;
  const words = content?.split(/\s+/).length || 0;
  const minutes = Math.ceil(words / wordsPerMinute);
  return `${minutes} min read`;
};

function ArticleComments({ articleId, authorId, articleTitle, isAdmin }: { articleId?: string, authorId?: string, articleTitle?: string, isAdmin?: boolean }) {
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
          title: "New Reflection",
          message: `${user.displayName || 'A member'} shared a reflection on your briefing: ${articleTitle}`,
          type: "MESSAGE"
        });
      }
      setNewMessage("");
    } catch (e) {
      toast({ variant: "destructive", title: "Comment Error" });
    }
  };

  const handleDeleteComment = (commentId: string) => {
    if (!articleId) return;
    deleteDocumentNonBlocking(doc(firestore, "mentorship_articles", articleId, "comments", commentId));
    toast({ title: "Reflection removed" });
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
            <div key={c.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100 group">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] font-black uppercase text-slate-900">{c.userName}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[8px] text-slate-400">{formatMsgTime(c.createdAt)}</span>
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
  const [submitting, setSubmitting] = useState(false);

  const [newMessage, setNewMessage] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [isAddingArticle, setIsAddingArticle] = useState(false);
  const [editingArticle, setEditingArticle] = useState<any>(null);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const [articleForm, setArticleForm] = useState({ title: "", content: "", category: "Mantle" });
  
  const [isCreatingPoll, setIsCreatingPoll] = useState(false);
  const [pollForm, setPollForm] = useState({ question: "", options: ["", ""] });

  const [answeringItem, setAnsweringItem] = useState<any>(null);
  const [answerText, setAnswerText] = useState("");

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const settingsRef = useMemoFirebase(() => doc(firestore, "settings", "system"), [firestore]);
  const { data: settings } = useDoc(settingsRef);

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

  const messagesQuery = useMemoFirebase(() => query(collection(firestore, "mentorship_discussions"), orderBy("createdAt", "asc")), [firestore]);
  const { data: messages } = useCollection(messagesQuery);

  const articlesQuery = useMemoFirebase(() => query(collection(firestore, "mentorship_articles"), orderBy("createdAt", "desc")), [firestore]);
  const { data: articles } = useCollection(articlesQuery);

  const pollsQuery = useMemoFirebase(() => query(collection(firestore, "mentorship_polls"), orderBy("createdAt", "desc")), [firestore]);
  const { data: polls } = useCollection(pollsQuery);

  const qaQuery = useMemoFirebase(() => query(collection(firestore, "mentorship_qa"), orderBy("createdAt", "desc")), [firestore]);
  const { data: qaItems } = useCollection(qaQuery);

  const isFullAdmin = checkIsAdmin(user?.email) || profile?.roleId === "High Command";
  const isLocked = settings?.mentorshipLocked && !isFullAdmin;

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
    } catch (e) { toast({ variant: "destructive", title: "Dispatch Error" }); }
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
      toast({ title: "Question Dispatched" });
    } catch (e) { toast({ variant: "destructive", title: "Dispatch Failed" }); }
    finally { setSubmitting(false); }
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!articleForm.title.trim() || !articleForm.content.trim()) return;
    setSubmitting(true);
    try {
      if (editingArticle) {
        await updateDoc(doc(firestore, "mentorship_articles", editingArticle.id), { ...articleForm, updatedAt: serverTimestamp() });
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
    } catch (e) { toast({ variant: "destructive", title: "Publication Error" }); }
    finally { setSubmitting(false); }
  };

  const handleDeleteArticle = async (id: string) => {
    try {
      await deleteDoc(doc(firestore, "mentorship_articles", id));
      toast({ title: "Briefing Removed" });
    } catch (e) { toast({ variant: "destructive", title: "Deletion Failed" }); }
  };

  const handleLikeArticle = async (article: any) => {
    if (!user) return;
    const isLiked = (article.likes || []).includes(user.uid);
    try {
      await updateDoc(doc(firestore, "mentorship_articles", article.id), {
        likes: isLiked ? arrayRemove(user.uid) : arrayUnion(user.uid)
      });
    } catch (e) { toast({ variant: "destructive", title: "Protocol Error" }); }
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
      toast({ title: "Poll Established" });
    } catch (e) { toast({ variant: "destructive", title: "Poll Failure" }); }
    finally { setSubmitting(false); }
  };

  const handleVote = async (pollId: string, optionIdx: number) => {
    if (!user) return;
    const poll = polls?.find(p => p.id === pollId);
    if (!poll) return;
    const newOptions = poll.options.map((opt: any, idx: number) => {
      const currentVotes = opt.votes || [];
      const updatedVotes = idx === optionIdx 
        ? (currentVotes.includes(user.uid) ? currentVotes : [...currentVotes, user.uid])
        : currentVotes.filter((id: string) => id !== user.uid);
      return { ...opt, votes: updatedVotes };
    });
    try {
      await updateDoc(doc(firestore, "mentorship_polls", pollId), { options: newOptions });
      toast({ title: "Vote Captured" });
    } catch (e) { toast({ variant: "destructive", title: "Vote Error" }); }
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
      toast({ title: "Alignment Requested" });
      setIsApplying(false);
      setIntent("");
    } catch (e) { toast({ variant: "destructive", title: "Application Error" }); }
    finally { setSubmitting(false); }
  };

  const handleDeleteQuestion = (qId: string) => {
    deleteDocumentNonBlocking(doc(firestore, "mentorship_qa", qId));
    toast({ title: "Question removed" });
  };

  if (isLocked) {
    return (
      <div className="max-w-5xl mx-auto p-4 md:p-8 flex flex-col items-center justify-center min-h-[60vh] space-y-8 animate-fade-in text-center">
        <div className="h-24 w-24 rounded-[2rem] bg-indigo-600/10 border border-indigo-600/20 flex items-center justify-center">
          <Lock className="h-12 w-12 text-indigo-600" />
        </div>
        <div className="space-y-4 max-w-md">
          <h2 className="text-3xl font-black uppercase italic text-indigo-600 leading-none">Mantle Access Blocked</h2>
          <p className="text-slate-500 font-medium italic">
            "The Mentorship Hub is currently under institutional security oversight. Alignment requests are temporarily suspended."
          </p>
        </div>
        <Button variant="outline" className="rounded-full h-12 px-10 border-2 uppercase font-black text-[10px]" onClick={() => router.push('/dashboard')}>
          Back to Terminal
        </Button>
      </div>
    );
  }

  const activeAlignment = applications?.find(a => a.status === "APPROVED");

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]">
              <Crown className="h-3.5 w-3.5" /> Mentorship Portal
            </div>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Five Fold Alignment</h2>
          </div>
          {isPartner && (
            <Badge className="bg-accent/20 text-accent border-none px-6 py-2 rounded-full font-black uppercase text-[9px] tracking-widest flex items-center gap-2 shadow-sm shrink-0">
               <Zap className="h-4 w-4 fill-accent" /> Priority Processing
            </Badge>
          )}
        </div>
      </header>

      <div className="px-1">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10 px-1">
          <TabsList className="bg-slate-100 p-1 rounded-[1.5rem] h-14 w-full flex overflow-x-auto scrollbar-hide">
            {["Overview", "Discussion", "Articles", "Polls", "Q&A"].map((t) => (
              <TabsTrigger key={t} value={t.toLowerCase()} className="flex-1 rounded-xl font-black uppercase italic text-[10px]">{t}</TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="overview" className="space-y-10 animate-fade-in">
            {activeAlignment && (
              <Card className="rounded-[3rem] border-none bg-primary text-white p-8 md:p-10 relative overflow-hidden shadow-2xl border-l-4 border-accent">
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none"><Crown className="h-48 w-48" /></div>
                <div className="relative z-10 space-y-8">
                  <div className="space-y-4">
                    <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full">Synchronized Mantle</Badge>
                    <h3 className="text-4xl md:text-6xl font-black uppercase italic leading-[0.85]">{activeAlignment.office}</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button onClick={() => router.push('/dashboard/communications')} className="h-14 bg-white text-primary hover:bg-slate-100 rounded-2xl font-black uppercase italic text-[10px] flex items-center justify-center gap-3">
                      <MessageSquare className="h-4 w-4" /> Secure Signal
                    </Button>
                    <Button onClick={() => setIsRequestingSession(true)} className="h-14 bg-black/20 hover:bg-black/40 text-white rounded-2xl font-black uppercase italic text-[10px] border border-white/10 flex items-center justify-center gap-3">
                      <Calendar className="h-4 w-4" /> Request Briefing
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            <div className="grid grid-cols-1 gap-6">
              {OFFICES.map((office) => {
                const currentApp = applications?.find(a => a.office === office.id);
                const isApproved = currentApp?.status === "APPROVED";
                const isPending = currentApp?.status === "PENDING";

                return (
                  <Card key={office.id} className={cn("group rounded-[2.5rem] border-none shadow-xl bg-[#0b0e14] text-white overflow-hidden relative transition-all hover:scale-[1.01] h-full", isApproved && "ring-4 ring-primary ring-inset")}>
                    <CardHeader className="p-8 md:p-10 relative z-10 flex flex-row justify-between items-start">
                      <div className="space-y-4">
                        <Badge className={cn("text-white border-none px-4 py-1 font-black text-[9px] uppercase", office.color)}>{office.role}</Badge>
                        <CardTitle className="text-3xl font-black uppercase italic">{office.title}</CardTitle>
                        <div className="text-slate-400 text-sm italic font-medium max-w-xl">"<AutoTranslate>{office.description}</AutoTranslate>"</div>
                      </div>
                      <office.icon className={cn("h-12 w-12", office.color.replace('bg-', 'text-'))} />
                    </CardHeader>
                    <CardFooter className="p-8 md:p-10 pt-0 relative z-10">
                      {isApproved ? (
                        <div className="w-full h-14 rounded-xl bg-primary text-white flex items-center justify-center gap-3"><CheckCircle2 className="h-4 w-4" /><span className="font-black text-[10px] uppercase">Aligned</span></div>
                      ) : isPending ? (
                        <div className="w-full h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center gap-3"><Loader2 className="h-4 w-4 animate-spin" /><span className="text-[10px] font-black uppercase">Vetting...</span></div>
                      ) : (
                        <Dialog open={isApplying && selectedOffice === office.id} onOpenChange={(v) => { setIsApplying(v); setSelectedOffice(v ? office.id : null); }}>
                          <DialogTrigger asChild><Button className="w-full h-14 bg-white text-black font-black uppercase text-[10px] rounded-xl hover:bg-slate-100">Request Alignment</Button></DialogTrigger>
                          <DialogContent className="rounded-[2rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
                            <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">{office.title} Enrollment</DialogTitle></DialogHeader>
                            <form onSubmit={handleApply} className="space-y-6 pt-6">
                              <Label className="text-[10px] font-black uppercase text-slate-500">Mantle Intent</Label>
                              <Textarea required placeholder="Describe your calling..." className="bg-white/5 border-white/10 h-32 rounded-xl text-white text-sm p-4" value={intent} onChange={e => setIntent(e.target.value)} />
                              <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">{submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Dispatch Application"}</Button>
                            </form>
                          </DialogContent>
                        </Dialog>
                      )}
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="discussion" className="animate-fade-in space-y-6">
            <Card className="rounded-[2.5rem] border-none bg-white shadow-xl flex flex-col h-[550px] border border-slate-100">
              <ScrollArea className="flex-1 p-8">
                <div className="space-y-6">
                  {messages?.map((msg) => {
                    const isMe = msg.senderId === user?.uid;
                    return (
                      <div key={msg.id} className={cn("flex flex-col max-w-[80%]", isMe ? "ml-auto items-end" : "items-start")}>
                        {!isMe && <span className="text-[8px] font-black uppercase text-slate-400 mb-1 px-4">{msg.senderName}</span>}
                        <div className={cn("p-4 rounded-2xl shadow-sm", isMe ? "bg-slate-900 text-white rounded-tr-none" : "bg-slate-50 text-slate-900 rounded-tl-none border border-slate-100")}>
                          <div className="text-sm font-medium"><AutoTranslate>{msg.text}</AutoTranslate></div>
                          <span className="text-[7px] font-black uppercase opacity-30 mt-2 block">{formatMsgTime(msg.createdAt)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
              <form onSubmit={handleSendMessage} className="p-6 border-t border-slate-50 bg-slate-50/50">
                <div className="relative">
                  <Input placeholder="Share an insight..." className="h-12 bg-white rounded-xl pr-12 shadow-inner" value={newMessage} onChange={e => setNewMessage(e.target.value)} />
                  <Button type="submit" size="icon" disabled={!newMessage.trim()} className="absolute right-1 top-1 h-10 w-10 rounded-lg bg-accent text-white"><Send className="h-4 w-4" /></Button>
                </div>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="articles" className="animate-fade-in space-y-6">
            <div className="flex justify-between items-center px-2">
              <h3 className="text-xl font-black uppercase italic">Briefings</h3>
              {isFullAdmin && <Button onClick={() => setIsAddingArticle(true)} className="bg-accent text-white h-10 px-6 rounded-xl font-black uppercase text-[10px]">Add Briefing</Button>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles?.map((article) => (
                <Card key={article.id} className="rounded-[2rem] border-none shadow-md bg-white overflow-hidden group hover:shadow-xl flex flex-col h-full border border-slate-100">
                  <CardHeader className="p-0">
                    <div className="aspect-video relative overflow-hidden bg-slate-100"><img src={getCategoryPhoto(article.category, article.id)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" /></div>
                  </CardHeader>
                  <CardContent className="p-6 flex-1 space-y-4">
                    <Badge className="bg-primary/5 text-primary border-none font-black text-[7px] uppercase px-3 py-1 rounded-full">{article.category}</Badge>
                    <h4 className="text-xl font-black uppercase italic text-slate-900 leading-[0.9] truncate"><AutoTranslate>{article.title}</AutoTranslate></h4>
                    <div className="text-xs text-slate-500 italic line-clamp-2">"<AutoTranslate>{article.content}</AutoTranslate>"</div>
                  </CardContent>
                  <CardFooter className="p-6 pt-0"><Button onClick={() => setSelectedArticle(article)} className="w-full h-11 bg-primary text-white rounded-xl font-black uppercase text-[10px]">Read Briefing</Button></CardFooter>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="polls" className="animate-fade-in space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {polls?.map((poll) => (
                <Card key={poll.id} className="rounded-[2rem] border-none shadow-lg bg-[#0b0e14] text-white p-8 space-y-6">
                  <h4 className="text-lg font-black uppercase italic leading-tight"><AutoTranslate>{poll.question}</AutoTranslate></h4>
                  <div className="space-y-3">
                    {poll.options.map((opt: any, idx: number) => (
                      <Button key={idx} onClick={() => handleVote(poll.id, idx)} variant="ghost" className="w-full h-12 justify-between rounded-xl border border-white/5 font-bold text-[10px] hover:bg-white/10">
                        <span><AutoTranslate>{opt.text}</AutoTranslate></span>
                        <span className="opacity-50">{(opt.votes?.length || 0)} votes</span>
                      </Button>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="qa" className="animate-fade-in space-y-10">
            <Card className="rounded-[2rem] border-none bg-primary text-white p-8 relative overflow-hidden shadow-2xl">
              <form onSubmit={handlePostQuestion} className="space-y-4">
                <h3 className="text-xl font-black uppercase italic">Inquiry Terminal</h3>
                <Textarea placeholder="Dispatch a question to HQ..." className="bg-white/10 border-none rounded-2xl min-h-[100px] text-white p-4" value={newQuestion} onChange={e => setNewQuestion(e.target.value)} />
                <Button type="submit" disabled={submitting || !newQuestion.trim()} className="h-11 px-8 bg-white text-primary rounded-xl font-black uppercase text-[10px]">Send Inquiry</Button>
              </form>
            </Card>
            <div className="space-y-4">
              {qaItems?.map((item) => (
                <Card key={item.id} className="rounded-3xl border-none bg-white p-6 space-y-4 shadow-sm border border-slate-100 group">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-black uppercase italic">{item.userName}</span>
                    <div className="flex items-center gap-2">
                       {item.answer && <Badge className="bg-emerald-500 text-white border-none text-[7px] font-black px-2 rounded-full">ANSWERED</Badge>}
                       {(item.userId === user?.uid || isFullAdmin) && (
                         <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity text-red-500" onClick={() => handleDeleteQuestion(item.id)}>
                            <Trash2 className="h-4 w-4" />
                         </Button>
                       )}
                    </div>
                  </div>
                  <div className="text-sm font-bold text-slate-900 italic border-l-2 border-accent pl-4">Q: <AutoTranslate>{item.question}</AutoTranslate></div>
                  {item.answer && <div className="text-xs text-slate-600 font-medium bg-slate-50 p-4 rounded-xl italic">Ans: <AutoTranslate>{item.answer}</AutoTranslate></div>}
                  {isFullAdmin && !item.answer && (
                    <Button variant="ghost" onClick={() => setAnsweringItem(item)} className="h-9 px-4 text-accent font-black uppercase text-[9px] border border-accent/10">Provide Response</Button>
                  )}
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={!!selectedArticle} onOpenChange={(v) => !v && setSelectedArticle(null)}>
        <DialogContent className="rounded-[2.5rem] bg-white border-none p-0 max-w-4xl h-[90vh] flex flex-col overflow-hidden">
          <div className="p-10 bg-[#0b0e14] text-white shrink-0">
             <Badge className="bg-primary text-white border-none font-black text-[8px] uppercase tracking-widest mb-4">{selectedArticle?.category}</Badge>
             <DialogTitle className="text-2xl md:text-4xl font-black uppercase italic"><AutoTranslate>{selectedArticle?.title}</AutoTranslate></DialogTitle>
             <div className="flex items-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-4">
                <span className="flex items-center gap-2"><User className="h-4 w-4 text-accent" /> {selectedArticle?.author}</span>
                <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-accent" /> {selectedArticle?.content ? calculateReadingTime(selectedArticle.content) : '15 min read'}</span>
              </div>
          </div>
          <ScrollArea className="flex-1 p-8 md:p-12">
            <div className="space-y-12">
              <div className="text-lg text-slate-700 font-medium leading-relaxed italic border-l-4 border-accent/20 pl-8 whitespace-pre-wrap"><AutoTranslate>{selectedArticle?.content}</AutoTranslate></div>
              <div className="pt-12 border-t border-slate-100">
                <h4 className="text-xl font-black uppercase italic text-slate-900 mb-8 flex items-center gap-3">
                  <MessageCircle className="h-6 w-6 text-accent" /> Reflections
                </h4>
                <ArticleComments articleId={selectedArticle?.id} authorId={selectedArticle?.authorId} articleTitle={selectedArticle?.title} isAdmin={isFullAdmin} />
              </div>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddingArticle} onOpenChange={setIsAddingArticle}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-2xl">
          <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">Add Briefing</DialogTitle></DialogHeader>
          <form onSubmit={handleSaveArticle} className="space-y-6 pt-4">
             <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase text-slate-500">Category</Label>
               <Select onValueChange={(v) => setArticleForm({...articleForm, category: v})} value={articleForm.category}>
                 <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                   <SelectValue placeholder="Select" />
                 </SelectTrigger>
                 <SelectContent className="bg-[#0b0e14] text-white">
                   {["Mantle", "Character", "Prophetic", "Vision"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                 </SelectContent>
               </Select>
             </div>
             <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase text-slate-500">Title</Label>
               <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={articleForm.title} onChange={e => setArticleForm({...articleForm, title: e.target.value})} />
             </div>
             <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase text-slate-500">Content</Label>
               <Textarea required className="bg-white/5 border-white/10 min-h-[200px] rounded-xl text-white" value={articleForm.content} onChange={e => setArticleForm({...articleForm, content: e.target.value})} />
             </div>
             <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">
               {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "Publish Briefing"}
             </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!answeringItem} onOpenChange={(v) => !v && setAnsweringItem(null)}>
        <DialogContent className="rounded-[2rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
          <DialogHeader><DialogTitle className="text-xl font-black uppercase italic">Mantle Response</DialogTitle></DialogHeader>
          <div className="space-y-6 pt-4">
            <div className="text-xs text-slate-400 italic">"Q: <AutoTranslate>{answeringItem?.question}</AutoTranslate>"</div>
            <Textarea required placeholder="Official response..." className="bg-white/5 border-white/10 rounded-xl text-white text-sm p-4 h-40" value={answerText} onChange={e => setAnswerText(e.target.value)} />
            <Button onClick={async () => {
              setSubmitting(true);
              try {
                await updateDoc(doc(firestore, "mentorship_qa", answeringItem.id), { answer: answerText, status: "ANSWERED", answeredAt: serverTimestamp(), answeredBy: user?.uid });
                toast({ title: "Response Synchronized" });
                setAnsweringItem(null);
                setAnswerText("");
              } catch (e) { toast({ variant: "destructive", title: "Sync Failed" }); }
              finally { setSubmitting(false); }
            }} disabled={submitting || !answerText.trim()} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Dispatch Answer</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}