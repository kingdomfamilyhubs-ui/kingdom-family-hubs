"use client";

import React, { useState, useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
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
  AlertTriangle,
  Database,
  ImageIcon,
  MessageCircle,
  GraduationCap
} from "lucide-react";
import { useUser, useFirestore, useCollection, useAuth, useDoc } from "@/firebase";
import { collection, doc, query, orderBy, where, getDocs, updateDoc, serverTimestamp, deleteDoc, getDoc, setDoc, addDoc, writeBatch } from "firebase/firestore";
import { updateDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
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
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminUpdateUserPasswordAction, adminCreateCitizenAuthAction } from "@/app/actions/admin-auth";
import { AutoTranslate } from "@/components/auto-translate";
import { getConversationId } from "@/lib/chat";
import { useRouter } from "next/navigation";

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
const MARITAL_STATUS = ["SINGLE", "MARRIED", "ENGAGED", "DIVORCED", "SEPARATED", "WIDOWED"];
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

function MemberGiftsList({ userId }: { userId: string }) {
  const firestore = useFirestore();
  const txQuery = useMemoFirebase(() => {
    if (!firestore || !userId) return null;
    return query(collection(firestore, "transactions"), where("userId", "==", userId), orderBy("createdAt", "desc"));
  }, [firestore, userId]);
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
                <p className="text-[10px] font-black uppercase text-slate-900 truncate">{tx.type?.replace('_', ' ')}</p>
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
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [isViewingDossier, setIsViewingDossier] = useState(false);
  const [isEditingDossier, setIsEditingDossier] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<any>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [manualPassword, setManualPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const profileRef = useMemoFirebase(() => user && firestore ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  const profilesQuery = useMemoFirebase(() => firestore ? query(collection(firestore, "profiles")) : null, [firestore]);
  const { data: rawProfiles, isLoading: profilesLoading } = useCollection(profilesQuery);

  const sortedProfiles = React.useMemo(() => {
    return (rawProfiles || []).sort((a, b) => (a.fullName || "").localeCompare(b.fullName || ""));
  }, [rawProfiles]);

  const filteredUsers = sortedProfiles.filter(p => 
    (p.fullName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.email || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUpdateDossier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.id || !firestore) return;
    
    const { id, createdAt, updatedAt, ...sanitizedData } = editForm;
    updateDocumentNonBlocking(doc(firestore, "profiles", id), {
      ...sanitizedData,
      updatedAt: serverTimestamp()
    });
    toast({ title: "Record Synchronized", description: "Citizen dossier has been updated." });
    setIsEditingDossier(false);
  };

  const handleEnrollNewMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.fullName || !editForm.email || !editForm.password || !firestore) return;
    
    setSubmittingAuth(true);
    try {
      const authResult = await adminCreateCitizenAuthAction(editForm.email, editForm.password, editForm.fullName);
      if (!authResult.success) throw new Error(authResult.error);

      const newId = authResult.uid || `MEMBER-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
      const { password, ...sanitizedData } = editForm;

      setDocumentNonBlocking(doc(firestore, "profiles", newId), {
        ...sanitizedData,
        id: newId,
        roleId: editForm.roleId || "Member",
        status: "Active",
        hubId: editForm.hubId || "Global Network",
        attendanceCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      
      toast({ title: "Citizen Enrolled", description: "Identity established in grid." });
      setIsEnrolling(false);
      setEditForm({});
    } catch (err: any) {
      toast({ variant: "destructive", title: "Enrollment Failed", description: err.message });
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleBootstrapGrid = async () => {
    if (!firestore) return;
    setSubmittingAuth(true);
    try {
      const foundationalRecruits = [
        { name: "Apostle Joseph Tryson", email: "kingdomfamilyhubs@gmail.com", role: "High Command", tribe: "Lions", office: "APOSTLE" },
        { name: "Prophetess Norah Tryson", email: "norahtryson0@gmail.com", role: "High Command", tribe: "Eagles", office: "PROPHET" },
        { name: "Coordinator Sarah Mwale", email: "sarah@hub.net", role: "Coordinator", tribe: "Authorities", office: "EVANGELIST" },
        { name: "Deacon John Phiri", email: "john@hub.net", role: "Treasurer", tribe: "Lions", office: "PASTOR" },
        { name: "Teacher Mary Banda", email: "mary@hub.net", role: "Secretary", tribe: "All Tribes", office: "TEACHER" }
      ];

      for (const recruit of foundationalRecruits) {
        const authResult = await adminCreateCitizenAuthAction(recruit.email, "Kingdom123!", recruit.name);
        const uid = authResult.uid || `BOOT-${Math.random().toString(36).substring(7).toUpperCase()}`;
        
        setDocumentNonBlocking(doc(firestore, "profiles", uid), {
          id: uid,
          fullName: recruit.name,
          email: recruit.email,
          roleId: recruit.role,
          tribe: recruit.tribe,
          occupation: recruit.office,
          status: "Active",
          hubId: "Global Network",
          city: "Lusaka",
          countryOfResidence: "Zambia",
          isVerified: true,
          attendanceCount: 12,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }, { merge: true });
      }

      toast({ title: "Grid Seeded", description: "Foundational personnel successfully enrolled." });
    } catch (e) {
      toast({ variant: "destructive", title: "Bootstrap Failed" });
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleMessageMember = (targetId: string) => {
    if (!user) return;
    const convoId = getConversationId(user.uid, targetId);
    router.push(`/dashboard/communications/chat/${convoId}`);
  };

  const handleManualPasswordChange = async () => {
    if (!selectedMember?.id || !manualPassword.trim()) return;
    setIsUpdatingPassword(true);
    try {
      const result = await adminUpdateUserPasswordAction(selectedMember.id, manualPassword);
      if (result.success) {
        toast({ title: "Mantle Updated", description: "Access coordinate updated in grid." });
        setManualPassword("");
      } else {
        throw new Error(result.error);
      }
    } catch (e: any) {
      toast({ variant: "destructive", title: "Override Failed", description: e.message });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleDeleteRecord = () => {
    if (!recordToDelete || !firestore) return;
    deleteDocumentNonBlocking(doc(firestore, "profiles", recordToDelete.id));
    toast({ title: "Signal Terminated" });
    setRecordToDelete(null);
    setIsViewingDossier(false);
  };

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber, profile?.roleId);
  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400 tracking-[0.4em]">Unauthorized Access</div>;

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
          <div className="flex items-center gap-3 flex-wrap">
            <Button 
              onClick={handleBootstrapGrid}
              disabled={submittingAuth}
              variant="outline"
              className="h-12 px-6 border-primary text-primary hover:bg-primary hover:text-white rounded-xl font-black uppercase text-[10px] shadow-xl gap-2"
            >
              {submittingAuth ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
              Bootstrap Grid
            </Button>
            <Button 
              onClick={() => { setEditForm({ title: "Saint", countryOfResidence: "Zambia", gender: "male", maritalStatus: "SINGLE", ministryInterests: [], skillsGifts: [] }); setIsEnrolling(true); setIsEditingDossier(true); }}
              className="h-12 px-6 bg-[#0b0e14] text-white hover:bg-black rounded-xl font-black uppercase text-[10px] shadow-xl gap-2"
            >
              <UserPlus className="h-4 w-4 text-primary" />
              Enroll Citizen
            </Button>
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
                            Saint {p.fullName || `Recruit ${p.id.substring(0, 5)}`}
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
                        {p.roleId === "High Command" ? "Admin" : (p.roleId || 'Member')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-12">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" className="rounded-xl hover:bg-primary/10 hover:text-primary" onClick={() => handleMessageMember(p.id)}>
                          <MessageSquare className="h-5 w-5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="rounded-xl hover:bg-primary/10 hover:text-primary" onClick={() => { setSelectedMember(p); setIsViewingDossier(true); }}>
                          <FileText className="h-5 w-5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="rounded-xl hover:bg-red-50 text-red-600" onClick={() => setRecordToDelete(p)}>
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

      <Dialog open={isViewingDossier} onOpenChange={setIsViewingDossier}>
        <DialogContent className="rounded-[2.5rem] bg-white text-slate-900 p-0 max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
          <DialogHeader className="p-8 md:p-12 bg-[#0b0e14] text-white shrink-0 flex flex-col sm:flex-row items-center gap-8 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-10 opacity-5"><Shield className="h-48 w-48 text-accent" /></div>
             <SmartAvatar src={selectedMember?.photoURL} fallback={selectedMember?.fullName?.[0]} className="h-32 w-32 rounded-[2.5rem] border-4 border-white/10 relative z-10 shadow-2xl shrink-0" />
             <div className="relative z-10 space-y-4 text-center sm:text-left min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                  <Badge className="bg-primary text-accent border-none font-black text-[9px] uppercase tracking-widest px-4 py-1">
                    {selectedMember?.roleId === "High Command" ? "Admin" : (selectedMember?.roleId || 'Citizen')}
                  </Badge>
                  {selectedMember?.isVerified && <Badge className="bg-blue-500 text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1 flex items-center gap-1.5"><ShieldCheck className="h-3 w-3" /> VERIFIED</Badge>}
                </div>
                <DialogTitle className="text-3xl md:text-5xl font-black uppercase italic leading-none tracking-tighter truncate">
                  Saint {selectedMember?.fullName}
                </DialogTitle>
                <DialogDescription className="text-slate-500 font-bold uppercase text-[9px] tracking-widest">Citizen Dossier Terminal</DialogDescription>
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
                <Button onClick={() => handleMessageMember(selectedMember.id)} variant="outline" className="h-12 border-white/20 text-white hover:bg-white/10 rounded-xl font-black uppercase text-[10px] gap-2">
                  <MessageSquare className="h-4 w-4 text-primary" /> Message Member
                </Button>
             </div>
          </DialogHeader>
          
          <Tabs defaultValue="info" className="flex-1 flex flex-col overflow-hidden">
            <div className="bg-slate-50 p-1 shrink-0 border-b border-slate-100">
              <TabsList className="bg-transparent w-full h-12 grid grid-cols-4 md:w-fit md:flex">
                <TabsTrigger value="info" className="rounded-lg font-black uppercase text-[9px]">Dossier Info</TabsTrigger>
                <TabsTrigger value="spiritual" className="rounded-lg font-black uppercase text-[9px]">Spiritual Stand</TabsTrigger>
                <TabsTrigger value="stewardship" className="rounded-lg font-black uppercase text-[9px]">Stewardship</TabsTrigger>
                <TabsTrigger value="security" className="rounded-lg font-black uppercase text-[9px]">Security</TabsTrigger>
              </TabsList>
            </div>
            <ScrollArea className="flex-1 p-6 md:p-12">
              <TabsContent value="info" className="m-0 space-y-12 animate-fade-in">
                 <section className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-6">
                      <h4 className="text-xl font-black uppercase italic border-b border-slate-100 pb-3 flex items-center gap-3 text-slate-900"><User className="h-6 w-6 text-primary" /> Section A: Personal</h4>
                      <div className="space-y-5">
                         <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Profession</span><p className="text-sm font-medium uppercase">{selectedMember?.occupation || 'N/A'}</p></div>
                         <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Employer</span><p className="text-sm font-medium uppercase">{selectedMember?.employer || 'N/A'}</p></div>
                         <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Contact Signal</span><p className="text-sm font-bold">{selectedMember?.phoneNumber || selectedMember?.mobileNumber}</p><p className="text-xs text-primary font-bold">{selectedMember?.email}</p></div>
                         <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Address</span><p className="text-sm font-medium">{selectedMember?.residentialAddress || selectedMember?.street}, {selectedMember?.city}</p></div>
                         <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Academic Status</span><p className="text-sm font-medium uppercase">{selectedMember?.isStudent ? `STUDENT @ ${selectedMember?.schoolName}` : 'NON-STUDENT'}</p></div>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <h4 className="text-xl font-black uppercase italic border-b border-slate-100 pb-3 flex items-center gap-3 text-slate-900"><Home className="h-6 w-6 text-primary" /> Section B: Family</h4>
                      <div className="space-y-5">
                         <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Marital Status</span><p className="text-sm font-bold uppercase">{selectedMember?.maritalStatus || 'SINGLE'}</p></div>
                         {(selectedMember?.maritalStatus !== 'SINGLE' && selectedMember?.partnerName) && <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Partner/Spouse</span><p className="text-sm font-medium">{selectedMember.partnerName}</p></div>}
                         {(selectedMember?.maritalStatus === 'DIVORCED' || selectedMember?.maritalStatus === 'SEPARATED') && <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Separation Coordinate</span><p className="text-sm font-medium">{selectedMember.separationDate || 'N/A'}</p></div>}
                         <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Children</span><p className="text-sm font-black">{selectedMember?.childrenCount || 0} Members</p></div>
                      </div>
                    </div>
                 </section>
              </TabsContent>

              <TabsContent value="spiritual" className="m-0 space-y-12 animate-fade-in">
                 <section className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-6">
                      <h4 className="text-xl font-black uppercase italic border-b border-slate-100 pb-3 flex items-center gap-3 text-slate-900"><Flame className="h-6 w-6 text-red-500" /> Section C: Spiritual</h4>
                      <div className="space-y-5">
                         <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Salvation Frequency</span><p className="text-sm font-black text-emerald-600 italic">{selectedMember?.salvationDate || 'N/A'}</p></div>
                         <div className="flex flex-wrap gap-3">
                            <Badge variant="outline" className={cn("px-4 py-1.5 rounded-full text-[9px] font-black uppercase shrink-0", selectedMember?.waterBaptized ? "border-emerald-500 text-emerald-600 bg-emerald-50" : "opacity-30")}>Water: {selectedMember?.waterBaptized ? 'YES' : 'NO'}</Badge>
                            <Badge variant="outline" className={cn("px-4 py-1.5 rounded-full text-[9px] font-black uppercase shrink-0", selectedMember?.spiritBaptized ? "border-amber-500 text-amber-600 bg-amber-50" : "opacity-30")}>Spirit: {selectedMember?.spiritBaptized ? 'YES' : 'NO'}</Badge>
                         </div>
                         <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Hub Engagement</span><p className="text-sm font-medium uppercase">{selectedMember?.attendsCellGroup ? `CELL: ${selectedMember?.cellGroupName}` : 'NO CELL ALIGNMENT'}</p></div>
                         <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Historical Anchor</span><p className="text-xs text-slate-500 italic">"{selectedMember?.previousChurchName || 'No previous affiliation recorded.'}"</p></div>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <h4 className="text-xl font-black uppercase italic border-b border-slate-100 pb-3 flex items-center gap-3 text-slate-900"><Sparkles className="h-6 w-6 text-accent" /> Section D/E: Gifting</h4>
                      <div className="space-y-5">
                         <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Ministry Interests</span>
                           <div className="flex flex-wrap gap-1 mt-2">
                             {selectedMember?.ministryInterests?.map((i: string) => <Badge key={i} className="bg-primary/5 text-primary text-[7px] border-none">{i}</Badge>)}
                           </div>
                         </div>
                         <div className="flex flex-col gap-1"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Skills & Gifts</span>
                           <div className="flex flex-wrap gap-1 mt-2">
                             {selectedMember?.skillsGifts?.map((s: string) => <Badge key={s} className="bg-accent/5 text-accent text-[7px] border-none">{s}</Badge>)}
                           </div>
                         </div>
                         <div className="flex flex-col gap-1 mt-4"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Prophetic Notes</span><p className="text-xs text-slate-500 italic leading-relaxed">"{selectedMember?.spiritualInfo || 'No spiritual briefings recorded.'}"</p></div>
                      </div>
                    </div>
                 </section>
              </TabsContent>

              <TabsContent value="stewardship" className="m-0 space-y-8 animate-fade-in">
                 <h4 className="text-xl font-black uppercase italic flex items-center gap-3 border-b border-slate-100 pb-4 text-slate-900"><Banknote className="h-6 w-6 text-emerald-500" /> Giving Log</h4>
                 <MemberGiftsList userId={selectedMember?.id} />
              </TabsContent>

              <TabsContent value="security" className="m-0 space-y-8 animate-fade-in">
                 <h4 className="text-xl font-black uppercase italic flex items-center gap-3 border-b border-slate-100 pb-4 text-slate-900"><ShieldAlert className="h-6 w-6 text-red-600" /> Administrative Controls</h4>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <Card className="rounded-[2rem] border-none bg-slate-50 p-8 space-y-6 shadow-sm">
                      <div className="flex items-center gap-4">
                         <div className="h-12 w-12 rounded-2xl bg-accent flex items-center justify-center text-white shadow-lg"><Key className="h-6 w-6" /></div>
                         <div className="space-y-0.5"><h5 className="font-black uppercase italic text-sm">Direct Override</h5><p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">manual password sync</p></div>
                      </div>
                      <div className="space-y-4">
                         <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">New Password Coordinate</Label><Input type="password" value={manualPassword} onChange={e => setManualPassword(e.target.value)} className="h-11 bg-white" placeholder="Enter secure string..." /></div>
                         <Button onClick={handleManualPasswordChange} disabled={isUpdatingPassword || !manualPassword.trim()} className="w-full h-12 bg-[#0b0e14] text-white rounded-xl font-black uppercase text-[9px] shadow-lg gap-2">
                           {isUpdatingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4 text-primary" />} Authorize Override
                         </Button>
                      </div>
                   </Card>
                   <Card className="rounded-[2rem] border-none bg-red-50 p-8 space-y-6 shadow-sm border border-red-100">
                     <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-red-600 flex items-center justify-center text-white shadow-lg"><Trash2 className="h-6 w-6" /></div>
                        <div className="space-y-0.5"><h5 className="font-black uppercase italic text-sm text-red-600">Terminate Citizen</h5><p className="text-[8px] font-black text-red-400 uppercase tracking-widest">permanent dossier removal</p></div>
                     </div>
                     <p className="text-xs text-red-600/60 leading-relaxed italic font-medium">"Instantly remove all citizen coordinates from the grid. Irreversible."</p>
                     <Button variant="destructive" onClick={() => setRecordToDelete(selectedMember)} className="w-full h-12 rounded-xl font-black uppercase text-[9px] shadow-lg">Terminate Signal</Button>
                   </Card>
                 </div>
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditingDossier} onOpenChange={setIsEditingDossier}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-0 max-w-5xl h-[92vh] flex flex-col overflow-hidden shadow-2xl">
          <DialogHeader className="p-8 md:p-10 shrink-0 border-b border-white/5 bg-slate-900/50">
             <DialogTitle className="text-3xl md:text-4xl font-black uppercase italic">{isEnrolling ? 'Enroll New Recruit' : `Adjust: Saint ${editForm.fullName}`}</DialogTitle>
             <DialogDescription className="text-slate-500 uppercase font-bold text-[9px] tracking-widest">Administrative Command: Record Synchronization</DialogDescription>
          </DialogHeader>
          <ScrollArea className="flex-1 p-8 md:p-12">
            <form onSubmit={isEnrolling ? handleEnrollNewMember : handleUpdateDossier} className="space-y-16 pb-20">
              {isEnrolling && (
                <section className="space-y-10">
                  <div className="flex items-center gap-4 border-b border-white/10 pb-4"><ShieldCheck className="h-6 w-6 text-primary" /><h5 className="text-xl font-black uppercase italic">Access Credentials</h5></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Email Coordinate</Label><Input type="email" value={editForm.email || ""} onChange={e => setEditForm({...editForm, email: e.target.value})} className="bg-white/5 border-white/10 h-11" required /></div>
                    <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Initial Password</Label><Input type="password" value={editForm.password || ""} onChange={e => setEditForm({...editForm, password: e.target.value})} className="bg-white/5 border-white/10 h-11" required /></div>
                    <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Username</Label><Input value={editForm.username || ""} onChange={e => setEditForm({...editForm, username: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  </div>
                </section>
              )}
              
              <section className="space-y-10">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4"><User className="h-6 w-6 text-primary" /><h5 className="text-xl font-black uppercase italic">Section A: Personal Intelligence</h5></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Full Legal Name</Label><Input value={editForm.fullName || ""} onChange={e => setEditForm({...editForm, fullName: e.target.value})} className="bg-white/5 border-white/10 h-11" required /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Preferred Name</Label><Input value={editForm.preferredName || ""} onChange={e => setEditForm({...editForm, preferredName: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Gender</Label><Select value={editForm.gender || "male"} onValueChange={v => setEditForm({...editForm, gender: v})}><SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white"><SelectItem value="male">MALE</SelectItem><SelectItem value="female">FEMALE</SelectItem></SelectContent></Select></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Date of Birth</Label><Input type="date" value={editForm.dateOfBirth || ""} onChange={e => setEditForm({...editForm, dateOfBirth: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">National ID/Passport</Label><Input value={editForm.idNumber || ""} onChange={e => setEditForm({...editForm, idNumber: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Occupation</Label><Input value={editForm.occupation || ""} onChange={e => setEditForm({...editForm, occupation: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Employer</Label><Input value={editForm.employer || ""} onChange={e => setEditForm({...editForm, employer: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="flex items-center space-x-3 p-4 bg-white/5 rounded-xl border border-white/10"><Checkbox id="e-student" checked={editForm.isStudent} onCheckedChange={v => setEditForm({...editForm, isStudent: !!v})} className="border-white" /><Label htmlFor="e-student" className="text-[10px] font-black uppercase">Is Student?</Label></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">School/College Name</Label><Input value={editForm.schoolName || ""} onChange={e => setEditForm({...editForm, schoolName: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Mobile Number</Label><Input value={editForm.mobileNumber || ""} onChange={e => setEditForm({...editForm, mobileNumber: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Mantle Role</Label><Select value={editForm.roleId || "Member"} onValueChange={v => setEditForm({...editForm, roleId: v})}><SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white"><SelectItem value="Member">Member</SelectItem><SelectItem value="Coordinator">Coordinator</SelectItem><SelectItem value="Secretary">Secretary</SelectItem><SelectItem value="Treasurer">Treasurer</SelectItem><SelectItem value="High Command">Admin</SelectItem></SelectContent></Select></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Tribe</Label><Select value={editForm.tribe || "All Tribes"} onValueChange={v => setEditForm({...editForm, tribe: v})}><SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white"><SelectItem value="Eagles">Eagles</SelectItem><SelectItem value="Lions">Lions</SelectItem><SelectItem value="Authorities">Authorities</SelectItem><SelectItem value="All Tribes">All Tribes</SelectItem></SelectContent></Select></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Residence Country</Label><Select value={editForm.countryOfResidence || "Zambia"} onValueChange={v => setEditForm({...editForm, countryOfResidence: v})}><SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white h-60 overflow-y-auto">{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
                  <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Residential Address</Label><Textarea value={editForm.residentialAddress || ""} onChange={e => setEditForm({...editForm, residentialAddress: e.target.value})} className="bg-white/5 border-white/10" /></div>
                </div>
              </section>

              <section className="space-y-10">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4"><Home className="h-6 w-6 text-primary" /><h5 className="text-xl font-black uppercase italic">Section B: Family Grid</h5></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Marital Status</Label><Select value={editForm.maritalStatus || "SINGLE"} onValueChange={v => setEditForm({...editForm, maritalStatus: v})}><SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white">{MARITAL_STATUS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Spouse/Partner Name</Label><Input value={editForm.partnerName || ""} onChange={e => setEditForm({...editForm, partnerName: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Separation Date (if applicable)</Label><Input type="date" value={editForm.separationDate || ""} onChange={e => setEditForm({...editForm, separationDate: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Children Count</Label><Input type="number" min="0" value={editForm.childrenCount || "0"} onChange={e => setEditForm({...editForm, childrenCount: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Children Details</Label><Textarea value={editForm.childrenDetails || ""} onChange={e => setEditForm({...editForm, childrenDetails: e.target.value})} className="bg-white/5 border-white/10" /></div>
                </div>
              </section>

              <section className="space-y-10">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4"><Flame className="h-6 w-6 text-red-500" /><h5 className="text-xl font-black uppercase italic">Section C: Spiritual Standing</h5></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Salvation Date</Label><Input type="date" value={editForm.salvationDate || ""} onChange={e => setEditForm({...editForm, salvationDate: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="flex items-center gap-8">
                    <div className="flex items-center gap-3"><Checkbox id="e-water" checked={editForm.waterBaptized} onCheckedChange={v => setEditForm({...editForm, waterBaptized: !!v})} className="border-white" /><Label htmlFor="e-water" className="text-[10px] font-black uppercase">Water Baptized</Label></div>
                    <div className="flex items-center gap-3"><Checkbox id="e-spirit" checked={editForm.spiritBaptized} onCheckedChange={v => setEditForm({...editForm, spiritBaptized: !!v})} className="border-white" /><Label htmlFor="e-spirit" className="text-[10px] font-black uppercase">Holy Spirit</Label></div>
                  </div>
                  <div className="flex items-center space-x-3 p-4 bg-white/5 rounded-xl border border-white/10"><Checkbox id="e-cell" checked={editForm.attendsCellGroup} onCheckedChange={v => setEditForm({...editForm, attendsCellGroup: !!v})} className="border-white" /><Label htmlFor="e-cell" className="text-[10px] font-black uppercase">Attends Cell?</Label></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Cell Group Name</Label><Input value={editForm.cellGroupName || ""} onChange={e => setEditForm({...editForm, cellGroupName: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="flex items-center space-x-3 p-4 bg-white/5 rounded-xl border border-white/10"><Checkbox id="e-prev" checked={editForm.previousChurchMember} onCheckedChange={v => setEditForm({...editForm, previousChurchMember: !!v})} className="border-white" /><Label htmlFor="e-prev" className="text-[10px] font-black uppercase">Prev Church Member?</Label></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Prev Church Name</Label><Input value={editForm.previousChurchName || ""} onChange={e => setEditForm({...editForm, previousChurchName: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Reason for Joining</Label><Textarea value={editForm.reasonForJoining || ""} onChange={e => setEditForm({...editForm, reasonForJoining: e.target.value})} className="bg-white/5 border-white/10" /></div>
                  <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Spiritual Intelligence Brief</Label><Textarea value={editForm.spiritualInfo || ""} onChange={e => setEditForm({...editForm, spiritualInfo: e.target.value})} className="bg-white/5 border-white/10 h-32" /></div>
                </div>
              </section>

              <section className="space-y-10">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4"><Sparkles className="h-6 w-6 text-accent" /><h5 className="text-xl font-black uppercase italic">Section D/E: Gifting & Expertise</h5></div>
                <div className="space-y-8">
                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Ministry Interests</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {INTEREST_AREAS.map(area => (
                        <div key={area} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                          <Checkbox id={`edit-${area}`} checked={editForm.ministryInterests?.includes(area)} onCheckedChange={checked => {
                            const next = checked ? [...(editForm.ministryInterests || []), area] : (editForm.ministryInterests || []).filter((x: string) => x !== area);
                            setEditForm((p: any) => ({...p, ministryInterests: next}));
                          }} className="border-white" />
                          <Label htmlFor={`edit-${area}`} className="text-[9px] font-bold uppercase truncate">{area}</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Professional Skills</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {SKILLS_AREAS.map(skill => (
                        <div key={skill} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                          <Checkbox id={`edit-skill-${skill}`} checked={editForm.skillsGifts?.includes(skill)} onCheckedChange={checked => {
                            const next = checked ? [...(editForm.skillsGifts || []), skill] : (editForm.skillsGifts || []).filter((x: string) => x !== skill);
                            setEditForm((p: any) => ({...p, skillsGifts: next}));
                          }} className="border-white" />
                          <Label htmlFor={`edit-skill-${skill}`} className="text-[9px] font-bold uppercase truncate">{skill}</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-10">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4"><Scale className="h-6 w-6 text-primary" /><h5 className="text-xl font-black uppercase italic">Section G: Declaration</h5></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Digital Signature</Label><Input value={editForm.declarationSignature || ""} onChange={e => setEditForm({...editForm, declarationSignature: e.target.value})} className="bg-white/5 border-white/10 h-11 font-serif italic text-lg" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Authorization Date</Label><Input type="date" value={editForm.declarationDate || ""} onChange={e => setEditForm({...editForm, declarationDate: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Verification Tier</Label>
                    <Select value={editForm.verificationTier || "MONTHLY"} onValueChange={v => setEditForm({...editForm, verificationTier: v})}><SelectTrigger className="bg-white/5 border-white/10 h-11"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white"><SelectItem value="MONTHLY">MONTHLY</SelectItem><SelectItem value="QUARTERLY">QUARTERLY</SelectItem><SelectItem value="SEMI_ANNUAL">SEMI-ANNUAL</SelectItem><SelectItem value="PERMANENT">PERMANENT</SelectItem></SelectContent></Select>
                  </div>
                  <div className="flex items-center gap-3 md:col-span-2"><Checkbox id="e-verified" checked={editForm.isVerified} onCheckedChange={v => setEditForm({...editForm, isVerified: !!v})} className="border-white" /><Label htmlFor="e-verified" className="text-[10px] font-black uppercase">Verified Citizen Status</Label></div>
                </div>
              </section>

              <Button type="submit" disabled={submittingAuth} className="w-full h-16 bg-white text-black font-black uppercase italic text-sm rounded-full shadow-2xl">
                {submittingAuth ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <ShieldCheck className="h-5 w-5 mr-2" />} {isEnrolling ? "Authorize Enrollment" : "Authorize Overwrite"}
              </Button>
            </form>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!recordToDelete} onOpenChange={() => setRecordToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6"><Trash2 className="h-8 w-8 text-red-500" /></div>
            <AlertDialogTitle className="text-2xl font-black uppercase italic text-center">Terminate Record?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-center pt-4 italic">"This will permanently remove <strong>Saint {recordToDelete?.fullName}</strong> from the grid."</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-8 flex gap-4"><AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1">Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDeleteRecord} className="bg-red-600 rounded-full flex-1">Terminate</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
