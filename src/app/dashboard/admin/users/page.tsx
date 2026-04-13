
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
  DropdownMenuSeparator,
  DropdownMenuLabel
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
  Droplets,
  Zap,
  BookOpen,
  Heart,
  Send,
  Edit3,
  Users,
  Activity,
  AlertCircle,
  Calendar,
  Swords,
  Globe,
  Phone,
  MessageCircle,
  Wallet,
  Banknote,
  TrendingUp,
  Plus,
  KeyRound,
  Crown
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc, useAuth } from "@/firebase";
import { collection, doc, deleteDoc, updateDoc, query, setDoc, serverTimestamp, addDoc } from "firebase/firestore";
import { sendPasswordResetEmail } from "firebase/auth";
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
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com"];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

const TRIBES = ["Eagles", "Lions", "Authorities", "All Tribes"];
const ROLES = [
  { id: "Member", label: "Member" },
  { id: "Secretary", label: "Grid Secretary" },
  { id: "Treasurer", label: "Grid Treasurer" },
  { id: "Coordinator", label: "Sector Commander" },
  { id: "High Command", label: "High Command" }
];

const CURRENCIES = [
  { code: "ZMW", symbol: "K", label: "Zambian Kwacha" },
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "GYD", symbol: "G$", label: "Guyanese Dollar" },
  { code: "MWK", symbol: "MK", label: "Malawian Kwacha" },
  { code: "ZAR", symbol: "R", label: "South African Rand" },
  { code: "NGN", symbol: "₦", label: "Nigerian Naira" },
  { code: "KES", symbol: "KSh", label: "Kenyan Shilling" },
  { code: "GHS", symbol: "GH₵", label: "Ghanaian Cedi" },
  { code: "GBP", symbol: "£", label: "British Pound" },
  { code: "CAD", symbol: "C$", label: "Canadian Dollar" },
  { code: "EUR", symbol: "€", label: "Euro" },
];

type ServiceType = "SUNDAY_GATHERING" | "WEDNESDAY_IMPARTATION" | "FRIDAY_WARFARE";

const MANDATE_SERVICES: { id: ServiceType; label: string; icon: any; day: number }[] = [
  { id: "SUNDAY_GATHERING", label: "Sunday Gathering", icon: Globe, day: 0 },
  { id: "WEDNESDAY_IMPARTATION", label: "Wednesday Impartation", icon: Zap, day: 3 },
  { id: "FRIDAY_WARFARE", label: "Friday Warfare", icon: Swords, day: 5 }
];

export default function ChurchRegisterTerminal() {
  const { user: currentUser, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isViewingDossier, setIsViewingDossier] = useState(false);
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [enrollmentLoading, setEnrollmentLoading] = useState(false);
  const [activeView, setActiveTab] = useState("members");
  
  // HYDRATION STABLE CLOCK
  const [nowDate, setNowDate] = useState<Date | null>(null);
  useEffect(() => {
    setNowDate(new Date());
  }, []);

  // TREASURY STATE
  const [isLoggingGiving, setIsLoggingGiving] = useState(false);
  const [targetCitizen, setTargetCitizen] = useState<any>(null);
  const [givingForm, setGivingForm] = useState({
    amount: "",
    type: "TITHE" as "TITHE" | "SEED" | "OFFERING" | "MEMBERSHIP",
    currency: "ZMW"
  });

  // MANDATE LOGIC
  const [selectedService, setSelectedService] = useState<ServiceType>("SUNDAY_GATHERING");
  
  const getMostRecentDate = (dayOfWeek: number) => {
    const d = new Date();
    const day = d.getDay();
    const diff = (day < dayOfWeek) ? (7 - dayOfWeek + day) : (day - dayOfWeek);
    d.setDate(d.getDate() - diff);
    return d.toISOString().split('T')[0];
  };

  const [mandateDate, setMandateDate] = useState<string>("");
  useEffect(() => {
    const service = MANDATE_SERVICES.find(s => s.id === selectedService);
    if (service) {
      setMandateDate(getMostRecentDate(service.day));
    }
  }, [selectedService]);

  const attendanceId = mandateDate ? `${mandateDate}_${selectedService}` : "";

  const [memberForm, setMemberForm] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    tribe: "All Tribes",
    roleId: "Member",
    gender: "Male",
    city: "",
    country: "Zambia",
    spiritualInfo: "",
    isNewCreation: true,
    waterBaptized: false,
    spiritBaptized: false,
    completedCourses: [] as string[]
  });

  const currentUserProfileRef = useMemoFirebase(() => 
    currentUser ? doc(firestore, "profiles", currentUser.uid) : null,
    [firestore, currentUser]
  );
  const { data: currentUserProfile } = useDoc(currentUserProfileRef);

  const profilesQuery = useMemoFirebase(() => {
    if (!currentUser) return null;
    return query(collection(firestore, "profiles"));
  }, [firestore, currentUser]);
  const { data: profiles, isLoading: profilesLoading } = useCollection(profilesQuery);

  const transactionsQuery = useMemoFirebase(() => {
    return query(collection(firestore, "transactions"));
  }, [firestore]);
  const { data: allTransactions } = useCollection(transactionsQuery);

  const globalAttendanceRef = useMemoFirebase(() => 
    attendanceId ? doc(firestore, "global_attendance", attendanceId) : null,
    [firestore, attendanceId]
  );
  const { data: attendance } = useDoc(globalAttendanceRef);

  const isAdmin = checkIsAdmin(currentUser?.email, currentUser?.phoneNumber) || 
                  ["High Command", "Coordinator", "Secretary", "Treasurer"].includes(currentUserProfile?.roleId || "");

  if (!isAdmin && !isUserLoading && currentUserProfile) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const calculateGiving = (userId: string) => {
    if (!nowDate) return { weekly: 0, monthly: 0, annual: 0, isMembershipPaid: false };
    const userTx = (allTransactions || []).filter(tx => tx.userId === userId && tx.status === "VERIFIED");
    const sum = (txs: any[]) => txs.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

    const startOfWeek = new Date(new Date(nowDate).setDate(nowDate.getDate() - nowDate.getDay()));
    const startOfMonth = new Date(nowDate.getFullYear(), nowDate.getMonth(), 1);
    const startOfYear = new Date(nowDate.getFullYear(), 0, 1);

    const getParsedDate = (tx: any) => tx.createdAt?.seconds ? new Date(tx.createdAt.seconds * 1000) : new Date(tx.createdAt);

    const isMembershipPaid = userTx.some(tx => {
      const d = getParsedDate(tx);
      return tx.type === "MEMBERSHIP" && d >= startOfMonth;
    });

    return {
      weekly: sum(userTx.filter(tx => getParsedDate(tx) >= startOfWeek)),
      monthly: sum(userTx.filter(tx => getParsedDate(tx) >= startOfMonth)),
      annual: sum(userTx.filter(tx => getParsedDate(tx) >= startOfYear)),
      isMembershipPaid
    };
  };

  const handleLogGiving = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCitizen || !givingForm.amount) return;

    const currencyData = CURRENCIES.find(c => c.code === givingForm.currency);

    try {
      await addDoc(collection(firestore, "transactions"), {
        userId: targetCitizen.id,
        userName: targetCitizen.fullName,
        amount: parseFloat(givingForm.amount),
        currency: givingForm.currency,
        currencySymbol: currencyData?.symbol || "K",
        type: givingForm.type,
        status: "VERIFIED",
        createdAt: serverTimestamp(),
        updatedBy: currentUser?.uid
      });

      toast({ 
        title: "Treasury Sync Active", 
        description: `${givingForm.type} of ${currencyData?.symbol}${givingForm.amount} logged for ${targetCitizen.fullName}.` 
      });
      setIsLoggingGiving(false);
      setGivingForm({ amount: "", type: "TITHE", currency: "ZMW" });
    } catch (e) {
      toast({ variant: "destructive", title: "Treasury Error" });
    }
  };

  const handleResetPassword = async (email: string) => {
    if (!email) {
      toast({ 
        variant: "destructive", 
        title: "Signal Blocked", 
        description: "This citizen has no email coordinate linked to their dossier." 
      });
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      toast({ 
        title: "Security Reset Dispatched", 
        description: `A secure reset signal has been sent to ${email}.` 
      });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Breach", description: e.message });
    }
  };

  const getRecommendedCourse = (profile: any) => {
    if (!profile.waterBaptized) return "Water Baptism Protocol";
    if (!profile.spiritBaptized) return "Holy Spirit Impartation";
    if (profile.isNewCreation && !profile.completedCourses?.includes("Foundations")) return "Foundations of Faith";
    return "Advanced Leadership Training";
  };

  const toggleGlobalAttendance = async (memberId: string) => {
    if (!globalAttendanceRef) return;
    const currentPresent = attendance?.presentUserIds || [];
    const isPresent = currentPresent.includes(memberId);
    
    const newPresent = isPresent 
      ? currentPresent.filter((id: string) => id !== memberId)
      : [...currentPresent, memberId];

    try {
      await setDoc(globalAttendanceRef, {
        gatheringType: "GLOBAL",
        serviceType: selectedService,
        date: mandateDate,
        presentUserIds: newPresent,
        updatedAt: serverTimestamp()
      }, { merge: true });
      toast({ title: isPresent ? "Presence Rescinded" : "Presence Logged" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Sync Failure" });
    }
  };

  const dispatchFollowUp = async (profile: any) => {
    try {
      const serviceName = MANDATE_SERVICES.find(s => s.id === selectedService)?.label || "the service";
      await addDoc(collection(firestore, "users", profile.id, "notifications"), {
        title: "Missed Encounter",
        message: `We missed your presence at the ${serviceName} on ${mandateDate}. High Command is standing by for a tactical follow-up. How can we support you?`,
        type: "ALERT",
        read: false,
        createdAt: serverTimestamp()
      });
      toast({ title: "Follow-up Dispatched", description: `Signal sent to ${profile.fullName}.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Signal Failed" });
    }
  };

  const handleEnrollMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnrollmentLoading(true);
    try {
      const citizenId = `CIT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      await setDoc(doc(firestore, "profiles", citizenId), {
        ...memberForm,
        id: citizenId,
        status: "Active",
        hubId: "Global Network",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        enrolledBy: currentUser?.uid
      });

      toast({ title: "Citizen Enrolled" });
      setIsEnrolling(false);
      resetForm();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Enrollment Failed" });
    } finally {
      setEnrollmentLoading(false);
    }
  };

  const handleUpdateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;
    setEnrollmentLoading(true);
    try {
      await updateDoc(doc(firestore, "profiles", selectedMember.id), {
        ...memberForm,
        updatedAt: new Date().toISOString()
      });
      toast({ title: "Dossier Synchronized" });
      setIsEditing(false);
      resetForm();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Update Failed" });
    } finally {
      setEnrollmentLoading(false);
    }
  };

  const handleDeleteMember = async (id: string) => {
    if (!confirm("Are you sure you want to terminate this citizen link?")) return;
    try {
      await deleteDoc(doc(firestore, "profiles", id));
      toast({ title: "Link Terminated" });
    } catch (e) {
      toast({ variant: "destructive", title: "Termination Error" });
    }
  };

  const resetForm = () => {
    setMemberForm({
      fullName: "", email: "", phoneNumber: "", tribe: "All Tribes", roleId: "Member",
      gender: "Male", city: "", country: "Zambia", spiritualInfo: "",
      isNewCreation: true, waterBaptized: false, spiritBaptized: false, completedCourses: []
    });
    setSelectedMember(null);
  };

  const openEdit = (member: any) => {
    setSelectedMember(member);
    setMemberForm({
      fullName: member.fullName || "",
      email: member.email || "",
      phoneNumber: member.phoneNumber || "",
      tribe: member.tribe || "All Tribes",
      roleId: member.roleId || "Member",
      gender: member.gender || "Male",
      city: member.city || "",
      country: member.country || "Zambia",
      spiritualInfo: member.spiritualInfo || "",
      isNewCreation: !!member.isNewCreation,
      waterBaptized: !!member.waterBaptized,
      spiritBaptized: !!member.spiritBaptized,
      completedCourses: member.completedCourses || []
    });
    setIsEditing(true);
  };

  const sortedProfiles = [...(profiles || [])].sort((a, b) => (a.fullName || "").localeCompare(b.fullName || ""));
  
  const filteredUsers = sortedProfiles.filter(p => 
    p.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.phoneNumber?.includes(searchTerm) ||
    p.tribe?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const presentCount = attendance?.presentUserIds?.length || 0;
  const totalCitizens = profiles?.length || 0;
  const absentCount = totalCitizens - presentCount;

  const absentUsers = profiles?.filter(p => !(attendance?.presentUserIds || []).includes(p.id)) || [];

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden">
      <header className="space-y-6 px-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <Shield className="h-5 w-5 shrink-0" />
              Institutional Command
            </div>
            <h2 className="text-4xl md:text-5xl font-black italic uppercase leading-none text-slate-900 break-words">Church Register</h2>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mt-2 break-words">Membership Persistence & Follow-up Log</p>
          </div>
          
          <div className="flex gap-3">
            <Dialog open={isEnrolling} onOpenChange={(val) => { setIsEnrolling(val); if(!val) resetForm(); }}>
              <DialogTrigger asChild>
                <Button className="h-14 px-8 rounded-2xl bg-primary text-white font-black uppercase text-[10px] tracking-widest shadow-2xl transition-all hover:scale-[1.02]">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Enroll New Citizen
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black uppercase italic break-words">New Citizen Dossier</DialogTitle>
                  <DialogDescription className="text-slate-400">Capture identity and spiritual maturity coordinates.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleEnrollMember} className="space-y-8 pt-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Full Name</Label><Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={memberForm.fullName} onChange={(e) => setMemberForm({...memberForm, fullName: e.target.value})} /></div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Signal (Phone)</Label><Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={memberForm.phoneNumber} onChange={(e) => setMemberForm({...memberForm, phoneNumber: e.target.value})} /></div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Tribe Alignment</Label>
                      <Select onValueChange={(v) => setMemberForm({...memberForm, tribe: v})} defaultValue={memberForm.tribe}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white"><SelectValue placeholder="Tribe" /></SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] border-white/10 text-white">{TRIBES.map(t => <SelectItem key={t} value={t} className="uppercase font-bold text-[10px]">{t}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Mandate Role</Label>
                      <Select onValueChange={(v) => setMemberForm({...memberForm, roleId: v})} defaultValue={memberForm.roleId}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white"><SelectValue placeholder="Role" /></SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] border-white/10 text-white">{ROLES.map(r => <SelectItem key={r.id} value={r.id} className="uppercase font-bold text-[10px]">{r.label}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-4 bg-white/5 p-6 rounded-3xl">
                    <h4 className="text-xs font-black uppercase italic text-primary">Spiritual Maturity</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex items-center space-x-2">
                        <Checkbox id="nc" checked={memberForm.isNewCreation} onCheckedChange={(v) => setMemberForm({...memberForm, isNewCreation: !!v})} className="border-white" />
                        <Label htmlFor="nc" className="text-[10px] font-bold uppercase cursor-pointer">New Creation</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox id="wb" checked={memberForm.waterBaptized} onCheckedChange={(v) => setMemberForm({...memberForm, waterBaptized: !!v})} className="border-white" />
                        <Label htmlFor="wb" className="text-[10px] font-bold uppercase cursor-pointer">Water Baptized</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox id="sb" checked={memberForm.spiritBaptized} onCheckedChange={(v) => setMemberForm({...memberForm, spiritBaptized: !!v})} className="border-white" />
                        <Label htmlFor="sb" className="text-[10px] font-bold uppercase cursor-pointer">Spirit Baptized</Label>
                      </div>
                    </div>
                  </div>

                  <Button type="submit" disabled={enrollmentLoading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                    {enrollmentLoading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <CheckCircle2 className="h-5 w-5 mr-2" />}
                    Finalize Enrollment
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* COMMAND TELEMETRY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="rounded-3xl border-none bg-[#0b0e14] text-white p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <Users className="h-16 w-16" />
            </div>
            <div className="relative z-10 space-y-1">
              <span className="text-[8px] font-black uppercase tracking-[0.3em] text-primary">Live Citizen Grid</span>
              <h4 className="text-4xl font-black italic leading-none">{totalCitizens}</h4>
              <p className="text-[9px] font-bold text-slate-500 uppercase">Enrolled Personnel</p>
            </div>
          </Card>
          
          <Card className="rounded-3xl border-none bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Activity className="h-16 w-16" />
            </div>
            <div className="relative z-10 space-y-1">
              <span className="text-[8px] font-black uppercase tracking-[0.3em] text-emerald-600">Signal Active</span>
              <h4 className="text-4xl font-black italic leading-none">{presentCount}</h4>
              <p className="text-[9px] font-bold text-emerald-600/60 uppercase">Attended {selectedService.replace('_', ' ')}</p>
            </div>
          </Card>

          <Card className="rounded-3xl border-none bg-red-500/10 border border-red-500/20 text-red-500 p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <AlertCircle className="h-16 w-16" />
            </div>
            <div className="relative z-10 space-y-1">
              <span className="text-[8px] font-black uppercase tracking-[0.3em] text-red-600">Signal Missing</span>
              <h4 className="text-4xl font-black italic leading-none">{absentCount}</h4>
              <p className="text-[9px] font-bold text-red-600/60 uppercase">Action Required</p>
            </div>
          </Card>
        </div>
        
        <Tabs value={activeView} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full flex overflow-x-auto scrollbar-hide">
            <TabsTrigger value="members" className="flex-1 rounded-xl font-black uppercase italic text-[10px] min-w-[80px]">Registry</TabsTrigger>
            <TabsTrigger value="attendance" className="flex-1 rounded-xl font-black uppercase italic text-[10px] min-w-[80px]">Attendance</TabsTrigger>
            <TabsTrigger value="followup" className="flex-1 rounded-xl font-black uppercase italic text-[10px] relative min-w-[80px]">
              Follow-up
              {absentCount > 0 && <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[8px] font-black">{absentCount}</span>}
            </TabsTrigger>
            <TabsTrigger value="treasury" className="flex-1 rounded-xl font-black uppercase italic text-[10px] min-w-[80px]">Treasury</TabsTrigger>
          </TabsList>
        </Tabs>

        {(activeView === "attendance" || activeView === "followup") && (
          <div className="bg-[#0b0e14] p-6 rounded-3xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-primary" />
                <h3 className="text-white font-black uppercase italic text-sm">Select Mandate Service</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {MANDATE_SERVICES.map((s) => (
                  <Button 
                    key={s.id}
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelectedService(s.id)}
                    className={`rounded-xl h-10 px-4 font-black uppercase text-[9px] gap-2 ${selectedService === s.id ? 'bg-primary text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
                  >
                    <s.icon className="h-3 w-3" />
                    {s.label}
                  </Button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-white/5 pt-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Active Cycle: {mandateDate}</span>
              <Badge className="bg-primary/20 text-primary border-none font-black text-[8px] uppercase">{selectedService.replace('_', ' ')}</Badge>
            </div>
          </div>
        )}

        {activeView !== "attendance" && activeView !== "followup" && (
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
            <Input 
              placeholder="Scan registry..." 
              className="pl-10 h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        )}
      </header>

      <div className="bg-[#0b0e14] text-white rounded-[2.5rem] shadow-2xl overflow-hidden mx-2 border-none">
        {profilesLoading ? (
          <div className="p-32 text-center flex flex-col items-center gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase text-slate-400">Synchronizing Global Dossiers...</p>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            {activeView === "followup" ? (
              <div className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black uppercase italic text-red-500">Absence Intelligence</h3>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{absentUsers.length} Citizens Missing Signal</p>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {absentUsers.length === 0 ? (
                    <div className="py-20 text-center bg-white/5 rounded-3xl border border-dashed border-white/10">
                      <CheckCircle2 className="h-10 w-10 mx-auto text-emerald-500 mb-4" />
                      <p className="text-[10px] font-black uppercase text-slate-400">All citizens verified for this mandate.</p>
                    </div>
                  ) : (
                    absentUsers.map((profile) => (
                      <Card key={profile.id} className="bg-white/5 border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 group hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-12 w-12 ring-2 ring-primary/20">
                            <AvatarImage src={profile.photoURL} />
                            <AvatarFallback className="bg-primary text-white font-black text-xs">{profile.fullName?.[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="font-black uppercase italic text-sm text-white">{profile.fullName}</span>
                            <span className="text-[9px] font-bold text-slate-500 uppercase">{profile.tribe} Sector • {profile.phoneNumber || "No Signal"}</span>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-2">
                          <Button 
                            variant="ghost"
                            onClick={() => window.location.href = `tel:${profile.phoneNumber}`}
                            className="h-10 px-4 rounded-xl bg-white/5 text-primary hover:bg-white/10 font-black uppercase text-[9px]"
                          >
                            <Phone className="h-3.5 w-3.5 mr-2" /> Call
                          </Button>
                          <Button 
                            variant="ghost"
                            onClick={() => window.open(`https://wa.me/${(profile.phoneNumber || "").replace(/\D/g, '')}`, '_blank')}
                            className="h-10 px-4 rounded-xl bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 font-black uppercase text-[9px]"
                          >
                            <MessageCircle className="h-3.5 w-3.5 mr-2" /> WhatsApp
                          </Button>
                          <Button 
                            onClick={() => dispatchFollowUp(profile)}
                            className="h-10 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black uppercase text-[9px] shadow-lg"
                          >
                            <Send className="h-3.5 w-3.5 mr-2" /> Internal Signal
                          </Button>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            ) : activeView === "treasury" ? (
              <div className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black uppercase italic text-primary">Treasury Command</h3>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Update Stewardship Records by Name</p>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {filteredUsers.length === 0 ? (
                    <div className="py-20 text-center bg-white/5 rounded-3xl border border-dashed border-white/10">
                      <p className="text-[10px] font-black uppercase text-slate-400">No citizens detected in the current grid sector.</p>
                    </div>
                  ) : (
                    filteredUsers.map((profile) => (
                      <Card key={profile.id} className="bg-white/5 border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 group hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-12 w-12 ring-2 ring-primary/20">
                            <AvatarImage src={profile.photoURL} />
                            <AvatarFallback className="bg-primary text-white font-black text-xs">{profile.fullName?.[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="font-black uppercase italic text-sm text-white">{profile.fullName}</span>
                            <span className="text-[9px] font-bold text-slate-500 uppercase">{profile.tribe} Sector</span>
                          </div>
                        </div>
                        
                        <Button 
                          onClick={() => { setTargetCitizen(profile); setIsLoggingGiving(true); }}
                          className="h-10 px-6 rounded-xl bg-white text-black hover:bg-slate-100 font-black uppercase text-[9px] shadow-lg"
                        >
                          <Wallet className="h-3.5 w-3.5 mr-2" /> Log Stewardship
                        </Button>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full">
                <Table>
                  <TableHeader className="bg-white/5">
                    <TableRow className="hover:bg-transparent border-white/5">
                      <TableHead className="min-w-[200px] text-[10px] font-black uppercase tracking-widest text-slate-500 py-6 pl-8">Citizen Identity</TableHead>
                      <TableHead className="min-w-[120px] text-[10px] font-black uppercase tracking-widest text-slate-500">Maturity Status</TableHead>
                      <TableHead className="min-w-[100px] text-[10px] font-black uppercase tracking-widest text-slate-500">Membership</TableHead>
                      <TableHead className="min-w-[100px] text-[10px] font-black uppercase tracking-widest text-slate-500">Presence</TableHead>
                      <TableHead className="min-w-[180px] text-[10px] font-black uppercase tracking-widest text-slate-500">Recommendations</TableHead>
                      <TableHead className="min-w-[180px] text-[10px] font-black uppercase tracking-widest text-slate-500">Giving (W/M/A)</TableHead>
                      <TableHead className="text-right text-[10px] font-black uppercase tracking-widest text-slate-500 pr-8">Protocol</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.length === 0 ? (
                      <TableRow className="border-none"><TableCell colSpan={7} className="h-64 text-center text-[10px] font-black uppercase text-slate-600">No citizens detected in the current grid sector.</TableCell></TableRow>
                    ) : (
                      filteredUsers.map((profile) => {
                        const giving = calculateGiving(profile.id);
                        const isPresent = attendance?.presentUserIds?.includes(profile.id);
                        const recCourse = getRecommendedCourse(profile);
                        
                        return (
                          <TableRow key={profile.id} className="hover:bg-white/[0.02] transition-colors border-white/5">
                            <TableCell className="py-5 pl-8">
                              <div className="flex items-center gap-4 min-w-0 cursor-pointer group" onClick={() => { setSelectedMember(profile); setIsViewingDossier(true); }}>
                                <Avatar className="h-12 w-12 ring-2 ring-primary/20 shadow-sm shrink-0 group-hover:ring-primary/40 transition-all">
                                  <AvatarImage src={profile.photoURL} className="object-cover" />
                                  <AvatarFallback className="bg-primary text-white font-black text-xs">{profile.fullName?.[0] || 'C'}</AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col min-w-0 flex-1">
                                  <span className="font-black uppercase italic text-sm text-white truncate group-hover:text-primary transition-colors">{profile.fullName}</span>
                                  <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest truncate">{profile.tribe} Sector</span>
                                </div>
                              </div>
                            </TableCell>
                            
                            <TableCell>
                              <div className="flex items-center gap-1.5 whitespace-nowrap overflow-hidden">
                                {profile.isNewCreation && <Badge className="bg-blue-600 text-white text-[7px] font-black uppercase px-2 shrink-0 border-none">New Faith</Badge>}
                                <Badge className={`${profile.waterBaptized ? 'bg-emerald-600' : 'bg-white/5 text-slate-500'} text-white text-[7px] font-black uppercase px-2 shrink-0 border-none`}>
                                  <Droplets className="h-2 w-2 mr-1" /> Water
                                </Badge>
                                <Badge className={`${profile.spiritBaptized ? 'bg-amber-600' : 'bg-white/5 text-slate-500'} text-white text-[7px] font-black uppercase px-2 shrink-0 border-none`}>
                                  <Zap className="h-2 w-2 mr-1" /> Spirit
                                </Badge>
                              </div>
                            </TableCell>

                            <TableCell>
                              <Badge className={cn("text-[7px] font-black border-none", giving.isMembershipPaid ? "bg-emerald-600 text-white" : "bg-red-600/20 text-red-500")}>
                                {giving.isMembershipPaid ? <CheckCircle2 className="h-2 w-2 mr-1 inline" /> : <AlertCircle className="h-2 w-2 mr-1 inline" />}
                                {giving.isMembershipPaid ? "ACTIVE" : "PENDING"}
                              </Badge>
                            </TableCell>

                            <TableCell>
                              {activeView === "attendance" ? (
                                <Checkbox 
                                  checked={isPresent} 
                                  onCheckedChange={() => toggleGlobalAttendance(profile.id)}
                                  className="h-6 w-6 rounded-lg border-white/20 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                                />
                              ) : (
                                <Badge className={isPresent ? "bg-emerald-600 text-white text-[7px] font-black border-none" : "bg-red-600 text-white text-[7px] font-black border-none"}>
                                  {isPresent ? "PRESENT" : "ABSENT"}
                                </Badge>
                              )}
                            </TableCell>

                            <TableCell>
                              <div className="flex items-center gap-2 text-[10px] font-bold text-primary italic truncate">
                                <BookOpen className="h-3 w-3 shrink-0" />
                                <span className="truncate">{recCourse}</span>
                              </div>
                            </TableCell>

                            <TableCell>
                              <div className="grid grid-cols-3 gap-3 min-w-[180px] overflow-hidden">
                                <div className="flex flex-col min-w-0"><span className="text-slate-600 uppercase text-[7px] font-black">W</span> <span className="text-[9px] font-black truncate text-white">K{giving.weekly}</span></div>
                                <div className="flex flex-col min-w-0"><span className="text-slate-600 uppercase text-[7px] font-black">M</span> <span className="text-[9px] font-black truncate text-white">K{giving.monthly}</span></div>
                                <div className="flex flex-col min-w-0 text-primary"><span className="text-primary/40 uppercase text-[7px] font-black">A</span> <span className="text-[9px] font-black truncate">K{giving.annual}</span></div>
                              </div>
                            </TableCell>

                            <TableCell className="text-right pr-8">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-white/5 transition-all">
                                    <MoreHorizontal className="h-5 w-5 text-slate-500" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-64 rounded-2xl p-2 shadow-2xl border-white/10 bg-[#0b0e14] text-white">
                                  <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-slate-500 px-3 py-3">Register Protocol</DropdownMenuLabel>
                                  <DropdownMenuItem className="rounded-xl h-11 font-bold text-xs gap-3 cursor-pointer hover:bg-white/5 focus:bg-white/5" onClick={() => openEdit(profile)}>
                                    <Edit3 className="h-4 w-4 text-primary" /> Manage Dossier
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="rounded-xl h-11 font-bold text-xs gap-3 cursor-pointer hover:bg-white/5 focus:bg-white/5" onClick={() => { setTargetCitizen(profile); setIsLoggingGiving(true); }}>
                                    <Wallet className="h-4 w-4 text-emerald-500" /> Log Stewardship
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="rounded-xl h-11 font-bold text-xs gap-3 cursor-pointer hover:bg-white/5 focus:bg-white/5" onClick={() => handleResetPassword(profile.email)}>
                                    <KeyRound className="h-4 w-4 text-amber-500" /> Reset Access Key
                                  </DropdownMenuItem>
                                  {!isPresent && (
                                    <DropdownMenuItem className="rounded-xl h-11 font-bold text-xs gap-3 cursor-pointer text-red-500 hover:bg-red-500/10 focus:bg-red-500/10" onClick={() => dispatchFollowUp(profile)}>
                                      <Send className="h-4 w-4" /> Dispatch Follow-up
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuSeparator className="bg-white/5 mx-2" />
                                  <DropdownMenuItem className="text-destructive rounded-xl h-11 font-bold text-xs cursor-pointer gap-3 hover:bg-red-500/10 focus:bg-red-500/10" onClick={() => handleDeleteMember(profile.id)}>
                                    <Trash2 className="h-4 w-4" /> Terminate Link
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* STEWARDSHIP LOGGER DIALOG */}
      <Dialog open={isLoggingGiving} onOpenChange={setIsLoggingGiving}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-3xl font-black uppercase italic">Log Stewardship</DialogTitle>
            <DialogDescription className="text-slate-400">Recording resource synchronization for {targetCitizen?.fullName}.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleLogGiving} className="space-y-6 pt-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Record Type</Label>
              <Select onValueChange={(v: any) => setGivingForm({...givingForm, type: v})} defaultValue={givingForm.type}>
                <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0b0e14] text-white border-white/10">
                  <SelectItem value="MEMBERSHIP">MONTHLY MEMBERSHIP</SelectItem>
                  <SelectItem value="TITHE">TITHE</SelectItem>
                  <SelectItem value="SEED">SEED</SelectItem>
                  <SelectItem value="OFFERING">OFFERING</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Currency</Label>
                <Select onValueChange={(v) => setGivingForm({...givingForm, currency: v})} defaultValue={givingForm.currency}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white border-white/10">
                    {CURRENCIES.map(c => <SelectItem key={c.code} value={c.code}>{c.code} ({c.symbol})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Amount</Label>
                <Input type="number" step="0.01" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={givingForm.amount} onChange={(e) => setGivingForm({...givingForm, amount: e.target.value})} required />
              </div>
            </div>

            <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
              Confirm Entry
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDITING FORM */}
      <Dialog open={isEditing} onOpenChange={(val) => { setIsEditing(val); if(!val) resetForm(); }}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-3xl font-black uppercase italic break-words">Edit Citizen Dossier</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateMember} className="space-y-8 pt-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Full Name</Label><Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={memberForm.fullName} onChange={(e) => setMemberForm({...memberForm, fullName: e.target.value})} /></div>
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Email Link</Label><Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={memberForm.email} onChange={(e) => setMemberForm({...memberForm, email: e.target.value})} /></div>
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Tribe Alignment</Label>
                <Select onValueChange={(v) => setMemberForm({...memberForm, tribe: v})} value={memberForm.tribe}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white"><SelectValue placeholder="Tribe" /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] border-white/10 text-white">{TRIBES.map(t => <SelectItem key={t} value={t} className="uppercase font-bold text-[10px]">{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Mandate Role</Label>
                <Select onValueChange={(v) => setMemberForm({...memberForm, roleId: v})} value={memberForm.roleId}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white"><SelectValue placeholder="Role" /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] border-white/10 text-white">{ROLES.map(r => <SelectItem key={r.id} value={r.id} className="uppercase font-bold text-[10px]">{r.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-4 bg-white/5 p-6 rounded-3xl">
              <h4 className="text-xs font-black uppercase italic text-primary">Maturity Status</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-2"><Checkbox id="edit-nc" checked={memberForm.isNewCreation} onCheckedChange={(v) => setMemberForm({...memberForm, isNewCreation: !!v})} className="border-white" /><Label htmlFor="edit-nc" className="text-[10px] font-bold uppercase cursor-pointer">New Creation</Label></div>
                <div className="flex items-center space-x-2"><Checkbox id="edit-wb" checked={memberForm.waterBaptized} onCheckedChange={(v) => setMemberForm({...memberForm, waterBaptized: !!v})} className="border-white" /><Label htmlFor="edit-wb" className="text-[10px] font-bold uppercase cursor-pointer">Water Baptized</Label></div>
                <div className="flex items-center space-x-2"><Checkbox id="edit-sb" checked={memberForm.spiritBaptized} onCheckedChange={(v) => setMemberForm({...memberForm, spiritBaptized: !!v})} className="border-white" /><Label htmlFor="edit-sb" className="text-[10px] font-bold uppercase cursor-pointer">Spirit Baptized</Label></div>
              </div>
            </div>
            <Button type="submit" disabled={enrollmentLoading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
              {enrollmentLoading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : "Sync Dossier"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* DETAIL VIEW */}
      <Dialog open={isViewingDossier} onOpenChange={(val) => { setIsViewingDossier(val); if(!val) resetForm(); }}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-lg shadow-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="flex flex-col items-center text-center space-y-4">
            <Avatar className="h-32 w-32 rounded-[2.5rem] ring-4 ring-primary/20">
              <AvatarImage src={selectedMember?.photoURL} />
              <AvatarFallback className="bg-primary text-4xl font-black">{selectedMember?.fullName?.[0]}</AvatarFallback>
            </Avatar>
            <div className="space-y-1 w-full px-4">
              <DialogTitle className="text-3xl font-black uppercase italic leading-none break-words w-full">{selectedMember?.fullName}</DialogTitle>
              <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] break-words">{selectedMember?.tribe} Sector • {selectedMember?.roleId}</p>
            </div>
          </DialogHeader>
          <div className="space-y-6 pt-6">
            <div className="bg-white/5 p-6 rounded-2xl space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1 min-w-0"><span className="text-[8px] font-black text-slate-500 uppercase">Email Link</span><p className="text-xs break-all">{selectedMember?.email || 'N/A'}</p></div>
                <div className="space-y-1 min-w-0"><span className="text-[8px] font-black text-slate-500 uppercase">Contact Signal</span><p className="text-xs break-all">{selectedMember?.phoneNumber || 'N/A'}</p></div>
              </div>
              <div className="space-y-1"><span className="text-[8px] font-black text-slate-500 uppercase">Location Hub</span><p className="text-xs italic break-words">{selectedMember?.city || 'Global Network'}</p></div>
            </div>
            <div className="space-y-2"><span className="text-[8px] font-black text-primary uppercase tracking-widest">Spiritual Dossier</span><p className="text-sm italic text-slate-400 leading-relaxed break-words">"{selectedMember?.spiritualInfo || "Spiritual coordinates pending sync."}"</p></div>
            <Button className="w-full h-12 bg-white text-black font-black uppercase text-[10px] rounded-xl shadow-xl" onClick={() => { setIsViewingDossier(false); openEdit(selectedMember); }}>Manage Coordinates</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
