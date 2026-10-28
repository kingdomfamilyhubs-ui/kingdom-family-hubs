"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  BookOpen, 
  MessageCircle, 
  BarChart2, 
  HelpCircle, 
  ChevronLeft, 
  Video, 
  Send, 
  Plus, 
  Loader2, 
  User, 
  Clock, 
  FileText, 
  ShieldCheck,
  Zap,
  MoreVertical,
  Trash2,
  Edit3,
  CheckCircle2,
  Users,
  ChevronRight,
  Heart,
  Image as ImageIcon,
  Library,
  ExternalLink,
  Download,
  Shield,
  X,
  Camera
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, addDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";
import { sendNotification } from "@/lib/notifications";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/context/LanguageContext";
import { AutoTranslate } from "@/components/auto-translate";
import { useResolvedMedia, storeMedia } from "@/lib/media-vault";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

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

function StudyHeaderImage({ src, studyId }: { src?: string, studyId: string }) {
  const resolved = useResolvedMedia(src);
  return (
    <div className="absolute inset-0 z-0">
      {resolved ? (
        <img src={resolved} className="w-full h-full object-cover opacity-30" alt="" />
      ) : (
        <img src={`https://picsum.photos/seed/study_header_${studyId}/1200/400`} className="w-full h-full object-cover opacity-20" alt="" />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 to-slate-900" />
    </div>
  );
}

function ArticleHeaderImage({ src, category, id }: { src?: string, category?: string, id: string }) {
  const resolved = useResolvedMedia(src);
  if (resolved) return <img src={resolved} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />;
  
  const fallback = getCategoryPhoto(category || "Scripture", id);
  return <img src={fallback} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />;
}

function getCategoryPhoto(category: string, id: string) {
  const c = category?.toLowerCase() || "general";
  if (c.includes("scripture") || c.includes("doctrine")) return `https://picsum.photos/seed/bible_${id}/800/400`;
  if (c.includes("leadership")) return `https://picsum.photos/seed/lead_${id}/800/400`;
  if (c.includes("finance")) return `https://picsum.photos/seed/finance_${id}/800/400`;
  if (c.includes("lifestyle")) return `https://picsum.photos/seed/life_${id}/800/400`;
  return `https://picsum.photos/seed/${id}/800/400`;
}

function ArticleComments({ studyId, articleId, authorId, articleTitle, isAdmin }: { studyId: string, articleId?: string, authorId?: string, articleTitle?: string, isAdmin?: boolean }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [newComment, setNewMessage] = useState("");
  
  const commentsQuery = useMemoFirebase(() => {
    if (!firestore || !studyId || !articleId) return null;
    return query(collection(firestore, "bible_studies", studyId, "articles", articleId, "comments"), orderBy("createdAt", "asc"));
  }, [firestore, studyId, articleId]);
  
  const { data: comments } = useCollection(commentsQuery);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user || !articleId) return;
    try {
      await addDoc(collection(firestore, "bible_studies", studyId, "articles", articleId, "comments"), {
        userId: user.uid,
        userName: user.displayName || "Member",
        text: newComment,
        createdAt: serverTimestamp()
      });

      if (authorId && authorId !== user.uid) {
        sendNotification(firestore, authorId, {
          title: "New Reflection",
          message: `${user.displayName || 'A member'} reflected on your article: ${articleTitle}`,
          type: "MESSAGE"
        });
      }

      setNewMessage("");
    } catch (e) {
      toast({ variant: "destructive", title: "Failed to post comment" });
    }
  };

  const handleDeleteComment = (commentId: string) => {
    if (!articleId) return;
    deleteDocumentNonBlocking(doc(firestore, "bible_studies", studyId, "articles", articleId, "comments", commentId));
    toast({ title: "Reflection removed" });
  };

  return (
    <div className="flex flex-col h-full gap-4 overflow-hidden min-h-0">
      <ScrollArea className="flex-1 pr-4">
        <div className="space-y-4">
          {(!comments || comments.length === 0) ? (
            <div className="text-center py-10 opacity-30">
              <MessageCircle className="h-8 w-8 mx-auto mb-2" />
              <p className="text-[10px] font-black uppercase text-slate-400">No reflections shared yet</p>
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
          className="h-12 rounded-xl bg-white border-slate-200 text-xs pr-12" 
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

export default function BibleStudyPortal() {
  const { studyId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState("discussion");
  const [newMessage, setNewMessage] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const [isAddingArticle, setIsAddingArticle] = useState(false);
  const [editingArticle, setEditingArticle] = useState<any>(null);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const [articleForm, setArticleForm] = useState({ title: "", content: "", category: "Scripture", imageUrl: "" });
  
  const [isCreatingPoll, setIsCreatingPoll] = useState(false);
  const [pollForm, setPollForm] = useState({ question: "", options: ["", ""] });

  const [answeringItem, setAnsweringItem] = useState<any>(null);
  const [answerText, setAnswerText] = useState("");

  const studyRef = useMemoFirebase(() => doc(firestore, "bible_studies", studyId as string), [firestore, studyId]);
  const { data: study, isLoading: studyLoading } = useDoc(studyRef);

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  const articlesQuery = useMemoFirebase(() => query(collection(firestore, "bible_studies", studyId as string, "articles"), orderBy("createdAt", "desc")), [firestore, studyId]);
  const { data: articles } = useCollection(articlesQuery);

  const messagesQuery = useMemoFirebase(() => query(collection(firestore, "bible_studies", studyId as string, "messages"), orderBy("createdAt", "asc")), [firestore, studyId]);
  const { data: messages } = useCollection(messagesQuery);

  const pollsQuery = useMemoFirebase(() => query(collection(firestore, "bible_studies", studyId as string, "polls"), orderBy("createdAt", "desc")), [firestore, studyId]);
  const { data: polls } = useCollection(pollsQuery);

  const qaQuery = useMemoFirebase(() => query(collection(firestore, "bible_studies", studyId as string, "qa"), orderBy("createdAt", "desc")), [firestore, studyId]);
  const { data: qaItems } = useCollection(qaQuery);

  const isAdmin = ["Admin", "High Command", "Coordinator", "Secretary"].includes(profile?.roleId || "") || profile?.fullName === study?.leaderName;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const signalId = `study_art_${Date.now()}`;
      await storeMedia(signalId, file);
      setArticleForm(prev => ({ ...prev, imageUrl: signalId }));
      toast({ title: "Visual Signal Synchronized" });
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
      await addDoc(collection(firestore, "bible_studies", studyId as string, "messages"), {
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
      await addDoc(collection(firestore, "bible_studies", studyId as string, "qa"), {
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
        await updateDoc(doc(firestore, "bible_studies", studyId as string, "articles", editingArticle.id), {
          ...articleForm,
          updatedAt: serverTimestamp()
        });
        toast({ title: "Article Updated" });
      } else {
        await addDoc(collection(firestore, "bible_studies", studyId as string, "articles"), {
          ...articleForm,
          author: profile?.fullName || "Leader",
          authorId: user?.uid,
          likes: [],
          createdAt: serverTimestamp()
        });
        toast({ title: "Article Published" });
      }
      setIsAddingArticle(false);
      setEditingArticle(null);
      setArticleForm({ title: "", content: "", category: "Scripture", imageUrl: "" });
    } catch (e) { toast({ variant: "destructive", title: "Operation failed" }); }
    finally { setSubmitting(false); }
  };

  const handleDeleteArticle = async (id: string) => {
    try {
      await deleteDoc(doc(firestore, "bible_studies", studyId as string, "articles", id));
      toast({ title: "Article Removed" });
    } catch (e) { toast({ variant: "destructive", title: "Deletion failed" }); }
  };

  const handleLikeArticle = async (article: any) => {
    if (!user) return;
    const isLiked = (article.likes || []).includes(user.uid);
    const articleRef = doc(firestore, "bible_studies", studyId as string, "articles", article.id);
    try {
      await updateDoc(articleRef, {
        likes: isLiked ? arrayRemove(user.uid) : arrayUnion(user.uid)
      });

      if (!isLiked && article.authorId && article.authorId !== user.uid) {
        sendNotification(firestore, article.authorId, {
          title: "Article Liked",
          message: `${user.displayName || 'A member'} liked your article: ${article.title}`,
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
      await addDoc(collection(firestore, "bible_studies", studyId as string, "polls"), {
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
    const pollRef = doc(firestore, "bible_studies", studyId as string, "polls", pollId);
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

  const handleAttend = () => {
    if (study?.meetingUrl) window.open(study.meetingUrl, "_blank");
    else router.push(`/dashboard/meetings/${studyId}?title=${encodeURIComponent(study?.title + ' Study')}`, { scroll: false });
  };

  const handleDeleteQuestion = (qId: string) => {
    deleteDocumentNonBlocking(doc(firestore, "bible_studies", studyId as string, "qa", qId));
    toast({ title: "Question removed" });
  };

  if (studyLoading) return <div className="p-32 text-center"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary opacity-20" /></div>;
  if (!study) return <div className="p-20 text-center font-black uppercase">Study Group Not Found</div>;

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20">
      <header className="flex items-center justify-between px-2">
        <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px]" onClick={() => router.push('/dashboard/bible-study')}>
          <ChevronLeft className="h-4 w-4 mr-2" /> {t('back')}
        </Button>
        <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full">
          Bible Study Portal
        </Badge>
      </header>

      <div className="relative rounded-[2.5rem] overflow-hidden bg-slate-900 text-white p-8 md:p-12 shadow-2xl">
        <StudyHeaderImage src={study.headerURL} studyId={studyId as string} />
        
        <div className="relative z-10 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-[0.2em]">
              <ShieldCheck className="h-4 w-4" /> Study Portal Active
            </div>
            <h1 className="text-3xl md:text-5xl lg:text-7xl font-black italic uppercase leading-none tracking-tighter drop-shadow-2xl">
                <AutoTranslate>{study.title}</AutoTranslate>
            </h1>
            <div className="flex flex-wrap gap-3 text-slate-400 font-bold uppercase text-[9px] tracking-widest">
              <span className="flex items-center gap-2 bg-white/5 backdrop-blur-md px-4 py-2 rounded-full min-w-0 border border-white/10"><User className="h-3.5 w-3.5 text-primary shrink-0" /> Leader: {study.leaderName}</span>
              <span className="flex items-center gap-2 bg-white/5 backdrop-blur-md px-4 py-2 rounded-full min-w-0 border border-white/10"><Clock className="h-3.5 w-3.5 text-primary shrink-0" /> {study.day} @ {study.time}</span>
            </div>
          </div>
          
          <Button onClick={handleAttend} className="h-16 rounded-2xl bg-accent text-white font-black uppercase text-xs shadow-xl px-10 hover:brightness-110 active:scale-95 transition-all">
            <Video className="h-5 w-5 mr-3" /> Attend Live Meeting
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8 px-2">
        <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-16 w-full flex shadow-inner">
          <TabsTrigger value="discussion" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2 data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white transition-all"><MessageCircle className="h-3.5 w-3.5" /> Discussion</TabsTrigger>
          <TabsTrigger value="articles" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2 data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white transition-all"><FileText className="h-3.5 w-3.5" /> Articles</TabsTrigger>
          <TabsTrigger value="polls" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2 data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white transition-all"><BarChart2 className="h-3.5 w-3.5" /> Polls</TabsTrigger>
          <TabsTrigger value="qa" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2 data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white transition-all"><HelpCircle className="h-3.5 w-3.5" /> Q&A</TabsTrigger>
        </TabsList>

        <TabsContent value="discussion" className="animate-fade-in space-y-6">
          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl flex flex-col h-[500px] border border-slate-100">
            <ScrollArea className="flex-1 p-8">
              <div className="space-y-6">
                {messages?.map((msg) => {
                  const isMe = msg.senderId === user?.uid;
                  return (
                    <div key={msg.id} className={cn("flex flex-col max-w-[80%]", isMe ? "ml-auto items-end" : "items-start")}>
                      {!isMe && <span className="text-[8px] font-black uppercase text-slate-400 mb-1 px-4">{msg.senderName}</span>}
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
            <form onSubmit={handleSendMessage} className="p-6 border-t border-slate-50 bg-slate-50/50 shrink-0">
              <div className="relative">
                <Input placeholder="Share an insight..." className="h-12 bg-white rounded-xl pr-12 shadow-inner border-none ring-1 ring-slate-200" value={newMessage} onChange={e => setNewMessage(e.target.value)} />
                <Button type="submit" size="icon" disabled={!newMessage.trim()} className="absolute right-1 top-1 h-10 w-10 rounded-lg bg-accent text-white"><Send className="h-4 w-4" /></Button>
              </div>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="articles" className="animate-fade-in space-y-6">
          <div className="flex justify-between items-center px-2">
            <h3 className="text-xl font-black uppercase italic">Study Articles</h3>
            {isAdmin && (
              <Dialog open={isAddingArticle || !!editingArticle} onOpenChange={(v) => { if(!v) { setIsAddingArticle(false); setEditingArticle(null); setArticleForm({ title: "", content: "", category: "Scripture", imageUrl: "" }); } else { setIsAddingArticle(true); } }}>
                <DialogTrigger asChild>
                  <Button size="sm" className="h-10 bg-accent text-white font-black uppercase text-[9px] rounded-xl shadow-lg">Add Article</Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-2xl overflow-y-auto max-h-[90vh]">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-black uppercase italic">{editingArticle ? 'Edit Article' : 'New Article'}</DialogTitle>
                    <DialogDescription className="text-slate-400">Publish educational content for the study group.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSaveArticle} className="space-y-6 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Category</Label>
                        <Select value={articleForm.category} onValueChange={(v) => setArticleForm({...articleForm, category: v})}>
                          <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-[#0b0e14] text-white">
                            <SelectItem value="Scripture" className="uppercase font-bold text-[10px]">Scripture</SelectItem>
                            <SelectItem value="Leadership" className="uppercase font-bold text-[10px]">Leadership</SelectItem>
                            <SelectItem value="Finance" className="uppercase font-bold text-[10px]">Finance</SelectItem>
                            <SelectItem value="Lifestyle" className="uppercase font-bold text-[10px]">Lifestyle</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Title</Label>
                        <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={articleForm.title} onChange={e => setArticleForm({...articleForm, title: e.target.value})} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Article Cover</Label>
                      <div 
                        className="aspect-video bg-white/5 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-3 cursor-pointer overflow-hidden relative group"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {articleForm.imageUrl ? (
                          <ArticleHeaderImage src={articleForm.imageUrl} id="form" />
                        ) : (
                          <>
                            <ImageIcon className="h-8 w-8 text-slate-600 group-hover:text-primary transition-colors" />
                            <span className="text-[9px] font-black uppercase text-slate-500">Upload Banner</span>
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
                      <Label className="text-[10px] font-black uppercase text-slate-500">Content</Label>
                      <Textarea required className="bg-white/5 border-white/10 min-h-[300px] text-white text-sm leading-relaxed p-6" value={articleForm.content} onChange={e => setArticleForm({...articleForm, content: e.target.value})} />
                    </div>
                    <Button type="submit" disabled={submitting || isUploading} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2" />}
                      {editingArticle ? 'Update Publication' : 'Publish to Group'}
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
                <p className="text-[10px] font-black uppercase text-slate-400">No articles posted yet.</p>
              </div>
            ) : (
              articles.map((article) => {
                const isLiked = user && (article.likes || []).includes(user.uid);
                return (
                  <Card key={article.id} className="rounded-[2rem] border-none shadow-md bg-white overflow-hidden border border-slate-100 group transition-all hover:shadow-xl flex flex-col h-full">
                    <div className="aspect-video relative overflow-hidden bg-slate-100 shrink-0">
                      <ArticleHeaderImage src={article.imageUrl} category={article.category} id={article.id} />
                      <div className="absolute top-4 right-4">
                        <Badge className="bg-primary text-white border-none font-black text-[7px] uppercase px-3 py-1 rounded-full">{article.category || 'Scripture'}</Badge>
                      </div>
                    </div>
                    <div className="p-6 space-y-4 flex-1 flex flex-col">
                      <div className="flex justify-between items-start gap-4">
                        <h4 className="text-xl font-headline font-black uppercase italic text-slate-900 leading-[0.9] tracking-tighter truncate">
                            <AutoTranslate>{article.title}</AutoTranslate>
                        </h4>
                        {isAdmin && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-slate-100"><MoreVertical className="h-4 w-4 text-slate-400" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-32 rounded-xl">
                              <DropdownMenuItem onClick={() => { setEditingArticle(article); setArticleForm({ title: article.title, content: article.content, category: article.category || "Scripture", imageUrl: article.imageUrl || "" }); }} className="text-[10px] font-black uppercase py-2">Edit</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleDeleteArticle(article.id)} className="text-[10px] font-black uppercase text-red-500 py-2">Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-4 text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                        <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-accent" /> {article.author}</span>
                        <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-accent" /> {calculateReadingTime(article.content)}</span>
                      </div>

                      <div className="text-xs text-slate-500 italic line-clamp-2 mt-2">
                        <AutoTranslate>"{article.content?.substring(0, 100)}..."</AutoTranslate>
                      </div>
                      
                      <div className="mt-auto pt-6 flex flex-col gap-3">
                        <Button 
                          onClick={() => setSelectedArticle(article)}
                          className="w-full h-11 bg-primary text-white rounded-xl font-black uppercase text-[10px] shadow-lg hover:bg-accent transition-all"
                        >
                          Read Full Briefing
                        </Button>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm" className={cn("flex-1 h-9 rounded-xl font-black text-[9px] uppercase gap-2", isLiked ? "bg-red-50 text-red-500" : "bg-slate-50 text-slate-400")} onClick={() => handleLikeArticle(article)}>
                            <Heart className={cn("h-3 w-3", isLiked && "fill-current")} /> {article.likes?.length || 0}
                          </Button>
                          <Button variant="ghost" size="sm" className="flex-1 h-9 rounded-xl font-black text-[9px] uppercase gap-2 bg-slate-50 text-slate-400" onClick={() => setSelectedArticle(article)}>
                            <MessageCircle className="h-3 w-3" /> {t('reflections')}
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
            <h3 className="text-xl font-black uppercase italic">Study Polls</h3>
            {isAdmin && (
              <Dialog open={isCreatingPoll} onOpenChange={setIsCreatingPoll}>
                <DialogTrigger asChild>
                  <Button size="sm" className="h-10 bg-accent text-white font-black uppercase text-[9px] rounded-xl shadow-lg">Create Poll</Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2rem] bg-[#0b0e14] text-white border-none p-10">
                  <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">New Poll</DialogTitle></DialogHeader>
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
                    <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Dispatch Poll</Button>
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
                <Card key={poll.id} className="rounded-[2rem] border-none shadow-lg bg-[#0b0e14] text-white p-8 space-y-6">
                  <div className="space-y-1">
                    <Badge className="bg-accent/20 text-accent border-none text-[7px] font-black uppercase">Study Poll</Badge>
                    <h4 className="text-lg font-black uppercase italic leading-tight">
                        <AutoTranslate>{poll.question}</AutoTranslate>
                    </h4>
                  </div>
                  <div className="space-y-3">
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
                            <span><AutoTranslate>{opt.text}</AutoTranslate></span>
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
                placeholder="Submit a question for the study group..." 
                className="bg-white/10 border-none rounded-2xl min-h-[100px] text-white p-4 focus:ring-1 focus:ring-white/20"
                value={newQuestion}
                onChange={e => setNewQuestion(e.target.value)}
              />
              <div className="flex justify-end">
                <Button type="submit" disabled={submitting || !newQuestion.trim()} className="h-11 px-8 bg-white text-primary rounded-xl font-black uppercase text-[10px]">
                  Submit Question
                </Button>
              </div>
            </form>
          </Card>

          <div className="space-y-4">
            {qaItems?.map((item) => (
              <Card key={item.id} className="rounded-3xl border-none shadow-sm bg-white overflow-hidden border border-slate-100 group">
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8"><AvatarFallback className="bg-slate-100 text-primary text-[8px] font-black">{item.userName?.[0] || '?'}</AvatarFallback></Avatar>
                      <div className="flex flex-col">
                        <span className="text-xs font-black uppercase italic">{item.userName}</span>
                        <span className="text-[7px] font-bold text-slate-400 uppercase">{formatMsgTime(item.createdAt)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                       {item.answer && <Badge className="bg-emerald-100 text-emerald-600 border-none text-[7px] font-black px-2">ANSWERED</Badge>}
                       {(item.userId === user?.uid || isAdmin) && (
                         <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity text-red-500" onClick={() => handleDeleteQuestion(item.id)}>
                            <Trash2 className="h-4 w-4" />
                         </Button>
                       )}
                    </div>
                  </div>
                  <div className="text-sm font-bold text-slate-900 leading-relaxed italic border-l-2 border-accent/20 pl-4">
                    Q: <AutoTranslate>{item.question}</AutoTranslate>
                  </div>
                  
                  {item.answer && (
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
                      <div className="flex items-center gap-2 text-primary font-black uppercase text-[8px]">
                        <CheckCircle2 className="h-3 w-3" /> Official Answer:
                      </div>
                      <div className="text-xs text-slate-600 italic leading-relaxed">
                        <AutoTranslate>"{item.answer}"</AutoTranslate>
                      </div>
                    </div>
                  )}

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
                          Provide Answer
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="rounded-2xl bg-[#0b0e14] text-white border-none p-8">
                        <DialogHeader><DialogTitle className="text-xl font-black uppercase italic">Provide Official Response</DialogTitle></DialogHeader>
                        <div className="space-y-4 mt-4">
                          <div className="text-xs text-slate-400 italic">"Q: <AutoTranslate>{item.question}</AutoTranslate>"</div>
                          <Textarea 
                            className="bg-white/5 border-white/10 rounded-xl text-white text-sm p-4 min-h-[150px]" 
                            placeholder="Type your official response..." 
                            value={answerText}
                            onChange={(e) => setAnswerText(e.target.value)}
                          />
                          <Button 
                            className="w-full bg-white text-black font-black uppercase h-14 rounded-full" 
                            disabled={!answerText.trim() || submitting}
                            onClick={async () => {
                              setSubmitting(true);
                              try {
                                await updateDoc(doc(firestore, "bible_studies", studyId as string, "qa", item.id), { 
                                  answer: answerText, 
                                  status: "ANSWERED",
                                  answeredAt: serverTimestamp(),
                                  answeredBy: user?.uid
                                });
                                
                                sendNotification(firestore, item.userId, {
                                  title: "Question Answered",
                                  message: `A leader has answered your question in the ${study?.title} portal.`,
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
                            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit Answer"}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedArticle} onOpenChange={(v) => !v && setSelectedArticle(null)}>
        <DialogContent className="rounded-[2.5rem] bg-white border-none p-0 max-w-7xl h-[95vh] flex flex-col overflow-hidden shadow-2xl">
          <div className="p-8 md:p-12 bg-[#0b0e14] text-white shrink-0 relative overflow-hidden">
            <div className="absolute inset-0 z-0">
               <ArticleHeaderImage src={selectedArticle?.imageUrl} category={selectedArticle?.category} id={selectedArticle?.id || 'reading'} />
               <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/60 to-transparent" />
            </div>
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3">
                <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full">
                  {selectedArticle?.category || 'Scripture'}
                </Badge>
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Growing In Faith Global Church</span>
              </div>
              <DialogTitle className="text-3xl md:text-6xl font-headline font-black uppercase italic leading-[0.9] tracking-tighter">
                <AutoTranslate>{selectedArticle?.title}</AutoTranslate>
              </DialogTitle>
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
                    <MessageCircle className="h-6 w-6 text-accent" /> {t('reflections')}
                  </h4>
                </div>
                <div className="flex-1 p-6 md:p-8 overflow-hidden min-h-0">
                  <ArticleComments 
                    studyId={studyId as string} 
                    articleId={selectedArticle?.id} 
                    authorId={selectedArticle?.authorId}
                    articleTitle={selectedArticle?.title}
                    isAdmin={isAdmin}
                  />
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}