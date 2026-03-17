"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardFooter, CardTitle } from "@/components/ui/card";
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
  Radio,
  Video,
  ChevronRight,
  ArrowRight,
  Users,
  BookOpen,
  Zap,
  Clock,
  Sparkles,
  Tv,
  Network,
  GraduationCap,
  Calendar as CalendarIcon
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
  where,
  limit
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

function LiveHubSignals() {
  const firestore = useFirestore();
  const router = useRouter();
  
  const liveHubsQuery = useMemoFirebase(() => 
    query(collection(firestore, "hubs"), where("isLive", "==", true)),
    [firestore]
  );
  const { data: liveHubs } = useCollection(liveHubsQuery);

  if (!liveHubs || liveHubs.length === 0) return null;

  return (
    <div className="space-y-4 mb-10 px-2">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.2em] text-[10px]">
          <Radio className="h-3 w-3 animate-pulse" />
          Active Hub Signals
        </div>
        <Badge className="bg-red-600 text-white text-[8px] font-black uppercase animate-pulse border-none">Live Grid</Badge>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        {liveHubs.map((hub) => (
          <Card key={hub.id} className="rounded-[2rem] border-none bg-primary text-white shadow-xl overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Radio className="h-20 w-20" />
            </div>
            <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
              <div className="flex items-center gap-5 min-w-0 w-full flex-1">
                <div className="h-16 w-16 rounded-[1.5rem] bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center relative shrink-0">
                  <Video className="h-8 w-8 text-white" />
                  <div className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full border-2 border-primary animate-ping" />
                </div>
                <div className="space-y-1 min-w-0 flex-1">
                  <h4 className="text-xl font-black uppercase italic leading-none truncate">{hub.name}</h4>
                  <div className="flex items-center gap-3 text-[10px] font-bold text-white/60 uppercase truncate">
                    <span className="flex items-center gap-1 shrink-0"><Users className="h-3 w-3" /> {hub.membersCount || 1}</span>
                    <span>•</span>
                    <span className="truncate">{hub.city} Sector</span>
                  </div>
                </div>
              </div>
              <Button 
                onClick={() => router.push(`/dashboard/meetings/${hub.onlineMeetingId || hub.id}?title=${encodeURIComponent(hub.name + ' Briefing')}`, { scroll: false })}
                className="w-full md:w-auto h-14 px-8 bg-white text-primary font-black uppercase text-[10px] rounded-2xl shadow-2xl hover:bg-slate-100 shrink-0"
              >
                Join Briefing
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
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

  const eventsQuery = useMemoFirebase(() => 
    query(collection(firestore, "calendar_events"), orderBy("date", "asc"), limit(3)),
    [firestore]
  );
  const { data: events } = useCollection(eventsQuery);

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
    <div className="max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden">
      <header className="flex flex-col gap-2 px-2">
        <div className="flex items-center gap-2 text-primary font-black tracking-[0.2em] text-[10px] uppercase">
          <Sparkles className="h-3 w-3" />
          Welcome back, {currentDisplayName.split(' ')[0]} 👋
        </div>
        <h2 className={cn("font-black italic uppercase leading-none text-slate-900", isMobile ? "text-3xl" : "text-4xl")}>
          Citizen Terminal
        </h2>
        <p className="text-muted-foreground text-xs font-medium">Here’s what’s happening in the grid today.</p>
      </header>

      {/* QUICK ACTIONS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-2">
        <Card 
          className="rounded-2xl border-none bg-red-600 text-white p-6 shadow-lg hover:scale-[1.02] transition-all cursor-pointer overflow-hidden relative"
          onClick={() => router.push('/dashboard/meetings')}
        >
          <div className="absolute -right-4 -top-4 opacity-10"><Radio className="h-20 w-20" /></div>
          <div className="flex flex-col gap-4 relative z-10">
            <Radio className={cn(isMobile ? "h-5 w-5" : "h-6 w-6")} />
            <span className={cn("font-black uppercase italic leading-none truncate", isMobile ? "text-xs" : "text-sm")}>Join Live Service</span>
          </div>
        </Card>
        <Card 
          className="rounded-2xl border-none bg-blue-600 text-white p-6 shadow-lg hover:scale-[1.02] transition-all cursor-pointer overflow-hidden relative"
          onClick={() => window.open('https://royallifetelevision.online.church/', '_blank')}
        >
          <div className="absolute -right-4 -top-4 opacity-10"><Tv className="h-20 w-20" /></div>
          <div className="flex flex-col gap-4 relative z-10">
            <Tv className={cn(isMobile ? "h-5 w-5" : "h-6 w-6")} />
            <span className={cn("font-black uppercase italic leading-none truncate", isMobile ? "text-xs" : "text-sm")}>Watch Royal Life TV</span>
          </div>
        </Card>
        <Card 
          className="rounded-2xl border-none bg-emerald-600 text-white p-6 shadow-lg hover:scale-[1.02] transition-all cursor-pointer overflow-hidden relative"
          onClick={() => router.push('/dashboard/communities')}
        >
          <div className="absolute -right-4 -top-4 opacity-10"><Network className="h-20 w-20" /></div>
          <div className="flex flex-col gap-4 relative z-10">
            <Network className={cn(isMobile ? "h-5 w-5" : "h-6 w-6")} />
            <span className={cn("font-black uppercase italic leading-none truncate", isMobile ? "text-xs" : "text-sm")}>Open Community</span>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-2">
        <div className="lg:col-span-8 space-y-8">
          <LiveHubSignals />

          {/* DISPATCH TERMINAL */}
          <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden">
            <CardContent className="p-6 md:p-8">
              <div className="flex gap-4">
                <Avatar className="h-12 w-12 shrink-0"><AvatarImage src={currentPhoto} /><AvatarFallback>{currentDisplayName[0]}</AvatarFallback></Avatar>
                <div className="flex-1 space-y-4 min-w-0">
                  <Textarea 
                    placeholder="Dispatch tactical report..." 
                    className="resize-none min-h-[100px] bg-white/5 border-none focus-visible:ring-0 text-base text-white rounded-2xl p-4"
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                  />
                  <div className="flex justify-end pt-4 border-t border-white/10">
                    <Button onClick={submitPost} disabled={isSubmitting || !newPostContent.trim()} className="bg-white text-black px-8 rounded-full font-black uppercase text-[10px] h-12 shadow-xl shadow-white/5">
                      {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Send className="h-3.5 w-3.5 mr-2" /> Dispatch</>}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* FEED */}
          <div className="space-y-6">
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
        </div>

        {/* SIDEBAR WIDGETS */}
        <div className="lg:col-span-4 space-y-8">
          {/* EVENTS WIDGET */}
          <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white shadow-xl p-8 space-y-6 border border-white/5">
            <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
              <CalendarIcon className="h-5 w-5 text-primary" />
              Upcoming Events
            </h3>
            <div className="space-y-4">
              {events?.length === 0 ? (
                <p className="text-[10px] font-black uppercase text-slate-500 italic">No scheduled signals.</p>
              ) : events?.map(event => (
                <div key={event.id} className="p-4 rounded-xl bg-white/5 border border-white/5 group hover:border-primary/20 transition-all">
                  <span className="text-[8px] font-black text-primary uppercase block mb-1">{new Date(event.date).toLocaleDateString('en-US', { weekday: 'long' })}</span>
                  <p className="text-sm font-black uppercase italic truncate text-white">{event.title}</p>
                  <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Starts at 18:00</p>
                </div>
              ))}
            </div>
            <Button variant="ghost" onClick={() => router.push('/dashboard/leadership/calendar')} className="w-full text-[9px] font-black uppercase text-slate-500 hover:text-primary">
              Full Schedule <ChevronRight className="h-3 w-3 ml-1" />
            </Button>
          </Card>

          {/* LEARNING PROGRESS WIDGET */}
          <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white shadow-xl p-8 space-y-6 overflow-hidden relative border border-white/5">
            <div className="absolute -right-4 -top-4 opacity-5"><GraduationCap className="h-24 w-24" /></div>
            <h3 className="text-xl font-black uppercase italic flex items-center gap-3 relative z-10">
              <BookOpen className="h-5 w-5 text-primary" />
              Continue Learning
            </h3>
            <div className="space-y-4 relative z-10">
              <div className="space-y-2">
                <p className="text-sm font-black uppercase italic truncate">School of Ministry</p>
                <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase">
                  <span>Progress</span>
                  <span className="text-primary">60%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: '60%' }} />
                </div>
              </div>
              <Button 
                onClick={() => router.push('/dashboard/academy')}
                className="w-full h-12 bg-white text-black font-black uppercase text-[10px] rounded-xl shadow-xl hover:bg-slate-100"
              >
                Continue Briefing <ArrowRight className="h-3.5 w-3.5 ml-2" />
              </Button>
            </div>
          </Card>
        </div>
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
