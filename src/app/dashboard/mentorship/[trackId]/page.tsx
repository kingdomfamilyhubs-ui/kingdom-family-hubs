
"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { doc, collection, query, orderBy, serverTimestamp, addDoc, where } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  ChevronLeft, 
  BookOpen, 
  MessageCircle, 
  Video, 
  Plus, 
  Send, 
  Shield, 
  FileText, 
  Zap, 
  Users, 
  Clock, 
  ArrowRight,
  Radio,
  Search,
  Loader2,
  HelpCircle,
  Activity,
  Target,
  Library,
  ExternalLink,
  Download,
  ShieldCheck,
  X,
  User
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const formatSignalDate = (date: any) => {
  if (!date) return "Active Signal";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Recently";
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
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

function ArticleComments({ trackId, articleId, authorId, articleTitle }: { trackId: string, articleId?: string, authorId?: string, articleTitle?: string }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [newComment, setNewMessage] = useState("");
  
  const commentsQuery = useMemoFirebase(() => {
    if (!firestore || !trackId || !articleId) return null;
    return query(collection(firestore, "mentorship_programs", trackId, "resources", articleId, "comments"), orderBy("createdAt", "asc"));
  }, [firestore, trackId, articleId]);
  
  const { data: comments } = useCollection(commentsQuery);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user || !articleId) return;
    try {
      await addDoc(collection(firestore, "mentorship_programs", trackId, "resources", articleId, "comments"), {
        userId: user.uid,
        userName: user.displayName || "Member",
        text: newComment,
        createdAt: serverTimestamp()
      });
      setNewMessage("");
    } catch (e) {
      toast({ variant: "destructive", title: "Comment Error" });
    }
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
        <Input placeholder="Share your reflection..." className="h-12 rounded-xl bg-white border-slate-200 text-xs pr-12" value={newComment} onChange={e => setNewMessage(e.target.value)} />
        <Button type="submit" size="icon" disabled={!newComment.trim()} className="absolute right-1.5 top-1.5 h-9 w-9 rounded-lg bg-primary"><Send className="h-4 w-4" /></Button>
      </form>
    </div>
  );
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

export default function MentorshipTrackEnvironment() {
  const { trackId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState("intelligence");
  const [newQuestion, setNewQuestion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedResource, setSelectedResource] = useState<any>(null);

  const trackRef = useMemoFirebase(() => doc(firestore, "mentorship_programs", trackId as string), [firestore, trackId]);
  const { data: track, isLoading: trackLoading } = useDoc(trackRef);

  const resourcesQuery = useMemoFirebase(() => 
    query(collection(firestore, "mentorship_programs", trackId as string, "resources"), orderBy("createdAt", "desc")),
    [firestore, trackId]
  );
  const { data: allResources, isLoading: resourcesLoading } = useCollection(resourcesQuery);

  const forumQuery = useMemoFirebase(() => 
    query(collection(firestore, "mentorship_programs", trackId as string, "forum"), orderBy("createdAt", "desc")),
    [firestore, trackId]
  );
  const { data: forumPosts } = useCollection(forumQuery);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const handlePostQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newQuestion.trim()) return;

    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "mentorship_programs", trackId as string, "forum"), {
        userId: user.uid,
        author: profile?.fullName || user.displayName || "Citizen",
        avatar: profile?.photoURL || user.photoURL || "",
        text: newQuestion,
        createdAt: serverTimestamp(),
        replies: []
      });
      setNewQuestion("");
      toast({ title: "Question Dispatched", description: "Your signal is visible to the mentor and peers." });
    } catch (e) {
      toast({ variant: "destructive", title: "Dispatch Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinLive = () => {
    router.push(`/dashboard/meetings/${trackId}?title=${encodeURIComponent(track?.title + ' Live Mentorship')}`, { scroll: false });
  };

  if (trackLoading) return (
    <div className="flex flex-col items-center justify-center py-32">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase text-slate-400 mt-4 tracking-widest">Accessing Mantle...</p>
    </div>
  );

  if (!track) return <div className="p-20 text-center uppercase font-black">Track Not Found</div>;

  const intelligence = (allResources || []).filter(r => r.type === "LESSON" || r.type === "ARTICLE");
  const libraryItems = (allResources || []).filter(r => r.type === "BOOK" || r.type === "PDF" || r.type === "REFERENCE");

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden">
      <header className="flex items-center justify-between px-2">
        <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px]" onClick={() => router.push('/dashboard/mentorship')}>
          <ChevronLeft className="h-4 w-4 mr-2" /> Back to Hub
        </Button>
        <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full">
          {track.office} Protocol
        </Badge>
      </header>

      <div className="relative rounded-[2.5rem] overflow-hidden bg-slate-900 text-white p-8 md:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Shield className="h-48 w-48" />
        </div>
        <div className="relative z-10 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-[0.2em]">
              <Zap className="h-4 w-4" /> Mentorship Track
            </div>
            <h1 className="text-3xl md:text-5xl font-black italic uppercase leading-none break-words">{track.title}</h1>
            <div className="flex wrap gap-3 text-slate-400 font-bold uppercase text-[9px] tracking-widest">
              <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full"><Users className="h-3.5 w-3.5 text-primary shrink-0" /> Mentor: {track.mentorName}</span>
              <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full"><Clock className="h-3.5 w-3.5 text-primary shrink-0" /> {track.duration}</span>
            </div>
          </div>
          
          <Button onClick={handleJoinLive} className="h-16 rounded-2xl bg-primary text-white font-black uppercase text-xs shadow-xl px-10 group">
            <Radio className="h-5 w-5 mr-3 group-hover:animate-pulse" />
            Join Live Signal <ArrowRight className="ml-3 h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8 px-2">
        <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-16 w-full flex">
          <TabsTrigger value="intelligence" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2">
            <BookOpen className="h-3.5 w-3.5" /> Intelligence
          </TabsTrigger>
          <TabsTrigger value="library" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2">
            <Library className="h-3.5 w-3.5" /> Library
          </TabsTrigger>
          <TabsTrigger value="forum" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2">
            <MessageCircle className="h-3.5 w-3.5" /> Tactical Forum
          </TabsTrigger>
        </TabsList>

        <TabsContent value="intelligence" className="animate-fade-in space-y-6">
          {resourcesLoading ? (
            <div className="text-center py-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
          ) : (intelligence.length === 0) ? (
            <Card className="rounded-[2.5rem] border-none bg-white p-12 text-center space-y-4 shadow-sm">
              <FileText className="h-12 w-12 mx-auto text-slate-200" />
              <p className="text-[10px] font-black uppercase text-slate-400">Intelligence Signal Missing</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {intelligence.map((res) => (
                <Card 
                  key={res.id} 
                  className="rounded-3xl border-none shadow-sm bg-white hover:bg-slate-50 transition-all cursor-pointer group"
                  onClick={() => setSelectedResource(res)}
                >
                  <CardContent className="p-6 flex items-center justify-between gap-6">
                    <div className="flex items-center gap-5 min-w-0 flex-1">
                      <div className="h-14 w-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary shrink-0 group-hover:scale-110 transition-transform">
                        <BookOpen className="h-6 w-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <Badge variant="outline" className="text-[7px] font-black uppercase border-primary/20 text-primary mb-1">{res.type}</Badge>
                        <h4 className="text-lg md:text-xl font-black uppercase italic leading-none truncate">{res.title}</h4>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Dispatched {formatSignalDate(res.createdAt)}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-slate-300" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="library" className="animate-fade-in space-y-6">
          {resourcesLoading ? (
            <div className="text-center py-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
          ) : (libraryItems.length === 0) ? (
            <Card className="rounded-[2.5rem] border-none bg-white p-12 text-center space-y-4 shadow-sm">
              <Library className="h-12 w-12 mx-auto text-slate-200" />
              <p className="text-[10px] font-black uppercase text-slate-400">Institutional Library Empty</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {libraryItems.map((res) => (
                <Card 
                  key={res.id} 
                  className="rounded-[2rem] border-none shadow-sm bg-white hover:shadow-md transition-all overflow-hidden"
                >
                  <CardContent className="p-0">
                    <div className="bg-[#0b0e14] p-6 text-white flex justify-between items-start">
                      <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center">
                        <Library className="h-6 w-6 text-primary" />
                      </div>
                      <Badge className="bg-primary text-white border-none text-[8px] font-black uppercase">{res.type}</Badge>
                    </div>
                    <div className="p-6 space-y-4">
                      <div className="space-y-1">
                        <h4 className="text-lg font-black uppercase italic text-slate-900 leading-none truncate">{res.title}</h4>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Permanent Study Material</p>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-2 italic font-medium">"{res.description || 'Core institutional text for mantle alignment.'}"</p>
                      <Button 
                        onClick={() => setSelectedResource(res)}
                        className="w-full h-11 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl font-black uppercase text-[9px] gap-2"
                      >
                        {res.link ? <ExternalLink className="h-3.5 w-3.5" /> : <BookOpen className="h-3.5 w-3.5" />}
                        Access Resource
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="forum" className="animate-fade-in space-y-8">
          <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white shadow-xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Activity className="h-24 w-24" />
            </div>
            <form onSubmit={handlePostQuestion} className="space-y-4 relative z-10">
              <div className="flex gap-4">
                <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                  <AvatarImage src={profile?.photoURL} />
                  <AvatarFallback className="bg-primary text-white font-black">{profile?.fullName?.[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-4">
                  <Textarea 
                    placeholder="Dispatch an inquiry to the forum..." 
                    className="resize-none min-h-[100px] bg-white/5 border-none focus-visible:ring-1 focus-visible:ring-primary rounded-xl text-sm p-4 text-white"
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                  />
                  <div className="flex justify-end">
                    <Button type="submit" disabled={submitting || !newQuestion.trim()} className="h-10 rounded-full px-6 bg-white text-black font-black uppercase text-[10px]">
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                      Dispatch Signal
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          </Card>

          <div className="space-y-4">
            {!forumPosts || forumPosts.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
                <p className="text-[10px] font-black uppercase text-slate-400">Tactical Forum Clear</p>
              </div>
            ) : forumPosts.map((post) => (
              <Card key={post.id} className="rounded-[2rem] border-none shadow-sm bg-white p-6 border border-slate-50 group hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 ring-1 ring-slate-100">
                      <AvatarImage src={post.avatar} />
                      <AvatarFallback className="bg-primary text-white font-black text-xs">{post.author[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="font-black uppercase italic text-xs text-slate-900">{post.author}</span>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{formatSignalDate(post.createdAt)}</span>
                    </div>
                  </div>
                  <Target className="h-4 w-4 text-slate-200" />
                </div>
                <p className="text-sm text-slate-600 leading-relaxed font-medium italic border-l-2 border-primary/20 pl-4 break-words">
                  "{post.text}"
                </p>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* RESOURCE READING TERMINAL */}
      <Dialog open={!!selectedResource} onOpenChange={(v) => !v && setSelectedResource(null)}>
        <DialogContent className="rounded-[2.5rem] bg-white border-none p-0 max-w-7xl h-[95vh] flex flex-col overflow-hidden shadow-2xl">
          <div className="p-8 md:p-12 bg-[#0b0e14] text-white shrink-0 relative overflow-hidden">
            <div className="absolute inset-0 z-0 opacity-10">
               <BookOpen className="w-full h-full text-primary" />
            </div>
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3">
                <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full">
                  {selectedResource?.type}
                </Badge>
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Institutional Protocol</span>
              </div>
              <DialogTitle className="text-2xl md:text-5xl font-black uppercase italic leading-none">{selectedResource?.title}</DialogTitle>
              <div className="flex items-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-4">
                <span className="flex items-center gap-2"><Users className="h-4 w-4 text-accent" /> {track?.mentorName}</span>
                <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-accent" /> {selectedResource?.content ? calculateReadingTime(selectedResource.content) : '15 min read'}</span>
              </div>
            </div>
          </div>
          
          <div className="flex-1 overflow-hidden min-h-0">
            <div className="grid grid-cols-1 lg:grid-cols-12 h-full min-h-0">
              {/* Left Column: Resource Content */}
              <div className="lg:col-span-8 border-r border-slate-100 h-full flex flex-col min-h-0">
                <ScrollArea className="flex-1 p-8 md:p-20 bg-white">
                  <div className="max-w-4xl mx-auto space-y-12">
                    <div className="prose prose-slate max-w-none">
                      <p className="text-xl md:text-3xl lg:text-4xl text-slate-900 font-bold leading-relaxed italic border-l-8 border-accent/20 pl-8 md:pl-12 whitespace-pre-wrap break-words">
                        {selectedResource?.content || selectedResource?.description}
                      </p>
                    </div>
                    
                    {selectedResource?.link && (
                      <div className="mt-12 p-8 rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 text-center space-y-6">
                        <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                          <Download className="h-8 w-8 text-primary" />
                        </div>
                        <div className="space-y-2">
                          <h4 className="text-xl font-black uppercase italic text-slate-900">External Coordinate</h4>
                          <p className="text-sm text-slate-500">"This resource is hosted on a secure external grid."</p>
                        </div>
                        <Button asChild className="h-14 px-10 rounded-full bg-primary text-white font-black uppercase text-xs shadow-xl">
                          <a href={selectedResource.link} target="_blank" rel="noopener noreferrer">
                            Open Resource Link <ExternalLink className="ml-2 h-4 w-4" />
                          </a>
                        </Button>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>

              {/* Right Column: Reflections (Notes) */}
              <div className="lg:col-span-4 h-full flex flex-col bg-slate-50/50 overflow-hidden min-h-0">
                <div className="p-8 border-b border-slate-100 bg-white/50 shrink-0">
                  <h4 className="text-xl font-black uppercase italic text-slate-900 flex items-center gap-3">
                    <MessageCircle className="h-6 w-6 text-accent" /> Reflections
                  </h4>
                </div>
                <div className="flex-1 p-6 md:p-8 overflow-hidden min-h-0">
                  <ArticleComments 
                    trackId={trackId as string}
                    articleId={selectedResource?.id} 
                    authorId={track?.mentorId}
                    articleTitle={selectedResource?.title}
                  />
                </div>
              </div>
            </div>
          </div>
          
          <div className="p-8 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row justify-center items-center shrink-0 gap-10">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-7 w-7 text-emerald-500" />
              <span className="text-[10px] md:text-xs font-black uppercase text-slate-500 tracking-[0.3em]">Authorized Signal Verified</span>
            </div>
            <Button onClick={() => setSelectedResource(null)} className="h-16 px-16 bg-[#0b0e14] text-white rounded-2xl font-black uppercase text-xs shadow-xl hover:bg-black transition-all active:scale-95">
              Acknowledge Briefing
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
