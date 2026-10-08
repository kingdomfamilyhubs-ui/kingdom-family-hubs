"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy, addDoc, serverTimestamp, doc } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  Heart, 
  ChevronLeft, 
  Plus, 
  Loader2, 
  ShieldCheck, 
  Clock, 
  MessageSquare, 
  CheckCircle2, 
  Zap,
  User,
  Activity,
  History,
  ChevronRight
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";
import { SmartAvatar } from "@/components/smart-avatar";

const MINISTRY_CATEGORIES = [
  "Pastoral Ministry",
  "Counselling",
  "Healing Ministry",
  "Deliverance Ministry",
  "Bible Guidance",
  "Mentorship",
  "Leadership Guidance",
  "Family Ministry",
  "Other"
];

const STATUS_COLORS: Record<string, string> = {
  "NEW": "bg-blue-500",
  "ASSIGNED": "bg-amber-500",
  "IN_PROGRESS": "bg-indigo-500",
  "CONTACTED": "bg-emerald-500",
  "COMPLETED": "bg-emerald-600"
};

export default function RequestMinistry() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    type: "Pastoral Ministry",
    description: "",
    urgency: "NORMAL" as "NORMAL" | "HIGH" | "CRITICAL"
  });

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const requestsQuery = useMemoFirebase(() => 
    user ? query(
      collection(firestore, "ministry_requests"), 
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    ) : null,
    [firestore, user]
  );
  const { data: requests, isLoading } = useCollection(requestsQuery);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !form.description.trim()) return;

    setLoading(true);
    try {
      const requestId = `MR-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
      await addDoc(collection(firestore, "ministry_requests"), {
        id: requestId,
        userId: user.uid,
        userName: profile?.fullName || user.displayName || "Member",
        type: form.type,
        description: form.description,
        urgency: form.urgency,
        status: "NEW",
        assignedWorkerId: null,
        assignedWorkerName: null,
        assignedDepartment: "Visitor Care",
        priority: form.urgency,
        internalNotes: "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      toast({ 
        title: "Request Dispatched", 
        description: "Your ministry request has been established in our care grid." 
      });
      setIsDialogOpen(false);
      setForm({ type: "Pastoral Ministry", description: "", urgency: "NORMAL" });
    } catch (e) {
      toast({ variant: "destructive", title: "Dispatch Failed" });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: any) => {
    if (!date) return "Syncing...";
    try {
      const d = date?.toDate ? date.toDate() : new Date(date);
      if (isNaN(d.getTime())) return "Recently";
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    } catch (e) { return "Recently"; }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> {t('back')}
          </Button>
          <Badge className="bg-rose-500 text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Care Terminal</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-rose-500 font-black uppercase tracking-[0.3em] text-[10px]">
            <Heart className="h-4 w-4" />
            Ministry Support
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Request Ministry</h2>
          <p className="text-muted-foreground text-sm font-medium italic max-w-2xl leading-relaxed">
            "Authorize a specific ministry signal for your current need. Our pastoral and care teams are standing by to synchronize with you."
          </p>
        </div>
      </header>

      <div className="px-2">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full h-20 bg-rose-500 hover:bg-rose-600 text-white rounded-[2rem] font-black uppercase italic text-sm shadow-2xl transition-all hover:scale-[1.02] active:scale-95 group">
              <Plus className="h-6 w-6 mr-3 transition-transform group-hover:rotate-90" />
              Initialize New Ministry Signal
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
            <DialogHeader>
              <div className="flex items-center gap-3 text-rose-500 font-black uppercase text-[10px] mb-2"><Zap className="h-4 w-4" /> Request Authorization</div>
              <DialogTitle className="text-3xl font-black uppercase italic">New Ministry Request</DialogTitle>
              <DialogDescription className="text-slate-400 font-medium pt-2 italic">Select your coordinate of need for pastoral assignment.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Ministry Category</Label>
                <Select value={form.type} onValueChange={(v) => setForm({...form, type: v})}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white text-[10px] font-bold uppercase"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                    {MINISTRY_CATEGORIES.map(cat => <SelectItem key={cat} value={cat} className="text-[10px] font-bold uppercase">{cat}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Urgency Level</Label>
                <Select value={form.urgency} onValueChange={(v: any) => setForm({...form, urgency: v})}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white text-[10px] font-bold uppercase"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                    <SelectItem value="NORMAL" className="text-[10px] font-bold uppercase">NORMAL SIGNAL</SelectItem>
                    <SelectItem value="HIGH" className="text-[10px] font-bold uppercase text-amber-500">HIGH PRIORITY</SelectItem>
                    <SelectItem value="CRITICAL" className="text-[10px] font-bold uppercase text-red-500">CRITICAL NEED</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Intelligence Briefing (Describe your need)</Label>
                <Textarea 
                  required 
                  className="bg-white/5 border-white/10 min-h-[150px] rounded-2xl text-white p-6 italic" 
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                />
              </div>

              <Button type="submit" disabled={loading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl transition-all">
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Zap className="h-5 w-5 text-rose-500 mr-2" />}
                Dispatch Request
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-8 px-2">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
            <History className="h-5 w-5 text-rose-500" />
            Recent Signals
          </h3>
          <Badge variant="ghost" className="text-[9px] font-black uppercase text-slate-400 tracking-widest">{requests?.length || 0} Total Requests</Badge>
        </div>

        {isLoading ? (
          <div className="py-20 text-center opacity-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-rose-500" /></div>
        ) : (!requests || requests.length === 0) ? (
          <Card className="rounded-[3rem] border-none bg-slate-50 p-20 text-center space-y-4 border-2 border-dashed border-slate-200">
             <Heart className="h-12 w-12 mx-auto text-slate-200" />
             <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">No active ministry requests.</p>
          </Card>
        ) : (
          <div className="grid gap-6">
            {requests.map((req) => (
              <Card key={req.id} className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden group hover:shadow-2xl transition-all border border-slate-50">
                 <CardContent className="p-8 space-y-6">
                    <div className="flex justify-between items-start gap-4">
                       <div className="space-y-2">
                          <div className="flex items-center gap-3">
                             <Badge className={cn("text-white border-none font-black text-[7px] uppercase px-3 py-1", STATUS_COLORS[req.status] || "bg-slate-500")}>{req.status}</Badge>
                             <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{formatDate(req.createdAt)}</span>
                          </div>
                          <h4 className="text-xl font-black uppercase italic text-slate-900 leading-none truncate max-w-sm"><AutoTranslate>{req.type}</AutoTranslate></h4>
                       </div>
                       {req.urgency === 'CRITICAL' && <div className="h-8 w-8 rounded-full bg-red-500 animate-pulse flex items-center justify-center shadow-lg shadow-red-500/20"><Zap className="h-4 w-4 text-white" /></div>}
                    </div>

                    <p className="text-sm text-slate-500 italic leading-relaxed border-l-4 border-rose-500/20 pl-6">
                      <AutoTranslate>"{req.description}"</AutoTranslate>
                    </p>

                    <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-6">
                       <div className="flex items-center gap-3 w-full sm:w-auto">
                          <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                            {req.assignedWorkerName ? <SmartAvatar fallback={req.assignedWorkerName[0]} className="h-full w-full" /> : <User className="h-5 w-5" />}
                          </div>
                          <div className="flex flex-col min-w-0">
                             <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Assignment</span>
                             <span className="text-[10px] font-black uppercase italic text-slate-900 truncate">{req.assignedWorkerName || "Awaiting HQ Match"}</span>
                          </div>
                       </div>
                       
                       <div className="flex items-center gap-3 w-full sm:w-auto">
                          <Activity className="h-4 w-4 text-rose-500" />
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Protocol ID: {req.id}</span>
                       </div>
                    </div>
                 </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-12 md:p-20 relative overflow-hidden shadow-2xl group border-l-8 border-rose-500">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <ShieldCheck className="h-96 w-96 text-rose-500" />
        </div>
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
          <div className="space-y-6 flex-1 text-center md:text-left">
            <Badge className="bg-rose-500 text-white border-none px-6 py-2 font-black text-[10px] uppercase tracking-[0.4em] rounded-full shadow-lg shadow-rose-500/20">Institutional Care</Badge>
            <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-[0.9] tracking-tighter">The Shield of <br /> Shepherding</h3>
            <p className="text-slate-400 text-base md:text-lg font-medium italic leading-relaxed border-l-4 border-rose-500/20 pl-8">
              "We are committed to providing the spiritual and practical support necessary for your fruitfulness. Your request is an priority coordinate in our grid."
            </p>
          </div>
          <Button 
            className="h-20 px-12 bg-white text-black hover:bg-rose-500 hover:text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95 border-none"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Review Status <ChevronRight className="ml-3 h-5 w-5 text-rose-500" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
