"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  Target, 
  Zap, 
  Globe, 
  Users, 
  Rocket, 
  Crown,
  ChevronRight,
  ShieldCheck,
  Star,
  CheckCircle2,
  Settings,
  Home,
  BookOpen,
  Sword,
  Sparkles,
  ArrowRight,
  UserCheck,
  Loader2,
  User,
  Flame,
  LayoutGrid,
  Edit3,
  BookMarked,
  MessageCircle,
  FileText,
  Clock,
  Activity,
  Megaphone,
  Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser, useDoc, useFirestore, useCollection } from "@/firebase";
import { collection, query, where, doc, orderBy, limit, serverTimestamp, addDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { SmartAvatar } from "@/components/smart-avatar";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { useResolvedMedia } from "@/lib/media-vault";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import ReactMarkdown from 'react-markdown';

const DEFAULT_FOUNDERS = [
  {
    id: "founder-1",
    name: "Apostle Joseph Tryson",
    role: "Founder & Global Visionary",
    bio: "A dedicated servant of the Lord with a mission to help people discover their true purpose. Apostle Joseph provides leadership and spiritual guidance to our global network of church hubs.",
    photo: "https://picsum.photos/seed/josephtryson/400/400",
    specialty: "Church Leadership & Vision"
  },
  {
    id: "founder-2",
    name: "Prophetess Norah Tryson",
    role: "Co-Founder & Leading Prophetess",
    bio: "A pillar of faith for our church community. Prophetess Norah focuses on spiritual growth, helping individuals and families align their lives with God's purpose while providing prophetic insight.",
    photo: "https://picsum.photos/seed/norahtryson/400/400",
    specialty: "Spiritual Growth & Character Development"
  }
];

const DAILY_PROGRAMS = [
  { time: "05:00 AM", title: "Morning Prayer", type: "PRAYER", icon: Flame, description: "Start your day with community prayer." },
  { time: "08:00 AM", title: "Daily Lesson", type: "TRAINING", icon: BookOpen, description: "Bible Academy teachings and resources." },
  { time: "12:00 PM", title: "Noon Prayer", type: "VISION", icon: Zap, description: "Mid-day prayer and reflection." },
  { time: "07:00 PM", title: "Hub Gathering", type: "HUB", icon: Home, description: "Local hub meetings and family support." }
];

const WEEKLY_PROGRAMS = [
  { day: "Monday", title: "Leadership Meeting", focus: "Strategy", icon: Target },
  { day: "Wednesday", title: "Mid-Week Service", focus: "Teaching", icon: Zap },
  { day: "Friday", title: "Prayer Night", focus: "Prayer", icon: Sword },
  { day: "Sunday", title: "Main Service", focus: "Community", icon: Globe }
];

const CORE_VALUES = [
  { title: "Identity", desc: "Knowing who you are in Christ Jesus.", icon: User },
  { title: "Integrity", desc: "Living with unshakeable righteousness.", icon: ShieldCheck },
  { title: "Impact", desc: "Dominating your assigned territory.", icon: Zap },
  { title: "Inheritance", desc: "Securing generational spiritual wealth.", icon: Crown }
];

function StudyImage({ src, studyId }: { src?: string, studyId: string }) {
  const resolved = useResolvedMedia(src);
  if (!resolved && !src) return <div className="w-full h-full bg-[#0b0e14] flex items-center justify-center"><BookMarked className="h-10 w-10 text-white/5" /></div>;
  return <img src={resolved || src} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />;
}

function ArticleHeaderImage({ src, category, id }: { src?: string, category?: string, id: string }) {
  const resolved = useResolvedMedia(src);
  if (resolved) return <img src={resolved} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />;
  return <img src={`https://picsum.photos/seed/brief_${id}/800/400`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />;
}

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
    if (!newComment.trim() || !user || !articleId || !firestore) return;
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
                <span className="text-[8px] text-slate-400">{formatDate(c.createdAt)}</span>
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
        <Button type="submit" size="icon" disabled={!newComment.trim()} className="absolute right-1.5 top-1.5 h-9 w-9 rounded-lg bg-primary text-primary-foreground"><Send className="h-4 w-4" /></Button>
      </form>
    </div>
  );
}

const formatDate = (date: any) => {
  if (!date) return "Just now";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  } catch (e) { return "Recently"; }
};

export default function ChurchMandatePage() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { t } = useTranslation();
  const [selectedArticle, setSelectedArticle] = useState<any>(null);

  const landingSettingsRef = useMemoFirebase(() => (firestore) ? doc(firestore, "settings", "landing") : null, [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);

  const leadersQuery = useMemoFirebase(() => 
    (firestore) ? query(collection(firestore, "profiles"), where("roleId", "in", ["High Command", "Coordinator", "Secretary", "Treasurer"])) : null,
    [firestore]
  );
  const { data: allLeaders, isLoading: leadersLoading } = useCollection(leadersQuery);

  const studiesQuery = useMemoFirebase(() => 
    (firestore) ? query(
      collection(firestore, "bible_studies"), 
      orderBy("createdAt", "desc"), 
      limit(20)
    ) : null, 
    [firestore]
  );
  const { data: rawStudies, isLoading: studiesLoading } = useCollection(studiesQuery);

  const churchStudies = React.useMemo(() => {
    return (rawStudies || []).filter(s => !s.targetAccount || s.targetAccount === 'CHURCH').slice(0, 6);
  }, [rawStudies]);

  const articlesQuery = useMemoFirebase(() => 
    (firestore) ? query(
      collection(firestore, "leadership_articles"), 
      orderBy("createdAt", "desc"), 
      limit(20)
    ) : null, 
    [firestore]
  );
  const { data: rawArticles, isLoading: articlesLoading } = useCollection(articlesQuery);

  const churchArticles = React.useMemo(() => {
    return (rawArticles || []).filter(a => !a.targetAccount || a.targetAccount === 'CHURCH').slice(0, 6);
  }, [rawArticles]);

  const currentUserProfileRef = useMemoFirebase(() => 
    (user && firestore) ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: currentUserProfile } = useDoc(currentUserProfileRef);

  const isAdmin = currentUserProfile?.roleId === "High Command" || currentUserProfile?.roleId === "Admin";

  const joseph = allLeaders?.find(l => l.fullName?.toLowerCase().includes("joseph"));
  const norah = allLeaders?.find(l => l.fullName?.toLowerCase().includes("norah"));

  const foundersToDisplay = [
    { 
      ...DEFAULT_FOUNDERS[0], 
      name: joseph?.fullName || DEFAULT_FOUNDERS[0].name, 
      photo: landingSettings?.founder1ImageUrl || joseph?.photoURL || DEFAULT_FOUNDERS[0].photo,
      bio: joseph?.spiritualInfo || DEFAULT_FOUNDERS[0].bio
    },
    { 
      ...DEFAULT_FOUNDERS[1], 
      name: norah?.fullName || DEFAULT_FOUNDERS[1].name, 
      photo: landingSettings?.founder2ImageUrl || norah?.photoURL || DEFAULT_FOUNDERS[1].photo,
      bio: norah?.spiritualInfo || DEFAULT_FOUNDERS[1].bio
    }
  ];

  const calculateReadingTime = (content: string) => {
    const wordsPerMinute = 200;
    const words = content?.split(/\s+/).length || 0;
    const minutes = Math.ceil(words / wordsPerMinute);
    return `${minutes} min read`;
  };

  return (
    <div className="max-w-full space-y-16 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <Shield className="h-4 w-4" />
          Growing In Faith Global Church
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 min-w-0 flex-1">
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none break-words text-white">
              <AutoTranslate>{t('our_vision')}</AutoTranslate>
            </h2>
            <div className="flex items-center gap-3 flex-wrap">
              <Badge className="bg-primary text-primary-foreground border-none px-4 py-1.5 font-black text-[10px] uppercase tracking-widest rounded-full">
                <AutoTranslate>Church Vision</AutoTranslate>
              </Badge>
              <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Official Handbook • 2026</span>
            </div>
          </div>
          <div className="flex gap-3">
            {isAdmin && (
              <Button 
                onClick={() => router.push('/dashboard/admin/pages/landing')}
                variant="outline"
                className="rounded-xl h-11 px-6 border-2 font-black uppercase text-[9px] gap-2 hover:bg-accent hover:text-primary-foreground hover:border-accent transition-all"
              >
                <Edit3 className="h-4 w-4" />
                Adjust Vision
              </Button>
            )}
          </div>
        </div>
      </header>

      <section className="px-2">
        <Card className="rounded-[4rem] border-none bg-primary text-primary-foreground p-10 md:p-20 relative overflow-hidden shadow-2xl group transition-transform hover:scale-[1.01]">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
            <Zap className="h-[500px] w-[500px] fill-current" />
          </div>
          <div className="relative z-10 space-y-8">
            <div className="space-y-4">
              <Badge className="bg-black/20 text-current border-none px-4 py-1 font-black text-[10px] uppercase tracking-widest">
                <AutoTranslate>The Mandate</AutoTranslate>
              </Badge>
              <h3 className="text-2xl md:text-5xl font-black uppercase italic leading-[0.85] tracking-tighter break-words">
                <AutoTranslate>Transforming</AutoTranslate> <br /> <span className="opacity-80"><AutoTranslate>non extinct</AutoTranslate></span> <br /> <AutoTranslate>into existence</AutoTranslate>
              </h3>
            </div>
            <div className="text-current/80 text-sm md:text-lg font-bold italic leading-relaxed max-w-2xl break-words">
              <AutoTranslate>"We are dedicated to showing the reality of God's Kingdom in places of need, helping people find hope and purpose again."</AutoTranslate>
            </div>
          </div>
        </Card>
      </section>

      <section className="px-2 space-y-10">
        <div className="flex items-center justify-between px-2">
           <div className="flex items-center gap-3">
             <BookMarked className="h-6 w-6 text-primary" />
             <h3 className="text-2xl font-black uppercase italic text-white tracking-tighter"><AutoTranslate>Church Bible Studies</AutoTranslate></h3>
           </div>
           <div className="flex items-center gap-3">
             {isAdmin && (
               <Button onClick={() => router.push('/dashboard/bible-study')} className="h-8 px-4 bg-primary text-primary-foreground font-black uppercase text-[8px] rounded-xl shadow-lg">
                 <Plus className="h-3 w-3 mr-1" /> Add Church Study
               </Button>
             )}
             <Button onClick={() => router.push('/dashboard/bible-study')} variant="ghost" className="text-[10px] font-black uppercase text-primary tracking-widest hover:underline">
                <AutoTranslate>View All Groups</AutoTranslate> <ChevronRight className="h-3 w-3 ml-1" />
             </Button>
           </div>
        </div>

        {studiesLoading ? (
          <div className="flex justify-center py-10 opacity-20"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>
        ) : (churchStudies && churchStudies.length > 0) ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {churchStudies.map((study) => (
              <Card key={study.id} className="rounded-[2.5rem] border-none bg-white shadow-xl hover:shadow-2xl transition-all overflow-hidden flex flex-col h-full border border-slate-100 group cursor-pointer" onClick={() => router.push(`/dashboard/bible-study/${study.id}`)}>
                <div className="aspect-video relative overflow-hidden bg-slate-900 shrink-0">
                  <StudyImage src={study.headerURL} studyId={study.id} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                    <Badge className="bg-primary text-primary-foreground border-none font-black text-[7px] uppercase px-3 py-1 rounded-full">STUDY</Badge>
                    <Badge variant="outline" className="bg-white/90 backdrop-blur-md text-[#0b0e14] border-none font-black text-[6px] px-2 py-0.5 rounded-sm uppercase">
                      CHURCH SECTOR
                    </Badge>
                  </div>
                  <div className="absolute bottom-4 left-6 right-6">
                    <h4 className="text-white font-black uppercase italic text-lg leading-none truncate drop-shadow-lg"><AutoTranslate>{study.title}</AutoTranslate></h4>
                  </div>
                </div>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-3 text-[9px] font-black uppercase text-slate-400"><User className="h-3.5 w-3.5 text-primary" /> {study.leaderName}</div>
                  <p className="text-xs text-slate-500 italic line-clamp-2 leading-relaxed">"<AutoTranslate>{study.description}</AutoTranslate>"</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center bg-white/5 rounded-[2.5rem] border-2 border-dashed border-white/10 text-slate-500 font-bold uppercase text-[10px]">No church study groups archived yet.</div>
        )}
      </section>

      <section className="px-2 space-y-10">
        <div className="flex items-center justify-between px-2">
           <div className="flex items-center gap-3">
             <Megaphone className="h-6 w-6 text-primary" />
             <h3 className="text-2xl font-black uppercase italic text-white tracking-tighter"><AutoTranslate>Strategic Briefings</AutoTranslate></h3>
           </div>
           <Button onClick={() => router.push('/dashboard/leadership')} variant="ghost" className="text-[10px] font-black uppercase text-primary tracking-widest hover:underline">
              <AutoTranslate>View All Briefings</AutoTranslate> <ChevronRight className="h-3 w-3 ml-1" />
           </Button>
        </div>

        {articlesLoading ? (
          <div className="flex justify-center py-10 opacity-20"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>
        ) : (churchArticles && churchArticles.length > 0) ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {churchArticles.map((article) => (
              <Card key={article.id} className="rounded-[2.5rem] border-none shadow-md bg-white overflow-hidden group hover:shadow-xl transition-all border border-slate-50 flex flex-col h-full cursor-pointer" onClick={() => setSelectedArticle(article)}>
                <div className="aspect-video relative overflow-hidden bg-slate-100 shrink-0">
                  <ArticleHeaderImage src={article.imageUrl} category={article.category} id={article.id} />
                  <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                    <Badge className="bg-[#0b0e14] text-white border-none font-black text-[7px] uppercase px-3 py-1 rounded-full">{article.category || 'Vision'}</Badge>
                    <Badge variant="outline" className="bg-white/90 backdrop-blur-md text-[#0b0e14] border-none font-black text-[6px] px-2 py-0.5 rounded-sm uppercase">
                      CHURCH SECTOR
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-8 space-y-4 flex-1">
                   <div className="flex items-center gap-3 text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                     <Clock className="h-3 w-3 text-accent" /> {calculateReadingTime(article.content)}
                   </div>
                   <h4 className="text-xl font-headline font-black uppercase italic text-slate-900 leading-[0.9] tracking-tighter line-clamp-2"><AutoTranslate>{article.title}</AutoTranslate></h4>
                   <p className="text-xs text-slate-500 italic line-clamp-3 leading-relaxed">"<AutoTranslate>{article.content}</AutoTranslate>"</p>
                </CardContent>
                <CardFooter className="p-8 pt-0 mt-auto">
                   <Button variant="outline" className="w-full h-11 border-slate-100 text-[#0b0e14] rounded-xl font-black uppercase text-[9px] hover:bg-slate-50">Read Briefing</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center bg-white/5 rounded-[2.5rem] border-2 border-dashed border-white/10 text-slate-500 font-bold uppercase text-[10px]">No church strategic briefings dispatched yet.</div>
        )}
      </section>

      <section className="px-2 space-y-10">
        <div className="flex items-center gap-3 px-2">
          <Sparkles className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-black uppercase italic text-white"><AutoTranslate>Core Values</AutoTranslate></h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {CORE_VALUES.map((val) => (
            <Card key={val.title} className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border border-slate-50 group hover:shadow-2xl transition-all">
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all shadow-inner">
                  <val.icon className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-lg font-black uppercase italic leading-none mb-2 text-slate-900"><AutoTranslate>{val.title}</AutoTranslate></h4>
                  <p className="text-xs text-slate-500 italic">"<AutoTranslate>{val.desc}</AutoTranslate>"</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="px-2 space-y-10">
        <div className="flex items-center gap-3 px-2">
          <LayoutGrid className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-black uppercase italic text-white"><AutoTranslate>Program Schedule</AutoTranslate></h3>
        </div>

        <Tabs defaultValue="daily" className="w-full">
          <TabsList className="bg-white/5 p-1.5 rounded-[2rem] h-16 w-full max-w-md mx-auto flex mb-10 shadow-inner border border-white/10">
            <TabsTrigger value="daily" className="flex-1 rounded-[1.5rem] font-black uppercase italic text-[10px] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Daily Sync</TabsTrigger>
            <TabsTrigger value="weekly" className="flex-1 rounded-[1.5rem] font-black uppercase italic text-[10px] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Weekly Gathering</TabsTrigger>
          </TabsList>

          <TabsContent value="daily" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {DAILY_PROGRAMS.map((prog) => (
                <Card key={prog.time} className="rounded-[2rem] border-none bg-white shadow-lg p-6 border border-slate-100 group hover:border-primary/20 transition-all">
                  <div className="flex items-center gap-6">
                    <div className="h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center text-primary shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                      <prog.icon className="h-7 w-7" />
                    </div>
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase text-accent tracking-widest">{prog.time}</span>
                        <Badge variant="ghost" className="p-0 h-auto text-[7px] font-black uppercase text-slate-400">{prog.type}</Badge>
                      </div>
                      <h4 className="text-xl font-black uppercase italic leading-none text-slate-900"><AutoTranslate>{prog.title}</AutoTranslate></h4>
                      <div className="text-xs text-slate-500 italic truncate">"<AutoTranslate>{prog.description}</AutoTranslate>"</div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="weekly" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {WEEKLY_PROGRAMS.map((prog) => (
                <Card key={prog.day} className="rounded-[2rem] border-none bg-[#0b0e14] text-white shadow-xl p-8 group hover:scale-[1.05] transition-all border border-white/5">
                  <div className="space-y-6">
                    <div className="flex justify-between items-start">
                      <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center text-primary shadow-inner">
                        <prog.icon className="h-5 w-5" />
                      </div>
                      <Badge className="bg-primary text-primary-foreground border-none font-black text-[8px] uppercase tracking-widest">{prog.day}</Badge>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-lg font-black uppercase italic leading-tight"><AutoTranslate>{prog.title}</AutoTranslate></h4>
                      <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Focus: {prog.focus}</p>
                    </div>
                    <Button variant="ghost" className="p-0 h-auto text-primary font-black uppercase text-[8px] tracking-[0.3em] group-hover:translate-x-2 transition-transform">
                      <AutoTranslate>VIEW BRIEFING</AutoTranslate> <ArrowRight className="h-3 w-3 ml-2" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </section>

      <section className="px-2 space-y-10">
        <div className="flex items-center gap-3 px-2">
          <Crown className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-black uppercase italic text-white"><AutoTranslate>Our Founders</AutoTranslate></h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {leadersLoading ? (
            <div className="col-span-full py-20 text-center opacity-20"><Loader2 className="animate-spin h-10 w-10 mx-auto" /></div>
          ) : foundersToDisplay.map((founder, idx) => (
            <Card key={founder.name} className="rounded-[3.5rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden group border-t-4 border-accent relative h-full">
              <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                <ShieldCheck className="h-4 w-48 text-accent" />
              </div>
              <CardContent className="p-8 md:p-12 space-y-8 relative z-10">
                <div className="flex flex-col items-center gap-8 text-center sm:text-left">
                  <SmartAvatar src={founder.photo} fallback={founder.name[0]} className="h-24 w-24 md:h-28 md:w-28 rounded-[2rem] border-4 border-accent/20 shadow-2xl ring-4 ring-white/5 shrink-0" />
                  <div className="space-y-3 min-w-0 flex-1">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase text-accent tracking-[0.4em]">{idx === 0 ? 'Founder' : 'Co-Founder'}</span>
                      <div className="flex items-center justify-center sm:justify-start gap-2">
                        <h4 className="text-xl md:text-2xl font-black uppercase italic leading-none truncate">{founder.name}</h4>
                        <div className="h-5 w-5 bg-blue-500 rounded-full flex items-center justify-center shadow-sm">
                          <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                        </div>
                      </div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{founder.role}</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-6 relative">
                  <div className="text-sm md:text-base font-medium text-slate-300 leading-relaxed italic border-l-4 border-accent/20 pl-8">
                    <AutoTranslate>{`"${founder.bio}"`}</AutoTranslate>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <footer className="text-center space-y-6 pt-10">
        <div className="inline-flex items-center gap-4 px-8 py-3 bg-white/5 rounded-full border border-white/10 max-w-full overflow-hidden">
          <Flame className="h-5 w-5 text-primary shrink-0" />
          <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500 truncate">Vision Verified</span>
        </div>
        <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest px-4">
          Growing In Faith Global Church © 2026 • All Rights Reserved
        </p>
      </footer>

      {/* BRIEFING MODAL */}
      <Dialog open={!!selectedArticle} onOpenChange={(v) => !v && setSelectedArticle(null)}>
        <DialogContent className="rounded-[2.5rem] bg-white border-none p-0 max-w-7xl h-[95vh] flex flex-col overflow-hidden shadow-2xl">
          <div className="p-8 md:p-12 bg-[#0b0e14] text-white shrink-0 relative overflow-hidden">
            <div className="absolute inset-0 z-0">
               <ArticleHeaderImage src={selectedArticle?.imageUrl} category={selectedArticle?.category} id={selectedArticle?.id || 'briefing'} />
               <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/60 to-transparent" />
            </div>
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3">
                <Badge className="bg-primary text-primary-foreground border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full">
                  {selectedArticle?.category || 'Vision'}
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
                    <MessageCircle className="h-6 w-6 text-accent" /> reflections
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
    </div>
  );
}
