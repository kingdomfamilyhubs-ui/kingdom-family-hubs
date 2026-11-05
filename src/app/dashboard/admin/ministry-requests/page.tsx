"use client";

import React, { useState } from "react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, doc, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useMemoFirebase } from "@/firebase/provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Heart, 
  ChevronLeft, 
  Loader2, 
  CheckCircle2, 
  Trash2, 
  User, 
  ShieldCheck, 
  Clock, 
  Zap,
  MoreHorizontal,
  Edit3,
  Search,
  Filter,
  ArrowRight,
  MessageSquare,
  AlertCircle,
  Activity
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SmartAvatar } from "@/components/smart-avatar";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { useRouter } from "next/navigation";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null, roleId?: string) => {
  if (roleId === "High Command" || roleId === "Admin") return true;
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  return false;
};

const STATUS_COLORS: Record<string, string> = {
  "NEW": "bg-blue-500",
  "ASSIGNED": "bg-amber-500",
  "IN_PROGRESS": "bg-indigo-500",
  "CONTACTED": "bg-emerald-500",
  "COMPLETED": "bg-emerald-600"
};

export default function AdminMinistryRequests() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  
  const [filter, setFilter] = useState("NEW");
  const [searchTerm, setSearchTerm] = useState("");
  const [assigningRequest, setAssigningRequest] = useState<any>(null);
  const [workerName, setWorkerName] = useState("");

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const requestsQuery = useMemoFirebase(() => 
    query(collection(firestore, "ministry_requests"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: allRequests, isLoading } = useCollection(requestsQuery);

  const filteredRequests = (allRequests || []).filter(req => {
    const matchesFilter = filter === "ALL" || req.status === filter;
    const matchesSearch = req.userName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          req.type?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleUpdateStatus = (id: string, status: string) => {
    try {
      updateDocumentNonBlocking(doc(firestore, "ministry_requests", id), {
        status,
        updatedAt: serverTimestamp()
      });
      toast({ title: "Status Updated", description: `Signal set to ${status}.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Update Failed" });
    }
  };

  const handleAssign = () => {
    if (!assigningRequest || !workerName.trim()) return;
    try {
      updateDocumentNonBlocking(doc(firestore, "ministry_requests", assigningRequest.id), {
        assignedWorkerName: workerName,
        status: "ASSIGNED",
        updatedAt: serverTimestamp()
      });
      toast({ title: "Worker Assigned", description: `${workerName} is now oversight for this signal.` });
      setAssigningRequest(null);
      setWorkerName("");
    } catch (e) {
      toast({ variant: "destructive", title: "Assignment Failed" });
    }
  };

  const handleDeleteRequest = (id: string) => {
    if (!confirm("Confirm termination of this ministry request?")) return;
    deleteDocumentNonBlocking(doc(firestore, "ministry_requests", id));
    toast({ title: "Signal Terminated" });
  };

  const isAdmin = checkIsAdmin(user?.email, profile?.roleId);
  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400 tracking-[0.4em]">Unauthorized Access</div>;

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-rose-500 font-black uppercase tracking-widest text-xs">
              <Heart className="h-5 w-5" />
              Mantle Support Command
            </div>
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Ministry Requests</h2>
          </div>
          
          <Tabs value={filter} onValueChange={setFilter} className="w-full md:w-auto">
            <TabsList className="bg-slate-100 p-1 rounded-2xl h-12 w-full md:w-auto flex">
              <TabsTrigger value="NEW" className="flex-1 px-4 rounded-xl font-black uppercase italic text-[9px]">New</TabsTrigger>
              <TabsTrigger value="ASSIGNED" className="flex-1 px-4 rounded-xl font-black uppercase italic text-[9px]">Assigned</TabsTrigger>
              <TabsTrigger value="COMPLETED" className="flex-1 px-4 rounded-xl font-black uppercase italic text-[9px]">Done</TabsTrigger>
              <TabsTrigger value="ALL" className="flex-1 px-4 rounded-xl font-black uppercase italic text-[9px]">All Logs</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="relative group pt-4">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-rose-500 transition-colors" />
          <Input 
            placeholder="Scan signals by name or category..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm focus-visible:ring-rose-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 px-1">
        {isLoading ? (
          <div className="py-20 text-center opacity-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-rose-500" /></div>
        ) : filteredRequests.length === 0 ? (
          <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
             <AlertCircle className="h-12 w-12 mx-auto text-slate-200 mb-4" />
             <h3 className="text-lg font-black uppercase italic text-slate-300">All channels clear.</h3>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRequests.map((req) => (
              <Card key={req.id} className="rounded-[2.5rem] border-none shadow-md bg-white p-8 space-y-6 border border-slate-50 group hover:shadow-xl transition-all">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex items-center gap-6 min-w-0 flex-1">
                     <SmartAvatar src={req.userAvatar} fallback={req.userName[0]} className="h-14 w-14 rounded-2xl ring-4 ring-slate-50 shrink-0" />
                     <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                           <h4 className="text-lg font-black uppercase italic text-slate-900 truncate"><AutoTranslate>{req.userName}</AutoTranslate></h4>
                           <Badge className={cn("text-white border-none font-black text-[7px] uppercase px-2 py-0.5 rounded-full", STATUS_COLORS[req.status] || "bg-slate-500")}>{req.status}</Badge>
                        </div>
                        <div className="flex items-center gap-3 text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                           <span className="text-rose-500">{req.type}</span>
                           <span>•</span>
                           <span className="flex items-center gap-1"><Clock className="h-2.5 w-2.5" /> {req.createdAt?.toDate?.()?.toLocaleDateString()}</span>
                        </div>
                     </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-slate-50 text-slate-300">
                        <MoreHorizontal className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-[#0b0e14] text-white border-white/10 rounded-2xl p-2 shadow-2xl">
                      <DropdownMenuItem onClick={() => setAssigningRequest(req)} className="rounded-xl h-10 font-bold text-[10px] gap-3 px-4 focus:bg-white/5 cursor-pointer uppercase italic">
                        <User className="h-4 w-4 text-primary" /> Assign Worker
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateStatus(req.id, "IN_PROGRESS")} className="rounded-xl h-10 font-bold text-[10px] gap-3 px-4 focus:bg-white/5 cursor-pointer uppercase italic">
                        <Activity className="h-4 w-4 text-indigo-500" /> Start Session
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateStatus(req.id, "COMPLETED")} className="rounded-xl h-10 font-bold text-[10px] gap-3 px-4 focus:bg-white/5 cursor-pointer uppercase italic">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Mark Completed
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDeleteRequest(req.id)} className="rounded-xl h-10 font-bold text-[10px] gap-3 px-4 focus:bg-red-500/10 text-red-500 cursor-pointer uppercase italic">
                        <Trash2 className="h-4 w-4" /> Terminate Signal
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 italic text-sm text-slate-600 leading-relaxed font-medium shadow-inner">
                  "<AutoTranslate>{req.description}</AutoTranslate>"
                </div>

                {req.assignedWorkerName && (
                  <div className="flex items-center gap-3 px-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">ASSIGNED TO: <span className="text-slate-900">{req.assignedWorkerName}</span></span>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!assigningRequest} onOpenChange={(v) => !v && setAssigningRequest(null)}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase italic">Assign Ministry Worker</DialogTitle>
            <DialogDescription className="text-slate-400">Dispatch an authorized leader to handle this case.</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 pt-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Worker Name</Label>
              <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={workerName} onChange={e => setWorkerName(e.target.value)} placeholder="Enter name..." />
            </div>
            <Button onClick={handleAssign} disabled={!workerName.trim()} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
              Authorize Assignment
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}