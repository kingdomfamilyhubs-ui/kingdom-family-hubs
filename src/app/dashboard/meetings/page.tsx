
"use client";

import React, { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Users, 
  Video, 
  Radio, 
  MonitorPlay, 
  ChevronRight, 
  Loader2, 
  Shield, 
  Plus, 
  Zap,
  Globe,
  Wifi,
  Search,
  CheckCircle2,
  Trash2,
  ImageIcon,
  Camera,
  ShieldCheck
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, setDoc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";

function MeetingCardImage({ src, id }: { src?: string, id: string }) {
  const resolved = useResolvedMedia(src);
  if (!resolved && !src) return <div className="w-full h-full bg-[#0b0e14] flex items-center justify-center opacity-20"><MonitorPlay className="h-10 w-10 text-white" /></div>;
  return <img src={resolved || src} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Meeting Banner" />;
}

/**
 * Institutional Meetings & Conference Hub
 * Re-engineered for real-time room creation and discovery.
 */
export default function MeetingsHub() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [isCreating, setIsCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [form, setForm] = useState({
    title: "",
    type: "VIRTUAL",
    startTime: "09:00",
    endTime: "10:30",
    host: "Global HQ",
    headerURL: ""
  });

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const meetingsQuery = useMemoFirebase(() => 
    query(collection(firestore, "meetings"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: meetings, isLoading } = useCollection(meetingsQuery);

  const isAdmin = ["High Command", "Admin", "Coordinator", "Secretary"].includes(profile?.roleId || "");

  const handleHeaderUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const signalId = `meeting_header_${Date.now()}`;
      await storeMedia(signalId, file);
      setForm(prev => ({ ...prev, headerURL: signalId }));
      toast({ title: "Visual Signal Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !form.title.trim()) return;

    setSubmitting(true);
    try {
      const roomId = `room_${Date.now()}`;
      await setDoc(doc(firestore, "meetings", roomId), {
        ...form,
        id: roomId,
        creatorId: user.uid,
        creatorName: profile?.fullName || user.displayName || "Leader",
        date: date?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
        status: "ACTIVE",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      toast({ title: "Meeting established", description: "Signal coordinate active." });
      setIsCreating(false);
      setForm({ title: "", type: "VIRTUAL", startTime: "09:00", endTime: "10:30", host: profile?.fullName || "Global HQ", headerURL: "" });
    } catch (e) {
      toast({ variant: "destructive", title: "Dispatch failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEnterRoom = (meetingId: string, title: string) => {
    toast({ title: "Connecting Signal", description: `Syncing with ${title}...` });
    router.push(`/dashboard/meetings/${meetingId}?title=${encodeURIComponent(title)}`, { scroll: false });
  };

  const handleDeleteMeeting = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteDocumentNonBlocking(doc(firestore, "meetings", id));
    toast({ title: "Signal terminated" });
  };

  const filteredMeetings = (meetings || []).filter(m => 
    m.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-6 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 min-w-0 flex-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <Radio className="h-4 w-4 animate-pulse" />
              Corporate Briefings
            </div>
            <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Conference Hub</h2>
            <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl italic">
              "Coordinate with global sectors and join live instructional briefings in our high-fidelity conference rooms."
            </p>
          </div>
          
          <div className="flex gap-3 w-full md:w-auto">
            {isAdmin && (
              <Dialog open={isCreating} onOpenChange={setIsCreating}>
                <DialogTrigger asChild>
                  <Button className="h-14 px-8 bg-[#0b0e14] text-white hover:bg-black rounded-2xl font-black uppercase text-[10px] shadow-xl flex-1 md:flex-none">
                    <Plus className="h-4 w-4 mr-2 text-primary" /> Establish Room
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-3xl font-black uppercase italic">New Conference</DialogTitle>
                    <DialogDescription className="text-slate-400">Dispatch a new meeting coordinate to the grid.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateRoom} className="space-y-6 pt-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Briefing Title</Label>
                      <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Room Banner</Label>
                      <div 
                        className="aspect-video bg-white/5 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-3 cursor-pointer overflow-hidden relative group"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {form.headerURL ? (
                          <MeetingCardImage src={form.headerURL} id="form" />
                        ) : (
                          <>
                            <ImageIcon className="h-8 w-8 text-slate-600 group-hover:text-primary transition-colors" />
                            <span className="text-[9px] font-black uppercase text-slate-500">Authorized Image Sync</span>
                          </>
                        )}
                        {isUploading && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                          </div>
                        )}
                      </div>
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleHeaderUpload} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Start Time</Label>
                        <Input type="time" required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">End Time</Label>
                        <Input type="time" required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.endTime} onChange={e => setForm({...form, endTime: e.target.value})} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Meeting Host</Label>
                      <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.host} onChange={e => setForm({...form, host: e.target.value})} />
                    </div>
                    <Button type="submit" disabled={submitting || isUploading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                      {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <ShieldCheck className="h-5 w-5 text-primary mr-2" />}
                      Authorize Room
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        <div className="relative group pt-4">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan active briefings..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm focus-visible:ring-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-1">
        <div className="lg:col-span-8 space-y-12">
          <Card className="rounded-[3rem] border-none bg-primary text-white p-10 shadow-2xl relative overflow-hidden group border-l-8 border-accent transition-all hover:scale-[1.01] cursor-pointer" onClick={() => router.push('/dashboard/meetings/global-briefing')}>
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-700">
              <MonitorPlay className="h-32 w-32 text-accent" />
            </div>
            <div className="relative z-10 space-y-8">
              <div className="space-y-4">
                <Badge className="bg-accent text-white border-none px-4 py-1.5 font-black text-[9px] uppercase tracking-widest rounded-full">HQ Primary</Badge>
                <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Global Meeting Room</h3>
                <p className="text-white/60 text-base md:text-lg font-medium italic max-w-xl leading-relaxed">
                  "Enter the authorized corporate boardroom. This coordinate is reserved for large-scale alignments and global briefings."
                </p>
              </div>
              <Button className="h-16 px-12 bg-white text-primary font-black uppercase text-xs shadow-xl">
                Enter Boardroom <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </Card>

          <div className="space-y-8">
            <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
              <Wifi className="h-6 w-6 text-primary" />
              Active Grid Signals
            </h3>
            
            <div className="grid gap-6">
              {isLoading ? (
                <div className="py-20 text-center opacity-30"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
              ) : filteredMeetings.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                  <p className="text-[10px] font-black uppercase text-slate-400">No signals detected at these coordinates</p>
                </div>
              ) : filteredMeetings.map((meeting) => (
                <Card 
                  key={meeting.id} 
                  className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden group hover:scale-[1.01] transition-all border border-slate-50 relative flex flex-col"
                  onClick={() => handleEnterRoom(meeting.id, meeting.title)}
                >
                  <div className="aspect-video relative overflow-hidden bg-slate-900 shrink-0">
                    <MeetingCardImage src={meeting.headerURL} id={meeting.id} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    
                    <div className="absolute top-4 right-4 flex gap-2">
                       <Badge className="bg-primary text-white border-none text-[7px] font-black uppercase px-3 py-1 rounded-full shadow-lg">{meeting.type}</Badge>
                       {isAdmin && (
                         <Button onClick={(e) => handleDeleteMeeting(meeting.id, e)} variant="ghost" size="icon" className="h-8 w-8 rounded-xl bg-red-500/20 backdrop-blur-md text-white hover:bg-red-500 transition-all">
                           <Trash2 className="h-4 w-4" />
                         </Button>
                       )}
                    </div>

                    <div className="absolute bottom-6 left-8 right-8">
                       <h4 className="text-2xl font-black uppercase italic text-white leading-none truncate drop-shadow-xl">
                         <AutoTranslate>{meeting.title}</AutoTranslate>
                       </h4>
                    </div>
                  </div>

                  <CardContent className="p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-8 flex-1">
                    <div className="space-y-4 min-w-0 flex-1">
                      <div className="flex items-center gap-3">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate">HOST: {meeting.host}</span>
                      </div>
                      <div className="flex items-center gap-4 text-[9px] font-black uppercase text-slate-400 tracking-widest">
                        <div className="flex items-center gap-2"><Clock className="h-3 w-3 text-primary" /> {meeting.startTime} - {meeting.endTime}</div>
                        <div className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-emerald-500" /> SECURE LINK</div>
                      </div>
                    </div>
                    <Button className="h-12 px-8 bg-[#0b0e14] text-white rounded-xl font-black uppercase text-[10px] shadow-lg hover:bg-black transition-all">
                      Enter Room
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-10">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-8 border border-slate-50">
            <h3 className="text-xl font-black uppercase italic text-primary mb-6">Grid Calendar</h3>
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="rounded-md p-0 w-full"
              classNames={{
                day_selected: "bg-primary text-white font-black hover:bg-primary rounded-xl",
                day_today: "bg-slate-100 text-primary font-black rounded-xl",
                day: "h-11 w-11 text-[10px] font-bold rounded-xl hover:bg-slate-50 transition-colors",
                head_cell: "text-slate-400 font-black uppercase tracking-widest text-[8px] p-2",
                caption_label: "text-sm font-black uppercase tracking-tight mb-4",
              }}
            />
          </Card>

          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 relative overflow-hidden group shadow-2xl border-t-4 border-accent">
            <div className="absolute top-0 right-0 p-4 opacity-5"><Shield className="h-24 w-24" /></div>
            <div className="relative z-10 space-y-6">
              <h4 className="text-xl font-black uppercase italic leading-none">Acoustic Shield</h4>
              <p className="text-slate-500 text-sm font-medium italic leading-relaxed">
                "All rooms are end-to-end encrypted. Your spiritual briefings and corporate strategy remain secure within the Kingdom grid."
              </p>
              <div className="pt-4 flex items-center gap-3 text-emerald-500 bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/10">
                <ShieldCheck className="h-5 w-5" />
                <span className="text-[9px] font-black uppercase tracking-widest">Protocol Active</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

