"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  UserPlus, 
  Search, 
  Calendar, 
  Globe, 
  MapPin, 
  ShieldCheck, 
  Loader2, 
  Users, 
  Activity, 
  AlertCircle,
  MoreHorizontal,
  Trash2,
  CheckCircle2,
  Clock,
  ArrowRight,
  BookOpen,
  Zap,
  X,
  Plus,
  Edit3,
  Layers,
  XCircle,
  ShieldAlert,
  UserCheck,
  User,
  Crown,
  ChevronDown
} from "lucide-react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, deleteDoc, doc, serverTimestamp, setDoc, updateDoc, where, getDocs, Timestamp, addDoc } from "firebase/firestore";
import { updateDocumentNonBlocking, deleteDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { sendNotification } from "@/lib/notifications";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null, roleId?: string) => {
  if (roleId === "High Command" || roleId === "Admin") return true;
  return email && ADMIN_EMAILS.includes(email.toLowerCase());
};

export default function VisitorCommand() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVisitor, setSelectedVisitor] = useState<any>(null);
  const [isManagingTraining, setIsManagingTraining] = useState(false);
  const [isManagingCurriculum, setIsManagingCurriculum] = useState(false);
  const [isAssigningLeader, setIsAssigningLeader] = useState(false);
  const [postToDelete, setPostToDelete] = useState<string | null>(null);
  const [selectedLeaderId, setSelectedLeaderId] = useState("");
  
  const [moduleForm, setModuleForm] = useState({ title: "", description: "", order: 1 });

  // 1. Fetch complete Visitor dossiers from the centralized 'visitors' collection
  const visitorsQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "visitors"), orderBy("createdAt", "desc")) : null,
    [firestore]
  );
  const { data: visitors, isLoading: visitorsLoading } = useCollection(visitorsQuery);

  const curriculumQuery = useMemoFirebase(() => 
    query(collection(firestore, "visitor_curriculum"), orderBy("order", "asc")),
    [firestore]
  );
  const { data: curriculum } = useCollection(curriculumQuery);

  const leadersQuery = useMemoFirebase(() => 
    query(
      collection(firestore, "profiles"), 
      where("roleId", "in", ["High Command", "Coordinator", "Admin", "Pastor", "Teacher"])
    ),
    [firestore]
  );
  const { data: leaders } = useCollection(leadersQuery);

  const filteredVisitors = (visitors || []).filter(v => 
    v.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUpdateStatus = (id: string, newStatus: string) => {
    updateDocumentNonBlocking(doc(firestore!, "visitors", id), {
      status: newStatus,
      updatedAt: serverTimestamp()
    });
    toast({ title: `Signal ${newStatus}`, description: `Visitor status updated to ${newStatus}.` });
  };

  const handleAssignLeader = () => {
    if (!selectedVisitor || !selectedLeaderId) return;
    
    const leader = leaders?.find(l => l.id === selectedLeaderId);
    if (!leader) return;

    try {
      const visitorRef = doc(firestore!, "visitors", selectedVisitor.id);
      updateDocumentNonBlocking(visitorRef, {
        assignedLeaderId: leader.id,
        assignedLeaderName: leader.fullName,
        assignedLeaderRole: leader.roleId,
        assignedLeaderPhoto: leader.photoURL || "",
        updatedAt: serverTimestamp()
      });

      sendNotification(firestore!, selectedVisitor.userId, {
        title: "Leader Assigned",
        message: `${leader.fullName} has been assigned as your Care Lead. Visit the Care Team terminal to connect.`,
        type: "SUCCESS",
        href: `/dashboard/visitor-centre/care-team`
      });

      toast({ title: "Leader Assigned", description: `${leader.fullName} is now responsible for this signal.` });
      setIsAssigningLeader(false);
      setSelectedVisitor(null);
      setSelectedLeaderId("");
    } catch (e) {
      toast({ variant: "destructive", title: "Assignment Failed" });
    }
  };

  const handleDelete = () => {
    if (!postToDelete) return;
    deleteDocumentNonBlocking(doc(firestore!, "visitors", postToDelete));
    toast({ title: "Signal Terminated" });
    setPostToDelete(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING": return <Badge className="bg-yellow-500 text-white border-none font-black text-[8px] uppercase">PENDING</Badge>;
      case "ACTIVE": return <Badge className="bg-blue-500 text-white border-none font-black text-[8px] uppercase">ACTIVE</Badge>;
      case "CERTIFIED": return <Badge className="bg-emerald-500 text-white border-none font-black text-[8px] uppercase">CERTIFIED</Badge>;
      case "DENIED": return <Badge className="bg-red-600 text-white border-none font-black text-[8px] uppercase">REJECTED</Badge>;
      default: return <Badge className="bg-slate-50 text-slate-500 border-none font-black text-[8px] uppercase">{status}</Badge>;
    }
  };

  const calculateCommitment = (start: any) => {
    if (!start) return { days: 0, percent: 0 };
    const startDate = start instanceof Timestamp ? start.toDate() : new Date(start);
    const diff = Math.floor((new Date().getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    return {
      days: Math.min(diff, 30),
      percent: Math.min(Math.max(0, (diff / 30) * 100), 100)
    };
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1 text-black">
      <header className="space-y-6 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <ShieldCheck className="h-4 w-4" />
              HQ Oversight
            </div>
            <h2 className="text-4xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Visitor Terminal</h2>
          </div>

          <div className="flex gap-3">
             <Dialog open={isManagingCurriculum} onOpenChange={setIsManagingCurriculum}>
                <DialogTrigger asChild>
                  <Button className="h-12 px-6 rounded-xl bg-[#0b0e14] text-white font-black uppercase text-[10px] tracking-tight shadow-xl">
                    <Layers className="h-4 w-4 mr-2 text-primary" />
                    Curriculum
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-2xl max-h-[90vh] flex flex-col">
                  <DialogHeader>
                    <DialogTitle className="text-3xl font-black uppercase italic">Orientation Engine</DialogTitle>
                  </DialogHeader>
                  <div className="flex-1 overflow-hidden flex flex-col gap-8 pt-6">
                    <ScrollArea className="flex-1 pr-4">
                      <div className="space-y-3">
                        {curriculum?.map((module) => (
                          <div key={module.id} className="p-4 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between group">
                            <div className="min-w-0 flex-1 pr-4">
                              <p className="text-xs font-black uppercase italic truncate">{module.title}</p>
                              <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-1">Protocol Sequence: {module.order}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </DialogContent>
              </Dialog>
          </div>
        </div>

        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan signals by name or email..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden mx-2 border border-slate-100">
        {visitorsLoading ? (
          <div className="p-32 text-center flex flex-col items-center gap-4 opacity-30"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>
        ) : (
          <div className="overflow-x-auto w-full">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="hover:bg-transparent border-slate-100">
                  <TableHead className="text-[10px] font-black uppercase tracking-widest py-6 pl-8">Visitor Identity</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Commitment Progress</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Status</TableHead>
                  <TableHead className="text-right text-[10px] font-black uppercase tracking-widest pr-8">HQ Command</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVisitors.map((v) => {
                  const commitment = calculateCommitment(v.journeyStartedAt);
                  const isReady = commitment.days >= 30;

                  return (
                    <TableRow key={v.id} className="hover:bg-slate-50 transition-colors border-slate-50">
                      <TableCell className="py-5 pl-8">
                        <div className="flex items-center gap-4 min-w-0">
                          <Avatar className="h-10 w-10 ring-2 ring-slate-100 shrink-0">
                            <AvatarFallback className="bg-primary text-white font-black text-xs">{v.fullName?.[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col min-w-0">
                            <span className="font-black uppercase italic text-xs text-slate-900 truncate max-w-[150px]">{v.fullName}</span>
                            <span className="text-[8px] font-bold text-slate-400 uppercase truncate">{v.email}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                         <div className="space-y-1.5 min-w-[120px]">
                            <div className="flex justify-between items-center text-[8px] font-black uppercase">
                               <span className={cn(isReady ? "text-emerald-600" : "text-slate-400")}>
                                 {isReady ? "COMMITMENT FULFILLED" : `Day ${commitment.days} of 30`}
                               </span>
                               <span className="text-primary">{Math.round(commitment.percent)}%</span>
                            </div>
                            <Progress value={commitment.percent} className={cn("h-1", isReady ? "bg-emerald-100" : "bg-slate-100")} />
                         </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(v.status)}</TableCell>
                      <TableCell className="text-right pr-8">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-slate-100 transition-all">
                              <MoreHorizontal className="h-5 w-5 text-slate-300" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 bg-[#0b0e14] border-white/10 text-white rounded-2xl p-2 shadow-2xl">
                            <DropdownMenuItem onClick={() => { setSelectedVisitor(v); setIsAssigningLeader(true); }} className="rounded-xl h-10 font-bold text-xs gap-3 text-accent focus:bg-white/5 cursor-pointer uppercase italic">
                              <Crown className="h-4 w-4" /> Assign Care Lead
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleUpdateStatus(v.id, "TRAINING")} className="rounded-xl h-10 font-bold text-xs gap-3 text-emerald-500 focus:bg-white/5 cursor-pointer uppercase italic">
                              <CheckCircle2 className="h-4 w-4" /> Approve Signal
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-white/5 mx-2" />
                            <DropdownMenuItem onClick={() => setPostToDelete(v.id)} className="text-red-500 focus:bg-red-500/10 cursor-pointer rounded-xl h-10 font-bold text-xs gap-3 uppercase italic">
                              <Trash2 className="h-4 w-4" /> Terminate Log
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* LEADER ASSIGNMENT DIALOG */}
      <Dialog open={isAssigningLeader} onOpenChange={setIsAssigningLeader}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
          <DialogHeader>
            <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] tracking-widest mb-2">
              <ShieldCheck className="h-4 w-4" /> Assignment Protocol
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic leading-none">Assign Care Lead</DialogTitle>
            <DialogDescription className="text-slate-500">Designate a verified leader to oversight the journey of <span className="text-white">Saint {selectedVisitor?.fullName}</span>.</DialogDescription>
          </DialogHeader>

          <div className="space-y-8 pt-8">
            <div className="space-y-3">
               <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Select Authorized Leader</Label>
               <Select value={selectedLeaderId} onValueChange={setSelectedLeaderId}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-14 rounded-2xl text-white font-bold uppercase text-xs italic">
                    <SelectValue placeholder="Identify Personnel..." />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] border-white/10 text-white max-h-[300px]">
                    {leaders?.map(leader => (
                      <SelectItem key={leader.id} value={leader.id} className="uppercase font-black italic py-4">
                        <div className="flex items-center gap-3">
                          <SmartAvatar src={leader.photoURL} fallback={leader.fullName[0]} className="h-6 w-6" />
                          <span>{leader.fullName} ({leader.roleId})</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
               </Select>
            </div>

            <Button 
              onClick={handleAssignLeader}
              disabled={!selectedLeaderId}
              className="w-full h-16 bg-white text-black font-black uppercase italic text-sm rounded-full shadow-2xl transition-all active:scale-95"
            >
              Confirm Assignment
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!postToDelete} onOpenChange={(open) => !open && setPostToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-black uppercase italic text-center">Terminate Signal?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-center">Permanently remove this visitor application dossier. This action is irreversible.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-white/5 border-none rounded-full text-slate-400">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white rounded-full text-[10px] font-black uppercase">Confirm Deletion</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function SmartAvatar({ src, fallback, className }: { src?: string, fallback: string, className?: string }) {
  const resolved = useResolvedMedia(src);
  return (
    <Avatar className={className}>
      <AvatarImage src={resolved || src} className="object-cover" />
      <AvatarFallback className="bg-primary/20 text-primary font-black">{fallback}</AvatarFallback>
    </Avatar>
  );
}
