"use client";

import React, { useState, useEffect, useRef } from "react";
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
  Calendar as CalendarIcon,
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
  UserCheck,
  Plus,
  ChevronRight,
  ChevronLeft,
  Filter,
  CheckCircle,
  XCircle,
  Smartphone,
  CreditCard,
  Send,
  Lock,
  KeyRound,
  Mail,
  Camera,
  Handshake,
  Network
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc, useAuth } from "@/firebase";
import { sendPasswordResetEmail } from "firebase/auth";
import { collection, doc, query, setDoc, serverTimestamp, orderBy, increment, where } from "firebase/firestore";
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";
import { useMemoFirebase } from "@/firebase/provider";
import { storeMedia, getMediaUrl } from "@/lib/media-vault";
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
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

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
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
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
  const router = useRouter();
  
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
  const [tempPassword, setTempPassword] = useState("");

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
      toast({ title: "Identity Signal Captured", description: "Archived in local vault." });
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;
    
    setIsEditingDossier(false);
    setIsAddingNew(false);

    setDocumentNonBlocking(doc(firestore, "profiles", selectedMember.id), {
      ...selectedMember,
      updatedAt: serverTimestamp()
    }, { merge: true });
    
    toast({ title: "Dossier Synchronized" });
  };

  const handleAddNewMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;

    setIsAddingNew(false);
    const newId = doc(collection(firestore, "profiles")).id;
    
    setDocumentNonBlocking(doc(firestore, "profiles", newId), {
      ...selectedMember,
      id: newId,
      roleId: selectedMember.roleId || "Member",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      status: "Active",
      hubId: selectedMember.hubId || "Global Network"
    }, { merge: true });

    toast({ 
      title: "Citizen Registered", 
      description: tempPassword ? "Credential placeholder established." : "Profile created in the grid."
    });
    setSelectedMember(null);
    setTempPassword("");
  };

  const handlePasswordReset = async () => {
    if (!selectedMember?.email || !auth) return;
    try {
      await sendPasswordResetEmail(auth, selectedMember.email);
      toast({ title: "Reset Signal Dispatched", description: `Protocol instructions sent to ${selectedMember.email}` });
    } catch (e) {
      toast({ variant: "destructive", title: "Dispatch Failed" });
    }
  };

  const handleLogPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember || !paymentForm.amount) return;

    setIsLoggingPayment(false);

    addDocumentNonBlocking(collection(firestore, "transactions"), {
      userId: selectedMember.id,
      userName: selectedMember.fullName,
      amount: parseFloat(paymentForm.amount),
      type: paymentForm.type,
      note: paymentForm.note,
      status: "VERIFIED",
      method: "ADMIN_MANUAL",
      currency: "ZMW",
      currencySymbol: "K",
      createdAt: serverTimestamp(),
      recordedBy: currentUser?.uid
    });

    toast({ title: "Stewardship Logged", description: `K${paymentForm.amount} ${paymentForm.type} recorded for ${selectedMember.fullName}.` });
    setPaymentForm({ amount: "", type: "MEMBERSHIP", note: "" });
  };

  const handleLogFollowup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember || !followupForm.summary) return;

    setIsAddingFollowup(false);

    addDocumentNonBlocking(collection(firestore, "followup_logs"), {
      userId: selectedMember.id,
      userName: selectedMember.fullName,
      adminId: currentUser?.uid,
      adminName: currentUser?.displayName || "High Command",
      type: followupForm.type,
      summary: followupForm.summary,
      status: followupForm.status,
      createdAt: serverTimestamp()
    });

    toast({ title: "Follow-up Signal Dispatched" });
    setFollowupForm({ type: "PHONE_CALL", summary: "", status: "CONTACTED" });
  };

  const toggleAttendance = (citizenId: string) => {
    const currentPresent = attendanceDoc?.presentUserIds || [];
    const isPresent = currentPresent.includes(citizenId);
    
    const newPresent = isPresent 
      ? currentPresent.filter((id: string) => id !== citizenId)
      : [...currentPresent, citizenId];

    const docId = attendanceDoc?.id || attendanceDate;
    
    setDocumentNonBlocking(doc(firestore, "global_attendance", docId), {
      date: attendanceDate,
      presentUserIds: newPresent,
      updatedAt: serverTimestamp()
    }, { merge: true });

    const memberProfileRef = doc(firestore, "profiles", citizenId);
    updateDocumentNonBlocking(memberProfileRef, {
      attendanceCount: increment(isPresent ? -1 : 1),
      updatedAt: serverTimestamp()
    });
    
    toast({ title: isPresent ? "Presence Removed" : "Presence Logged" });
  };

  const handleDeleteRecord = () => {
    if (!recordToDelete) return;
    deleteDocumentNonBlocking(doc(firestore, "profiles", recordToDelete.id));
    toast({ title: "Signal Terminated" });
    setRecordToDelete(null);
  };

  const getMemberFinancials = (userId: string) => {
    return (allTransactions || []).filter(tx => tx.userId === userId && tx.status === "VERIFIED");
  };

  const getMemberCourses = (userId: string) => {
    return (allProgress || []).filter(p => p.userId === userId);
  };

  const isCurrentAdmin = checkIsAdmin(currentUser?.email, currentUser?.phoneNumber);
  if (!currentUser || !isCurrentAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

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
              fullName: "", email: "", gender: "male", dateOfBirth: "", maritalStatus: "SINGLE", tribe: "All Tribes", roleId: "Member", role: "member", photoURL: "", hubId: "Global Network"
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
          <h4 className="text-4xl font-black italic text-slate-900 leading-none">{attendanceDoc?.presentUserIds?.length || 0}</h4>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">CURRENT PRESENCE</p>
        </Card>

        <Card className="rounded-[2rem] border-none bg-white shadow-xl p-6 space-y-1 border border-slate-50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5"><AlertCircle className="h-16 w-16" /></div>
          <span className="text-[8px] font-black uppercase text-slate-400 tracking-[0.2em]">ATTENTION NEEDED</span>
          <h4 className="text-4xl font-black italic text-red-600 leading-none">{absentCitizens.length}</h4>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">ABSENT CITIZENS</p>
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

        <Tabs value={activeTab} className="w-full">
          <TabsContent value="registry" className="space-y-8 animate-fade-in m-0">
            <div className="relative group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input 
                placeholder="Search by name, email, or Citizen ID..." 
                className="pl-14 h-16 rounded-3xl border-none ring-1 ring-slate-200 bg-white shadow-sm text-sm"
                value={searchTerm || ""}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow className="border-slate-100">
                    <TableHead className="py-8 pl-12 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">CITIZEN NAME</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">MANTLE / TRIBE</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">MEMBERSHIP</TableHead>
                    <TableHead className="text-right pr-12 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">ACTIONS</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {profilesLoading ? (
                    <TableRow><TableCell colSpan={4} className="h-64 text-center"><Loader2 className="animate-spin mx-auto text-primary opacity-20" /></TableCell></TableRow>
                  ) : filteredUsers.map(p => {
                    const paid = (allTransactions || []).some(tx => {
                      const d = tx.createdAt?.toDate ? tx.createdAt.toDate() : (tx.createdAt?.seconds ? new Date(tx.createdAt.seconds * 1000) : new Date(tx.createdAt));
                      return tx.userId === p.id && tx.type === "MEMBERSHIP" && tx.status === "VERIFIED" && d && d.getMonth() === currentMonth;
                    });
                    const isVerified = !!p.isVerified || checkIsAdmin(p.email, p.phoneNumber);

                    return (
                      <TableRow key={p.id} className="hover:bg-slate-50 transition-colors border-slate-50 group">
                        <TableCell className="pl-12 py-6">
                          <div className="flex items-center gap-6">
                            <SmartAvatar src={p.photoURL} fallback={p.fullName?.[0]} className="h-12 w-12 rounded-2xl ring-2 ring-slate-100 group-hover:ring-primary/20 transition-all" />
                            <div className="flex flex-col min-w-0">
                              <div className="flex items-center gap-2">
                                <span 
                                  className="font-black italic uppercase text-sm text-slate-900 cursor-pointer hover:text-primary transition-colors truncate max-w-[150px]"
                                  onClick={() => { setSelectedMember(p); setIsViewingDossier(true); }}
                                >
                                  {p.fullName}
                                </span>
                                {isVerified && (
                                  <div className="h-3.5 w-3.5 bg-blue-500 rounded-full flex items-center justify-center shrink-0 shadow-sm">
                                    <CheckCircle2 className="h-2 w-2 text-white" />
                                  </div>
                                )}
                              </div>
                              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">ID: {p.id.substring(0,8).toUpperCase()}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <Badge className="bg-primary/5 text-primary border-none text-[7px] font-black uppercase w-fit mb-1 px-2 py-0.5">{p.role === "partner" ? "Partner" : (p.roleId || 'Member')}</Badge>
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{p.role === "partner" ? p.partnerCategory : (p.tribe || 'All Tribes')}</span>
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
                            <Badge className="bg-emerald-500/10 text-emerald-500 border-none font-black text-[8px] uppercase tracking-widest px-3 py-1">APPROVED</Badge>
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
                                <DropdownMenuItem onClick={() => { setSelectedMember(p); setIsLoggingPayment(true); }} className="gap-3 font-bold uppercase text-[10px] py-4 cursor-pointer focus:bg-white/5">
                                  <Banknote className="h-4 w-4 text-emerald-500" /> Add Giving
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => { setSelectedMember(p); setIsAddingFollowup(true); }} className="gap-3 font-bold uppercase text-[10px] py-4 cursor-pointer focus:bg-white/5">
                                  <Heart className="h-4 w-4 text-red-500" /> Add Follow-up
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
          </TabsContent>

          <TabsContent value="attendance" className="space-y-8 animate-fade-in m-0">
            <Card className="rounded-[3rem] border-none bg-white shadow-xl overflow-hidden border border-slate-100">
               <div className="bg-[#0b0e14] p-10 text-white flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="space-y-2 text-center md:text-left">
                     <h3 className="text-3xl font-black uppercase italic leading-none">Presence Command</h3>
                     <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em]">Global Church Attendance Log</p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex items-center gap-4">
                     <CalendarIcon className="h-5 w-5 text-primary" />
                     <Input 
                        type="date" 
                        value={attendanceDate || ""} 
                        onChange={e => setAttendanceDate(e.target.value)} 
                        className="bg-transparent border-none text-white font-black uppercase text-sm w-40"
                     />
                  </div>
               </div>
               <CardContent className="p-0">
                  <ScrollArea className="h-[500px]">
                    <Table>
                       <TableHeader>
                          <TableRow className="border-slate-100 hover:bg-transparent">
                             <TableHead className="pl-12 py-6 text-[9px] font-black uppercase">Citizen Personnel</TableHead>
                             <TableHead className="text-right pr-12 text-[9px] font-black uppercase">Verify Presence</TableHead>
                          </TableRow>
                       </TableHeader>
                       <TableBody>
                          {profiles?.map(p => {
                            const isPresent = attendanceDoc?.presentUserIds?.includes(p.id);
                            return (
                              <TableRow key={p.id} className="border-slate-50">
                                 <TableCell className="pl-12 py-4">
                                    <div className="flex items-center gap-4">
                                       <SmartAvatar src={p.photoURL} fallback={p.fullName?.[0]} className="h-10 w-10" />
                                       <div className="flex flex-col">
                                          <span className="font-bold text-xs uppercase">{p.fullName}</span>
                                          <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{p.role === "partner" ? "Global Partner" : p.tribe}</span>
                                       </div>
                                    </div>
                                 </TableCell>
                                 <TableCell className="text-right pr-12">
                                    <Checkbox 
                                       checked={isPresent || false} 
                                       onCheckedChange={() => toggleAttendance(p.id)} 
                                       className="h-6 w-6 rounded-lg border-2 border-slate-200 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                                    />
                                 </TableCell>
                              </TableRow>
                            );
                          })}
                       </TableBody>
                    </Table>
                  </ScrollArea>
               </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="follow-up" className="space-y-8 animate-fade-in m-0">
             <div className="bg-slate-100 p-1 rounded-2xl flex h-14 shadow-inner mb-6 max-w-md">
                <Button 
                   variant="ghost" 
                   className={cn("flex-1 h-full rounded-xl font-black uppercase italic text-[9px] tracking-widest transition-all", activeFollowupMode === "attention" ? "bg-white text-primary shadow-sm" : "text-slate-500")}
                   onClick={() => setActiveFollowupMode("attention")}
                >
                   Attention Needed ({absentCitizens.length})
                </Button>
                <Button 
                   variant="ghost" 
                   className={cn("flex-1 h-full rounded-xl font-black uppercase italic text-[9px] tracking-widest transition-all", activeFollowupMode === "logs" ? "bg-white text-primary shadow-sm" : "text-slate-500")}
                   onClick={() => setActiveFollowupMode("logs")}
                >
                   Outreach History
                </Button>
             </div>

             {activeFollowupMode === "attention" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                   {absentCitizens.length === 0 ? (
                      <div className="col-span-full text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                        <CheckCircle2 className="h-12 w-12 mx-auto text-emerald-200 mb-4" />
                        <p className="text-[10px] font-black uppercase text-slate-400">All Citizens Present in Grid</p>
                      </div>
                   ) : absentCitizens.map((p) => (
                      <Card key={p.id} className="rounded-[2.5rem] border-none shadow-md bg-white p-6 space-y-6 hover:shadow-xl transition-all border border-slate-50 border-l-4 border-red-500">
                         <div className="flex items-center gap-4">
                            <SmartAvatar src={p.photoURL} fallback={p.fullName?.[0]} className="h-12 w-12 rounded-2xl ring-2 ring-slate-100" />
                            <div className="flex flex-col">
                               <span className="font-black italic uppercase text-sm text-slate-900">{p.fullName}</span>
                               <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{p.phoneNumber || 'NO PHONE SIGNAL'}</span>
                            </div>
                         </div>
                         <div className="p-4 rounded-xl bg-red-50 border border-red-100">
                            <p className="text-[9px] font-black text-red-600 uppercase tracking-widest mb-1">Status: ABSENT</p>
                            <p className="text-[10px] font-medium text-red-700 italic leading-tight">"Marked absent for the {formatDate(attendanceDate)} cycle."</p>
                         </div>
                         <Button 
                            className="w-full h-11 bg-[#0b0e14] text-white rounded-xl font-black uppercase text-[9px] tracking-widest gap-2"
                            onClick={() => { setSelectedMember(p); setIsAddingFollowup(true); }}
                         >
                            <Phone className="h-3.5 w-3.5 text-primary" /> INITIALIZE OUTREACH
                         </Button>
                      </Card>
                   ))}
                </div>
             ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                   {followupsLoading ? (
                      <div className="col-span-full py-20 text-center opacity-20"><Loader2 className="animate-spin mx-auto h-12 w-12" /></div>
                   ) : (followups || []).length === 0 ? (
                     <div className="col-span-full text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                       <Heart className="h-12 w-12 mx-auto text-slate-200 mb-4" />
                       <p className="text-[10px] font-black uppercase text-slate-400">Outreach History Clear</p>
                     </div>
                   ) : followups.map((log) => (
                     <Card key={log.id} className="rounded-[2.5rem] border-none shadow-md bg-white p-6 space-y-4 hover:shadow-xl transition-all border border-slate-50">
                       <div className="flex justify-between items-start">
                          <Badge className="bg-primary/5 text-primary border-none text-[8px] font-black uppercase px-2 py-0.5">{log.type?.replace('_', ' ')}</Badge>
                          <span className="text-[8px] font-black text-slate-400 uppercase">{formatDate(log.createdAt)}</span>
                       </div>
                       <div className="space-y-1">
                          <h4 className="font-black uppercase italic text-sm text-slate-900">{log.userName}</h4>
                          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Admin: {log.adminName}</p>
                       </div>
                       <div className="p-4 rounded-xl bg-slate-50 italic text-xs text-slate-600 leading-relaxed">
                          "{log.summary}"
                       </div>
                       <div className="flex items-center gap-2">
                          <div className={cn("h-1.5 w-1.5 rounded-full", log.status === 'CONTACTED' ? 'bg-emerald-500' : 'bg-red-500')} />
                          <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{log.status}</span>
                       </div>
                     </Card>
                   ))}
                </div>
             )}
          </TabsContent>
        </Tabs>
      </div>

      {/* LOG PAYMENT DIALOG */}
      <Dialog open={isLoggingPayment} onOpenChange={setIsLoggingPayment}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
          <DialogHeader>
             <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] mb-2"><Zap className="h-4 w-4" /> Financial Sync</div>
             <DialogTitle className="text-3xl font-black uppercase italic leading-none">Record Giving</DialogTitle>
             <DialogDescription className="text-slate-500">Record a manual contribution for {selectedMember?.fullName}.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleLogPayment} className="space-y-6 pt-6">
            <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Amount (ZMW)</Label><Input type="number" step="0.01" required value={paymentForm.amount || ""} onChange={e => setPaymentForm({...paymentForm, amount: e.target.value})} className="h-12 bg-white/5 border-white/10 text-white text-lg font-black" />
            </div>
            <div className="space-y-2">
               <Label className="text-[10px] font-black text-slate-500 uppercase">Giving Type</Label>
               <Select onValueChange={v => setPaymentForm({...paymentForm, type: v})} value={paymentForm.type || "MEMBERSHIP"}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 text-white text-xs uppercase font-bold"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] border-white/10 text-white">{INCOME_TYPES.map(t => <SelectItem key={t.value} value={t.value} className="text-[9px] font-black uppercase">{t.label}</SelectItem>)}</SelectContent>
               </Select>
            </div>
            <div className="space-y-2">
               <Label className="text-[10px] font-black text-slate-500 uppercase">Note (Optional)</Label>
               <Input className="bg-white/5 border-white/10 h-12 text-white text-sm" value={paymentForm.note || ""} onChange={e => setPaymentForm({...paymentForm, note: e.target.value})} />
            </div>
            <Button type="submit" className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
               <ShieldCheck className="h-5 w-5 mr-2 text-primary" />
               Finalize Transaction
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* LOG FOLLOW-UP DIALOG */}
      <Dialog open={isAddingFollowup} onOpenChange={setIsAddingFollowup}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
          <DialogHeader>
             <div className="flex items-center gap-3 text-red-500 font-black uppercase text-[10px] mb-2"><Heart className="h-4 w-4" /> Outreach Signal</div>
             <DialogTitle className="text-3xl font-black uppercase italic leading-none">New Follow-up</DialogTitle>
             <DialogDescription className="text-slate-500">Log an outreach engagement for {selectedMember?.fullName}.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleLogFollowup} className="space-y-6 pt-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black text-slate-500 uppercase">Contact Type</Label>
                 <Select onValueChange={v => setFollowupForm({...followupForm, type: v})} value={followupForm.type || "PHONE_CALL"}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-12 text-white text-[9px] uppercase font-bold"><SelectValue /></SelectTrigger>
                    <SelectContent>
                       <SelectItem value="PHONE_CALL">PHONE CALL</SelectItem>
                       <SelectItem value="HOME_VISIT">HOME VISIT</SelectItem>
                       <SelectItem value="PRAYER">PRAYER SUPPORT</SelectItem>
                       <SelectItem value="OFFICE_MEETING">OFFICE MEETING</SelectItem>
                    </SelectContent>
                 </Select>
              </div>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black text-slate-500 uppercase">Outcome Status</Label>
                 <Select onValueChange={v => setFollowupForm({...followupForm, status: v})} value={followupForm.status || "CONTACTED"}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-12 text-white text-[9px] uppercase font-bold"><SelectValue /></SelectTrigger>
                    <SelectContent>
                       <SelectItem value="CONTACTED">CONTACTED</SelectItem>
                       <SelectItem value="UNREACHABLE">UNREACHABLE</SelectItem>
                       <SelectItem value="FOLLOW_UP_REQUIRED">FOLLOW UP REQ.</SelectItem>
                    </SelectContent>
                 </Select>
              </div>
            </div>
            <div className="space-y-2">
               <Label className="text-[10px] font-black text-slate-500 uppercase">Intelligence Summary</Label>
               <Textarea required placeholder="Describe the outcome of the outreach..." className="bg-white/5 border-white/10 rounded-2xl text-sm p-4 min-h-[120px] text-white" value={followupForm.summary || ""} onChange={e => setFollowupForm({...followupForm, summary: e.target.value})} />
            </div>
            <Button type="submit" disabled={submitting} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
               {submitting ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Send className="h-5 w-5 mr-2 text-primary" />}
               Dispatch Outreach Report
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* VIEW DOSSIER DIALOG */}
      <Dialog open={isViewingDossier} onOpenChange={setIsViewingDossier}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-0 max-w-4xl h-[85vh] flex flex-col overflow-hidden shadow-2xl">
           <div className="p-8 md:p-12 bg-primary shrink-0 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-10 opacity-10"><Shield className="h-48 w-48" /></div>
             <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
               <SmartAvatar src={selectedMember?.photoURL} fallback={selectedMember?.fullName?.[0]} className="h-32 w-32 rounded-3xl border-4 border-white/10 shadow-2xl" />
               <div className="space-y-2 text-center md:text-left">
                 <Badge className="bg-white text-primary border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full">{selectedMember?.role === "partner" ? "Partner" : (selectedMember?.roleId || "Member")}</Badge>
                 <DialogTitle className="text-4xl font-black uppercase italic leading-none">{selectedMember?.fullName}</DialogTitle>
                 <div className="flex flex-wrap gap-4 justify-center md:justify-start text-[10px] font-black uppercase text-white/50 tracking-widest">
                    <span className="flex items-center gap-2"><MapPin className="h-3 w-3" /> {selectedMember?.city || 'Global'}, {selectedMember?.country || 'Zambia'}</span>
                    <span className="flex items-center gap-2"><Phone className="h-3 w-3" /> {selectedMember?.phoneNumber || 'N/A'}</span>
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
                        { l: "Address", v: selectedMember?.street || "N/A" }
                      ].map(m => (
                        <div key={m.l} className="flex justify-between border-b border-slate-50 py-2"><span className="text-[9px] font-bold text-slate-400 uppercase">{m.l}</span><span className="text-[10px] font-black uppercase text-slate-900">{m.v || "N/A"}</span></div>
                      ))}
                    </div>
                 </section>
                 <section className="space-y-6">
                    <h4 className="text-sm font-black uppercase italic text-primary border-l-4 border-primary pl-4">Spiritual Dossier</h4>
                    <div className="space-y-3">
                      {[
                        { l: "Mantle (Role)", v: selectedMember?.roleId || "Member" },
                        { l: "Partner Mandate", v: selectedMember?.partnerCategory || "None" },
                        { l: "Salvation", v: selectedMember?.salvationDate || "N/A" },
                        { l: "Water Baptized", v: selectedMember?.waterBaptized ? "YES" : "NO" },
                        { l: "Spirit Baptized", v: selectedMember?.spiritBaptized ? "YES" : "NO" },
                        { l: "Cell Group", v: selectedMember?.cellGroupName || "None" },
                        { l: "Prev Church", v: selectedMember?.previousChurchName || "None" }
                      ].map(m => (
                        <div key={m.l} className="flex justify-between border-b border-slate-50 py-2"><span className="text-[9px] font-bold text-slate-400 uppercase">{m.l}</span><span className="text-[10px] font-black uppercase text-slate-900">{m.v || "N/A"}</span></div>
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
                       )) || <span className="text-xs italic text-slate-400">No interests declared.</span>}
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
              
              <div className="flex flex-col items-center gap-6 pb-6 border-b border-white/5">
                <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  <SmartAvatar src={selectedMember?.photoURL} fallback={selectedMember?.fullName?.[0]} className="h-32 w-32 rounded-[2rem] border-4 border-white/10 ring-4 ring-primary/20 shadow-2xl" />
                  <div className="absolute inset-0 bg-black/60 rounded-[2rem] opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Camera className="h-6 w-6 text-white" />
                  </div>
                </div>
                <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} className="hidden" accept="image/*" />
                {isUploading && <div className="flex items-center gap-2 text-[10px] font-black uppercase text-primary animate-pulse"><Loader2 className="h-3 w-3 animate-spin" /> Transmitting Image...</div>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-8">
                  <h4 className="text-[10px] font-black uppercase text-primary tracking-widest border-b border-white/5 pb-2">Personal Coordinates</h4>
                  <div className="space-y-4">
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Full Name</Label><Input value={selectedMember?.fullName || ""} onChange={e => setSelectedMember({...selectedMember, fullName: e.target.value})} className="bg-white/5 border-white/10 text-white h-11" required /></div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Email Address (Login Signal)</Label><Input type="email" value={selectedMember?.email || ""} onChange={e => setSelectedMember({...selectedMember, email: e.target.value})} className="bg-white/5 border-white/10 text-white h-11" required /></div>
                    
                    {isAddingNew && (
                      <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Temporary Password</Label><Input type="text" value={tempPassword || ""} onChange={e => setTempPassword(e.target.value)} className="bg-white/5 border-white/10 text-white h-11" placeholder="Initial access key" /></div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Gender</Label><Select onValueChange={v => setSelectedMember({...selectedMember, gender: v})} value={selectedMember?.gender || "male"}><SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white"><SelectItem value="male">MALE</SelectItem><SelectItem value="female">FEMALE</SelectItem></SelectContent></Select></div>
                      <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Date of Birth</Label><Input type="date" value={selectedMember?.dateOfBirth || ""} onChange={e => setSelectedMember({...selectedMember, dateOfBirth: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" /></div>
                    </div>
                    <div className="space-y-1.5"><Label className="text-[10px] font-black uppercase text-slate-500">Phone (WhatsApp)</Label><Input value={selectedMember?.phoneNumber || ""} onChange={e => setSelectedMember({...selectedMember, phoneNumber: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" /></div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Marital Status</Label><Select onValueChange={v => setSelectedMember({...selectedMember, maritalStatus: v})} value={selectedMember?.maritalStatus || "SINGLE"}><SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white">{MARITAL_STATUS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                    <div className="space-y-1.5"><Label className="text-[8px] uppercase text-slate-500">Partner / Fiancee Name</Label><Input value={selectedMember?.partnerName || ""} onChange={e => setSelectedMember({...selectedMember, partnerName: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" /></div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Occupation</Label><Input value={selectedMember?.occupation || ""} onChange={e => setSelectedMember({...selectedMember, occupation: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" /></div>
                  </div>
                </div>
                <div className="space-y-8">
                  <h4 className="text-[10px] font-black uppercase text-primary tracking-widest border-b border-white/5 pb-2">Institutional Alignment</h4>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label className="text-[9px] uppercase text-slate-500">Mantle (Role)</Label>
                        <Select onValueChange={v => setSelectedMember({...selectedMember, roleId: v, role: v.toLowerCase() === 'member' ? 'member' : 'leader'})} value={selectedMember?.roleId || "Member"}>
                          <SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
                          <SelectContent className="bg-slate-900 text-white">{ROLES.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Tribe</Label><Select onValueChange={v => setSelectedMember({...selectedMember, tribe: v})} value={selectedMember?.tribe || "All Tribes"}><SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white">{TRIBES.map(t => <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>)}</SelectContent></Select></div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[9px] uppercase text-slate-500">Hub Alignment</Label>
                      <Select onValueChange={v => setSelectedMember({...selectedMember, hubId: v})} value={selectedMember?.hubId || "Global Network"}>
                        <SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-slate-900 text-white">
                          <SelectItem value="Global Network" className="text-[10px] font-black uppercase">GLOBAL NETWORK</SelectItem>
                          {allHubs?.map(hub => (
                            <SelectItem key={hub.id} value={hub.name} className="text-[10px] font-black uppercase">{hub.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[9px] uppercase text-slate-500">Account Role Type</Label>
                      <Select onValueChange={v => setSelectedMember({...selectedMember, role: v})} value={selectedMember?.role || "member"}>
                        <SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-slate-900 text-white">
                          <SelectItem value="member">Member</SelectItem>
                          <SelectItem value="leader">Leader</SelectItem>
                          <SelectItem value="partner">Global Partner</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {selectedMember?.role === "partner" && (
                      <div className="space-y-1.5 animate-in slide-in-from-top-2">
                        <Label className="text-[9px] uppercase text-slate-500">Partner Category</Label>
                        <Select onValueChange={v => setSelectedMember({...selectedMember, partnerCategory: v})} value={selectedMember?.partnerCategory || ""}>
                          <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="Select Category" /></SelectTrigger>
                          <SelectContent className="bg-slate-900 text-white">
                            <SelectItem value="Growing In Faith Global Church Partner">Growing In Faith Global Church</SelectItem>
                            <SelectItem value="Joseph & Norah Tryson Partner">Bondservants Joseph & Norah Tryson</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">City</Label><Input value={selectedMember?.city || ""} onChange={e => setSelectedMember({...selectedMember, city: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" /></div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Salvation Date</Label><Input type="date" value={selectedMember?.salvationDate || ""} onChange={e => setSelectedMember({...selectedMember, salvationDate: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" /></div>
                    <div className="flex gap-4">
                       <div className="flex items-center gap-2"><Checkbox checked={!!selectedMember?.waterBaptized} onCheckedChange={v => setSelectedMember({...selectedMember, waterBaptized: !!v})} className="border-white" /><Label className="text-[9px] uppercase">Water Baptized</Label></div>
                       <div className="flex items-center gap-2"><Checkbox checked={!!selectedMember?.spiritBaptized} onCheckedChange={v => setSelectedMember({...selectedMember, spiritBaptized: !!v})} className="border-white" /><Label className="text-[9px] uppercase">Spirit Baptized</Label></div>
                    </div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Cell Group Name</Label><Input value={selectedMember?.cellGroupName || ""} onChange={e => setSelectedMember({...selectedMember, cellGroupName: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white" /></div>
                  </div>

                  {!isAddingNew && (
                    <div className="space-y-6 pt-10 border-t border-white/5">
                      <h4 className="text-[10px] font-black uppercase text-red-500 tracking-widest border-b border-white/5 pb-2 flex items-center gap-2"><Shield className="h-3 w-3" /> Security Protocol</h4>
                      <Button type="button" onClick={handlePasswordReset} variant="outline" className="w-full h-11 rounded-xl border-red-500/20 text-red-500 font-black uppercase text-[9px] hover:bg-red-500/10">
                        <KeyRound className="h-3.5 w-3.5 mr-2" /> Dispatch Reset Signal
                      </Button>
                      <p className="text-[8px] text-slate-500 uppercase tracking-widest text-center italic">Send password recovery instructions to member.</p>
                    </div>
                  )}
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
              <Button type="submit" className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                Authorize Sync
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
