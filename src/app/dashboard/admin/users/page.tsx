"use client";

import React, { useState, useRef } from "react";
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
import { AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, 
  MoreHorizontal, 
  Shield, 
  Trash2, 
  Loader2, 
  CheckCircle2, 
  UserPlus, 
  Edit3, 
  Users, 
  Calendar as CalendarIcon, 
  Banknote, 
  FileText, 
  ShieldCheck, 
  MapPin, 
  KeyRound, 
  Mail, 
  Camera, 
  Handshake, 
  Check, 
  Activity, 
  AlertCircle, 
  Send
} from "lucide-react";
import { useUser, useFirestore, useCollection, useAuth } from "@/firebase";
import { sendPasswordResetEmail } from "firebase/auth";
import { collection, doc, query, serverTimestamp, orderBy, increment, where } from "firebase/firestore";
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";
import { useMemoFirebase } from "@/firebase/provider";
import { storeMedia } from "@/lib/media-vault";
import { SmartAvatar } from "@/components/smart-avatar";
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
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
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

const INCOME_TYPES = [
  { value: "MEMBERSHIP", label: "MONTHLY MEMBERSHIP" },
  { value: "OFFERING", label: "OFFERING" },
  { value: "CHURCH_TITHE", label: "CHURCH TITHE" },
  { value: "PASTOR_TITHE", label: "PASTOR'S TITHE" },
  { value: "SEED", label: "SEED" },
  { value: "MISSIONS", label: "MISSIONS" }
];

const ROLES = ["Member", "Secretary", "Treasurer", "Coordinator", "High Command"];

const TRIBES = [
  { id: "Eagles", label: "Eagles" },
  { id: "Lions", label: "Lions" },
  { id: "Authorities", label: "Authorities" },
  { id: "All Tribes", label: "All Tribes" },
];

const MARITAL_STATUS = ["SINGLE", "MARRIED", "ENGAGED", "DIVORCED", "SEPARATED", "WIDOWED"];
const INTEREST_AREAS = ["Worship", "Media", "Intercession", "Outreach", "Kids", "Hospitality", "Finance", "Leadership"];

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null) => {
  return email && ADMIN_EMAILS.includes(email.toLowerCase());
};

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
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("registry");
  const [activeFollowupMode, setActiveFollowupMode] = useState("attention");
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [isViewingDossier, setIsViewingDossier] = useState(false);
  const [isEditingDossier, setIsEditingDossier] = useState(false);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [isLoggingPayment, setIsLoggingPayment] = useState(false);
  const [isAddingFollowup, setIsAddingFollowup] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [recordToDelete, setRecordToDelete] = useState<any>(null);
  const [attendanceDate, setAttendanceDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const [paymentForm, setPaymentForm] = useState({ amount: "", type: "MEMBERSHIP", note: "" });
  const [followupForm, setFollowupForm] = useState({ type: "PHONE_CALL", summary: "", status: "CONTACTED" });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const profilesQuery = useMemoFirebase(() => query(collection(firestore, "profiles"), orderBy("fullName", "asc")), [firestore]);
  const { data: profiles, isLoading: profilesLoading } = useCollection(profilesQuery);

  const hubsQuery = useMemoFirebase(() => query(collection(firestore, "hubs"), orderBy("name", "asc")), [firestore]);
  const { data: allHubs } = useCollection(hubsQuery);

  const transactionsQuery = useMemoFirebase(() => query(collection(firestore, "transactions")), [firestore]);
  const { data: allTransactions } = useCollection(transactionsQuery);

  const progressQuery = useMemoFirebase(() => query(collection(firestore, "progress"), where("isCompleted", "==", true)), [firestore]);
  const { data: allProgress } = useCollection(progressQuery);

  const followupsQuery = useMemoFirebase(() => query(collection(firestore, "followup_logs"), orderBy("createdAt", "desc")), [firestore]);
  const { data: followups, isLoading: followupsLoading } = useCollection(followupsQuery);

  const attendanceQuery = useMemoFirebase(() => 
    query(collection(firestore, "global_attendance"), where("date", "==", attendanceDate)),
    [firestore, attendanceDate]
  );
  const { data: currentAttendance } = useCollection(attendanceQuery);
  const attendanceDoc = currentAttendance?.[0];

  const filteredUsers = (profiles || []).filter(p => 
    (p.fullName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.email || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const absentCitizens = (profiles || []).filter(p => {
    const isPresent = attendanceDoc?.presentUserIds?.includes(p.id);
    return !isPresent;
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedMember) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      const signalId = `identity_${selectedMember.id || Date.now()}_${Date.now()}`;
      
      await storeMedia(signalId, base64);
      setSelectedMember({ ...selectedMember, photoURL: signalId });
      setIsUploading(false);
      toast({ title: "Photo Uploaded" });
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;
    setIsEditingDossier(false);
    setIsAddingNew(false);
    updateDocumentNonBlocking(doc(firestore, "profiles", selectedMember.id), { ...selectedMember, updatedAt: serverTimestamp() });
    toast({ title: "Profile Updated" });
  };

  const handleAddNewMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;
    setIsAddingNew(false);
    const newId = doc(collection(firestore, "profiles")).id;
    setDocumentNonBlocking(doc(firestore, "profiles", newId), { ...selectedMember, id: newId, roleId: selectedMember.roleId || "Member", createdAt: serverTimestamp(), updatedAt: serverTimestamp(), status: "Active", hubId: selectedMember.hubId || "Global Network" }, { merge: true });
    toast({ title: "Member Registered" });
    setSelectedMember(null);
  };

  const handlePasswordReset = async () => {
    if (!selectedMember?.email || !auth) return;
    try {
      await sendPasswordResetEmail(auth, selectedMember.email);
      toast({ title: "Reset Email Sent" });
    } catch (e) {
      toast({ variant: "destructive", title: "Action Failed" });
    }
  };

  const handleLogPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember || !paymentForm.amount) return;
    setIsLoggingPayment(false);
    addDocumentNonBlocking(collection(firestore, "transactions"), { userId: selectedMember.id, userName: selectedMember.fullName, amount: parseFloat(paymentForm.amount), type: paymentForm.type, note: paymentForm.note, status: "VERIFIED", method: "ADMIN_MANUAL", currency: "ZMW", currencySymbol: "K", createdAt: serverTimestamp(), recordedBy: currentUser?.uid });
    toast({ title: "Payment Logged" });
    setPaymentForm({ amount: "", type: "MEMBERSHIP", note: "" });
  };

  const handleLogFollowup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember || !followupForm.summary) return;
    setIsAddingFollowup(false);
    addDocumentNonBlocking(collection(firestore, "followup_logs"), { userId: selectedMember.id, userName: selectedMember.fullName, adminId: currentUser?.uid, adminName: currentUser?.displayName || "High Command", type: followupForm.type, summary: followupForm.summary, status: followupForm.status, createdAt: serverTimestamp() });
    toast({ title: "Follow-up Logged" });
    setFollowupForm({ type: "PHONE_CALL", summary: "", status: "CONTACTED" });
  };

  const toggleAttendance = (citizenId: string) => {
    const currentPresent = attendanceDoc?.presentUserIds || [];
    const isPresent = currentPresent.includes(citizenId);
    const newPresent = isPresent ? currentPresent.filter((id: string) => id !== citizenId) : [...currentPresent, citizenId];
    const docId = attendanceDoc?.id || attendanceDate;
    setDocumentNonBlocking(doc(firestore, "global_attendance", docId), { date: attendanceDate, presentUserIds: newPresent, updatedAt: serverTimestamp() }, { merge: true });
    updateDocumentNonBlocking(doc(firestore, "profiles", citizenId), { attendanceCount: increment(isPresent ? -1 : 1), updatedAt: serverTimestamp() });
    toast({ title: isPresent ? "Presence Removed" : "Presence Logged" });
  };

  const handleDeleteRecord = () => {
    if (!recordToDelete) return;
    deleteDocumentNonBlocking(doc(firestore, "profiles", recordToDelete.id));
    toast({ title: "Record Deleted" });
    setRecordToDelete(null);
  };

  const getMemberFinancials = (userId: string) => (allTransactions || []).filter(tx => tx.userId === userId && tx.status === "VERIFIED");
  const getMemberCourses = (userId: string) => (allProgress || []).filter(p => p.userId === userId);

  if (!currentUser || !checkIsAdmin(currentUser.email)) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const currentMonth = new Date().getMonth();
  const membershipPaidCount = (allTransactions || []).filter(tx => {
    const d = tx.createdAt?.toDate ? tx.createdAt.toDate() : new Date(tx.createdAt);
    return tx.type === "MEMBERSHIP" && tx.status === "VERIFIED" && d && d.getMonth() === currentMonth;
  }).length;

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-20 px-1">
      <header className="space-y-4 px-1">
        <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[10px]"><UserPlus className="h-4 w-4" /> MEMBER REGISTRY</div>
        <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">CHURCH MEMBERSHIP</h2>
      </header>

      <div className="px-1">
        <Button onClick={() => { setSelectedMember({ fullName: "", email: "", gender: "male", dateOfBirth: "", maritalStatus: "SINGLE", tribe: "All Tribes", roleId: "Member", role: "member", photoURL: "", hubId: "Global Network" }); setIsAddingNew(true); }} className="w-full h-16 bg-[#0b0e14] text-white rounded-2xl font-black uppercase italic tracking-widest text-xs shadow-2xl flex items-center justify-center gap-3">
          <UserPlus className="h-5 w-5 text-accent" /> ADD NEW MEMBER
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 px-1">
        <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white p-6 shadow-xl relative overflow-hidden"><div className="space-y-1 relative z-10"><span className="text-[8px] font-black uppercase text-accent tracking-[0.2em]">TOTAL MEMBERSHIP</span><h4 className="text-4xl font-black italic leading-none">{profiles?.length || 0}</h4></div></Card>
        <Card className="rounded-[2rem] border-none bg-white shadow-xl p-6 space-y-1 border border-slate-50"><span className="text-[8px] font-black uppercase text-slate-400 tracking-[0.2em]">MEMBERSHIP PAID</span><h4 className="text-4xl font-black italic text-emerald-600 leading-none">{membershipPaidCount}</h4></Card>
        <Card className="rounded-[2rem] border-none bg-white shadow-xl p-6 space-y-1 border border-slate-50"><span className="text-[8px] font-black uppercase text-slate-400 tracking-[0.2em]">ATTENDANCE</span><h4 className="text-4xl font-black italic text-slate-900 leading-none">{attendanceDoc?.presentUserIds?.length || 0}</h4></Card>
        <Card className="rounded-[2rem] border-none bg-white shadow-xl p-6 space-y-1 border border-slate-50"><span className="text-[8px] font-black uppercase text-slate-400 tracking-[0.2em]">ABSENT MEMBERS</span><h4 className="text-4xl font-black italic text-red-600 leading-none">{absentCitizens.length}</h4></Card>
      </div>

      <div className="px-1">
        <div className="bg-slate-100 p-1 rounded-full flex h-16 shadow-inner mb-10">
          {["REGISTRY", "ATTENDANCE", "FOLLOW-UP"].map((tab) => (
            <Button key={tab} variant="ghost" className={cn("flex-1 h-full rounded-full font-black italic uppercase text-[10px] tracking-widest transition-all", activeTab === tab.toLowerCase() ? "bg-accent text-white" : "text-slate-500")} onClick={() => setActiveTab(tab.toLowerCase())}>{tab}</Button>
          ))}
        </div>

        <Tabs value={activeTab} className="w-full">
          <TabsContent value="registry" className="space-y-8 animate-fade-in m-0">
            <div className="relative"><Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" /><Input placeholder="Search members..." className="pl-14 h-16 rounded-3xl border-none ring-1 ring-slate-200 bg-white shadow-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div>
            <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow><TableHead className="py-8 pl-12 text-[10px] font-black uppercase">MEMBER NAME</TableHead><TableHead className="text-[10px] font-black uppercase">ROLE / TRIBE</TableHead><TableHead className="text-[10px] font-black uppercase">MEMBERSHIP</TableHead><TableHead className="text-right pr-12 text-[10px] font-black uppercase">ACTIONS</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {profilesLoading ? (
                    <TableRow><TableCell colSpan={4} className="h-64 text-center"><Loader2 className="animate-spin mx-auto text-primary opacity-20" /></TableCell></TableRow>
                  ) : filteredUsers.map(p => {
                    const paid = (allTransactions || []).some(tx => {
                      const d = tx.createdAt?.toDate ? tx.createdAt.toDate() : new Date(tx.createdAt);
                      return tx.userId === p.id && tx.type === "MEMBERSHIP" && tx.status === "VERIFIED" && d && d.getMonth() === currentMonth;
                    });
                    return (
                      <TableRow key={p.id} className="hover:bg-slate-50 border-slate-50 group">
                        <TableCell className="pl-12 py-6"><div className="flex items-center gap-6"><SmartAvatar src={p.photoURL} fallback={p.fullName?.[0]} className="h-12 w-12 rounded-2xl" /><div className="flex flex-col min-w-0"><span className="font-black italic uppercase text-sm text-slate-900 cursor-pointer" onClick={() => { setSelectedMember(p); setIsViewingDossier(true); }}>{p.fullName}</span></div></div></TableCell>
                        <TableCell><Badge className="bg-primary/5 text-primary border-none text-[7px] font-black uppercase px-2 py-0.5">{p.roleId || 'Member'}</Badge></TableCell>
                        <TableCell><Badge className={cn("text-[8px] font-black uppercase px-3 py-1 rounded-full", paid ? "bg-emerald-100 text-emerald-600" : "bg-red-50 text-red-400")}>{paid ? "ACTIVE" : "PENDING"}</Badge></TableCell>
                        <TableCell className="text-right pr-12">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-10 w-10"><MoreHorizontal className="h-5 w-5 text-slate-300" /></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 bg-[#0b0e14] text-white border-white/10 shadow-2xl">
                              <DropdownMenuItem onClick={() => { setSelectedMember(p); setIsViewingDossier(true); }} className="gap-3 font-bold uppercase text-[10px] focus:bg-white/5 py-3 cursor-pointer"><FileText className="h-4 w-4" /> View Profile</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => { setSelectedMember(p); setIsLoggingPayment(true); }} className="gap-3 font-bold uppercase text-[10px] focus:bg-white/5 py-3 cursor-pointer"><Banknote className="h-4 w-4 text-emerald-500" /> Add Payment</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => { setSelectedMember(p); setIsAddingFollowup(true); }} className="gap-3 font-bold uppercase text-[10px] focus:bg-white/5 py-3 cursor-pointer"><Heart className="h-4 w-4 text-red-500" /> Add Follow-up</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => { setSelectedMember(p); setIsEditingDossier(true); }} className="gap-3 font-bold uppercase text-[10px] focus:bg-white/5 py-3 cursor-pointer"><Edit3 className="h-4 w-4 text-primary" /> Edit Profile</DropdownMenuItem>
                              <DropdownMenuSeparator className="bg-white/5" />
                              <DropdownMenuItem onClick={() => setRecordToDelete({ id: p.id, name: p.fullName })} className="gap-3 font-bold uppercase text-[10px] focus:bg-red-500/10 py-3 text-red-500 cursor-pointer"><Trash2 className="h-4 w-4" /> Delete Record</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="attendance" className="space-y-8 animate-fade-in m-0">
            <Card className="rounded-[3rem] border-none bg-white shadow-xl overflow-hidden border border-slate-100">
               <div className="bg-[#0b0e14] p-10 text-white flex justify-between items-center">
                  <h3 className="text-3xl font-black uppercase italic">Attendance</h3>
                  <Input type="date" value={attendanceDate} onChange={e => setAttendanceDate(e.target.value)} className="bg-white/5 border-none text-white font-black w-40 h-12 rounded-xl" />
               </div>
               <ScrollArea className="h-[500px]">
                <Table>
                   <TableBody>
                      {profiles?.map(p => {
                        const isPresent = attendanceDoc?.presentUserIds?.includes(p.id);
                        return (
                          <TableRow key={p.id} className="border-slate-50"><TableCell className="pl-12 py-4"><div className="flex items-center gap-4"><SmartAvatar src={p.photoURL} fallback={p.fullName?.[0]} className="h-10 w-10" /><div className="flex flex-col"><span className="font-bold text-xs uppercase">{p.fullName}</span></div></div></TableCell><TableCell className="text-right pr-12"><Checkbox checked={isPresent || false} onCheckedChange={() => toggleAttendance(p.id)} className="h-6 w-6 rounded-lg" /></TableCell></TableRow>
                        );
                      })}
                   </TableBody>
                </Table>
              </ScrollArea>
            </Card>
          </TabsContent>

          <TabsContent value="follow-up" className="space-y-8 animate-fade-in m-0">
             <div className="flex gap-4"><Button variant="ghost" className={cn("rounded-xl text-[10px] font-black uppercase", activeFollowupMode === "attention" ? "bg-primary text-white" : "text-slate-400")} onClick={() => setActiveFollowupMode("attention")}>Attention Needed</Button><Button variant="ghost" className={cn("rounded-xl text-[10px] font-black uppercase", activeFollowupMode === "logs" ? "bg-primary text-white" : "text-slate-400")} onClick={() => setActiveFollowupMode("logs")}>History</Button></div>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {activeFollowupMode === "attention" ? absentCitizens.map(p => (
                  <Card key={p.id} className="p-6 rounded-[2rem] bg-white border-l-4 border-red-500 shadow-md flex flex-col gap-6"><div className="flex items-center gap-4"><SmartAvatar src={p.photoURL} fallback={p.fullName?.[0]} className="h-12 w-12 rounded-2xl" /><div><p className="font-black uppercase italic text-sm">{p.fullName}</p><p className="text-[10px] text-slate-400">{p.phoneNumber}</p></div></div><Button onClick={() => { setSelectedMember(p); setIsAddingFollowup(true); }} className="w-full bg-[#0b0e14] text-white rounded-xl text-[10px] uppercase font-black h-11">Start Follow-up</Button></Card>
                )) : (followups || []).map(log => (
                  <Card key={log.id} className="p-6 rounded-[2rem] bg-white shadow-md space-y-4"><Badge className="bg-primary/5 text-primary text-[8px] font-black uppercase w-fit">{log.type}</Badge><h4 className="font-black uppercase italic text-sm">{log.userName}</h4><p className="text-xs text-slate-500 italic">"{log.summary}"</p></Card>
                ))}
             </div>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={isLoggingPayment} onOpenChange={setIsLoggingPayment}><DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white p-10 max-w-lg shadow-2xl"><DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">Record Payment</DialogTitle></DialogHeader><form onSubmit={handleLogPayment} className="space-y-6 pt-4"><div className="space-y-2"><Label className="text-[10px] uppercase text-slate-500">Amount (ZMW)</Label><Input type="number" step="0.01" required value={paymentForm.amount} onChange={e => setPaymentForm({...paymentForm, amount: e.target.value})} className="bg-white/5 border-white/10 h-12 text-white" /></div><div className="space-y-2"><Label className="text-[10px] uppercase text-slate-500">Type</Label><Select value={paymentForm.type} onValueChange={v => setPaymentForm({...paymentForm, type: v})}><SelectTrigger className="bg-white/5 border-white/10 h-12 text-white"><SelectValue /></SelectTrigger><SelectContent className="bg-[#0b0e14] text-white">{INCOME_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent></Select></div><Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">Record Transaction</Button></form></DialogContent></Dialog>

      <Dialog open={isAddingFollowup} onOpenChange={setIsAddingFollowup}><DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white p-10 max-w-lg shadow-2xl"><DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">Log Follow-up</DialogTitle></DialogHeader><form onSubmit={handleLogFollowup} className="space-y-6 pt-4"><div className="space-y-2"><Label className="text-[10px] uppercase text-slate-500">Summary</Label><Textarea required value={followupForm.summary} onChange={e => setFollowupForm({...followupForm, summary: e.target.value})} className="bg-white/5 border-white/10 h-32 text-white" /></div><Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">Save Report</Button></form></DialogContent></Dialog>

      <Dialog open={isViewingDossier} onOpenChange={setIsViewingDossier}><DialogContent className="rounded-[2.5rem] bg-white text-slate-900 p-0 max-w-4xl h-[80vh] flex flex-col overflow-hidden shadow-2xl"><div className="p-10 bg-primary text-white shrink-0 flex items-center gap-6"><SmartAvatar src={selectedMember?.photoURL} fallback={selectedMember?.fullName?.[0]} className="h-24 w-24 rounded-3xl" /><h2 className="text-4xl font-black uppercase italic">{selectedMember?.fullName}</h2></div><ScrollArea className="flex-1 p-10"><div className="space-y-12"><div><h4 className="text-xl font-black uppercase italic mb-4">Spiritual Growth</h4><p className="text-sm leading-relaxed text-slate-600 italic">"{selectedMember?.spiritualInfo || "No briefing active."}"</p></div><div><h4 className="text-xl font-black uppercase italic mb-4">Academy Mastery</h4><div className="grid gap-2">{getMemberCourses(selectedMember?.id).map(c => <div key={c.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs font-black uppercase italic">{c.courseTitle}</div>)}</div></div></div></ScrollArea></DialogContent></Dialog>

      <Dialog open={isEditingDossier || isAddingNew} onOpenChange={(v) => { if(!v) { setIsEditingDossier(false); setIsAddingNew(false); setSelectedMember(null); } }}><DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white p-0 max-w-4xl h-[90vh] flex flex-col overflow-hidden shadow-2xl"><DialogHeader className="p-8 shrink-0 border-b border-white/5"><DialogTitle className="text-3xl font-black uppercase italic">{isAddingNew ? 'REGISTRATION' : 'EDIT PROFILE'}</DialogTitle></DialogHeader><ScrollArea className="flex-1 p-10"><form onSubmit={isAddingNew ? handleAddNewMember : handleUpdateMember} className="space-y-10 pb-10"><div className="flex flex-col items-center gap-6 pb-6 border-b border-white/5"><div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}><SmartAvatar src={selectedMember?.photoURL} fallback={selectedMember?.fullName?.[0]} className="h-32 w-32 rounded-3xl border-4 border-white/10 shadow-2xl" /><div className="absolute inset-0 bg-black/60 rounded-3xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"><Camera className="h-6 w-6 text-white" /></div></div><input type="file" ref={fileInputRef} onChange={handlePhotoUpload} className="hidden" accept="image/*" /></div><div className="grid grid-cols-1 md:grid-cols-2 gap-10"><div><Label className="text-[10px] uppercase text-slate-500 font-black">Full Name</Label><Input value={selectedMember?.fullName || ""} onChange={e => setSelectedMember({...selectedMember, fullName: e.target.value})} className="bg-white/5 border-white/10 h-12 text-white" /></div><div><Label className="text-[10px] uppercase text-slate-500 font-black">Email</Label><Input value={selectedMember?.email || ""} onChange={e => setSelectedMember({...selectedMember, email: e.target.value})} className="bg-white/5 border-white/10 h-12 text-white" /></div></div>{!isAddingNew && <Button type="button" onClick={handlePasswordReset} variant="outline" className="w-full h-12 rounded-xl border-red-500/20 text-red-500 uppercase font-black text-[10px]">Reset Password</Button>}<Button type="submit" className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">Save Member Protocol</Button></form></ScrollArea></DialogContent></Dialog>

      <AlertDialog open={!!recordToDelete} onOpenChange={() => setRecordToDelete(null)}><AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white p-10 shadow-2xl"><AlertDialogHeader><AlertDialogTitle className="text-2xl font-black uppercase italic">Terminate Record?</AlertDialogTitle><AlertDialogDescription className="text-slate-400">Permanently remove this member signal from the church grid.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter className="pt-8 flex gap-4"><AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1 h-12 text-slate-400 uppercase font-black text-[10px]">Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDeleteRecord} className="bg-red-600 rounded-full flex-1 h-12 uppercase font-black text-[10px]">Terminate</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    </div>
  );
}
