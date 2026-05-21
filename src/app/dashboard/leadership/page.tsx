"use client";

import React, { useState } from "react";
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
  MoreVertical
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, addDoc, updateDoc, where, deleteDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { sendNotification } from "@/lib/notifications";
import { cn } from "@/lib/utils";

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

function getCategoryPhoto(category: string, id: string) {
  const c = category?.toLowerCase() || "general";
  if (c.includes("vision") || c.includes("doctrine")) return `https://picsum.photos/seed/vision_${id}/800/400`;
  if (c.includes("strategy") || c.includes("governance")) return `https://picsum.photos/seed/strat_${id}/800/400`;
  if (c.includes("operational")) return `https://picsum.photos/seed/ops_${id}/800/400`;
  return `https://picsum.photos/seed/lead_${id}/800/400`;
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
        sendNotification(firestore, authorId, {
          title: "New Briefing Reflection Received",
          message: `${user.displayName || 'A leader'} shared a reflection on: ${articleTitle}`,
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
              <p className="text-[10px] font-black uppercase text-slate-400">No reflections shared yet</p>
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
          placeholder="Share your strategic reflection..." 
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

export default function LeadershipHub() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [newMessage, setNewMessage] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  
  const [isAddingArticle, setIsAddingArticle] = useState(false);
  const [editingArticle, setEditingArticle] = useState<any>(null);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const [articleForm, setArticleForm] = useState({ title: "", content: "", category: "Strategy" });
  
  const [isCreatingPoll, setIsCreatingPoll] = useState(false);
  const [pollForm, setPollForm] = useState({ question: "", options: ["", ""] });

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  const messagesQuery = useMemoFirebase(() => query(collection(firestore, "leadership_discussions"), orderBy("createdAt", "asc")), [firestore]);
  const { data: messages } = useCollection(messagesQuery);

  const articlesQuery = useMemoFirebase(() => query(collection(firestore, "leadership_articles"), orderBy("createdAt", "desc")), [firestore]);
  const { data: articles } = useCollection(articlesQuery);

  const pollsQuery = useMemoFirebase(() => query(collection(firestore, "leadership_polls"), orderBy("createdAt", "desc")), [firestore]);
  const { data: polls } = useCollection(pollsQuery);

  const qaQuery = useMemoFirebase(() => query(collection(firestore, "leadership_qa"), orderBy("createdAt", "desc")), [firestore]);
  const { data: qaItems } = useCollection(qaQuery);

  const liveHubsQuery = useMemoFirebase(() => query(collection(firestore, "hubs"), where("isLive", "==", true)), [firestore]);
  const { data: liveBriefings } = useCollection(liveHubsQuery);

  const isAdmin = ["Admin", "High Command", "Coordinator", "Secretary"].includes(profile?.roleId || "");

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
        await updateDoc(doc(firestore, "leadership_articles", editingArticle.id), {
          ...articleForm,
          updatedAt: serverTimestamp()
        });
        toast({ title: "Briefing Updated" });
      } else {
        await addDoc(collection(firestore, "leadership_articles"), {
          ...articleForm,
          author: profile?.fullName || "Admin HQ",
          authorId: user?.uid,
          likes: [],
          createdAt: serverTimestamp()
        });
        toast({ title: "Briefing Published" });
      }
      setIsAddingArticle(false);
      setEditingArticle(null);
      setArticleForm({ title: "", content: "", category: "Strategy" });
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
      await updateDoc(articleRef, {
        likes: isLiked ? arrayRemove(user.uid) : arrayUnion(user.uid)
      });

      if (!isLiked && article.authorId && article.authorId !== user.uid) {
        sendNotification(firestore, article.authorId, {
          title: "Strategic Briefing Liked",
          message: `${user.displayName || 'A leader'} appreciated your briefing: ${article.title}`,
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
      await addDoc(collection(firestore, "leadership_polls"), {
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
    const pollRef = doc(firestore, "leadership_polls", pollId);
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

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-1">
        <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]">
          <Shield className="h-3.5 w-3.5" />
          Leadership Hub
        </div>
        <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Leadership Hub</h2>
        <p className="text-muted-foreground text-xs font-medium leading-relaxed max-w-2xl">
          Identifying, equipping, and deploying members into their God-given purpose and assignment.
        </p>
      </header>

      <div className="px-1">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10 px-1">
          <TabsList className="bg-slate-100 p-1 rounded-[1.5rem] h-14 w-full flex overflow-x-auto scrollbar-hide">
            <TabsTrigger value="overview" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Overview</TabsTrigger>
            <TabsTrigger value="structure" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Structure</TabsTrigger>
            <TabsTrigger value="discussion" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Discussion</TabsTrigger>
            <TabsTrigger value="articles" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Articles</TabsTrigger>
            <TabsTrigger value="polls" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Polls</TabsTrigger>
            <TabsTrigger value="qa" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Q&A</TabsTrigger>
            <TabsTrigger value="boardroom" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Boardroom</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-10 animate-fade-in">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {PRINCIPLES.map((p) => (
                <Card key={p.id} className="rounded-[2rem] border-none bg-[#0b0e14] text-white p-5 shadow-xl relative overflow-hidden group border-t-2 border-accent/20">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><p.icon className="h-10 w-10" /></div>
                  <div className="relative z-10 space-y-3">
                    <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center shadow-lg", p.color)}><p.icon className="h-5 w-5 text-white" /></div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-black uppercase italic leading-none">{p.title}</h4>
                      <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">{p.description}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-3 px-1">
                <Network className="h-4 w-4 text-accent" />
                <h3 className="text-lg font-black uppercase italic">Leadership Sectors</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { title: "Meeting Protocols", href: "/dashboard/leadership/meeting-formats", icon: Layout, desc: "Instructional Briefings" },
                  { title: "Event Calendar", href: "/dashboard/leadership/calendar", icon: Calendar, desc: "Global Schedule" },
                  { title: "Mentorship", href: "/dashboard/mentorship", icon: Crown, desc: "Mantle Alignment" },
                  { title: "Accountability", href: "/dashboard/leadership/accountability", icon: ShieldCheck, desc: "Oversight Logs" }
                ].map((sector) => (
                  <Card key={sector.title} className="rounded-[2rem] border-none shadow-sm bg-white hover:bg-slate-50 transition-all cursor-pointer group p-5 border border-slate-100" onClick={() => router.push(sector.href)}>
                    <div className="h-10 w-10 rounded-xl bg-slate-900 flex items-center justify-center text-accent mb-4 group-hover:scale-110 transition-transform shadow-lg">
                      <sector.icon className="h-5 w-5" />
                    </div>
                    <h4 className="font-black uppercase italic text-xs mb-1 text-slate-900">{sector.title}</h4>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{sector.desc}</p>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="structure" className="space-y-8 animate-fade-in">
            <div className="flex items-center gap-3 px-1">
              <Waypoints className="h-4 w-4 text-accent" />
              <h3 className="text-lg font-black uppercase italic">Church Structure</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {STRUCTURE.map((pos) => (
                <Card key={pos.role} className="rounded-[2.5rem] border-none bg-white shadow-xl p-6 group hover:shadow-2xl transition-all border border-slate-100">
                  <div className="flex items-start gap-5">
                    <div className="h-12 w-12 rounded-xl bg-slate-900 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors shrink-0 shadow-lg">
                      <pos.icon className="h-6 w-6" />
                    </div>
                    <div className="space-y-2">
                      <div className="space-y-1">
                        <Badge className="bg-accent/10 text-accent border-none text-[7px] font-black uppercase tracking-widest px-2 py-0.5">{pos.role}</Badge>
                        <h4 className="text-lg font-black uppercase italic leading-none text-slate-900">{pos.title}</h4>
                      </div>
                      <p className="text-xs text-slate-500 font-medium italic leading-relaxed">"{pos.responsibility}"</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="discussion" className="animate-fade-in space-y-6">
            <Card className="rounded-[2.5rem] border-none bg-white shadow-xl flex flex-col h-[550px] border border-slate-100">
              <ScrollArea className="flex-1 p-8">
                <div className="space-y-6">
                  {(!messages || messages.length === 0) ? (
                    <div className="text-center py-20 opacity-20">
                      <MessageCircle className="h-12 w-12 mx-auto mb-4" />
                      <p className="text-[10px] font-black uppercase text-slate-400">No leadership discussion started.</p>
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
              <h3 className="text-xl font-black uppercase italic">Briefings</h3>
              {isAdmin && (
                <Dialog open={isAddingArticle || !!editingArticle} onOpenChange={(v) => { if(!v) { setIsAddingArticle(false); setEditingArticle(null); setArticleForm({ title: "", content: "", category: "Strategy" }); } else { setIsAddingArticle(true); } }}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="h-10 bg-accent text-white font-black uppercase text-[9px] rounded-xl shadow-lg">Add Briefing</Button>
                  </DialogTrigger>
                  <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-3xl">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-black uppercase italic">{editingArticle ? 'Edit Briefing' : 'New Briefing'}</DialogTitle>
                      <DialogDescription className="text-slate-400">Publish professional governance doctrine and briefings.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSaveArticle} className="space-y-6 pt-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Category</Label>
                        <Select value={articleForm.category} onValueChange={(v) => setArticleForm({...articleForm, category: v})}>
                          <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                            {CATEGORIES.map(c => <SelectItem key={c} value={c} className="uppercase font-bold text-[10px]">{c}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Title</Label>
                        <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={articleForm.title} onChange={e => setArticleForm({...articleForm, title: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Content</Label>
                        <Textarea required className="bg-white/5 border-white/10 min-h-[300px] text-white text-sm leading-relaxed p-6" value={articleForm.content} onChange={e => setArticleForm({...articleForm, content: e.target.value})} />
                      </div>
                      <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                        {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                        {editingArticle ? 'Update' : 'Publish'}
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
                          <Badge className="bg-primary text-white border-none font-black text-[7px] uppercase px-3 py-1 rounded-full">{article.category || 'Strategy'}</Badge>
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
                                <DropdownMenuItem onClick={() => { setEditingArticle(article); setArticleForm({ title: article.title, content: article.content, category: article.category || "Strategy" }); }} className="text-[10px] font-black uppercase py-2">Edit</DropdownMenuItem>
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
              <h3 className="text-xl font-black uppercase italic">Polls</h3>
              {isAdmin && (
                <Dialog open={isCreatingPoll} onOpenChange={setIsCreatingPoll}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="h-10 bg-accent text-white font-black uppercase text-[9px] rounded-xl shadow-lg">Create Poll</Button>
                  </DialogTrigger>
                  <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10">
                    <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">Strategic Inquiry</DialogTitle></DialogHeader>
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
                      <Badge className="bg-accent/20 text-accent border-none text-[7px] font-black uppercase tracking-widest">Poll</Badge>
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
                  placeholder="Submit a question for admin review..." 
                  className="bg-white/10 border-none rounded-2xl min-h-[100px] text-white p-4 focus:ring-1 focus:ring-white/20"
                  value={newQuestion}
                  onChange={e => setNewQuestion(e.target.value)}
                />
                <div className="flex justify-end">
                  <Button type="submit" disabled={submitting || !newQuestion.trim()} className="h-11 px-8 bg-white text-primary rounded-xl font-black uppercase text-[10px] shadow-xl">
                    Submit Question
                  </Button>
                </div>
              </form>
            </Card>

            <div className="space-y-4">
              {qaItems?.map((item) => (
                <Card key={item.id} className="rounded-3xl border-none shadow-sm bg-white overflow-hidden border border-slate-100 p-6 space-y-4 group hover:shadow-md transition-all">
                  <div className="p-6 space-y-4">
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
                          <CheckCircle2 className="h-3 w-3" /> Admin Response:
                        </div>
                        <p className="text-xs text-slate-600 italic leading-relaxed font-medium">"{item.answer}"</p>
                      </div>
                    )}

                    {isAdmin && !item.answer && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" className="h-9 px-4 text-accent font-black uppercase text-[9px] hover:bg-accent/5 rounded-lg border border-accent/10">Provide Response</Button>
                        </DialogTrigger>
                        <DialogContent className="rounded-[2rem] bg-[#0b0e14] text-white border-none p-10 shadow-2xl">
                          <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">Admin Response</DialogTitle></DialogHeader>
                          <div className="space-y-6 mt-4">
                            <p className="text-xs text-slate-400 italic">"Q: {item.question}"</p>
                            <div className="space-y-2">
                              <Label className="text-[9px] font-black uppercase text-slate-500">Response</Label>
                              <Textarea id="qa-ans" className="bg-white/5 border-white/10 rounded-xl text-white text-sm p-4 min-h-[150px]" placeholder="Type answer..." />
                            </div>
                            <Button className="w-full bg-white text-black font-black uppercase h-14 rounded-full shadow-xl" onClick={async () => {
                              const input = document.getElementById('qa-ans') as HTMLTextAreaElement;
                              const ans = input?.value;
                              if (!ans) return;
                              await updateDoc(doc(firestore, "leadership_qa", item.id), { answer: ans, status: "ANSWERED" });
                              
                              // Notify User
                              sendNotification(firestore, item.userId, {
                                title: "Admin Response Received",
                                message: "Admin has responded to your inquiry in the Leadership Hub.",
                                type: "SUCCESS"
                              });

                              toast({ title: "Response Posted" });
                            }}>Submit to Portal</Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="boardroom" className="space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-1">
              <div className="space-y-1">
                <h3 className="text-lg font-black uppercase italic flex items-center gap-3">
                  <MonitorPlay className="h-5 w-5 text-accent" />
                  Live Meeting Signals
                </h3>
              </div>
              {isAdmin && (
                <Button 
                  onClick={() => {
                    const id = `BOARDROOM-${Math.random().toString(36).substring(7).toUpperCase()}`;
                    router.push(`/dashboard/meetings/${id}?title=${encodeURIComponent('Admin Boardroom')}`, { scroll: false });
                  }} 
                  className="h-10 px-8 bg-primary text-white font-black uppercase rounded-xl shadow-xl text-[10px]"
                >
                  <Plus className="h-4 w-4 mr-2 text-accent" /> Start New Meeting
                </Button>
              )}
            </div>

            {(!liveBriefings || liveBriefings.length === 0) ? (
              <Card className="rounded-[3rem] border-none bg-slate-900 text-white p-12 text-center space-y-6 shadow-2xl">
                <div className="h-14 w-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
                  <Video className="h-7 w-7 text-slate-700" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-black uppercase italic">Boardroom Clear</h4>
                  <p className="text-slate-500 text-xs font-medium italic">"No active meeting signals detected."</p>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {liveBriefings.map((brief) => (
                  <Card key={brief.id} className="rounded-[2rem] border-none bg-primary text-white p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden border-l-4 border-accent transition-all hover:scale-[1.01]">
                    <div className="flex items-center gap-5 relative z-10 min-w-0 flex-1">
                      <div className="h-14 w-14 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center relative shrink-0">
                        <MonitorPlay className="h-7 w-7 text-white" />
                        <div className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-red-500 rounded-full border-primary animate-ping" />
                      </div>
                      <div className="space-y-1 min-w-0 flex-1">
                        <h4 className="text-lg font-black uppercase italic leading-none truncate">{brief.name} Briefing</h4>
                        <p className="text-[8px] font-bold text-white/50 uppercase tracking-widest">Location {brief.city}</p>
                      </div>
                    </div>
                    <Button onClick={() => router.push(`/dashboard/meetings/${brief.id}?title=${encodeURIComponent(brief.name)}`, { scroll: false })} className="h-10 px-8 bg-white text-primary font-black uppercase text-[10px] rounded-xl shadow-xl w-full md:w-auto hover:bg-accent hover:text-white transition-all">
                      Join Meeting
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* ARTICLE READING TERMINAL */}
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
                  {selectedArticle?.category || 'Governance'}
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
            <div className="flex items-center gap-2 min-0">
              <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0" />
              <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] truncate">Verified Governance Publication</span>
            </div>
            <Button onClick={() => setSelectedArticle(null)} className="h-12 px-10 bg-[#0b0e14] text-white rounded-xl font-black uppercase text-[10px] shadow-xl hover:bg-black transition-all">
              Acknowledge Briefing
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}