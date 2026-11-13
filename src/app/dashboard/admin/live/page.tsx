"use client";

import React, { useState } from "react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, deleteDoc, doc, serverTimestamp, setDoc, updateDoc, getDocs } from "firebase/firestore";
import { updateDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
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
  ExternalLink,
  Mic2,
  Edit3,
  X,
  ShieldCheck
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useMemoFirebase } from "@/firebase/provider";
import { Select, SelectContent, SelectTrigger, SelectValue, SelectItem } from "@/components/ui/select";
import { format } from "date-fns";
import { sendNotification } from "@/lib/notifications";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { AutoTranslate } from "@/components/auto-translate";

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
  
  const [isEditing, setIsEditing] = useState(false);
  const [editingSession, setEditingSession] = useState<any>(null);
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
    targetNetwork: "GLOBAL" as "GLOBAL" | "KIDS" | "ROYAL_TV" | "TRAINING" | "PODCAST" | "HEALING" | "AUDIO_IMPARTATION"
  });

  const sessionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "liveSessions"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: sessions, isLoading } = useCollection(sessionsQuery);

  if (!user || !checkIsAdmin(user.email)) return <div className="p-20 text-center font-black uppercase text-slate-400 tracking-[0.4em]">Unauthorized Access</div>;

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setSubmitting(true);
    const id = editingSession ? editingSession.id : doc(collection(firestore, "liveSessions")).id;
    const now = new Date();
    
    let expiresAt = null;
    if (durationMode === "TIMED") {
      const totalMinutes = (parseInt(hours) * 60) + parseInt(minutes);
      expiresAt = new Date(now.getTime() + totalMinutes * 60000).toISOString();
    }

    try {
      setDocumentNonBlocking(doc(firestore, "liveSessions", id), {
        ...form,
        id,
        scheduledAt: form.scheduledAt ? new Date(form.scheduledAt).toISOString() : null,
        expiresAt,
        isPerpetual: durationMode === "PERPETUAL",
        updatedAt: serverTimestamp(),
        createdAt: editingSession ? editingSession.createdAt : serverTimestamp(),
        likes: editingSession ? (editingSession.likes || []) : [],
        viewerCount: editingSession ? (editingSession.viewerCount || 0) : 0
      }, { merge: true });

      // Handle async side effects like notifications without blocking
      if (form.status === "LIVE" && !editingSession) {
        getDocs(collection(firestore, "profiles")).then(profilesSnap => {
          profilesSnap.forEach(profileDoc => {
            sendNotification(firestore, profileDoc.id, {
              title: form.targetNetwork === 'AUDIO_IMPARTATION' ? "Live Audio Prayer" : "Live Signal Detected",
              message: `A new broadcast has started: ${form.title}. Tune in now.`,
              type: "ANNOUNCEMENT",
              href: `/dashboard/live/watch/${id}`
            });
          });
        });
      }
      
      toast({ title: editingSession ? "Signal Updated" : "Broadcast Scheduled" });
      setIsEditing(false);
      resetForm();
    } catch (e) {
      toast({ variant: "destructive", title: "Dispatch failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm({ title: "", description: "", type: "EXTERNAL", externalUrl: "", status: "SCHEDULED", scheduledAt: "", hostName: "Leadership HQ", targetNetwork: "GLOBAL" });
    setDurationMode("TIMED");
    setHours("1");
    setMinutes("0");
    setEditingSession(null);
  };

  const startEdit = (session: any) => {
    setEditingSession(session);
    setForm({
      title: session.title,
      description: session.description || "",
      type: session.type || "EXTERNAL",
      externalUrl: session.externalUrl || "",
      status: session.status || "SCHEDULED",
      scheduledAt: session.scheduledAt ? new Date(session.scheduledAt).toISOString().slice(0, 16) : "",
      hostName: session.hostName || "Leadership HQ",
      targetNetwork: session.targetNetwork || "GLOBAL"
    });
    setDurationMode(session.isPerpetual ? "PERPETUAL" : "TIMED");
    setIsEditing(true);
  };

  const handleDelete = (id: string) => {
    if (!firestore) return;
    if (!confirm("Terminate this broadcast signal? This cannot be undone.")) return;
    deleteDocumentNonBlocking(doc(firestore, "liveSessions", id));
    toast({ title: "Broadcast Removed" });
  };

  const handleUpdateStatus = (id: string, newStatus: string) => {
    updateDocumentNonBlocking(doc(firestore, "liveSessions", id), { 
      status: newStatus,
      updatedAt: serverTimestamp() 
    });
    toast({ title: "Status Updated", description: `Stream is now ${newStatus}.` });
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1 text-black">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <MonitorPlay className="h-5 w-5" />
              Live Stream Command
            </div>
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Broadcast Admin</h2>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Manage all grid-wide video and audio signals</p>
          </div>
          
          <div className="flex gap-3 flex-wrap">
            <Dialog open={isEditing} onOpenChange={(v) => { setIsEditing(v); if(!v) resetForm(); }}>
              <DialogTrigger asChild>
                <Button onClick={() => { resetForm(); setIsEditing(true); }} className="h-14 px-8 rounded-2xl bg-[#0b0e14] text-white font-black uppercase text-[10px] shadow-xl">
                  <Plus className="h-4 w-4 mr-2 text-primary" /> Schedule Broadcast
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black uppercase italic">{editingSession ? 'Update Signal' : 'New Broadcast'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleDispatch} className="space-y-6 pt-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Target Network</Label>
                      <Select value={form.targetNetwork} onValueChange={(v: any) => setForm({...form, targetNetwork: v})}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-11 text-white text-[10px]"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                          <SelectItem value="GLOBAL" className="text-[10px] font-black uppercase">GLOBAL HUB</SelectItem>
                          <SelectItem value="KIDS" className="text-[10px] font-black uppercase">KIDS TV</SelectItem>
                          <SelectItem value="ROYAL_TV" className="text-[10px] font-black uppercase">ROYAL LIFE TV</SelectItem>
                          <SelectItem value="TRAINING" className="text-[10px] font-black uppercase">WARFARE TRAINING</SelectItem>
                          <SelectItem value="PODCAST" className="text-[10px] font-black uppercase">LIVE PODCAST</SelectItem>
                          <SelectItem value="HEALING" className="text-[10px] font-black uppercase">HEALING STREAM</SelectItem>
                          <SelectItem value="AUDIO_IMPARTATION" className="text-[10px] font-black uppercase">LIVE AUDIO PRAYER</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Duration Mode</Label>
                      <Select value={durationMode} onValueChange={(v: any) => setDurationMode(v)}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-11 text-white text-[10px]"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] text-white"><SelectItem value="TIMED">TIMED SESSION</SelectItem><SelectItem value="PERPETUAL">24/7 PERPETUAL</SelectItem></SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Stream Title</Label>
                    <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Signal URL</Label>
                    <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white text-xs" value={form.externalUrl} onChange={e => setForm({...form, externalUrl: e.target.value})} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Status</Label>
                      <Select value={form.status} onValueChange={(v: any) => setForm({...form, status: v})}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-11 text-white text-[10px]"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] text-white"><SelectItem value="SCHEDULED">SCHEDULED</SelectItem><SelectItem value="LIVE">LIVE NOW</SelectItem></SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Scheduled Date</Label>
                      <Input type="datetime-local" className="bg-white/5 border-white/10 h-11 text-white text-[10px]" value={form.scheduledAt} onChange={e => setForm({...form, scheduledAt: e.target.value})} />
                    </div>
                  </div>

                  <Button type="submit" disabled={submitting} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                    {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2 text-accent" /> : <ShieldCheck className="h-5 w-5 text-primary mr-2" />}
                    {editingSession ? 'Sync Signal' : 'Authorize Broadcast'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-1">
        {isLoading ? (
          <div className="py-20 text-center opacity-30"><Loader2 className="h-10 w-10 animate-spin mx-auto text-accent" /></div>
        ) : sessions?.map((s) => (
          <Card key={s.id} className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden group border border-slate-100 flex flex-col">
            <div className="p-8 space-y-6 flex-1">
              <div className="flex justify-between items-start">
                <div className="flex gap-2 flex-wrap">
                  <Badge className={cn("text-[7px] font-black uppercase border-none px-3 py-1", s.status === 'LIVE' ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-100 text-slate-500')}>
                    {s.status}
                  </Badge>
                  <Badge variant="outline" className="text-[7px] font-black uppercase border-slate-200 text-slate-400">
                    {s.targetNetwork?.replace('_', ' ') || 'GLOBAL HUB'}
                  </Badge>
                </div>
                <div className="flex gap-1">
                   <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-300 hover:text-primary" onClick={() => startEdit(s)}>
                     <Edit3 className="h-4 w-4" />
                   </Button>
                   <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-300 hover:text-red-500" onClick={() => handleDelete(s.id)}>
                     <Trash2 className="h-4 w-4" />
                   </Button>
                </div>
              </div>
              
              <div className="space-y-2">
                <h3 className="text-xl font-black uppercase italic leading-none text-slate-900 truncate">
                  <AutoTranslate>{s.title}</AutoTranslate>
                </h3>
                <p className="text-xs text-slate-500 line-clamp-1 italic">"{s.description || 'Institutional broadcast coordinate.'}"</p>
              </div>

              <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-[9px] font-black uppercase text-slate-400">
                <div className="flex items-center gap-2"><Calendar className="h-3.5 w-3.5 text-primary" /> {s.scheduledAt ? format(new Date(s.scheduledAt), "PPP p") : 'TBA'}</div>
                {s.isPerpetual && <Badge className="bg-amber-500/10 text-amber-500 border-none text-[7px] font-black uppercase">24/7 SIGNAL</Badge>}
              </div>
            </div>
            
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-2">
              {s.status === 'SCHEDULED' && (
                <Button className="flex-1 h-10 bg-emerald-600 text-white font-black uppercase text-[9px] rounded-xl shadow-md" onClick={() => handleUpdateStatus(s.id, "LIVE")}>
                  Ignite Stream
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
    </div>
  );
}
