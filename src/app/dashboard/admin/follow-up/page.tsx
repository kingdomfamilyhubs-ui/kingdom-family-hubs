"use client";

import React, { useState } from "react";
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy, doc, serverTimestamp, setDoc, addDoc } from "firebase/firestore";
import { updateDocumentNonBlocking, deleteDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Zap, 
  Loader2, 
  ChevronLeft, 
  Phone, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  Search, 
  User,
  History,
  Activity,
  AlertCircle,
  Calendar,
  X,
  Plus,
  ShieldCheck,
  Trash2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null) => email && ADMIN_EMAILS.includes(email.toLowerCase());

export default function FollowUpManagement() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [filter, setFilter] = useState("PENDING");
  const [searchTerm, setSearchTerm] = useState("");
  const [completingTask, setCompletingTask] = useState<any>(null);
  const [followupNote, setFollowupNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const tasksQuery = useMemoFirebase(() => 
    query(collection(firestore, "followup_tasks"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: tasks, isLoading: tasksLoading } = useCollection(tasksQuery);

  const filteredTasks = (tasks || []).filter(task => {
    const matchesFilter = filter === "ALL" || task.status === filter;
    const matchesSearch = task.visitorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          task.task?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleMarkComplete = () => {
    if (!completingTask || !followupNote.trim() || !user) return;
    setSubmitting(true);
    try {
      // 1. Archive the Log (Non-Blocking)
      addDocumentNonBlocking(collection(firestore, "followup_logs"), {
        visitorId: completingTask.visitorId,
        visitorName: completingTask.visitorName,
        note: followupNote,
        callerId: user.uid,
        callerName: user.displayName || "Admin",
        type: completingTask.task,
        createdAt: serverTimestamp()
      });

      // 2. Update Task Status (Non-Blocking)
      updateDocumentNonBlocking(doc(firestore, "followup_tasks", completingTask.id), {
        status: "COMPLETED",
        completedAt: serverTimestamp(),
        completedBy: user.uid,
        updatedAt: serverTimestamp()
      });

      toast({ title: "Signal Synchronized", description: "Follow-up log established." });
      setCompletingTask(null);
      setFollowupNote("");
    } catch (e) {
      toast({ variant: "destructive", title: "Archive Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  if (!user || !checkIsAdmin(user.email)) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const formatDate = (date: any) => {
    if (!date) return "...";
    try {
      const d = date?.toDate ? date.toDate() : new Date(date);
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    } catch (e) { return "..."; }
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-1">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
          <Zap className="h-5 w-5 text-accent" />
          Care Oversight Command
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Follow-Up Management</h2>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Maintaining the citizen connection signal</p>
          </div>
          
          <Tabs value={filter} onValueChange={setFilter} className="w-full md:w-auto">
            <TabsList className="bg-slate-100 p-1 rounded-2xl h-12 w-full flex">
              <TabsTrigger value="PENDING" className="flex-1 rounded-xl font-black uppercase italic text-[9px]">Active Tasks</TabsTrigger>
              <TabsTrigger value="COMPLETED" className="flex-1 rounded-xl font-black uppercase italic text-[9px]">Archived</TabsTrigger>
              <TabsTrigger value="ALL" className="flex-1 rounded-xl font-black uppercase italic text-[9px]">All Signals</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="relative group pt-4">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Scan signals by name or task..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 px-1">
        {tasksLoading ? (
          <div className="py-20 text-center opacity-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
        ) : filteredTasks.length === 0 ? (
          <Card className="rounded-[3rem] border-none bg-slate-50 p-20 text-center space-y-4 border-2 border-dashed border-slate-100">
             <AlertCircle className="h-12 w-12 mx-auto text-slate-200" />
             <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">No active follow-up tasks detected.</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredTasks.map((task) => (
              <Card key={task.id} className={cn(
                "rounded-[2.5rem] border-none shadow-md bg-white p-6 hover:shadow-xl transition-all border border-slate-50 group",
                task.status === 'COMPLETED' && "opacity-60"
              )}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                   <div className="flex items-center gap-6 flex-1 min-w-0">
                      <div className={cn(
                        "h-14 w-14 rounded-2xl flex items-center justify-center shrink-0 shadow-lg text-white",
                        task.status === 'COMPLETED' ? "bg-emerald-500" : "bg-primary"
                      )}>
                        {task.status === 'COMPLETED' ? <CheckCircle2 className="h-6 w-6" /> : <Zap className="h-6 w-6" />}
                      </div>
                      <div className="min-w-0 flex-1">
                         <div className="flex items-center gap-3 mb-1">
                            <h4 className="text-lg font-black uppercase italic text-slate-900 truncate">{task.visitorName}</h4>
                            {task.priority === 'HIGH' && <Badge className="bg-red-500 text-white font-black text-[7px] animate-pulse">URGENT</Badge>}
                         </div>
                         <div className="flex items-center gap-3 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                            <span className="text-primary">{task.task}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Due: {formatDate(task.dueDate)}</span>
                         </div>
                      </div>
                   </div>
                   
                   <div className="flex gap-2">
                      {task.status === 'PENDING' && (
                        <Button onClick={() => setCompletingTask(task)} className="h-11 px-6 rounded-xl bg-[#0b0e14] text-white font-black uppercase text-[10px] shadow-lg">
                           Execute Signal
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" className="h-11 w-11 text-slate-300 hover:text-red-500" onClick={() => deleteDocumentNonBlocking(doc(firestore, "followup_tasks", task.id))}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                   </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!completingTask} onOpenChange={(v) => !v && setCompletingTask(null)}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase italic">Finalize Signal</DialogTitle>
            <DialogDescription className="text-slate-400">Record outreach notes for Saint {completingTask?.visitorName}.</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 pt-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Briefing Report</Label>
                <Textarea 
                  required 
                  placeholder="Type outreach details (e.g. called member, prayed together)..." 
                  className="bg-white/5 border-white/10 rounded-2xl min-h-[120px] text-white text-sm"
                  value={followupNote}
                  onChange={e => setFollowupNote(e.target.value)}
                />
             </div>
             <Button onClick={handleMarkComplete} disabled={submitting || !followupNote.trim()} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ShieldCheck className="h-4 w-4 mr-2 text-primary" />}
                Authorize Record
             </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}