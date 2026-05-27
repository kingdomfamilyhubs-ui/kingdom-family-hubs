"use client";

import React, { useState } from "react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, deleteDoc, doc, serverTimestamp, setDoc, updateDoc, getDocs } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  Plus, 
  Trash2, 
  Radio, 
  Calendar, 
  Globe, 
  Zap, 
  MonitorPlay,
  Loader2,
  Gamepad2,
  Network,
  Tv,
  Clock,
  Infinity,
  GraduationCap,
  Swords,
  Headphones,
  Heart,
  Signal,
  Wifi,
  ExternalLink
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useMemoFirebase } from "@/firebase/provider";
import { Select, SelectContent, SelectTrigger, SelectValue, SelectItem } from "@/components/ui/select";
import { format } from "date-fns";
import { sendNotification } from "@/lib/notifications";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];
const checkIsAdmin = (email?: string | null) => email && ADMIN_EMAILS.includes(email.toLowerCase());

export default function LiveBroadcastAdmin() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  
  const [isAdding, setIsAdding] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [durationMode, setDurationMode] = useState<"TIMED" | "PERPETUAL">("TIMED");
  const [hours, setHours] = useState("1");
  const [minutes, setMinutes] = useState("0");

  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "EXTERNAL" as "WEBRTC" | "EXTERNAL",
    externalUrl: "",
    status: "SCHEDULED" as "SCHEDULED" | "LIVE",
    scheduledAt: "",
    hostName: "Leadership HQ",
    targetNetwork: "GLOBAL" as "GLOBAL" | "KIDS" | "ROYAL_TV" | "TRAINING" | "PODCAST" | "HEALING"
  });

  const sessionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: sessions, isLoading } = useCollection(sessionsQuery);

  if (!user || !checkIsAdmin(user.email)) return <div className="p-20 text-center font-black uppercase text-slate-400 tracking-[0.4em]">Unauthorized Access</div>;

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const id = doc(collection(firestore, "liveSessions")).id;
      const now = new Date();
      
      let expiresAt = null;
      if (durationMode === "TIMED") {
        const totalMinutes = (parseInt(hours) * 60) + parseInt(minutes);
        expiresAt = new Date(now.getTime() + totalMinutes * 60000).toISOString();
      }

      await setDoc(doc(firestore, "liveSessions", id), {
        ...form,
        id,
        scheduledAt: form.scheduledAt ? new Date(form.scheduledAt).toISOString() : null,
        expiresAt,
        isPerpetual: durationMode === "PERPETUAL",
        likes: [],
        viewerCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      if (form.status === "LIVE") {
        const profilesSnap = await getDocs(collection(firestore, "profiles"));
        profilesSnap.forEach(profileDoc => {
          sendNotification(firestore, profileDoc.id, {
            title: form.targetNetwork === 'PODCAST' ? "Live Podcast Detected" : form.targetNetwork === 'HEALING' ? "Healing Stream Active" : "Live Signal Detected",
            message: `A new broadcast has started: ${form.title}. Tune in now.`,
            type: "ANNOUNCEMENT"
          });
        });
      }
      
      toast({ title: "Broadcast Scheduled", description: `Stream has been established for the ${form.targetNetwork} network.` });
      setIsAdding(false);
      resetForm();
    } catch (e) {
      toast({ variant: "destructive", title: "Action Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm({ title: "", description: "", type: "EXTERNAL", externalUrl: "", status: "SCHEDULED", scheduledAt: "", hostName: "Leadership HQ", targetNetwork: "GLOBAL" });
    setDurationMode("TIMED");
    setHours("1");
    setMinutes("0");
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(firestore, "liveSessions", id));
      toast({ title: "Broadcast Removed" });
    } catch (e) {
      toast({ variant: "destructive", title: "Action Failed" });
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await updateDoc(doc(firestore, "liveSessions", id), { 
        status: newStatus,
        updatedAt: serverTimestamp() 
      });

      if (newStatus === "LIVE") {
        const sessionToNotify = sessions?.find(s => s.id === id);
        const profilesSnap = await getDocs(collection(firestore, "profiles"));
        profilesSnap.forEach(profileDoc => {
          sendNotification(firestore, profileDoc.id, {
            title: sessionToNotify?.targetNetwork === 'PODCAST' ? "Live Podcast Started" : sessionToNotify?.targetNetwork === 'HEALING' ? "Healing Stream Active" : "Live Broadcast Started",
            message: `Live Broadcast: ${sessionToNotify?.title || 'Global Feed'}. Join the stream now.`,
            type: "ANNOUNCEMENT"
          });
        });
      }

      toast({ title: "Status Updated", description: `Stream is now ${newStatus}.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    }
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <MonitorPlay className="h-5 w-5" />
              Live Stream Management
            </div>
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Broadcast Admin</h2>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Manage internal and external video streams</p>
          </div>
          
          <div className="flex gap-3 flex-wrap">
            <Button 
              onClick={() => router.push('/dashboard/admin/broadcasting')}
              className="h-14 px-8 rounded-2xl bg-primary text-white font-black uppercase text-[10px] shadow-2xl flex items-center gap-2"
            >
              <ExternalLink className="h-4 w-4 text-accent" /> Access Studio Suite
            </Button>
            <Dialog open={isAdding} onOpenChange={(v) => { setIsAdding(v); if(!v) resetForm(); }}>
              <DialogTrigger asChild>
                <Button className="h-14 px-8 rounded-2xl bg-[#0b0e14] text-white font-black uppercase text-[10px] shadow-2xl">
                  <Plus className="h-4 w-4 mr-2 text-primary" /> Schedule New Broadcast
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black uppercase italic">Broadcast Settings</DialogTitle>
                  <DialogDescription className="text-slate-500 font-medium">Input the details for the upcoming broadcast.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleDispatch} className="space-y-6 pt-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Target Network</Label>
                      <Select value={form.targetNetwork} onValueChange={(v: any) => setForm({...form, targetNetwork: v})}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-11 rounded-xl text-white text-[10px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                          <SelectItem value="GLOBAL" className="text-[10px] font-black uppercase">GLOBAL HUB</SelectItem>
                          <SelectItem value="KIDS" className="text-[10px] font-black uppercase">KIDS TV</SelectItem>
                          <SelectItem value="ROYAL_TV" className="text-[10px] font-black uppercase">ROYAL LIFE TV</SelectItem>
                          <SelectItem value="TRAINING" className="text-[10px] font-black uppercase">WARFARE TRAINING</SelectItem>
                          <SelectItem value="PODCAST" className="text-[10px] font-black uppercase">LIVE PODCAST</SelectItem>
                          <SelectItem value="HEALING" className="text-[10px] font-black uppercase">HEALING STREAM</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Duration Mode</Label>
                      <Select value={durationMode} onValueChange={(v: any) => setDurationMode(v)}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-11 rounded-xl text-white text-[10px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                          <SelectItem value="TIMED" className="text-[10px] font-black uppercase">TIMED SESSION</SelectItem>
                          <SelectItem value="PERPETUAL" className="text-[10px] font-black uppercase">24/7 PERPETUAL</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {durationMode === "TIMED" && (
                    <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-top-2 duration-300">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Hours</Label>
                        <Input type="number" min="0" className="bg-white/5 border-white/10 h-11 rounded-xl text-white" value={hours} onChange={e => setHours(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Minutes</Label>
                        <Input type="number" min="0" max="59" className="bg-white/5 border-white/10 h-11 rounded-xl text-white" value={minutes} onChange={e => setMinutes(e.target.value)} />
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Stream Title</Label>
                    <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. Sunday Morning Service" />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">External Video URL</Label>
                    <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.externalUrl} onChange={e => setForm({...form, externalUrl: e.target.value})} placeholder="YouTube or Vimeo link" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Status</Label>
                      <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-11 rounded-xl text-white text-[10px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                          <SelectItem value="SCHEDULED" className="text-[10px] font-black uppercase">SCHEDULED</SelectItem>
                          <SelectItem value="LIVE" className="text-[10px] font-black uppercase">LIVE NOW</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Scheduled Date</Label>
                      <Input type="datetime-local" className="bg-white/5 border-white/10 h-11 rounded-xl text-white text-[10px]" value={form.scheduledAt} onChange={e => setForm({...form, scheduledAt: e.target.value})} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Description</Label>
                    <Textarea className="bg-white/5 border-white/10 min-h-[100px] rounded-xl text-white text-xs p-4" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                  </div>

                  <Button type="submit" disabled={submitting} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                    {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Zap className="h-5 w-5 text-primary mr-2" />}
                    Save Broadcast
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 px-1">
        {isLoading ? (
          <div className="py-20 text-center opacity-30"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
        ) : (!sessions || sessions.length === 0) ? (
          <Card className="rounded-[3rem] border-none bg-white p-20 text-center space-y-4 border-2 border-dashed border-slate-100">
            <Radio className="h-12 w-12 mx-auto text-slate-200" />
            <p className="text-[10px] font-black uppercase text-slate-400">No broadcasts active</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sessions.map((s) => (
              <Card key={s.id} className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden group hover:scale-[1.01] transition-all border border-slate-100 flex flex-col">
                <div className="p-8 space-y-6 flex-1">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-2 flex-wrap">
                      <Badge className={cn("text-[7px] font-black uppercase border-none px-3 py-1", s.status === 'LIVE' ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-100 text-slate-500')}>
                        {s.status}
                      </Badge>
                      <Badge variant="outline" className={cn(
                        "text-[7px] font-black uppercase border-slate-200", 
                        s.targetNetwork === 'KIDS' ? 'text-primary border-primary/20 bg-primary/5' : 
                        s.targetNetwork === 'ROYAL_TV' ? 'text-blue-500 border-blue-500/20 bg-blue-500/5' :
                        s.targetNetwork === 'TRAINING' ? 'text-red-500 border-red-500/20 bg-red-500/5' :
                        s.targetNetwork === 'PODCAST' ? 'text-amber-500 border-amber-500/20 bg-amber-500/5' :
                        s.targetNetwork === 'HEALING' ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/5' :
                        'text-slate-400'
                      )}>
                        {s.targetNetwork === 'KIDS' ? 'KIDS TV' : s.targetNetwork === 'ROYAL_TV' ? 'ROYAL LIFE TV' : s.targetNetwork === 'TRAINING' ? 'WARFARE' : s.targetNetwork === 'PODCAST' ? 'LIVE PODCAST' : s.targetNetwork === 'HEALING' ? 'HEALING STREAM' : 'GLOBAL HUB'}
                      </Badge>
                      {s.isPerpetual && (
                        <Badge className="bg-amber-500/10 text-amber-500 border-none text-[7px] font-black uppercase flex items-center gap-1">
                          <Infinity className="h-2 w-2" /> 24/7
                        </Badge>
                      )}
                    </div>
                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-red-500 hover:bg-red-50" onClick={() => handleDelete(s.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-xl font-black uppercase italic leading-none text-slate-900 truncate">{s.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 italic">"{s.description || 'No description provided.'}"</p>
                  </div>

                  <div className="pt-4 border-t border-slate-50 space-y-3">
                    {s.scheduledAt && (
                      <div className="flex items-center gap-3 text-[9px] font-black uppercase text-slate-400">
                        <Calendar className="h-3.5 w-3.5 text-primary" />
                        Date: {format(new Date(s.scheduledAt), "PPP p")}
                      </div>
                    )}
                    {s.expiresAt && !s.isPerpetual && (
                      <div className="flex items-center gap-3 text-[9px] font-black uppercase text-red-500/60">
                        <Clock className="h-3.5 w-3.5" />
                        Expires: {format(new Date(s.expiresAt), "PPP p")}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-2">
                  {s.status === 'SCHEDULED' && (
                    <Button className="flex-1 h-10 bg-emerald-600 text-white font-black uppercase text-[9px] rounded-xl shadow-md" onClick={() => handleUpdateStatus(s.id, "LIVE")}>
                      Start Stream
                    </Button>
                  )}
                  {s.status === 'LIVE' && (
                    <Button className="flex-1 h-10 bg-amber-600 text-white font-black uppercase text-[9px] rounded-xl shadow-md" onClick={() => handleUpdateStatus(s.id, "ENDED")}>
                      End Session
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
