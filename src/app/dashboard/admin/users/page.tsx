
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
  User, 
  Trash2, 
  Loader2, 
  CheckCircle2, 
  Signal,
  Users,
  MapPin,
  Mail,
  Phone,
  LayoutGrid,
  Plus,
  UserPlus,
  Globe,
  Sparkles,
  ChevronRight,
  Droplets,
  Zap,
  BookOpen,
  TrendingUp,
  History,
  AlertCircle,
  CalendarCheck,
  Heart,
  Send,
  Edit3,
  ExternalLink,
  Info,
  Banknote
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, doc, deleteDoc, updateDoc, query, setDoc, serverTimestamp, addDoc, getDocs, where } from "firebase/firestore";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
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

export default function ChurchRegisterTerminal() {
  const { user: currentUser, isUserLoading } = useUser();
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

  const today = new Date().toISOString().split('T')[0];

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
    doc(firestore, "global_attendance", today),
    [firestore, today]
  );
  const { data: attendance } = useDoc(globalAttendanceRef);

  const isAdmin = checkIsAdmin(currentUser?.email, currentUser?.phoneNumber) || 
                  ["High Command", "Coordinator", "Secretary", "Treasurer"].includes(currentUserProfile?.roleId || "");

  if (!isAdmin && !isUserLoading && currentUserProfile) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const calculateGiving = (userId: string) => {
    const userTx = (allTransactions || []).filter(tx => tx.userId === userId && tx.status === "VERIFIED");
    const now = new Date();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const sum = (txs: any[]) => txs.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

    return {
      weekly: sum(userTx.filter(tx => {
        const d = tx.createdAt?.seconds ? new Date(tx.createdAt.seconds * 1000) : new Date(tx.createdAt);
        return d >= startOfWeek;
      })),
      monthly: sum(userTx.filter(tx => {
        const d = tx.createdAt?.seconds ? new Date(tx.createdAt.seconds * 1000) : new Date(tx.createdAt);
        return d >= startOfMonth;
      })),
      annual: sum(userTx.filter(tx => {
        const d = tx.createdAt?.seconds ? new Date(tx.createdAt.seconds * 1000) : new Date(tx.createdAt);
        return d >= startOfYear;
      })),
    };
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
        date: today,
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
      await addDoc(collection(firestore, "users", profile.id, "notifications"), {
        title: "Missed Encounter",
        message: `We missed your presence at today's global service. High Command is standing by for a tactical follow-up. How can we support you?`,
        type: "ALERT",
        read: false,
        createdAt: serverTimestamp()
      });
      toast({ title: "Follow-up Dispatched", description: `Signal sent to ${profile.fullName}.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Signal Failed", description: "Follow-up requires an active user profile link." });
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
    if (!confirm("Are you sure you want to terminate this citizen link? This action cannot be reversed.")) return;
    try {
      await deleteDoc(doc(firestore, "profiles", id));
      toast({ title: "Link Terminated", description: "Citizen record has been purged from the registry." });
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

  const openDossier = (member: any) => {
    setSelectedMember(member);
    setIsViewingDossier(true);
  };

  const filteredUsers = (profiles || []).filter(p => 
    p.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.phoneNumber?.includes(searchTerm) ||
    p.tribe?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden">
      <header className="space-y-6 px-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <Shield className="h-5 w-5" />
              Institutional Command
            </div>
            <h2 className="text-4xl md:text-5xl font-black italic uppercase leading-none">Church Register</h2>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mt-2">Maturity, Stewardship & Presence Log</p>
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
                  <DialogTitle className="text-3xl font-black uppercase italic">New Citizen Dossier</DialogTitle>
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
                        <Label htmlFor="nc" className="text-[10px] font-bold uppercase">New Creation</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox id="wb" checked={memberForm.waterBaptized} onCheckedChange={(v) => setMemberForm({...memberForm, waterBaptized: !!v})} className="border-white" />
                        <Label htmlFor="wb" className="text-[10px] font-bold uppercase">Water Baptized</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Checkbox id="sb" checked={memberForm.spiritBaptized} onCheckedChange={(v) => setMemberForm({...memberForm, spiritBaptized: !!v})} className="border-white" />
                        <Label htmlFor="sb" className="text-[10px] font-bold uppercase">Spirit Baptized</Label>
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
        
        <Tabs value={activeView} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full flex">
            <TabsTrigger value="members" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Registry</TabsTrigger>
            <TabsTrigger value="attendance" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Mark Attendance</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
          <Input 
            placeholder="Scan registry by name, tribe, or contact..." 
            className="pl-10 h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="bg-white rounded-[2.5rem] border shadow-2xl overflow-hidden mx-2">
        {profilesLoading ? (
          <div className="p-32 text-center flex flex-col items-center gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase text-slate-400">Synchronizing Global Dossiers...</p>
          </div>
        ) : (
          <ScrollArea className="w-full">
            <div className="min-w-[1200px]">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow className="hover:bg-transparent border-slate-100">
                    <TableHead className="w-[300px] text-[10px] font-black uppercase tracking-widest text-slate-400 py-6 pl-8">Citizen Identity</TableHead>
                    <TableHead className="w-[200px] text-[10px] font-black uppercase tracking-widest text-slate-400">Maturity Status</TableHead>
                    <TableHead className="w-[120px] text-[10px] font-black uppercase tracking-widest text-slate-400">Attendance</TableHead>
                    <TableHead className="w-[200px] text-[10px] font-black uppercase tracking-widest text-slate-400">Recommendations</TableHead>
                    <TableHead className="w-[250px] text-[10px] font-black uppercase tracking-widest text-slate-400">Giving (W/M/A)</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest text-slate-400 pr-8">Protocol</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="h-64 text-center text-[10px] font-black uppercase text-slate-400">No citizens detected.</TableCell></TableRow>
                  ) : (
                    filteredUsers.map((profile) => {
                      const giving = calculateGiving(profile.id);
                      const isPresent = attendance?.presentUserIds?.includes(profile.id);
                      const recCourse = getRecommendedCourse(profile);
                      
                      return (
                        <TableRow key={profile.id} className="hover:bg-slate-50/50 transition-colors border-slate-50">
                          <TableCell className="py-5 pl-8">
                            <div className="flex items-center gap-4 min-w-0 cursor-pointer group" onClick={() => openDossier(profile)}>
                              <Avatar className="h-12 w-12 ring-2 ring-primary/5 shadow-sm shrink-0 group-hover:ring-primary/20 transition-all">
                                <AvatarImage src={profile.photoURL} className="object-cover" />
                                <AvatarFallback className="bg-primary text-white font-black text-xs">{profile.fullName?.[0] || 'C'}</AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col min-w-0">
                                <span className="font-black uppercase italic text-sm text-slate-900 truncate group-hover:text-primary transition-colors">{profile.fullName}</span>
                                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest truncate">{profile.tribe} Sector</span>
                              </div>
                            </div>
                          </TableCell>
                          
                          <TableCell>
                            <div className="flex flex-wrap gap-1.5 min-w-[180px]">
                              {profile.isNewCreation && <Badge className="bg-blue-500 text-white text-[7px] font-black uppercase shrink-0">New Faith</Badge>}
                              <Badge className={`${profile.waterBaptized ? 'bg-emerald-500' : 'bg-slate-200 text-slate-400'} text-white text-[7px] font-black uppercase px-2 shrink-0`}>
                                <Droplets className="h-2 w-2 mr-1" /> Water
                              </Badge>
                              <Badge className={`${profile.spiritBaptized ? 'bg-amber-500' : 'bg-slate-200 text-slate-400'} text-white text-[7px] font-black uppercase px-2 shrink-0`}>
                                <Zap className="h-2 w-2 mr-1" /> Spirit
                              </Badge>
                            </div>
                          </TableCell>

                          <TableCell>
                            {activeView === "attendance" ? (
                              <Checkbox 
                                checked={isPresent} 
                                onCheckedChange={() => toggleGlobalAttendance(profile.id)}
                                className="h-6 w-6 rounded-lg"
                              />
                            ) : (
                              <div className="flex flex-col gap-1 min-w-[80px]">
                                <Badge className={isPresent ? "bg-emerald-500 text-white text-[7px] font-black" : "bg-red-500 text-white text-[7px] font-black"}>
                                  {isPresent ? "PRESENT" : "ABSENT"}
                                </Badge>
                                {!isPresent && <span className="text-[7px] font-black text-red-600 uppercase italic animate-pulse truncate">Follow-up</span>}
                              </div>
                            )}
                          </TableCell>

                          <TableCell>
                            <div className="flex items-center gap-2 text-[10px] font-bold text-primary italic truncate min-w-[150px]">
                              <BookOpen className="h-3 w-3 shrink-0" />
                              <span className="truncate">{recCourse}</span>
                            </div>
                          </TableCell>

                          <TableCell>
                            <div className="grid grid-cols-3 gap-3 min-w-[200px]">
                              <div className="flex flex-col"><span className="text-slate-400 uppercase text-[7px] font-black">W</span> <span className="text-[9px] font-black truncate">${giving.weekly}</span></div>
                              <div className="flex flex-col"><span className="text-slate-400 uppercase text-[7px] font-black">M</span> <span className="text-[9px] font-black truncate">${giving.monthly}</span></div>
                              <div className="flex flex-col text-primary"><span className="text-primary/40 uppercase text-[7px] font-black">A</span> <span className="text-[9px] font-black truncate">${giving.annual}</span></div>
                            </div>
                          </TableCell>

                          <TableCell className="text-right pr-8">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-100 transition-all">
                                  <MoreHorizontal className="h-5 w-5 text-slate-400" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-64 rounded-2xl p-2 shadow-2xl border-slate-100 bg-white">
                                <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-3 py-3">Register Protocol</DropdownMenuLabel>
                                
                                <DropdownMenuItem className="rounded-xl h-11 font-bold text-xs gap-3 cursor-pointer" onClick={() => openEdit(profile)}>
                                  <Edit3 className="h-4 w-4 text-primary" /> Manage Dossier
                                </DropdownMenuItem>

                                {!isPresent && (
                                  <DropdownMenuItem className="rounded-xl h-11 font-bold text-xs gap-3 cursor-pointer text-red-600" onClick={() => dispatchFollowUp(profile)}>
                                    <Send className="h-4 w-4" /> Dispatch Follow-up Signal
                                  </DropdownMenuItem>
                                )}

                                <DropdownMenuSeparator className="bg-slate-50 mx-2" />

                                <DropdownMenuItem className="rounded-xl h-11 font-bold text-xs gap-3 cursor-pointer" onClick={() => updateDoc(doc(firestore, "profiles", profile.id), { waterBaptized: !profile.waterBaptized })}>
                                  <Droplets className="h-4 w-4 text-blue-500" /> Toggle Water Baptism
                                </DropdownMenuItem>
                                <DropdownMenuItem className="rounded-xl h-11 font-bold text-xs gap-3 cursor-pointer" onClick={() => updateDoc(doc(firestore, "profiles", profile.id), { spiritBaptized: !profile.spiritBaptized })}>
                                  <Zap className="h-4 w-4 text-amber-500" /> Toggle Spirit Baptism
                                </DropdownMenuItem>
                                <DropdownMenuItem className="rounded-xl h-11 font-bold text-xs gap-3 cursor-pointer" onClick={() => updateDoc(doc(firestore, "profiles", profile.id), { isNewCreation: !profile.isNewCreation })}>
                                  <Heart className="h-4 w-4 text-red-500" /> Toggle New Creation
                                </DropdownMenuItem>
                                <DropdownMenuSeparator className="bg-slate-50 mx-2" />
                                <DropdownMenuItem className="text-destructive rounded-xl h-11 font-bold text-xs cursor-pointer gap-3" onClick={() => handleDeleteMember(profile.id)}>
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
          </ScrollArea>
        )}
      </div>

      {/* EDITING / MANAGEMENT DIALOG */}
      <Dialog open={isEditing} onOpenChange={(val) => { setIsEditing(val); if(!val) resetForm(); }}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
          <DialogHeader>
            <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] mb-2 tracking-widest">
              <Edit3 className="h-4 w-4" /> Dossier Management
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic">Edit Citizen Coordinates</DialogTitle>
            <DialogDescription className="text-slate-400">Modify identity and spiritual maturity for {selectedMember?.fullName}.</DialogDescription>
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

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500">Spiritual Intelligence</Label>
              <Textarea className="bg-white/5 border-white/10 min-h-[100px] rounded-xl text-white text-xs p-4" value={memberForm.spiritualInfo} onChange={(e) => setMemberForm({...memberForm, spiritualInfo: e.target.value})} />
            </div>

            <div className="space-y-4 bg-white/5 p-6 rounded-3xl border border-white/5">
              <h4 className="text-xs font-black uppercase italic text-primary">Maturity Protocols</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox id="edit-nc" checked={memberForm.isNewCreation} onCheckedChange={(v) => setMemberForm({...memberForm, isNewCreation: !!v})} className="border-white" />
                  <Label htmlFor="edit-nc" className="text-[10px] font-bold uppercase">New Creation</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="edit-wb" checked={memberForm.waterBaptized} onCheckedChange={(v) => setMemberForm({...memberForm, waterBaptized: !!v})} className="border-white" />
                  <Label htmlFor="edit-wb" className="text-[10px] font-bold uppercase">Water Baptized</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="edit-sb" checked={memberForm.spiritBaptized} onCheckedChange={(v) => setMemberForm({...memberForm, spiritBaptized: !!v})} className="border-white" />
                  <Label htmlFor="edit-sb" className="text-[10px] font-bold uppercase">Spirit Baptized</Label>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <Button type="button" variant="ghost" className="flex-1 h-14 rounded-full font-black uppercase text-slate-500" onClick={() => setIsEditing(false)}>Cancel</Button>
              <Button type="submit" disabled={enrollmentLoading} className="flex-[2] h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                {enrollmentLoading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <CheckCircle2 className="h-5 w-5 mr-2" />}
                Sync Dossier
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* DETAIL DOSSIER VIEW */}
      <Dialog open={isViewingDossier} onOpenChange={setIsViewingDossier}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-0 max-w-lg overflow-hidden shadow-2xl">
          <div className="relative h-48 bg-gradient-to-br from-primary to-emerald-900">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none">
              <Shield className="h-64 w-64" />
            </div>
            <Button variant="ghost" size="icon" className="absolute top-4 right-4 text-white/40 hover:text-white" onClick={() => setIsViewingDossier(false)}>
              <Signal className="h-5 w-5 rotate-45" />
            </Button>
          </div>
          
          <div className="px-10 pb-10 -mt-16 relative z-10 space-y-8">
            <div className="flex flex-col items-center text-center space-y-4">
              <Avatar className="h-32 w-32 rounded-[2.5rem] ring-8 ring-[#0b0e14] shadow-2xl border-4 border-white/5">
                <AvatarImage src={selectedMember?.photoURL} className="object-cover" />
                <AvatarFallback className="bg-primary text-white text-4xl font-black">{selectedMember?.fullName?.[0]}</AvatarFallback>
              </Avatar>
              <div className="space-y-1">
                <h3 className="text-3xl font-black uppercase italic leading-none">{selectedMember?.fullName}</h3>
                <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">{selectedMember?.tribe} Sector • {selectedMember?.roleId}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-4 rounded-2xl space-y-1 border border-white/5">
                <span className="text-[8px] font-black text-slate-500 uppercase">Contact Signal</span>
                <p className="text-xs font-bold truncate">{selectedMember?.phoneNumber || 'No Signal'}</p>
              </div>
              <div className="bg-white/5 p-4 rounded-2xl space-y-1 border border-white/5">
                <span className="text-[8px] font-black text-slate-500 uppercase">Location Hub</span>
                <p className="text-xs font-bold truncate">{selectedMember?.city || 'Global Network'}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-widest">
                <Sparkles className="h-4 w-4" /> Spiritual Intelligence
              </div>
              <p className="text-sm text-slate-400 leading-relaxed font-medium italic bg-white/5 p-6 rounded-2xl border border-white/5">
                "{selectedMember?.spiritualInfo || "Spiritual coordinates pending synchronization with High Command."}"
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-widest">
                <Zap className="h-4 w-4" /> Maturity Protocols
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge className={`${selectedMember?.isNewCreation ? 'bg-blue-500' : 'bg-white/5 text-slate-600'} text-[8px] font-black uppercase py-1 px-3 border-none`}>New Faith</Badge>
                <Badge className={`${selectedMember?.waterBaptized ? 'bg-emerald-500' : 'bg-white/5 text-slate-600'} text-[8px] font-black uppercase py-1 px-3 border-none`}>Water Baptized</Badge>
                <Badge className={`${selectedMember?.spiritBaptized ? 'bg-amber-500' : 'bg-white/5 text-slate-600'} text-[8px] font-black uppercase py-1 px-3 border-none`}>Spirit Baptized</Badge>
              </div>
            </div>

            <div className="pt-4 border-t border-white/5 flex gap-3">
              <Button className="flex-1 h-12 bg-white text-black font-black uppercase text-[10px] rounded-xl shadow-xl" onClick={() => { setIsViewingDossier(false); openEdit(selectedMember); }}>
                <Edit3 className="h-4 w-4 mr-2" /> Edit Dossier
              </Button>
              <Button variant="ghost" className="h-12 w-12 rounded-xl bg-white/5 text-white" onClick={() => router.push(`/dashboard/communications/chat/${[currentUser?.uid, selectedMember?.id].sort().join('_')}`)}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
