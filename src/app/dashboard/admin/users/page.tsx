"use client";

import React, { useState, useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { 
  Search, 
  Trash2, 
  Loader2, 
  FileText, 
  Users, 
  ShieldCheck,
  Zap,
  Clock,
  MapPin,
  Flame,
  Target,
  Sparkles,
  Shield,
  Crown,
  Globe,
  X,
  Activity,
  User,
  Home,
  CheckCircle2,
  Mail,
  Phone,
  Briefcase,
  Scale,
  Verified,
  Banknote,
  TrendingUp,
  Award,
  Edit3,
  Droplets,
  Heart,
  UserPlus,
  Plus,
  Save,
  Check,
  Anchor,
  Bird,
  ChevronDown,
  Navigation,
  DollarSign,
  MessageSquare,
  Send,
  ShieldAlert,
  Key,
  Lock,
  Unlock,
  AlertTriangle
} from "lucide-react";
import { useUser, useFirestore, useCollection, useAuth } from "@/firebase";
import { collection, doc, query, orderBy, where, getDocs, updateDoc, serverTimestamp, deleteDoc, getDoc, setDoc, addDoc } from "firebase/firestore";
import { sendPasswordResetEmail } from "firebase/auth";
import { updateDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";
import { useMemoFirebase } from "@/firebase/provider";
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
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com", "growinginfaithglobalchurch@gmail.com", "norahtryson0@gmail.com"];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null, roleId?: string) => {
  if (roleId === "High Command" || roleId === "Admin") return true;
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

const COUNTRIES = ["Malawi", "South Africa", "Nigeria", "Kenya", "Ghana", "USA", "United Kingdom", "Canada", "Australia", "India", "Brazil", "Germany", "France", "Zambia", "Zimbabwe", "Tanzania", "Botswana", "Namibia", "Others"].sort();

const MARITAL_STATUS = ["SINGLE", "MARRIED", "DIVORCED", "WIDOWED"];
const INTEREST_AREAS = [
  "Worship & Music Ministry", "Prayer & Intercession Ministry", "Evangelism & Missions", "Children's Ministry",
  "Youth & Teen Ministry", "Men's Ministry", "Women's Ministry", "Singles Ministry", "Marriage & Family Ministry",
  "Hospitality Ministry", "Protocol & Guest Relations", "Media & Communications", "Photography & Videography",
  "Information Technology (IT)", "Administration", "Leadership Development", "Community Outreach", "Royal Life TV",
  "Growing In Faith Global Bible Institute"
];
const SKILLS_AREAS = [
  "Teaching", "Leadership", "Administration", "Counseling", "Graphic Design", "Information Technology",
  "Writing & Publishing", "Public Speaking", "Accounting & Finance", "Event Management", "Music",
  "Media Production", "Business Development", "Healthcare", "Legal Services"
];

const formatDate = (date: any) => {
  if (!date) return "Synchronizing...";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Recently";
    return d.toLocaleDateString('en-GB', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
  } catch (e) {
    return "Recently";
  }
};

const GIVING_TYPES = [
  { value: "TITHE", label: "TITHE" },
  { value: "OFFERING", label: "OFFERING" },
  { value: "SEED", label: "SEED" },
  { value: "PARTNERSHIP", label: "PARTNERSHIP" },
  { value: "MEMBERSHIP", label: "MEMBERSHIP FEE" },
  { value: "VERIFICATION", label: "VERIFICATION" }
];

function MemberGiftsList({ userId }: { userId: string }) {
  const firestore = useFirestore();
  const txQuery = useMemoFirebase(() => query(collection(firestore, "transactions"), where("userId", "==", userId), orderBy("createdAt", "desc")), [firestore, userId]);
  const { data: transactions, isLoading } = useCollection(txQuery);

  if (isLoading) return <div className="h-20 animate-pulse bg-slate-50 rounded-xl" />;
  if (!transactions || transactions.length === 0) return <p className="text-[10px] text-slate-400 italic px-2">No financial signal recorded.</p>;

  return (
    <div className="space-y-3">
      {transactions.map((tx: any) => (
        <div key={tx.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between group hover:border-emerald-200 transition-all">
          <div className="flex items-center gap-3 min-w-0">
             <div className="h-9 w-9 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0"><Banknote className="h-4 w-4" /></div>
             <div className="min-w-0">
                <p className="text-[10px] font-black uppercase text-slate-900 truncate">{tx.type.replace('_', ' ')}</p>
                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{formatDate(tx.createdAt)}</p>
             </div>
          </div>
          <p className="text-sm font-black text-emerald-600 italic">K{tx.amount}</p>
        </div>
      ))}
    </div>
  );
}

export default function MemberRegistry() {
  const { user: currentUser } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [isViewingDossier, setIsViewingDossier] = useState(false);
  const [isEditingDossier, setIsEditingDossier] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [isLoggingGiving, setIsLoggingGiving] = useState(false);
  const [isLoggingFollowup, setIsLoggingFollowup] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<any>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [givingForm, setGivingForm] = useState({ amount: "", type: "TITHE", note: "" });
  const [followupNote, setFollowupNote] = useState("");
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  const profilesQuery = useMemoFirebase(() => query(collection(firestore, "profiles")), [firestore]);
  const { data: rawProfiles, isLoading: profilesLoading } = useCollection(profilesQuery);

  const profiles = (rawProfiles || []).sort((a, b) => (a.fullName || "").localeCompare(b.fullName || ""));

  const filteredUsers = (profiles || []).filter(p => 
    (p.fullName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.email || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUpdateDossier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.id || !firestore) return;
    
    const { id, createdAt, updatedAt, ...sanitizedData } = editForm;
    updateDocumentNonBlocking(doc(firestore, "profiles", id), {
      ...sanitizedData,
      title: "Saint", 
      updatedAt: serverTimestamp()
    });
    toast({ title: "Record Synchronized", description: "Citizen dossier has been updated." });
    setIsEditingDossier(false);
    setIsEnrolling(false);
  };

  const handleEnrollNewMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.fullName || !firestore) return;
    
    const newId = `MEMBER-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    setDocumentNonBlocking(doc(firestore, "profiles", newId), {
      ...editForm,
      id: newId,
      title: "Saint",
      roleId: editForm.roleId || "Member",
      status: "Active",
      hubId: editForm.hubId || "Global Network",
      attendanceCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true });
    
    toast({ title: "Citizen Enrolled" });
    setIsEnrolling(false);
    setEditForm({});
  };

  const handleLogGiving = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember || !givingForm.amount || !firestore) return;
    
    addDocumentNonBlocking(collection(firestore, "transactions"), {
      userId: selectedMember.id,
      userName: selectedMember.fullName,
      amount: parseFloat(givingForm.amount),
      type: givingForm.type,
      note: givingForm.note,
      status: "VERIFIED",
      currency: "ZMW",
      recordedBy: currentUser?.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    toast({ title: "Stewardship Logged" });
    setIsLoggingGiving(false);
    setGivingForm({ amount: "", type: "TITHE", note: "" });
  };

  const handleLogFollowup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember || !followupNote.trim()) return;
    
    addDocumentNonBlocking(collection(firestore, "followup_logs"), {
      memberId: selectedMember.id,
      memberName: selectedMember.fullName,
      note: followupNote,
      callerId: currentUser?.uid,
      callerName: currentUser?.displayName || "Admin",
      createdAt: serverTimestamp()
    });
    toast({ title: "Follow-up Archived" });
    setIsLoggingFollowup(false);
    setFollowupNote("");
  };

  const handleDeleteRecord = () => {
    if (!recordToDelete) return;
    deleteDocumentNonBlocking(doc(firestore, "profiles", recordToDelete.id));
    toast({ title: "Signal Terminated" });
    setRecordToDelete(null);
    setIsViewingDossier(false);
  };

  const handleDispatchPasswordReset = async () => {
    if (!selectedMember?.email) {
      toast({ variant: "destructive", title: "Signal Lost", description: "This citizen has no email coordinate recorded." });
      return;
    }

    setIsResettingPassword(true);
    try {
      await sendPasswordResetEmail(auth, selectedMember.email);
      toast({ title: "Recovery Signal Dispatched", description: `A password reset link has been sent to ${selectedMember.email}.` });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Transmission Failed", description: e.message });
    } finally {
      setIsResettingPassword(false);
    }
  };

  if (!currentUser || !checkIsAdmin(currentUser.email)) return <div className="p-20 text-center font-black uppercase text-slate-400 tracking-[0.4em]">Unauthorized Access</div>;

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-20 px-1">
      <header className="space-y-6 px-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[10px]">
              <Users className="h-4 w-4" /> 
              MEMBER REGISTRY
            </div>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">CITIZENSHIP COMMAND</h2>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              onClick={() => { setEditForm({ title: "Saint", countryOfResidence: "Zambia", gender: "male", maritalStatus: "SINGLE", ministryInterests: [], skillsGifts: [] }); setIsEnrolling(true); setIsEditingDossier(true); }}
              className="h-12 px-6 bg-[#0b0e14] text-white hover:bg-black rounded-xl font-black uppercase text-[10px] shadow-xl gap-2"
            >
              <UserPlus className="h-4 w-4 text-primary" />
              Enroll New Citizen
            </Button>
            <div className="flex items-center gap-3 bg-primary/5 px-6 py-3 rounded-2xl border border-primary/10 shrink-0">
              <Users className="h-5 w-5 text-primary" />
              <div className="flex flex-col leading-none">
                <span className="text-lg font-black text-slate-900">{profiles?.length || 0}</span>
                <span className="text-[7px] font-black uppercase text-slate-400 tracking-widest">Total Citizens</span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
          <Input 
            placeholder="Scan signals (Names, Emails)..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white pl-14 text-sm font-bold shadow-sm focus-visible:ring-primary" 
            value={searchTerm} 
            onChange={e => setSearchTerm(e.target.value)} 
          />
        </div>
      </header>

      <div className="px-1">
        <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow>
                  <TableHead className="py-8 pl-12 text-[10px] font-black uppercase tracking-widest">Citizen Identity</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest">Mantle / Role</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest text-right pr-12">HQ Command</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {profilesLoading ? (
                  <TableRow><TableCell colSpan={3} className="h-64 text-center"><Loader2 className="animate-spin mx-auto text-primary opacity-20" /></TableCell></TableRow>
                ) : filteredUsers.length === 0 ? (
                  <TableRow><TableCell colSpan={3} className="h-64 text-center text-slate-400 font-black uppercase text-[10px]">Registry Clear</TableCell></TableRow>
                ) : filteredUsers.map(p => (
                  <TableRow key={p.id} className="hover:bg-slate-50 border-slate-50 transition-colors">
                    <TableCell className="pl-12 py-6">
                      <div className="flex items-center gap-6 min-w-0">
                        <SmartAvatar src={p.photoURL} fallback={p.fullName?.[0]} className="h-14 w-14 rounded-2xl ring-4 ring-slate-50 shrink-0" />
                        <div className="flex flex-col min-w-0">
                          <span 
                            className="font-black italic uppercase text-sm text-slate-900 cursor-pointer hover:text-primary transition-colors truncate max-w-[200px]" 
                            onClick={() => { setSelectedMember(p); setIsViewingDossier(true); }}
                          >
                            {p.fullName ? `Saint ${p.fullName}` : `Recruit ${p.id.substring(0, 8)}`}
                          </span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate">{p.email || 'Awaiting Sync'}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn(
                        "border-none text-[8px] font-black uppercase px-3 py-1 rounded-full shrink-0",
                        p.roleId === 'High Command' ? "bg-accent text-white" : "bg-primary/5 text-primary"
                      )}>
                        {p.roleId || 'Member'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-12">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" className="rounded-xl hover:bg-primary/10 hover:text-primary" onClick={() => { setSelectedMember(p); setIsViewingDossier(true); }}>
                          <FileText className="h-5 w-5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="rounded-xl hover:bg-red-50 text-red-500" onClick={() => setRecordToDelete(p)}>
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* DOSSIER VIEWER */}
      <Dialog open={isViewingDossier} onOpenChange={setIsViewingDossier}>
        <DialogContent className="rounded-[2.5rem] bg-white text-slate-900 p-0 max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
          <DialogHeader className="p-8 md:p-12 bg-[#0b0e14] text-white shrink-0 flex flex-col sm:flex-row items-center gap-8 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-10 opacity-5"><Shield className="h-48 w-48 text-accent" /></div>
             <DialogTitle className="sr-only">Member Dossier: Saint {selectedMember?.fullName}</DialogTitle>
             <SmartAvatar src={selectedMember?.photoURL} fallback={selectedMember?.fullName?.[0]} className="h-32 w-32 rounded-[2.5rem] border-4 border-white/10 relative z-10 shadow-2xl shrink-0" />
             <div className="relative z-10 space-y-4 text-center sm:text-left min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                  <Badge className="bg-primary text-accent border-none font-black text-[9px] uppercase tracking-widest px-4 py-1">{selectedMember?.roleId || 'Citizen'}</Badge>
                  {selectedMember?.isVerified && <Badge className="bg-blue-500 text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1 flex items-center gap-1.5"><ShieldCheck className="h-3 w-3" /> VERIFIED</Badge>}
                </div>
                <h2 className="text-3xl md:text-5xl font-black uppercase italic leading-none tracking-tighter truncate">Saint {selectedMember?.fullName}</h2>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-2">
                   <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary shrink-0" /> {selectedMember?.city}, {selectedMember?.countryOfResidence}</span>
                   <span className="flex items-center gap-2"><Users className="h-4 w-4 text-primary shrink-0" /> {selectedMember?.tribe || 'All'} Tribe</span>
                   <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary shrink-0" /> Joined {formatDate(selectedMember?.createdAt)}</span>
                </div>
             </div>
             <div className="relative z-10 shrink-0 flex flex-col gap-2">
                <Button onClick={() => { setEditForm({...selectedMember}); setIsEditingDossier(true); setIsEnrolling(false); setIsViewingDossier(false); }} className="bg-white text-black font-black uppercase text-[10px] h-12 px-8 rounded-xl shadow-xl hover:bg-slate-100">
                  <Edit3 className="h-4 w-4 mr-2" /> Adjust Dossier
                </Button>
                <div className="flex gap-2">
                  <Button onClick={() => setIsLoggingGiving(true)} variant="outline" className="flex-1 h-12 border-white/20 text-white hover:bg-white/10 rounded-xl font-black uppercase text-[10px] gap-2">
                    <Banknote className="h-4 w-4 text-primary" /> Log Giving
                  </Button>
                  <Button onClick={() => setIsLoggingFollowup(true)} variant="outline" className="flex-1 h-12 border-white/20 text-white hover:bg-white/10 rounded-xl font-black uppercase text-[10px] gap-2">
                    <MessageSquare className="h-4 w-4 text-primary" /> Follow-up
                  </Button>
                </div>
             </div>
          </DialogHeader>
          
          <Tabs defaultValue="info" className="flex-1 flex flex-col overflow-hidden">
            <div className="bg-slate-50 p-1 shrink-0 border-b border-slate-100">
              <TabsList className="bg-transparent w-full h-12 grid grid-cols-3 md:w-fit md:flex">
                <TabsTrigger value="info" className="rounded-lg font-black uppercase text-[9px]">Dossier Info</TabsTrigger>
                <TabsTrigger value="performance" className="rounded-lg font-black uppercase text-[9px]">Performance</TabsTrigger>
                <TabsTrigger value="security" className="rounded-lg font-black uppercase text-[9px]">Security & Access</TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-hidden">
              <ScrollArea className="h-full">
                <div className="p-6 md:p-12">
                  <TabsContent value="info" className="m-0 space-y-12 animate-fade-in">
                     <section className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="space-y-6">
                          <h4 className="text-xl font-black uppercase italic border-b border-slate-100 pb-3 flex items-center gap-3 text-slate-900"><User className="h-6 w-6 text-primary" /> Section A: Personal</h4>
                          <div className="space-y-5">
                             <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Legal Identity</span><p className="text-sm font-bold uppercase">Saint {selectedMember?.fullName}</p></div>
                             <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Passport / ID</span><p className="text-sm font-bold text-primary">{selectedMember?.idNumber || 'N/A'}</p></div>
                             <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Profession</span><p className="text-sm font-medium uppercase">{selectedMember?.occupation} @ {selectedMember?.employer || 'N/A'}</p></div>
                             <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Contact Signal</span><p className="text-sm font-bold">{selectedMember?.mobileNumber || selectedMember?.phoneNumber}</p><p className="text-xs text-primary font-bold">{selectedMember?.email}</p></div>
                          </div>
                        </div>
                        <div className="space-y-6">
                          <h4 className="text-xl font-black uppercase italic border-b border-slate-100 pb-3 flex items-center gap-3 text-slate-900"><Flame className="h-6 w-6 text-red-500" /> Section C: Spiritual</h4>
                          <div className="space-y-5">
                             <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Salvation Frequency</span><p className="text-sm font-black text-emerald-600 italic">{selectedMember?.salvationDate || 'N/A'}</p></div>
                             <div className="flex flex-wrap gap-3">
                                <Badge variant="outline" className={cn("px-4 py-1.5 rounded-full text-[9px] font-black uppercase shrink-0", selectedMember?.waterBaptized ? "border-emerald-500 text-emerald-600 bg-emerald-50" : "opacity-30")}>Water: {selectedMember?.waterBaptized ? 'YES' : 'NO'}</Badge>
                                <Badge variant="outline" className={cn("px-4 py-1.5 rounded-full text-[9px] font-black uppercase shrink-0", selectedMember?.spiritBaptized ? "border-amber-500 text-amber-600 bg-amber-50" : "opacity-30")}>Spirit: {selectedMember?.spiritBaptized ? 'YES' : 'NO'}</Badge>
                             </div>
                             <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Membership Reason</span><p className="text-xs text-slate-500 italic leading-relaxed">"{selectedMember?.membershipReason || 'N/A'}"</p></div>
                          </div>
                        </div>
                     </section>

                     <section className="space-y-6">
                        <h4 className="text-xl font-black uppercase italic flex items-center gap-3 text-slate-900"><Home className="h-6 w-6 text-primary" /> Section B: Family Grid</h4>
                        <div className="p-8 bg-white rounded-[3rem] border border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-8 shadow-sm">
                           <div className="space-y-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Marital Status</span><p className="text-sm font-bold uppercase italic text-slate-900">{selectedMember?.maritalStatus}</p></div>
                           <div className="space-y-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Spouse Name</span><p className="text-sm font-medium text-slate-900">{selectedMember?.spouseName || 'N/A'}</p></div>
                           <div className="space-y-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Children</span><p className="text-sm font-black text-slate-900">{selectedMember?.childrenCount || 0} Members</p></div>
                           <div className="space-y-1 md:col-span-2"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Children Details</span><p className="text-xs text-slate-500 italic">{selectedMember?.childrenDetails || 'None listed'}</p></div>
                        </div>
                     </section>
                  </TabsContent>

                  <TabsContent value="performance" className="m-0 space-y-12 animate-fade-in">
                     <section className="space-y-6">
                        <h4 className="text-xl font-black uppercase italic flex items-center gap-3 text-slate-900"><Activity className="h-6 w-6 text-accent" /> Grid Performance</h4>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                           <div className="p-6 bg-white rounded-[2rem] border border-slate-100 text-center shadow-sm">
                              <span className="text-[9px] font-black text-slate-400 uppercase block mb-1">Attendance</span>
                              <p className="text-3xl font-black italic">{selectedMember?.attendanceCount || 0}</p>
                           </div>
                           <div className="p-6 bg-white rounded-[2rem] border border-slate-100 text-center shadow-sm">
                              <span className="text-[9px] font-black text-slate-400 uppercase block mb-1">Devotions</span>
                              <p className="text-3xl font-black italic">{selectedMember?.completedDevotionsCount || 0}</p>
                           </div>
                        </div>
                     </section>

                     <section className="space-y-6">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xl font-black uppercase italic flex items-center gap-3 text-slate-900"><Banknote className="h-6 w-6 text-emerald-500" /> Citizenship Givers</h4>
                          <Button onClick={() => setIsLoggingGiving(true)} size="sm" className="h-9 px-4 rounded-xl bg-[#0b0e14] text-white font-black uppercase text-[8px] gap-2">
                            <Plus className="h-3 w-3" /> Log Stewardship
                          </Button>
                        </div>
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 md:p-8 shadow-sm">
                          <MemberGiftsList userId={selectedMember?.id} />
                        </div>
                     </section>
                  </TabsContent>

                  <TabsContent value="security" className="m-0 space-y-10 animate-fade-in">
                    <section className="space-y-8">
                       <h4 className="text-xl font-black uppercase italic flex items-center gap-3 border-b border-slate-100 pb-4 text-slate-900">
                         <ShieldAlert className="h-6 w-6 text-red-600" /> Administrative Controls
                       </h4>
                       
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <Card className="rounded-[2rem] border-none bg-slate-50 p-8 space-y-6 shadow-sm">
                           <div className="flex items-center gap-4">
                              <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg">
                                <Key className="h-6 w-6" />
                              </div>
                              <div className="space-y-0.5">
                                 <h5 className="font-black uppercase italic text-sm">Credential Reset</h5>
                                 <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">forgotten password protocol</p>
                              </div>
                           </div>
                           <p className="text-xs text-slate-500 leading-relaxed italic">
                             "Dispatch an authoritative recovery signal to the citizen's registered email coordinate. This allows them to securely establish a new password."
                           </p>
                           <Button 
                             onClick={handleDispatchPasswordReset}
                             disabled={isResettingPassword}
                             className="w-full h-12 bg-[#0b0e14] text-white rounded-xl font-black uppercase text-[9px] shadow-lg"
                           >
                             {isResettingPassword ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2 text-primary" />}
                             Dispatch Reset Link
                           </Button>
                         </Card>

                         <Card className="rounded-[2rem] border-none bg-red-50 p-8 space-y-6 shadow-sm border border-red-100">
                           <div className="flex items-center gap-4">
                              <div className="h-12 w-12 rounded-2xl bg-red-600 flex items-center justify-center text-white shadow-lg">
                                <Trash2 className="h-6 w-6" />
                              </div>
                              <div className="space-y-0.5">
                                 <h5 className="font-black uppercase italic text-sm text-red-600">Terminate Citizen</h5>
                                 <p className="text-[8px] font-black text-red-400 uppercase tracking-widest">permanent dossier removal</p>
                              </div>
                           </div>
                           <p className="text-xs text-red-600/60 leading-relaxed italic font-medium">
                             "Instantly remove all citizen coordinates from the institutional grid. This action is irreversible and requires High Command confirmation."
                           </p>
                           <Button 
                             variant="destructive"
                             onClick={() => setRecordToDelete(selectedMember)}
                             className="w-full h-12 rounded-xl font-black uppercase text-[9px] shadow-lg"
                           >
                             Terminate Signal
                           </Button>
                         </Card>
                       </div>

                       <div className="bg-amber-50 border border-amber-200 p-8 rounded-[2rem] space-y-4">
                          <div className="flex items-center gap-3 text-amber-600 font-black uppercase italic">
                             <AlertTriangle className="h-5 w-5" />
                             Security Briefing
                          </div>
                          <p className="text-sm text-amber-800 font-medium italic leading-relaxed">
                            "Admins are responsible for verifying the identity of a citizen before performing security overrides. Unauthorized credential changes are logged at Global HQ."
                          </p>
                       </div>
                    </section>
                  </TabsContent>
                </div>
              </ScrollArea>
            </div>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* LOG STEWARDSHIP DIALOG */}
      <Dialog open={isLoggingGiving} onOpenChange={setIsLoggingGiving}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-3xl font-black uppercase italic">Log Stewardship</DialogTitle>
            <DialogDescription className="text-slate-400">Record a manual financial contribution for Saint {selectedMember?.fullName}.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleLogGiving} className="space-y-8 pt-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Amount (ZMW)</Label>
              <div className="relative">
                 <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-primary text-lg">K</span>
                 <Input type="number" step="0.01" required value={givingForm.amount} onChange={e => setGivingForm({...givingForm, amount: e.target.value})} className="h-16 pl-10 text-2xl font-black rounded-2xl bg-white/5 border-white/10 text-white" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Transaction Type</Label>
              <Select value={givingForm.type} onValueChange={v => setGivingForm({...givingForm, type: v})}>
                <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white text-[10px] font-black"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#0b0e14] text-white border-white/10">
                   {GIVING_TYPES.map(t => <SelectItem key={t.value} value={t.value} className="font-bold text-[10px] uppercase">{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Note / Reference</Label>
              <Input value={givingForm.note} onChange={e => setGivingForm({...givingForm, note: e.target.value})} className="bg-white/5 border-white/10 h-12 rounded-xl text-white" placeholder="Manual entry by HQ" />
            </div>
            <Button type="submit" className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
              Authorize Stewardship Entry
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* LOG FOLLOW-UP DIALOG */}
      <Dialog open={isLoggingFollowup} onOpenChange={setIsLoggingFollowup}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-3xl font-black uppercase italic">Dispatch Follow-up</DialogTitle>
            <DialogDescription className="text-slate-400">Record a pastoral care signal for Saint {selectedMember?.fullName}.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleLogFollowup} className="space-y-6 pt-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Follow-up Intelligence</Label>
              <Textarea 
                required 
                placeholder="Log call or visit details..." 
                className="bg-white/5 border-white/10 rounded-2xl min-h-[150px] text-white text-sm p-6"
                value={followupNote}
                onChange={e => setFollowupNote(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
              Archive Follow-up
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* ADMIN ENROLLMENT & DOSSIER EDITOR */}
      <Dialog open={isEditingDossier} onOpenChange={(v) => { if(!v) setIsEditingDossier(false); }}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-0 max-w-5xl h-[92vh] flex flex-col overflow-hidden shadow-2xl">
          <DialogHeader className="p-8 md:p-10 shrink-0 border-b border-white/5 bg-slate-900/50">
             <div className="flex items-center gap-3 mb-2">
               {isEnrolling ? <UserPlus className="h-5 w-5 text-primary" /> : <Edit3 className="h-5 w-5 text-primary" />}
               <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">{isEnrolling ? 'New Citizen Enrollment' : 'Record Override'}</span>
             </div>
             <DialogTitle className="text-3xl md:text-4xl font-black uppercase italic truncate">{isEnrolling ? 'Enroll New Recruit' : `Adjust: Saint ${editForm.fullName}`}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 p-8 md:p-12">
            <form onSubmit={isEnrolling ? handleEnrollNewMember : handleUpdateDossier} className="space-y-16 pb-20">
              <section className="space-y-10">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4"><User className="h-6 w-6 text-primary" /><h5 className="text-xl font-black uppercase italic">Personal (Section A)</h5></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Title</Label><Select value="Saint" disabled><SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Saint">Saint</SelectItem></SelectContent></Select></div>
                  <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Full Legal Name</Label><Input value={editForm.fullName || ""} onChange={e => setEditForm({...editForm, fullName: e.target.value})} className="bg-white/5 border-white/10 h-11" required /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Preferred Name</Label><Input value={editForm.preferredName || ""} onChange={e => setEditForm({...editForm, preferredName: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Gender</Label><Select value={editForm.gender} onValueChange={v => setEditForm({...editForm, gender: v})}><SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white"><SelectItem value="male">MALE</SelectItem><SelectItem value="female">FEMALE</SelectItem></SelectContent></Select></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Date of Birth</Label><Input type="date" value={editForm.dateOfBirth || ""} onChange={e => setEditForm({...editForm, dateOfBirth: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Mantle Role</Label><Select value={editForm.roleId || "Member"} onValueChange={v => setEditForm({...editForm, roleId: v})}><SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white"><SelectItem value="Member">Member</SelectItem><SelectItem value="Coordinator">Coordinator</SelectItem><SelectItem value="Secretary">Secretary</SelectItem><SelectItem value="Treasurer">Treasurer</SelectItem><SelectItem value="High Command">High Command</SelectItem></SelectContent></Select></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">National ID/Passport</Label><Input value={editForm.idNumber || ""} onChange={e => setEditForm({...editForm, idNumber: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Occupation</Label><Input value={editForm.occupation || ""} onChange={e => setEditForm({...editForm, occupation: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Employer</Label><Input value={editForm.employer || ""} onChange={e => setEditForm({...editForm, employer: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Mobile Number</Label><Input value={editForm.mobileNumber || ""} onChange={e => setEditForm({...editForm, mobileNumber: e.target.value})} className="bg-white/5 border-white/10 h-11" placeholder="+260..." /></div>
                  <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Residential Address</Label><Textarea value={editForm.residentialAddress || ""} onChange={e => setEditForm({...editForm, residentialAddress: e.target.value})} className="bg-white/5 border-white/10" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">City</Label><Input value={editForm.city || ""} onChange={e => setEditForm({...editForm, city: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Country of Residence</Label><Select value={editForm.countryOfResidence || "Zambia"} onValueChange={v => setEditForm({...editForm, countryOfResidence: v})}><SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white h-60 overflow-y-auto">{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
                </div>
              </section>

              <section className="space-y-10">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4"><Home className="h-6 w-6 text-primary" /><h5 className="text-xl font-black uppercase italic">Family (Section B)</h5></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Marital Status</Label><Select value={editForm.maritalStatus || "SINGLE"} onValueChange={v => setEditForm({...editForm, maritalStatus: v})}><SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white">{MARITAL_STATUS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Spouse Name</Label><Input value={editForm.spouseName || ""} onChange={e => setEditForm({...editForm, spouseName: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Wedding Anniversary</Label><Input type="date" value={editForm.weddingAnniversary || ""} onChange={e => setEditForm({...editForm, weddingAnniversary: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Children Count</Label><Input type="number" value={editForm.childrenCount || "0"} onChange={e => setEditForm({...editForm, childrenCount: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                </div>
              </section>

              <section className="space-y-10">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4"><Flame className="h-6 w-6 text-red-500" /><h5 className="text-xl font-black uppercase italic">Spiritual (Section C)</h5></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Salvation Date</Label><Input type="date" value={editForm.salvationDate || ""} onChange={e => setEditForm({...editForm, salvationDate: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                   <div className="grid grid-cols-2 gap-4 pt-4">
                      <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10"><Label className="text-[10px] font-black uppercase">Water Baptized?</Label><Switch checked={editForm.waterBaptized} onCheckedChange={v => setEditForm({...editForm, waterBaptized: v})} /></div>
                      <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10"><Label className="text-[10px] font-black uppercase">Holy Spirit?</Label><Switch checked={editForm.spiritBaptized} onCheckedChange={v => setEditForm({...editForm, spiritBaptized: v})} /></div>
                   </div>
                   <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Membership Reason</Label><Textarea value={editForm.membershipReason || ""} onChange={e => setEditForm({...editForm, membershipReason: e.target.value})} className="bg-white/5 border-white/10" /></div>
                </div>
              </section>

              <section className="space-y-10">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4"><Sparkles className="h-6 w-6 text-accent" /><h5 className="text-xl font-black uppercase italic">Gifting (Section D & E)</h5></div>
                <div className="space-y-4">
                   <Label className="text-[10px] font-black uppercase text-slate-500">Ministry Interests</Label>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {INTEREST_AREAS.map(area => (
                        <div key={area} className="flex items-center space-x-3 p-3 rounded-xl bg-white/5 border border-white/10">
                          <Checkbox id={`enroll-interest-${area}`} checked={(editForm.ministryInterests || []).includes(area)} onCheckedChange={(checked) => {
                            const next = checked ? [...(editForm.ministryInterests || []), area] : (editForm.ministryInterests || []).filter((x: string) => x !== area);
                            setEditForm({...editForm, ministryInterests: next});
                          }} />
                          <Label htmlFor={`enroll-interest-${area}`} className="text-[9px] font-bold uppercase cursor-pointer text-slate-400">{area}</Label>
                        </div>
                      ))}
                   </div>
                </div>
              </section>

              <div className="pt-10 border-t border-white/5">
                <Button type="submit" className="w-full h-16 bg-white text-black font-black uppercase italic text-sm rounded-full shadow-2xl transition-all hover:scale-[1.02]">
                  {isEnrolling ? "Authorize New Enrollment" : "Authorize Record Overwrite"}
                </Button>
              </div>
            </form>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!recordToDelete} onOpenChange={() => setRecordToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6">
              <Trash2 className="h-8 w-8 text-red-500" />
            </div>
            <AlertDialogTitle className="text-2xl font-black uppercase italic text-center leading-none">Terminate Citizen Record?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-center pt-4 italic">
              "This action will permanently remove <strong>Saint {recordToDelete?.fullName}</strong> from the institutional registry. This coordination is irreversible."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-white/5 border-none rounded-full text-slate-400">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteRecord} className="bg-red-600 hover:bg-red-700 text-white rounded-full text-[10px] font-black uppercase">
               Confirm Deletion
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
