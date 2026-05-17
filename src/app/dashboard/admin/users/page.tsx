"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, 
  MoreHorizontal, 
  Shield, 
  Trash2, 
  Loader2, 
  CheckCircle2, 
  Signal,
  UserPlus,
  Zap,
  Edit3,
  Users,
  Calendar,
  Swords,
  Globe,
  Phone,
  MessageCircle,
  Star,
  Clock,
  Heart,
  User,
  Check,
  ClipboardList,
  TrendingUp,
  Activity,
  AlertCircle,
  FileText,
  ShieldCheck,
  Banknote,
  BookOpen,
  MapPin,
  X,
  UserCheck
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, doc, deleteDoc, updateDoc, query, setDoc, serverTimestamp, addDoc, orderBy, increment, getDocs, where } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { useMemoFirebase } from "@/firebase/provider";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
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
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

const TRIBES = ["Eagles", "Lions", "Authorities", "All Tribes"];
const ROLES = ["Member", "Secretary", "Treasurer", "Coordinator", "High Command"];
const MARITAL_STATUS = ["SINGLE", "MARRIED", "ENGAGED", "DIVORCED", "SEPARATED", "WIDOWED"];
const INTEREST_AREAS = ["Worship", "Media", "Intercession", "Outreach", "Kids", "Hospitality", "Finance", "Leadership"];

const formatDate = (date: any) => {
  if (!date) return "N/A";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Recently";
    return d.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric'
    });
  } catch (e) {
    return "Recently";
  }
};

export default function MemberRegistry() {
  const { user: currentUser } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("registry");
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [isViewingDossier, setIsViewingDossier] = useState(false);
  const [isEditingDossier, setIsEditingDossier] = useState(false);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<any>(null);

  const profilesQuery = useMemoFirebase(() => query(collection(firestore, "profiles"), orderBy("fullName", "asc")), [firestore]);
  const { data: profiles, isLoading: profilesLoading } = useCollection(profilesQuery);

  const transactionsQuery = useMemoFirebase(() => query(collection(firestore, "transactions")), [firestore]);
  const { data: allTransactions } = useCollection(transactionsQuery);

  const progressQuery = useMemoFirebase(() => query(collection(firestore, "progress"), where("isCompleted", "==", true)), [firestore]);
  const { data: allProgress } = useCollection(progressQuery);

  const filteredUsers = (profiles || []).filter(p => 
    p.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUpdateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;
    setSubmitting(true);
    try {
      await updateDoc(doc(firestore, "profiles", selectedMember.id), {
        ...selectedMember,
        updatedAt: serverTimestamp()
      });
      toast({ title: "Dossier Synchronized" });
      setIsEditingDossier(false);
      setIsAddingNew(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Update Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddNewMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const newId = doc(collection(firestore, "profiles")).id;
      await setDoc(doc(firestore, "profiles", newId), {
        ...selectedMember,
        id: newId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        status: "Active",
        hubId: "Global Network"
      });
      toast({ title: "Citizen Registered" });
      setIsAddingNew(false);
      setSelectedMember(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Registration Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRecord = async () => {
    if (!recordToDelete) return;
    try {
      await deleteDoc(doc(firestore, "profiles", recordToDelete.id));
      toast({ title: "Signal Terminated", description: "Citizen dossier removed from grid." });
      setRecordToDelete(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Termination Failed" });
    }
  };

  const getMemberFinancials = (userId: string) => {
    return (allTransactions || []).filter(tx => tx.userId === userId && tx.status === "VERIFIED");
  };

  const getMemberCourses = (userId: string) => {
    return (allProgress || []).filter(p => p.userId === userId);
  };

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const membershipPaidCount = (allTransactions || []).filter(tx => {
    const d = tx.createdAt?.toDate ? tx.createdAt.toDate() : (tx.createdAt?.seconds ? new Date(tx.createdAt.seconds * 1000) : new Date(tx.createdAt));
    return tx.type === "MEMBERSHIP" && tx.status === "VERIFIED" && d && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  }).length;

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-20 px-1">
      <header className="space-y-4 px-1">
        <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[10px]">
          <UserPlus className="h-4 w-4" />
          CITIZENSHIP REGISTRY
        </div>
        <h2 className="text-3xl md:text-5xl lg:text-6xl font-black italic uppercase leading-none text-slate-900 tracking-tighter max-w-4xl">
          GROWING IN FAITH GLOBAL CHURCH CITIZENSHIP
        </h2>
      </header>

      <div className="px-1">
        <Button 
          onClick={() => {
            setSelectedMember({
              fullName: "", gender: "male", dateOfBirth: "", maritalStatus: "SINGLE", tribe: "All Tribes", roleId: "Member"
            });
            setIsAddingNew(true);
          }}
          className="w-full h-16 bg-[#0b0e14] text-white rounded-2xl font-black uppercase italic tracking-widest text-xs shadow-2xl flex items-center justify-center gap-3 hover:bg-black transition-all"
        >
          <UserPlus className="h-5 w-5 text-accent" />
          ADD NEW CITIZEN
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 px-1">
        <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white p-6 shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10"><Users className="h-16 w-16" /></div>
          <div className="space-y-1 relative z-10">
            <span className="text-[8px] font-black uppercase text-accent tracking-[0.2em]">TOTAL CITIZENSHIP</span>
            <h4 className="text-4xl font-black italic leading-none">{profiles?.length || 0}</h4>
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">REGISTERED CITIZENS</p>
          </div>
        </Card>

        <Card className="rounded-[2rem] border-none bg-white shadow-xl p-6 space-y-1 border border-slate-50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5"><Banknote className="h-16 w-16" /></div>
          <span className="text-[8px] font-black uppercase text-slate-400 tracking-[0.2em]">MEMBERSHIP PAID</span>
          <h4 className="text-4xl font-black italic text-emerald-600 leading-none">{membershipPaidCount}</h4>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">MONTHLY COMMITMENT</p>
        </Card>

        <Card className="rounded-[2rem] border-none bg-white shadow-xl p-6 space-y-1 border border-slate-50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5"><ShieldCheck className="h-16 w-16" /></div>
          <span className="text-[8px] font-black uppercase text-slate-400 tracking-[0.2em]">ATTENDANCE</span>
          <h4 className="text-4xl font-black italic text-slate-900 leading-none">10</h4>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">CURRENT PRESENCE</p>
        </Card>

        <Card className="rounded-[2rem] border-none bg-white shadow-xl p-6 space-y-1 border border-slate-50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5"><AlertCircle className="h-16 w-16" /></div>
          <span className="text-[8px] font-black uppercase text-slate-400 tracking-[0.2em]">ATTENTION NEEDED</span>
          <h4 className="text-4xl font-black italic text-red-600 leading-none">48</h4>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">PENDING OUTREACH</p>
        </Card>
      </div>

      <div className="px-1">
        <div className="bg-slate-100 p-1 rounded-full flex h-16 shadow-inner mb-10 overflow-x-auto scrollbar-hide">
          {["REGISTRY", "ATTENDANCE", "FOLLOW-UP"].map((tab) => (
            <Button
              key={tab}
              variant="ghost"
              className={cn(
                "flex-1 h-full rounded-full font-black italic uppercase text-[10px] tracking-widest transition-all",
                activeTab === tab.toLowerCase() ? "bg-accent text-white shadow-lg" : "text-slate-500 hover:text-primary"
              )}
              onClick={() => setActiveTab(tab.toLowerCase())}
            >
              {tab}
            </Button>
          ))}
        </div>

        <div className="space-y-8">
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input 
              placeholder="Search by name, email, or Citizen ID..." 
              className="pl-14 h-16 rounded-3xl border-none ring-1 ring-slate-200 bg-white shadow-sm text-sm"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="border-slate-100">
                  <TableHead className="py-8 pl-12 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">CITIZEN NAME</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">MEMBERSHIP</TableHead>
                  <TableHead className="text-right pr-12 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">LAST FOLLOW-UP</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {profilesLoading ? (
                  <TableRow><TableCell colSpan={3} className="h-64 text-center"><Loader2 className="animate-spin mx-auto text-primary opacity-20" /></TableCell></TableRow>
                ) : filteredUsers.map(p => {
                  const paid = (allTransactions || []).some(tx => {
                    const d = tx.createdAt?.toDate ? tx.createdAt.toDate() : (tx.createdAt?.seconds ? new Date(tx.createdAt.seconds * 1000) : new Date(tx.createdAt));
                    return tx.userId === p.id && tx.type === "MEMBERSHIP" && tx.status === "VERIFIED" && d && d.getMonth() === currentMonth;
                  });

                  return (
                    <TableRow key={p.id} className="hover:bg-slate-50 transition-colors border-slate-50 group">
                      <TableCell className="pl-12 py-6">
                        <div className="flex items-center gap-6">
                          <Avatar className="h-12 w-12 rounded-2xl ring-2 ring-slate-100 group-hover:ring-primary/20 transition-all">
                            <AvatarImage src={p.photoURL} />
                            <AvatarFallback className="bg-slate-900 text-white font-black text-xs">{p.fullName?.[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span 
                              className="font-black italic uppercase text-sm text-slate-900 cursor-pointer hover:text-primary transition-colors"
                              onClick={() => { setSelectedMember(p); setIsViewingDossier(true); }}
                            >
                              {p.fullName}
                            </span>
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{p.roleId} • {p.tribe}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn(
                          "text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full border-none",
                          paid ? "bg-emerald-100 text-emerald-600" : "bg-red-50 text-red-400"
                        )}>
                          {paid ? "ACTIVE" : "PENDING"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-12">
                        <div className="flex items-center justify-end gap-4">
                          <span className="text-[10px] font-black uppercase text-slate-400 italic">NO</span>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-slate-100">
                                <MoreHorizontal className="h-5 w-5 text-slate-300" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 shadow-2xl bg-[#0b0e14] text-white border-white/10">
                              <DropdownMenuItem onClick={() => { setSelectedMember(p); setIsViewingDossier(true); }} className="gap-3 font-bold uppercase text-[10px] py-4 cursor-pointer focus:bg-white/5">
                                <FileText className="h-4 w-4" /> View Dossier
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => { setSelectedMember(p); setIsEditingDossier(true); }} className="gap-3 font-bold uppercase text-[10px] py-4 cursor-pointer focus:bg-white/5">
                                <Edit3 className="h-4 w-4 text-primary" /> Edit Signal
                              </DropdownMenuItem>
                              <DropdownMenuSeparator className="bg-white/5" />
                              <DropdownMenuItem onClick={() => setRecordToDelete({ id: p.id, name: p.fullName })} className="gap-3 font-bold uppercase text-[10px] py-4 text-red-500 cursor-pointer focus:bg-red-500/10">
                                <Trash2 className="h-4 w-4" /> Terminate Log
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* VIEW DOSSIER DIALOG */}
      <Dialog open={isViewingDossier} onOpenChange={setIsViewingDossier}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-0 max-w-4xl h-[85vh] flex flex-col overflow-hidden">
           <div className="p-8 md:p-12 bg-primary shrink-0 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-10 opacity-10"><Shield className="h-48 w-48" /></div>
             <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
               <Avatar className="h-32 w-32 rounded-3xl border-4 border-white/10 shadow-2xl"><AvatarImage src={selectedMember?.photoURL} /><AvatarFallback>{selectedMember?.fullName?.[0]}</AvatarFallback></Avatar>
               <div className="space-y-2 text-center md:text-left">
                 <Badge className="bg-white text-primary border-none font-black text-[9px] uppercase tracking-widest px-4 py-1">{selectedMember?.roleId}</Badge>
                 <DialogTitle className="text-4xl font-black uppercase italic leading-none">{selectedMember?.fullName}</DialogTitle>
                 <div className="flex flex-wrap gap-4 justify-center md:justify-start text-[10px] font-black uppercase text-white/50 tracking-widest">
                    <span className="flex items-center gap-2"><MapPin className="h-3 w-3" /> {selectedMember?.city}, {selectedMember?.country}</span>
                    <span className="flex items-center gap-2"><Phone className="h-3 w-3" /> {selectedMember?.phoneNumber}</span>
                 </div>
               </div>
             </div>
           </div>
           <ScrollArea className="flex-1 p-8 md:p-12 bg-white text-slate-900">
             <div className="space-y-12">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 <section className="space-y-6">
                    <h4 className="text-sm font-black uppercase italic text-primary border-l-4 border-primary pl-4">Personal Metrics</h4>
                    <div className="space-y-3">
                      {[
                        { l: "Marital Status", v: selectedMember?.maritalStatus },
                        { l: "Partner", v: selectedMember?.partnerName || "None Listed" },
                        { l: "Occupation", v: selectedMember?.occupation || "N/A" },
                        { l: "Birth Date", v: selectedMember?.dateOfBirth },
                        { l: "Address", v: selectedMember?.street }
                      ].map(m => (
                        <div key={m.l} className="flex justify-between border-b border-slate-50 py-2"><span className="text-[9px] font-bold text-slate-400 uppercase">{m.l}</span><span className="text-[10px] font-black uppercase text-slate-900">{m.v}</span></div>
                      ))}
                    </div>
                 </section>
                 <section className="space-y-6">
                    <h4 className="text-sm font-black uppercase italic text-primary border-l-4 border-primary pl-4">Spiritual Dossier</h4>
                    <div className="space-y-3">
                      {[
                        { l: "Salvation", v: selectedMember?.salvationDate || "N/A" },
                        { l: "Water Baptized", v: selectedMember?.waterBaptized ? "YES" : "NO" },
                        { l: "Spirit Baptized", v: selectedMember?.spiritBaptized ? "YES" : "NO" },
                        { l: "Cell Group", v: selectedMember?.cellGroupName || "None" },
                        { l: "Prev Church", v: selectedMember?.previousChurchName || "None" }
                      ].map(m => (
                        <div key={m.l} className="flex justify-between border-b border-slate-50 py-2"><span className="text-[9px] font-bold text-slate-400 uppercase">{m.l}</span><span className="text-[10px] font-black uppercase text-slate-900">{m.v}</span></div>
                      ))}
                    </div>
                 </section>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 <section className="space-y-6">
                    <h4 className="text-sm font-black uppercase italic text-primary border-l-4 border-primary pl-4">Mastered Protocols</h4>
                    <div className="space-y-2">
                       {getMemberCourses(selectedMember?.id).length === 0 ? (
                         <p className="text-xs italic text-slate-400">No certifications logged.</p>
                       ) : getMemberCourses(selectedMember?.id).map(p => (
                         <div key={p.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                           <ShieldCheck className="h-4 w-4 text-emerald-500" />
                           <span className="text-[10px] font-black uppercase text-slate-700 italic">{p.courseTitle}</span>
                         </div>
                       ))}
                    </div>
                 </section>
                 <section className="space-y-6">
                    <h4 className="text-sm font-black uppercase italic text-primary border-l-4 border-primary pl-4">Ministry Interests</h4>
                    <div className="flex flex-wrap gap-2">
                       {selectedMember?.ministryInterests?.map((i: string) => (
                         <Badge key={i} className="bg-primary/5 text-primary border-none text-[8px] font-black uppercase">{i}</Badge>
                       ))}
                    </div>
                 </section>
               </div>

               <section className="space-y-6">
                 <h4 className="text-sm font-black uppercase italic text-primary border-l-4 border-primary pl-4">Mission Intent</h4>
                 <div className="bg-slate-50 p-6 rounded-3xl italic text-slate-600 text-sm leading-relaxed">"{selectedMember?.reasonForJoining || "No declaration logged."}"</div>
               </section>

               <section className="space-y-6">
                 <h4 className="text-sm font-black uppercase italic text-primary border-l-4 border-primary pl-4">Giving History</h4>
                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {getMemberFinancials(selectedMember?.id).map((tx, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-white border border-slate-100 shadow-sm flex items-center justify-between">
                        <div className="space-y-0.5"><p className="text-[9px] font-black uppercase text-slate-400">{tx.type}</p><p className="text-[11px] font-bold">{formatDate(tx.createdAt)}</p></div>
                        <span className="text-xs font-black text-emerald-600">K{tx.amount}</span>
                      </div>
                    ))}
                 </div>
               </section>
             </div>
           </ScrollArea>
           <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 shrink-0">
             <Button variant="outline" onClick={() => setIsViewingDossier(false)} className="rounded-xl font-black uppercase text-[10px] border-2">Close</Button>
             <Button onClick={() => { setIsViewingDossier(false); setIsEditingDossier(true); }} className="rounded-xl font-black uppercase text-[10px] bg-[#0b0e14] text-white">Edit Coordinate</Button>
           </div>
        </DialogContent>
      </Dialog>

      {/* EDIT / ADD DIALOG */}
      <Dialog open={isEditingDossier || isAddingNew} onOpenChange={(v) => { if(!v) { setIsEditingDossier(false); setIsAddingNew(false); setSelectedMember(null); } }}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-0 max-w-4xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
          <DialogHeader className="p-10 shrink-0 border-b border-white/5">
            <h2 className="text-[10px] font-black tracking-[0.4em] text-primary uppercase mb-2">GROWING IN FAITH GLOBAL CHURCH</h2>
            <DialogTitle className="text-3xl font-black uppercase italic">
              {isAddingNew ? 'NEW CITIZEN REGISTRATION' : `Edit Signal: ${selectedMember?.fullName}`}
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 p-10">
            <form onSubmit={isAddingNew ? handleAddNewMember : handleUpdateMember} className="space-y-12 pb-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-8">
                  <h4 className="text-[10px] font-black uppercase text-primary tracking-widest border-b border-white/5 pb-2">Personal Coordinates</h4>
                  <div className="space-y-4">
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Full Name</Label><Input value={selectedMember?.fullName || ""} onChange={e => setSelectedMember({...selectedMember, fullName: e.target.value})} className="bg-white/5 border-white/10 text-white" required /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Gender</Label><Select onValueChange={v => setSelectedMember({...selectedMember, gender: v})} value={selectedMember?.gender || "male"}><SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white"><SelectItem value="male">MALE</SelectItem><SelectItem value="female">FEMALE</SelectItem></SelectContent></Select></div>
                      <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Birth Date</Label><Input type="date" value={selectedMember?.dateOfBirth || ""} onChange={e => setSelectedMember({...selectedMember, dateOfBirth: e.target.value})} className="bg-white/5 border-white/10 text-white" /></div>
                    </div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Phone (WhatsApp)</Label><Input value={selectedMember?.phoneNumber || ""} onChange={e => setSelectedMember({...selectedMember, phoneNumber: e.target.value})} className="bg-white/5 border-white/10 text-white" /></div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Marital Status</Label><Select onValueChange={v => setSelectedMember({...selectedMember, maritalStatus: v})} value={selectedMember?.maritalStatus || "SINGLE"}><SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white">{MARITAL_STATUS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent></Select></div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Partner / Fiancee Name</Label><Input value={selectedMember?.partnerName || ""} onChange={e => setSelectedMember({...selectedMember, partnerName: e.target.value})} className="bg-white/5 border-white/10 text-white" /></div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Occupation</Label><Input value={selectedMember?.occupation || ""} onChange={e => setSelectedMember({...selectedMember, occupation: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" /></div>
                  </div>
                </div>
                <div className="space-y-8">
                  <h4 className="text-[10px] font-black uppercase text-primary tracking-widest border-b border-white/5 pb-2">Institutional Alignment</h4>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Role</Label><Select onValueChange={v => setSelectedMember({...selectedMember, roleId: v})} value={selectedMember?.roleId || "Member"}><SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white">{ROLES.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent></Select></div>
                      <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Tribe</Label><Select onValueChange={v => setSelectedMember({...selectedMember, tribe: v})} value={selectedMember?.tribe || "All Tribes"}><SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white">{TRIBES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
                    </div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">City</Label><Input value={selectedMember?.city || ""} onChange={e => setSelectedMember({...selectedMember, city: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" /></div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Salvation Date</Label><Input type="date" value={selectedMember?.salvationDate || ""} onChange={e => setSelectedMember({...selectedMember, salvationDate: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" /></div>
                    <div className="flex gap-4">
                       <div className="flex items-center gap-2"><Checkbox checked={!!selectedMember?.waterBaptized} onCheckedChange={v => setSelectedMember({...selectedMember, waterBaptized: !!v})} className="border-white" /><Label className="text-[9px] uppercase">Water Baptized</Label></div>
                       <div className="flex items-center gap-2"><Checkbox checked={!!selectedMember?.spiritBaptized} onCheckedChange={v => setSelectedMember({...selectedMember, spiritBaptized: !!v})} className="border-white" /><Label className="text-[9px] uppercase">Spirit Baptized</Label></div>
                    </div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Cell Group Name</Label><Input value={selectedMember?.cellGroupName || ""} onChange={e => setSelectedMember({...selectedMember, cellGroupName: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" /></div>
                  </div>
                </div>
              </div>
              <div className="space-y-6">
                 <h4 className="text-[10px] font-black uppercase text-primary tracking-widest border-b border-white/5 pb-2">Ministry Interests</h4>
                 <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {INTEREST_AREAS.map(area => (
                      <div key={area} className="flex items-center gap-3">
                         <Checkbox 
                           checked={(selectedMember?.ministryInterests || []).includes(area)} 
                           onCheckedChange={(checked) => {
                             const current = selectedMember?.ministryInterests || [];
                             const next = checked ? [...current, area] : current.filter((a: string) => a !== area);
                             setSelectedMember({...selectedMember, ministryInterests: next});
                           }}
                           className="border-white"
                         />
                         <Label className="text-[9px] font-bold uppercase text-slate-400">{area}</Label>
                      </div>
                    ))}
                 </div>
              </div>
              <div className="bg-white/5 p-8 rounded-[2rem] space-y-4 border border-white/10">
                <h4 className="text-[10px] font-black uppercase text-primary tracking-widest">Commitment Declaration</h4>
                <p className="text-xs italic text-slate-400 leading-relaxed">
                  "I desire to become a member of the Growing In Faith Global Church as to serve my purpose in the body of Christ according, to His will calling and election in me. I commit to live a life worthy of Christ and to fully please Him. Support the vision, mission, and leadership of the church. Attend services regularly and participate in church activities. Serve faithfully with my gifts, talents, and resources."
                </p>
                <div className="flex items-center gap-3 pt-4">
                   <Checkbox checked={!!selectedMember?.commitmentSigned} onCheckedChange={v => setSelectedMember({...selectedMember, commitmentSigned: !!v})} className="border-white" />
                   <Label className="text-[10px] font-black uppercase text-white">Confirmed & Signed digitally</Label>
                </div>
              </div>
              <Button type="submit" disabled={submitting} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                {isAddingNew ? 'Finalize Registration' : 'Save Coordinate Update'}
              </Button>
            </form>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!recordToDelete} onOpenChange={(open) => !open && setRecordToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6">
              <Trash2 className="h-8 w-8 text-red-500" />
            </div>
            <AlertDialogTitle className="text-xl font-black uppercase italic text-center">Terminate Signal?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-center pt-4 italic">
              "This action will permanently remove the dossier for <strong>{recordToDelete?.name}</strong> from the grid."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-8 flex gap-4">
            <AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1 h-12 text-[10px] font-black uppercase">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteRecord} className="bg-red-600 rounded-full flex-1 h-12 text-[10px] font-black uppercase">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
