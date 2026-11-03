"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  MessageSquare, 
  Video, 
  BookOpen, 
  Send, 
  Loader2, 
  ShieldCheck, 
  Clock, 
  User, 
  Globe, 
  CheckCircle2, 
  Trash2,
  Edit3,
  MoreVertical,
  Zap,
  ArrowRight,
  MonitorPlay,
  History,
  Activity,
  Plus
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, addDoc, updateDoc } from "firebase/firestore";
import { addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";
import { AutoTranslate } from "@/components/auto-translate";
import { useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";

const CHURCH_ID = "global-grid";

function GroupHeaderImage({ src, groupId }: { src?: string, groupId: string }) {
  const resolved = useResolvedMedia(src);
  return (
    <div className="absolute inset-0 z-0">
      {resolved ? (
        <img src={resolved} className="w-full h-full object-cover opacity-30" alt="" />
      ) : (
        <div className="w-full h-full bg-[#0b0e14] opacity-20" />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0b0e14]/60 to-[#0b0e14]" />
    </div>
  );
}

export default function AdultGroupPortal() {
  const { groupId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [activeTab, setActiveTab] = useState("discussion");
  const [newMessage, setNewMessage] = useState("");

  const groupRef = useMemoFirebase(() => 
    firestore ? doc(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string) : null,
    [firestore, groupId]
  );
  const { data: group, isLoading: groupLoading } = useDoc(groupRef);

  const messagesQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "messages"), orderBy("createdAt", "asc")) : null,
    [firestore, groupId]
  );
  const { data: messages } = useCollection(messagesQuery);

  const articlesQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "articles"), orderBy("createdAt", "desc")) : null,
    [firestore, groupId]
  );
  const { data: articles } = useCollection(articlesQuery);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !firestore) return;
    
    addDocumentNonBlocking(collection(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "messages"), {
      senderId: user.uid,
      senderName: user.displayName || "Member",
      text: newMessage,
      createdAt: serverTimestamp()
    });
    setNewMessage("");
  };

  const handleJoinMeeting = () => {
    router.push(`/dashboard/meetings/${groupId}?title=${encodeURIComponent(group?.name + ' Briefing')}`, { scroll: false });
  };

  if (groupLoading) return <div className="p-40 text-center opacity-20"><Loader2 className="animate-spin h-10 w-10 mx-auto text-primary" /></div>;
  if (!group) return <div className="p-20 text-center font-black uppercase">Group Coordinate Missing</div>;

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="flex items-center justify-between px-2">
        <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50" onClick={() => router.push('/dashboard/ministries/adult/groups')}>
          <ChevronLeft className="h-4 w-4 mr-2" /> Back
        </Button>
        <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Adult Ministry Portal</Badge>
      </header>

      <div className="relative rounded-[2.5rem] overflow-hidden bg-[#0b0e14] text-white p-8 md:p-12 shadow-2xl border-t-4 border-primary">
        <GroupHeaderImage src={group.headerURL} groupId={groupId as string} />
        <div className="relative z-10 space-y-8">
           <div className="space-y-4">
              <div className="flex items-center gap-3">
                 <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                 <span className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500">Signal Synchronized</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black uppercase italic leading-none tracking-tighter"><AutoTranslate>{group.name}</AutoTranslate></h1>
              <div className="flex flex-wrap gap-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                 <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5"><User className="h-3.5 w-3.5 text-primary" /> Leader: {group.leaderName}</span>
                 <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5"><Clock className="h-3.5 w-3.5 text-primary" /> {group.meetingTime} • {group.location}</span>
              </div>
           </div>

           <div className="flex flex-col sm:flex-row gap-4">
              <Button onClick={handleJoinMeeting} className="h-16 px-10 bg-primary text-white rounded-2xl font-black uppercase italic text-xs shadow-xl transition-all hover:scale-105 active:scale-95">
                 <MonitorPlay className="h-5 w-5 mr-3" /> Ignite Live Briefing
              </Button>
              <Button variant="outline" className="h-16 px-10 border-white/10 bg-white/5 text-white rounded-2xl font-black uppercase italic text-xs hover:bg-white/10">
                 <History className="h-5 w-5 mr-3" /> Session History
              </Button>
           </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8 px-2">
        <TabsList className="bg-slate-100 p-1 rounded-2xl h-16 w-full flex shadow-inner">
           <TabsTrigger value="discussion" className="flex-1 rounded-xl font-black uppercase italic text-[10px] data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white transition-all gap-2"><MessageSquare className="h-3.5 w-3.5" /> Discussion</TabsTrigger>
           <TabsTrigger value="intelligence" className="flex-1 rounded-xl font-black uppercase italic text-[10px] data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white transition-all gap-2"><Zap className="h-3.5 w-3.5" /> Intelligence</TabsTrigger>
        </TabsList>

        <TabsContent value="discussion" className="animate-fade-in">
           <Card className="rounded-[3rem] border-none bg-white shadow-xl flex flex-col h-[550px] border border-slate-100 overflow-hidden">
              <ScrollArea className="flex-1 p-8">
                 <div className="space-y-6">
                    <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 italic text-sm text-slate-500 text-center">
                       "Welcome to the persistent discussion grid for {group.name}. All tactical coordinating happens here."
                    </div>
                    {messages?.map((msg) => {
                      const isMe = msg.senderId === user?.uid;
                      return (
                        <div key={msg.id} className={cn("flex flex-col max-w-[80%]", isMe ? "ml-auto items-end" : "items-start")}>
                           {!isMe && <span className="text-[8px] font-black uppercase text-slate-400 mb-1 px-4">{msg.senderName}</span>}
                           <div className={cn("p-4 md:p-5 rounded-[1.8rem] shadow-sm relative", isMe ? "bg-slate-900 text-white rounded-tr-none" : "bg-slate-50 text-slate-900 rounded-tl-none border border-slate-100")}>
                              <p className="text-sm font-medium leading-relaxed"><AutoTranslate>{msg.text}</AutoTranslate></p>
                              <span className="text-[7px] font-black uppercase opacity-30 mt-2 block">{msg.createdAt?.toDate?.()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                           </div>
                        </div>
                      );
                    })}
                    <div ref={scrollRef} />
                 </div>
              </ScrollArea>
              <form onSubmit={handleSendMessage} className="p-6 border-t border-slate-50 bg-slate-50/50">
                 <div className="relative">
                    <Input placeholder="Dispatch message..." className="h-14 bg-white rounded-2xl pr-16 shadow-inner border-none ring-1 ring-slate-100 focus-visible:ring-primary" value={newMessage} onChange={e => setNewMessage(e.target.value)} />
                    <Button type="submit" size="icon" disabled={!newMessage.trim()} className="absolute right-2 top-2 h-10 w-10 rounded-xl bg-primary text-white"><Send className="h-4 w-4" /></Button>
                 </div>
              </form>
           </Card>
        </TabsContent>

        <TabsContent value="intelligence" className="animate-fade-in space-y-6">
           {(!articles || articles.length === 0) ? (
             <Card className="rounded-[3rem] border-none bg-slate-50 p-24 text-center space-y-6 border-2 border-dashed border-slate-200">
                <div className="h-16 w-16 rounded-full bg-white flex items-center justify-center mx-auto shadow-sm"><Zap className="h-8 w-8 text-slate-200" /></div>
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Intelligence repository empty.</p>
             </Card>
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {articles.map((art) => (
                  <Card key={art.id} className="rounded-[2rem] border-none shadow-md bg-white p-8 space-y-6 border border-slate-50 group hover:shadow-xl transition-all">
                     <div className="flex justify-between items-start">
                        <Badge className="bg-primary/5 text-primary border-none font-black text-[8px] uppercase tracking-widest px-3 py-1 rounded-full">{art.category || 'MANTLE'}</Badge>
                        <span className="text-[8px] font-bold text-slate-400 uppercase">{formatSignalDate(art.createdAt)}</span>
                     </div>
                     <h4 className="text-xl font-black uppercase italic text-slate-900 leading-none truncate"><AutoTranslate>{art.title}</AutoTranslate></h4>
                     <p className="text-sm text-slate-500 italic leading-relaxed line-clamp-3">"<AutoTranslate>{art.content}</AutoTranslate>"</p>
                     <Button variant="ghost" className="p-0 text-primary font-black uppercase text-[10px] tracking-widest group-hover:translate-x-2 transition-transform">Read Full Briefing <ArrowRight className="h-4 w-4 ml-2" /></Button>
                  </Card>
                ))}
             </div>
           )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function formatSignalDate(date: any) {
  if (!date) return "...";
  try {
    const d = date?.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  } catch (e) { return "..."; }
}
