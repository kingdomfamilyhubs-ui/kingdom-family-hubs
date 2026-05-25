
"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  ChevronRight,
  MonitorPlay, 
  Radio, 
  Users, 
  Flame, 
  BarChart3, 
  GraduationCap, 
  Briefcase, 
  Play, 
  FileText, 
  Download, 
  MessageSquare, 
  Send,
  Compass,
  ArrowRight,
  Shield,
  Zap,
  Library,
  Video,
  Loader2,
  ExternalLink,
  PlayCircle,
  BookOpen,
  ClipboardList,
  Clock,
  History
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, query, where, orderBy, addDoc, serverTimestamp, doc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com", "growinginfaithglobalchurch@gmail.com"];

const MEETING_STYLES = [
  { 
    id: "webinar",
    title: "Webinar / Teaching", 
    emoji: "🎙️",
    icon: Radio,
    color: "bg-blue-500",
    description: "High-level doctrine impartation and instructional briefings for large groups.",
    purpose: "Teach leaders about effective instructional delivery and doctrinal clarity.",
    guides: [
      "Set clear learning objectives before the signal.",
      "Utilize visual aids to reinforce spiritual concepts.",
      "Allow for structured Q&A segments to resolve interference."
    ]
  },
  { 
    id: "roundtable",
    title: "Leadership Roundtable", 
    emoji: "🧭",
    icon: Compass,
    color: "bg-amber-500",
    description: "Collaborative strategy sessions where senior personnel align on territorial goals.",
    purpose: "Foster horizontal communication and collective intelligence.",
    guides: [
      "Ensure every sector lead has a voice in the discussion.",
      "Focus on problem-solving rather than status reporting.",
      "Document all strategic shifts in the Accountability Log."
    ]
  },
  { 
    id: "prayer",
    title: "Prayer & Alignment", 
    emoji: "🙏",
    icon: Flame,
    color: "bg-red-500",
    description: "Mandatory intercession protocols to maintain the grid's spiritual shield.",
    purpose: "Synchronize the leadership body with the Holy Spirit's current mandate.",
    guides: [
      "Start with identity verification through worship.",
      "Issue decrees based on current intelligence from High Command.",
      "Maintain a unified sound to amplify the territorial signal."
    ]
  },
  { 
    id: "strategy",
    title: "Strategic Planning", 
    emoji: "📊",
    icon: BarChart3,
    color: "bg-emerald-500",
    description: "Logistical mapping for church expansion and program deployment.",
    purpose: "Turn vision into actionable mission paths with defined coordinates.",
    guides: [
      "Review the current treasury and resource allocation.",
      "Define 90-day territorial objectives.",
      "Assign roles and responsibilities for upcoming programs."
    ]
  },
  { 
    id: "mentorship",
    title: "Mentorship & Coaching", 
    emoji: "🎓",
    icon: GraduationCap,
    color: "bg-primary",
    description: "1-on-1 and small group development for emerging mandate holders.",
    purpose: "Direct mantle transfer and personal leadership equipment.",
    guides: [
      "Focus on the individual citizen's spiritual giftings.",
      "Provide constructive feedback on tactical performance.",
      "Set clear milestones for Bible Institute progression."
    ]
  },
  { 
    id: "departmental",
    title: "Departmental Meeting", 
    emoji: "🏢",
    icon: Briefcase,
    color: "bg-slate-700",
    description: "Logistical synchronization for specific church sectors (Media, Kids, Outreach).",
    purpose: "Ensure operational excellence in localized ministry operations.",
    guides: [
      "Verify departmental signal strength and team health.",
      "Review upcoming event logistics and requirements.",
      "Sync with the Global Command Calendar."
    ]
  }
];

export default function MeetingFormats() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [selectedStyle, setSelectedStyle] = useState<any>(null);
  const [chatMessage, setChatMessage] = useState("");
  const [submittingChat, setSubmittingChat] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);
  const isAdmin = user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase()) || profile?.roleId === "Coordinator" || profile?.roleId === "High Command";

  const resourcesQuery = useMemoFirebase(() => 
    selectedStyle ? query(
      collection(firestore, "leadership_resources"), 
      where("formatId", "==", selectedStyle.id),
      orderBy("createdAt", "desc")
    ) : null,
    [firestore, selectedStyle]
  );
  const { data: resources, isLoading: resourcesLoading } = useCollection(resourcesQuery);

  const chatQuery = useMemoFirebase(() => 
    selectedStyle ? query(
      collection(firestore, "leadership_discussions"),
      where("formatId", "==", selectedStyle.id),
      orderBy("createdAt", "desc")
    ) : null,
    [firestore, selectedStyle]
  );
  const { data: discussions } = useCollection(chatQuery);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !user || !selectedStyle) return;

    setSubmittingChat(true);
    try {
      await addDoc(collection(firestore, "leadership_discussions"), {
        formatId: selectedStyle.id,
        userId: user.uid,
        userName: profile?.fullName || user.displayName || "Citizen",
        text: chatMessage,
        createdAt: serverTimestamp()
      });
      setChatMessage("");
      toast({ title: "Signal Dispatched" });
    } catch (err) {
      toast({ variant: "destructive", title: "Transmission Failed" });
    } finally {
      setSubmittingChat(false);
    }
  };

  const handleDownloadPDF = (url: string) => {
    if (!url) {
      toast({ title: "Signal Missing", description: "PDF Coordinate not yet established." });
      return;
    }
    window.open(url, "_blank");
  };

  const activeVideo = resources?.find(r => r.type === "VIDEO");
  const lessons = resources?.filter(r => r.type === "LESSON") || [];
  const vaultItems = resources?.filter(r => r.type === "PDF" || r.type === "GUIDE") || [];

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px]" onClick={() => router.push('/dashboard/leadership')}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back to HQ
          </Button>
          <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full">
            Instructional Intel
          </Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <MonitorPlay className="h-4 w-4" />
            Meeting Architecture
          </div>
          <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900">Leadership & Formats</h2>
          <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">
            Master the tactical deployment of different meeting styles to maximize grid performance and spiritual impact.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-2">
        {MEETING_STYLES.map((style) => (
          <Dialog key={style.id} open={selectedStyle?.id === style.id} onOpenChange={(v) => !v && setSelectedStyle(null)}>
            <DialogTrigger asChild>
              <Card 
                className="group rounded-[3rem] border-none shadow-xl bg-white hover:bg-[#0b0e14] hover:text-white transition-all cursor-pointer overflow-hidden relative"
                onClick={() => { setSelectedStyle(style); setActiveTab("overview"); }}
              >
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                  <style.icon className="h-32 w-32" />
                </div>
                <CardContent className="p-10 space-y-6 relative z-10">
                  <div className="flex justify-between items-start">
                    <div className={`h-16 w-16 rounded-[1.5rem] ${style.color} flex items-center justify-center text-white shadow-lg`}>
                      <style.icon className="h-8 w-8" />
                    </div>
                    <span className="text-4xl">{style.emoji}</span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-black uppercase italic leading-none">{style.title}</h3>
                    <p className="text-sm opacity-60 font-medium italic">"{style.description}"</p>
                  </div>
                  <Button variant="ghost" className="p-0 text-primary font-black uppercase text-[10px] tracking-widest group-hover:text-white transition-colors">
                    Access Curriculum <ArrowRight className="ml-2 h-3 w-3" />
                  </Button>
                </CardContent>
              </Card>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-0 max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
              <div className={`p-8 md:p-10 ${style.color} text-white shrink-0 relative overflow-hidden`}>
                <div className="absolute top-0 right-0 p-10 opacity-20"><style.icon className="h-48 w-48" /></div>
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-3">
                    <Badge className="bg-white/20 text-white border-none font-black text-[10px] uppercase tracking-widest px-4 py-1">Protocol {style.emoji}</Badge>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-70">Instructional Intelligence</span>
                  </div>
                  <DialogTitle className="text-2xl md:text-4xl font-black uppercase italic leading-none">{style.title}</DialogTitle>
                </div>
              </div>

              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
                <div className="bg-slate-900/50 p-1 shrink-0">
                  <TabsList className="bg-transparent w-full h-14 grid grid-cols-4">
                    <TabsTrigger value="overview" className="data-[state=active]:bg-white/10 text-[9px] font-black uppercase text-white/40">Overview</TabsTrigger>
                    <TabsTrigger value="curriculum" className="data-[state=active]:bg-white/10 text-[9px] font-black uppercase text-white/40">Curriculum</TabsTrigger>
                    <TabsTrigger value="comms" className="data-[state=active]:bg-white/10 text-[9px] font-black uppercase text-white/40">Comms</TabsTrigger>
                    <TabsTrigger value="vault" className="data-[state=active]:bg-white/10 text-[9px] font-black uppercase text-white/40">Vault</TabsTrigger>
                  </TabsList>
                </div>

                <div className="flex-1 bg-white text-slate-900 overflow-hidden">
                  <ScrollArea className="h-full">
                    <div className="p-6 md:p-12">
                      <TabsContent value="overview" className="mt-0 space-y-12 animate-fade-in">
                        <section className="space-y-6">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xl font-black uppercase italic flex items-center gap-3">
                              <Video className="h-6 w-6 text-primary" />
                              Visual Briefing
                            </h4>
                            {(style.id === "webinar" || style.id === "roundtable") && (
                              <Button 
                                onClick={() => router.push(`/dashboard/meetings/${style.id}-hq?title=${encodeURIComponent(style.title)}`, { scroll: false })} 
                                className="h-10 px-6 rounded-full bg-primary text-white font-black uppercase text-[9px] shadow-lg"
                              >
                                <PlayCircle className="h-4 w-4 mr-2" /> Join Live {style.id === 'webinar' ? 'Teaching' : 'Roundtable'}
                              </Button>
                            )}
                          </div>
                          {activeVideo ? (
                            <div className="aspect-video rounded-[2rem] bg-black overflow-hidden shadow-2xl border-4 border-slate-900">
                              <iframe src={activeVideo.url.replace("watch?v=", "embed/")} className="w-full h-full border-none" allowFullScreen />
                            </div>
                          ) : (
                            <div className="aspect-video rounded-[2rem] bg-[#0b0e14] flex flex-col items-center justify-center gap-4 text-slate-500 shadow-2xl border-4 border-slate-900">
                              <Radio className="h-12 w-12 animate-pulse" />
                              <p className="text-[10px] font-black uppercase tracking-widest">Signal Not Yet Established</p>
                            </div>
                          )}
                        </section>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                          <div className="space-y-4">
                            <span className="text-[10px] font-black text-primary uppercase tracking-widest">Format Purpose</span>
                            <p className="text-lg font-medium text-slate-600 leading-relaxed italic border-l-4 border-primary/20 pl-6">"{style.purpose}"</p>
                          </div>
                          <div className="space-y-4">
                            <span className="text-[10px] font-black text-primary uppercase tracking-widest">Procedural Guides</span>
                            <div className="space-y-3">
                              {style.guides.map((guide: string, gIdx: number) => (
                                <div key={gIdx} className="flex gap-4 items-start group">
                                  <div className="h-6 w-6 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-black text-[10px] shrink-0">{gIdx + 1}</div>
                                  <p className="text-sm font-bold text-slate-700 leading-tight">{guide}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </TabsContent>

                      <TabsContent value="curriculum" className="mt-0 space-y-8 animate-fade-in">
                        <div className="flex items-center gap-3">
                          <BookOpen className="h-6 w-6 text-primary" />
                          <h4 className="text-xl font-black uppercase italic">Lessons & Topics</h4>
                        </div>
                        
                        {lessons.length === 0 ? (
                          <div className="py-20 text-center bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                            <ClipboardList className="h-10 w-10 mx-auto text-slate-200 mb-4" />
                            <p className="text-[10px] font-black uppercase text-slate-400">Curriculum Dispatch Pending</p>
                          </div>
                        ) : (
                          <div className="space-y-6">
                            {lessons.map((lesson, lIdx) => (
                              <Card key={lesson.id} className="rounded-3xl border-none shadow-sm bg-slate-50 overflow-hidden">
                                <div className="p-6 border-b border-white flex justify-between items-center bg-white/50">
                                  <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 rounded-xl bg-primary text-white flex items-center justify-center font-black text-sm">{lIdx + 1}</div>
                                    <h5 className="font-black uppercase italic text-sm">{lesson.title}</h5>
                                  </div>
                                  <div className="flex items-center gap-2 text-[8px] font-black text-slate-400 uppercase">
                                    <Clock className="h-3 w-3" /> 15 MIN PROTOCOL
                                  </div>
                                </div>
                                <CardContent className="p-8">
                                  <p className="text-sm text-slate-600 leading-loose italic whitespace-pre-wrap">"{lesson.content}"</p>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        )}
                      </TabsContent>

                      <TabsContent value="comms" className="mt-0 space-y-8 animate-fade-in">
                        <div className="flex items-center gap-3">
                          <MessageSquare className="h-6 w-6 text-primary" />
                          <h4 className="text-xl font-black uppercase italic">Leadership Coordination</h4>
                        </div>
                        <Card className="rounded-[2.5rem] border-none bg-slate-50 p-6 flex flex-col h-[450px] shadow-inner">
                          <ScrollArea className="flex-1 pr-4 mb-4">
                            <div className="space-y-4">
                              <div className="bg-white p-5 rounded-[1.5rem] border border-slate-100 shadow-sm">
                                <span className="text-[8px] font-black text-primary uppercase block mb-1">Grid Moderator</span>
                                <p className="text-xs font-medium text-slate-600 italic">"Welcome to the persistent leadership channel for {style.title}. Coordinate your sector applications here."</p>
                              </div>
                              {discussions?.map((msg) => (
                                <div key={msg.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                                  <div className="flex justify-between items-center mb-1">
                                    <span className="text-[8px] font-black text-slate-900 uppercase">{msg.userName}</span>
                                    <span className="text-[7px] text-slate-400">{msg.createdAt?.toDate?.()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                  </div>
                                  <p className="text-xs font-medium text-slate-600">{msg.text}</p>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                          <form className="relative" onSubmit={handleSendMessage}>
                            <Input 
                              placeholder="Dispatch leadership signal..." 
                              className="h-14 rounded-2xl bg-white border-none shadow-sm pr-16 text-sm" 
                              value={chatMessage}
                              onChange={(e) => setChatMessage(e.target.value)}
                            />
                            <Button type="submit" size="icon" disabled={submittingChat || !chatMessage.trim()} className="absolute right-2 top-2 h-10 w-10 rounded-xl bg-primary">
                              {submittingChat ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                            </Button>
                          </form>
                        </Card>
                      </TabsContent>

                      <TabsContent value="vault" className="mt-0 space-y-12 animate-fade-in">
                        <section className="space-y-6">
                          <div className="flex items-center gap-3">
                            <Library className="h-6 w-6 text-primary" />
                            <h4 className="text-xl font-black uppercase italic">The Format Vault</h4>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {vaultItems.length === 0 ? (
                              <div className="col-span-full py-20 text-center bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                                <p className="text-[10px] font-black uppercase text-slate-400">Vault Currently Empty</p>
                              </div>
                            ) : vaultItems.map((item) => (
                              <Card key={item.id} className="rounded-2xl border border-slate-100 p-6 flex items-center justify-between group hover:border-primary/20 transition-all">
                                <div className="flex items-center gap-4 min-w-0">
                                  <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                                    <FileText className="h-6 w-6" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-sm font-black uppercase italic truncate">{item.title}</p>
                                    <span className="text-[8px] font-bold text-slate-400 uppercase">{item.type} COORDINATE</span>
                                  </div>
                                </div>
                                <Button onClick={() => handleDownloadPDF(item.url)} size="icon" variant="ghost" className="rounded-full">
                                  <Download className="h-4 w-4 text-primary" />
                                </Button>
                              </Card>
                            ))}
                          </div>
                        </section>

                        <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-10 relative overflow-hidden">
                          <div className="absolute top-0 right-0 p-6 opacity-5"><Zap className="h-32 w-32" /></div>
                          <div className="relative z-10 space-y-6">
                            <h4 className="text-xl font-black uppercase italic">Tactical Notes</h4>
                            <p className="text-slate-400 text-sm font-medium italic leading-relaxed">
                              "Keep track of your localized applications of this meeting format. How did it improve your sector alignment?"
                            </p>
                            <Button className="h-12 px-8 bg-white text-black font-black uppercase text-[10px] rounded-xl">Initialize Local Journal</Button>
                          </div>
                        </Card>
                      </TabsContent>
                    </div>
                  </ScrollArea>
                </div>
              </Tabs>

              <div className="p-8 bg-[#0b0e14] border-t border-white/5 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-primary" />
                  <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Institutional Command Validated</span>
                </div>
                <Button onClick={() => setSelectedStyle(null)} className="h-12 px-8 bg-white text-black rounded-xl font-black uppercase text-[10px]">
                  Acknowledge Intel
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        ))}
      </div>

      <Card className="rounded-[3rem] border-none bg-primary text-white p-12 overflow-hidden relative mx-2 shadow-2xl group">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <Zap className="h-96 w-96" />
        </div>
        <div className="max-w-2xl space-y-8 relative z-10">
          <div className="space-y-4">
            <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full">Global Mandate</Badge>
            <h3 className="text-4xl font-black uppercase italic leading-[0.9] tracking-tighter">Effective Leadership <br /> Communication</h3>
            <p className="text-white/70 text-lg font-medium leading-relaxed italic">
              "Every meeting style is a tactical coordinate. Selecting the correct format ensures the spiritual and logistical integrity of the grid remains unbroken."
            </p>
          </div>
          <Button 
            className="h-16 px-12 bg-white text-black hover:bg-slate-100 rounded-2xl font-black uppercase text-xs shadow-2xl transition-all"
            onClick={() => router.push('/dashboard/leadership')}
          >
            Coordinate Next Meeting
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
