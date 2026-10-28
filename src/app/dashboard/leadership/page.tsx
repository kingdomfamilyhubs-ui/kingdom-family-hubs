"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { 
  Users, 
  Search, 
  GraduationCap, 
  Rocket, 
  ShieldCheck, 
  Calendar, 
  LayoutGrid, 
  ChevronRight, 
  Flame, 
  Shield, 
  Target, 
  Radio, 
  Video, 
  Send, 
  Loader2, 
  Plus, 
  MessageCircle, 
  Layout, 
  MonitorPlay,
  Compass,
  Briefcase,
  History,
  Network,
  Scale,
  Waypoints,
  FileText,
  Crown,
  BookOpen,
  BarChart2,
  HelpCircle,
  CheckCircle2,
  Activity,
  User,
  Clock,
  Edit3,
  Trash2,
  Heart,
  MoreVertical,
  Zap,
  PlayCircle,
  Quote,
  Camera,
  ImageIcon
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useUser, useAuth, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, addDoc, updateDoc, where, deleteDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { sendNotification } from "@/lib/notifications";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";

const PRINCIPLES = [
  { id: 1, title: "Recruit", description: "Mobilizing new members into the church network.", icon: Users, color: "bg-blue-500" },
  { id: 2, title: "Identify", description: "Discerning giftings and individual purpose.", icon: Search, color: "bg-amber-500" },
  { id: 3, title: "Equip", description: "Training through Bible Institute courses.", icon: GraduationCap, color: "bg-emerald-500" },
  { id: 4, title: "Deploy", description: "Supporting members in their specific mission.", icon: Rocket, color: "bg-accent" }
];

const STRUCTURE = [
  { role: "Admin", title: "Global Visionary", responsibility: "Strategic oversight and church governance.", icon: Crown },
  { role: "Coordinator", title: "Regional Lead", responsibility: "Regional leadership oversight and regional mission paths.", icon: Compass },
  { role: "Secretary", title: "Administration", responsibility: "Communication and institutional record keeping.", icon: FileText },
  { role: "Treasurer", title: "Finance Steward", responsibility: "Financial accountability and membership tracking.", icon: Scale }
];

const CATEGORIES = ["Governance", "Strategy", "Vision", "Doctrine", "Operational", "Culture"];

function ArticleHeaderImage({ src, category, id }: { src?: string, category?: string, id: string }) {
  const resolved = useResolvedMedia(src);
  if (resolved) return <img src={resolved} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />;
  
  const fallback = getCategoryPhoto(category || "Vision", id);
  return <img src={fallback} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />;
}

function getCategoryPhoto(category: string, id: string) {
  const c = category?.toLowerCase() || "general";
  if (c.includes("vision") || c.includes("doctrine")) return `https://picsum.photos/seed/vision_${id}/800/400`;
  if (c.includes("strategy") || c.includes("governance")) return `https://picsum.photos/seed/strat_${id}/800/400`;
  if (c.includes("operational")) return `https://picsum.photos/seed/ops_${id}/800/400`;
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
    return query(collection(firestore, "leadership_articles", articleId, "comments"), orderBy("createdAt", "asc"));
  }, [firestore, articleId]);
  
  const { data: comments } = useCollection(commentsQuery);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user || !articleId) return;
    try {
      await addDoc(collection(firestore, "leadership_articles", articleId, "comments"), {
        userId: user.uid,
        userName: user.displayName || "Leader",
        text: newComment,
        createdAt: serverTimestamp()
      });
      if (authorId && authorId !== user.uid) {
        sendNotification(firestore, authorId, { title: "New Reflection Received", message: `${user.displayName || 'A leader'} shared a reflection on your briefing: ${articleTitle}`, type: "MESSAGE" });
      }
      setNewMessage("");
    } catch (e) {
      toast({ variant: "destructive", title: "Failed to post comment" });
    }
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
            <div key={c.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] font-black uppercase text-slate-900">{c.userName}</span>
                <span className="text-[8px] text-slate-400">{formatMsgTime(c.createdAt)}</span>
              </div>
              <div className="text-xs text-slate-600 font-medium italic">
                <AutoTranslate>{c.text}</AutoTranslate>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
      <form onSubmit={handlePostComment} className="relative mt-2 shrink-0">
        <Input placeholder="Share your reflection..." className="h-12 rounded-xl bg-white border-slate-200 text-xs pr-12" value={newComment} onChange={e => setNewMessage(e.target.value)} />
        <Button type="submit" size="icon" disabled={!newComment.trim()} className="absolute right-1.5 top-1.5 h-9 w-9 rounded-lg bg-primary"><Send className="h-4 w-4" /></Button>
      </form>
    </div>
  );
}

export default function LeadershipHub() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState("overview");
  const [newMessage, setNewMessage] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const [isAddingArticle, setIsAddingArticle] = useState(false);
  const [editingArticle, setEditingArticle] = useState<any>(null);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const [articleForm, setArticleForm] = useState({ title: "", content: "", category: "Strategy", imageUrl: "", targetAccount: "CHURCH" });
  
  const [isCreatingPoll, setIsCreatingPoll] = useState(false);
  const [pollForm, setPollForm] = useState({ question: "", options: ["", ""] });

  const [answeringItem, setAnsweringItem] = useState<any>(null);
  const [answerText, setAnswerText] = useState("");

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  const messagesQuery = useMemoFirebase(() => query(collection(firestore, "leadership_discussions"), orderBy("createdAt", "asc")), [firestore]);
  const { data: messages } = useCollection(messagesQuery);

  const isFullAdmin = ["High Command", "Admin", "Coordinator"].includes(profile?.roleId || "");

  // ADMIN BYPASS: Leadership Articles logic
  const articlesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    if (isFullAdmin) {
      return query(collection(firestore, "leadership_articles"), orderBy("createdAt", "desc"));
    }
    // Non-admins see nothing in Leadership Hub usually, or filter by active account
    return query(collection(firestore, "leadership_articles"), orderBy("createdAt", "desc"));
  }, [firestore, isFullAdmin]);
  const { data: articles } = useCollection(articlesQuery);

  const pollsQuery = useMemoFirebase(() => query(collection(firestore, "leadership_polls"), orderBy("createdAt", "desc")), [firestore]);
  const { data: polls } = useCollection(pollsQuery);

  const qaQuery = useMemoFirebase(() => query(collection(firestore, "leadership_qa"), orderBy("createdAt", "desc")), [firestore]);
  const { data: qaItems } = useCollection(qaQuery);

  const liveHubsQuery = useMemoFirebase(() => query(collection(firestore, "hubs"), where("isLive", "==", true)), [firestore]);
  const { data: liveBriefings } = useCollection(liveHubsQuery);

  const isAdmin = ["Admin", "High Command", "Coordinator", "Secretary"].includes(profile?.roleId || "");

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const signalId = `art_cover_${Date.now()}`;
      await storeMedia(signalId, file);
      setArticleForm(prev => ({ ...prev, imageUrl: signalId }));
      toast({ title: "Visual Signal Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;
    try {
      await addDoc(collection(firestore, "leadership_discussions"), {
        senderId: user.uid,
        senderName: profile?.fullName || user.displayName || "Leader",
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
      await addDoc(collection(firestore, "leadership_qa"), {
        userId: user.uid,
        userName: profile?.fullName || user.displayName || "Leader",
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
        await updateDoc(doc(firestore, "leadership_articles", editingArticle.id), { ...articleForm, updatedAt: serverTimestamp() });
        toast({ title: "Briefing Updated" });
      } else {
        await addDoc(collection(firestore, "leadership_articles"), { ...articleForm, author: profile?.fullName || "Admin HQ", authorId: user?.uid, likes: [], createdAt: serverTimestamp() });
        toast({ title: "Briefing Published" });
      }
      setIsAddingArticle(false);
      setEditingArticle(null);
      setArticleForm({ title: "", content: "", category: "Strategy", imageUrl: "", targetAccount: "CHURCH" });
    } catch (e) { toast({ variant: "destructive", title: "Operation failed" }); }
    finally { setSubmitting(false); }
  };

  const handleDeleteArticle = async (id: string) => {
    try {
      await deleteDoc(doc(firestore, "leadership_articles", id));
      toast({ title: "Article Removed" });
    } catch (e) { toast({ variant: "destructive", title: "Deletion failed" }); }
  };

  const handleLikeArticle = async (article: any) => {
    if (!user) return;
    const isLiked = (article.likes || []).includes(user.uid);
    const articleRef = doc(firestore, "leadership_articles", article.id);
    try {
      await updateDoc(articleRef, { likes: isLiked ? arrayRemove(user.uid) : arrayUnion(user.uid) });
      if (!isLiked && article.authorId && article.authorId !== user.uid) {
        sendNotification(firestore, article.authorId, { title: "Strategic Briefing Liked", message: `${user.displayName || 'A leader'} appreciated your briefing: ${article.title}`, type: "SUCCESS" });
      }
    } catch (e) { toast({ variant: "destructive", title: "Like failed" }); }
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pollForm.question.trim() || pollForm.options.some(o => !o.trim())) return;
    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "leadership_polls"), { question: pollForm.question, options: pollForm.options.map(o => ({ text: o, votes: [] })), createdAt: serverTimestamp() });
      setIsCreatingPoll(false);
      setPollForm({ question: "", options: ["", ""] });
      toast({ title: "Poll Created" });
    } catch (e) { toast({ variant: "destructive", title: "Failed to create poll" }); }
    finally { setSubmitting(false); }
  };

  const handleVote = async (pollId: string, optionIdx: number) => {
    if (!user) return;
    const pollRef = doc(firestore, "leadership_polls", pollId);
    const poll = polls?.find(p => p.id === pollId);
    if (!poll) return;
    const newOptions = poll.options.map((opt: any, idx: number) => ({
      ...opt,
      votes: idx === optionIdx 
        ? ((opt.votes || []).includes(user.uid) ? opt.votes : [...(opt.votes || []), user.uid])
        : (opt.votes || []).filter((id: string) => id !== user.uid)
    }));
    try {
      await updateDoc(pollRef, { options: newOptions });
      toast({ title: "Vote Recorded" });
    } catch (e) { toast({ variant: "destructive", title: "Vote Error" }); }
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-20">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]"><Shield className="h-3.5 w-3.5" /> Leadership Hub</div>
        <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Leadership Hub</h2>
      </header>

      <div className="px-1">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10 px-1">
          <TabsList className="bg-slate-100 p-1 rounded-[1.5rem] h-14 w-full flex overflow-x-auto scrollbar-hide">
            {["Overview", "Structure", "Discussion", "Articles", "Polls", "Q&A", "Boardroom"].map((t) => (
              <TabsTrigger key={t} value={t.toLowerCase()} className="flex-1 rounded-xl font-black uppercase italic text-[10px]">{t}</TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="overview" className="space-y-10 animate-fade-in">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {PRINCIPLES.map((p) => (
                <Card key={p.id} className="rounded-[2rem] border-none bg-[#0b0e14] text-white p-5 shadow-xl relative overflow-hidden group border-t-2 border-accent/20">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><p.icon className="h-10 w-10" /></div>
                  <div className="relative z-10 space-y-3">
                    <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center shadow-lg", p.color)}><p.icon className="h-5 w-5 text-white" /></div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-black uppercase italic leading-none"><AutoTranslate>{p.title}</AutoTranslate></h4>
                      <div className="text-[8px] text-slate-400 font-bold uppercase tracking-widest"><AutoTranslate>{p.description}</AutoTranslate></div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="structure" className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {STRUCTURE.map((pos) => (
                <Card key={pos.role} className="rounded-[2.5rem] border-none bg-white shadow-xl p-6 group hover:shadow-2xl transition-all border border-slate-100">
                  <div className="flex items-start gap-5">
                    <div className="h-12 w-12 rounded-xl bg-slate-900 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors shrink-0 shadow-lg"><pos.icon className="h-6 w-6" /></div>
                    <div className="space-y-2">
                      <Badge className="bg-accent/10 text-accent border-none text-[7px] font-black uppercase tracking-widest px-2 py-0.5">{pos.role}</Badge>
                      <h4 className="text-lg font-black uppercase italic leading-none text-slate-900"><AutoTranslate>{pos.title}</AutoTranslate></h4>
                      <div className="text-xs text-slate-500 font-medium italic leading-relaxed">"<AutoTranslate>{pos.responsibility}</AutoTranslate>"</div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="discussion" className="animate-fade-in">
             <Card className="rounded-[2.5rem] border-none bg-white shadow-xl flex flex-col h-[550px] border border-slate-100">
              <ScrollArea className="flex-1 p-8">
                <div className="space-y-6">
                  {messages?.map((msg) => {
                    const isMe = msg.senderId === user?.uid;
                    return (
                      <div key={msg.id} className={cn("flex flex-col max-w-[80%]", isMe ? "ml-auto items-end" : "items-start")}>
                        <div className={cn("p-4 rounded-2xl shadow-sm", isMe ? "bg-slate-900 text-white rounded-tr-none" : "bg-slate-50 text-slate-900 rounded-tl-none border border-slate-100")}>
                          <div className="text-sm font-medium">
                              <AutoTranslate>{msg.text}</AutoTranslate>
                          </div>
                          <span className="text-[7px] font-black uppercase opacity-30 mt-2 block">{formatMsgTime(msg.createdAt)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
              <form onSubmit={handleSendMessage} className="p-6 border-t border-slate-50 bg-slate-50/50">
                <div className="relative">
                  <Input placeholder="Share insights..." className="h-12 bg-white rounded-xl pr-12 shadow-inner" value={newMessage} onChange={e => setNewMessage(e.target.value)} />
                  <Button type="submit" size="icon" disabled={!newMessage.trim()} className="absolute right-1 top-1 h-10 w-10 rounded-lg bg-accent text-white"><Send className="h-4 w-4" /></Button>
                </div>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="articles" className="animate-fade-in space-y-8">
             <div className="flex justify-between items-center px-2">
                <h3 className="text-xl font-black uppercase italic">Strategic Briefings</h3>
                {isAdmin && (
                  <Button onClick={() => { setEditingArticle(null); setArticleForm({ title: "", content: "", category: "Strategy", imageUrl: "", targetAccount: "CHURCH" }); setIsAddingArticle(true); }} className="h-10 px-6 rounded-xl bg-accent text-white font-black uppercase text-[10px] shadow-lg">New Briefing</Button>
                )}
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {articles?.map((article) => (
                  <Card key={article.id} className="rounded-[2rem] border-none shadow-md bg-white overflow-hidden border border-slate-100 group transition-all hover:shadow-xl flex flex-col h-full">
                    <div className="aspect-video relative overflow-hidden bg-slate-100 shrink-0">
                      <ArticleHeaderImage src={article.imageUrl} category={article.category} id={article.id} />
                      <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                        <Badge className="bg-primary text-white border-none font-black text-[7px] uppercase px-3 py-1 rounded-full">{article.category}</Badge>
                        <Badge variant="outline" className="bg-white/90 backdrop-blur-md text-[#0b0e14] border-none font-black text-[6px] px-2 py-0.5 rounded-sm uppercase">
                          {article.targetAccount || 'CHURCH'} SECTOR
                        </Badge>
                      </div>
                    </div>
                    <CardHeader className="p-6 pb-2">
                       <h4 className="text-xl font-headline font-black uppercase italic text-slate-900 leading-[0.9] tracking-tighter truncate"><AutoTranslate>{article.title}</AutoTranslate></h4>
                    </CardHeader>
                    <CardContent className="px-6 flex-1 pt-2"><div className="text-xs text-slate-500 italic line-clamp-3">"<AutoTranslate>{article.content}</AutoTranslate>"</div></CardContent>
                    <CardFooter className="p-6 pt-0"><Button onClick={() => setSelectedArticle(article)} className="w-full h-11 bg-primary text-white rounded-xl font-black uppercase text-[10px]">Read Briefing</Button></CardFooter>
                  </Card>
                ))}
             </div>
          </TabsContent>

          <TabsContent value="polls" className="animate-fade-in">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {polls?.map((poll) => (
                  <Card key={poll.id} className="rounded-[2rem] border-none shadow-lg bg-[#0b0e14] text-white p-8 space-y-6">
                     <Badge className="bg-accent/20 text-accent border-none text-[7px] font-black uppercase tracking-widest w-fit">Poll</Badge>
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

          <TabsContent value="qa" className="animate-fade-in">
             <div className="space-y-4">
                {qaItems?.map((item) => (
                  <Card key={item.id} className="rounded-3xl border-none shadow-sm bg-white overflow-hidden border border-slate-100 p-6 space-y-4">
                    <div className="flex justify-between items-start">
                       <span className="text-xs font-black uppercase italic">{item.userName}</span>
                       {item.answer && <Badge className="bg-emerald-500 text-white border-none text-[7px] font-black px-2 py-0.5 rounded-full">ANSWERED</Badge>}
                    </div>
                    <div className="text-sm font-bold text-slate-900 leading-relaxed italic border-l-2 border-accent/20 pl-4">Q: <AutoTranslate>{item.question}</AutoTranslate></div>
                    {item.answer && <div className="text-xs text-slate-600 italic leading-relaxed font-medium bg-slate-50 p-4 rounded-xl">Ans: <AutoTranslate>{item.answer}</AutoTranslate></div>}
                    
                    {isAdmin && !item.answer && (
                      <Dialog open={answeringItem?.id === item.id} onOpenChange={(open) => {
                        if (!open) {
                          setAnsweringItem(null);
                          setAnswerText("");
                        }
                      }}>
                        <DialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            onClick={() => {
                              setAnsweringItem(item);
                              setAnswerText("");
                            }}
                            className="h-9 px-4 text-accent font-black uppercase text-[9px] hover:bg-accent/5 rounded-lg border border-accent/10"
                          >
                            Provide Official Response
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="rounded-2xl bg-[#0b0e14] text-white border-none p-8">
                          <DialogHeader><DialogTitle className="text-xl font-black uppercase italic">Official Response</DialogTitle></DialogHeader>
                          <div className="space-y-4 mt-4">
                            <div className="text-xs text-slate-400 italic">"Q: <AutoTranslate>{item.question}</AutoTranslate>"</div>
                            <Textarea 
                              className="bg-white/5 border-white/10 rounded-xl text-white text-sm p-4 min-h-[150px]" 
                              placeholder="Type your official response..." 
                              value={answerText}
                              onChange={(e) => setAnswerText(e.target.value)}
                            />
                            <Button 
                              className="w-full bg-white text-black font-black uppercase h-11 rounded-full" 
                              disabled={!answerText.trim() || submitting}
                              onClick={async () => {
                                setSubmitting(true);
                                try {
                                  await updateDoc(doc(firestore, "leadership_qa", item.id), { 
                                    answer: answerText, 
                                    status: "ANSWERED",
                                    answeredAt: serverTimestamp(),
                                    answeredBy: user?.uid
                                  });
                                  
                                  sendNotification(firestore, item.userId, {
                                    title: "Question Answered",
                                    message: `A leader has answered your question in the Leadership Hub.`,
                                    type: "SUCCESS"
                                  });

                                  toast({ title: "Response Posted" });
                                  setAnsweringItem(null);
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

          <TabsContent value="boardroom" className="space-y-8 animate-fade-in">
             <Card className="rounded-[3rem] border-none bg-primary text-white p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden border-l-8 border-accent">
                <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none"><Crown className="h-48 w-48" /></div>
                <div className="space-y-4 relative z-10 flex-1">
                   <div className="flex items-center gap-3">
                      <div className="h-3 w-3 bg-accent rounded-full animate-pulse" />
                      <Badge className="bg-white/20 text-white border-none font-black text-[10px] uppercase tracking-widest px-4 py-1">Permanent Coordinate</Badge>
                   </div>
                   <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Leadership <br /> Round Table</h3>
                   <p className="text-white/60 text-sm md:text-lg font-medium italic leading-relaxed max-xl:max-w-xl">"Strategic synchronization room for all High Command and Coordinator personnel."</p>
                </div>
                <Button 
                  onClick={() => router.push(`/dashboard/meetings/roundtable-hq?title=${encodeURIComponent('Leadership Round Table')}`, { scroll: false })}
                  className="h-20 px-12 bg-white text-primary hover:bg-accent hover:text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95 shrink-0 w-full md:w-auto"
                >
                   <PlayCircle className="h-6 w-6 mr-3" /> Join Primary Signal
                </Button>
             </Card>

             <div className="grid grid-cols-1 gap-4 pt-10">
                <div className="flex items-center gap-3 px-2">
                   <div className="h-1 w-8 bg-slate-200 rounded-full" />
                   <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Active Hub Briefings</h4>
                </div>
                {(!liveBriefings || liveBriefings.length === 0) ? (
                   <Card className="rounded-[3rem] border-none bg-slate-900 text-white p-12 text-center space-y-6">
                      <Video className="h-10 w-10 mx-auto text-slate-700" />
                      <p className="text-slate-500 text-xs font-medium italic">"No active hub boardroom signals detected."</p>
                   </Card>
                ) : (
                   <div className="grid grid-cols-1 gap-4">
                      {liveBriefings.map((brief) => (
                        <Card key={brief.id} className="rounded-[2rem] border-none bg-white p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl border border-slate-100 group hover:border-primary/20 transition-all">
                           <div className="flex items-center gap-5">
                              <div className="h-14 w-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                                 <MonitorPlay className="h-7 w-7" />
                              </div>
                              <div>
                                 <h4 className="text-lg font-black uppercase italic text-slate-900 leading-none"><AutoTranslate>{brief.name}</AutoTranslate> Briefing</h4>
                                 <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Sector Active</span>
                              </div>
                           </div>
                           <Button onClick={() => router.push(`/dashboard/meetings/${brief.id}?title=${encodeURIComponent(brief.name)}`, { scroll: false })} className="h-11 px-8 bg-[#0b0e14] text-white font-black uppercase text-[9px] rounded-xl shadow-lg">Join Signal</Button>
                        </Card>
                      ))}
                   </div>
                )}
             </div>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={!!selectedArticle} onOpenChange={(v) => !v && setSelectedArticle(null)}>
        <DialogContent className="rounded-[2.5rem] bg-white border-none p-0 max-w-7xl h-[95vh] flex flex-col overflow-hidden shadow-2xl">
          <div className="p-8 md:p-12 bg-[#0b0e14] text-white shrink-0 relative overflow-hidden">
            <div className="absolute inset-0 z-0">
               <ArticleHeaderImage src={selectedArticle?.imageUrl} category={selectedArticle?.category} id={selectedArticle?.id || 'reading'} />
               <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/60 to-transparent" />
            </div>
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3">
                <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full">{selectedArticle?.category}</Badge>
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Growing In Faith Global Church</span>
              </div>
              <DialogTitle className="text-3xl md:text-6xl font-headline font-black uppercase italic leading-[0.9] tracking-tighter"><AutoTranslate>{selectedArticle?.title}</AutoTranslate></DialogTitle>
              <div className="flex items-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-4">
                <span className="flex items-center gap-2"><User className="h-4 w-4 text-accent" /> {selectedArticle?.author}</span>
                <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-accent" /> {selectedArticle?.content ? calculateReadingTime(selectedArticle.content) : '15 min read'}</span>
              </div>
            </div>
          </div>
          
          <div className="flex-1 overflow-hidden min-h-0">
            <div className="grid grid-cols-1 lg:grid-cols-12 h-full min-h-0">
              <div className="lg:col-span-8 border-r border-slate-100 h-full flex flex-col min-h-0">
                <ScrollArea className="flex-1 p-8 md:p-20 bg-white">
                  <div className="max-w-4xl mx-auto">
                    <div className="text-xl md:text-3xl lg:text-4xl text-slate-900 font-bold leading-relaxed italic border-l-8 border-accent/20 pl-8 md:pl-12 whitespace-pre-wrap break-words">
                      <AutoTranslate>{selectedArticle?.content}</AutoTranslate>
                    </div>
                  </div>
                </ScrollArea>
              </div>

              <div className="lg:col-span-4 h-full flex flex-col bg-slate-50/50 overflow-hidden min-h-0">
                <div className="p-8 border-b border-slate-100 bg-white/50 shrink-0">
                  <h4 className="text-xl font-black uppercase italic text-slate-900 flex items-center gap-3">
                    <MessageCircle className="h-6 w-6 text-accent" /> Reflections
                  </h4>
                </div>
                <div className="flex-1 p-6 md:p-8 overflow-hidden min-h-0">
                  <ArticleComments 
                    articleId={selectedArticle?.id} 
                    authorId={selectedArticle?.authorId} 
                    articleTitle={selectedArticle?.title} 
                  />
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddingArticle} onOpenChange={setIsAddingArticle}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-2xl overflow-y-auto max-h-[90vh]">
          <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">New Strategic Briefing</DialogTitle></DialogHeader>
          <form onSubmit={handleSaveArticle} className="space-y-6 pt-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Category</Label>
                  <Select onValueChange={(v) => setArticleForm({...articleForm, category: v})} value={articleForm.category}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0b0e14] text-white">
                      {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Title</Label>
                  <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={articleForm.title} onChange={e => setArticleForm({...articleForm, title: e.target.value})} />
                </div>
             </div>

             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Target Perspective</Label>
                <Select value={articleForm.targetAccount} onValueChange={(v) => setArticleForm({...articleForm, targetAccount: v})}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white text-[10px] font-black uppercase">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                    <SelectItem value="VISITOR" className="text-[10px] font-black uppercase">VISITOR CENTRE</SelectItem>
                    <SelectItem value="HUB" className="text-[10px] font-black uppercase">FAMILY HUB</SelectItem>
                    <SelectItem value="CHURCH" className="text-[10px] font-black uppercase">CHURCH CITIZENSHIP</SelectItem>
                  </SelectContent>
                </Select>
             </div>

             <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Strategic Cover</Label>
               <div 
                 className="aspect-video bg-white/5 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-3 cursor-pointer overflow-hidden relative group"
                 onClick={() => fileInputRef.current?.click()}
               >
                 {articleForm.imageUrl ? (
                   <ArticleHeaderImage src={articleForm.imageUrl} id="form" />
                 ) : (
                   <>
                     <ImageIcon className="h-8 w-8 text-slate-600 group-hover:text-primary transition-colors" />
                     <span className="text-[9px] font-black uppercase text-slate-500">Dispatch Photo Cover</span>
                   </>
                 )}
                 {isUploading && (
                   <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                     <Loader2 className="h-6 w-6 animate-spin text-primary" />
                   </div>
                 )}
               </div>
               <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
             </div>

             <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase text-slate-500">Content / Intelligence</Label>
               <Textarea required className="bg-white/5 border-white/10 min-h-[250px] rounded-xl text-white" value={articleForm.content} onChange={e => setArticleForm({...articleForm, content: e.target.value})} />
             </div>
             <Button type="submit" disabled={submitting || isUploading} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">
               {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2" />}
               Publish Briefing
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
