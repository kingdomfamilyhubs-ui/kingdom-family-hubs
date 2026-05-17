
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
  Calendar,
  Swords,
  Globe,
  Phone,
  MessageCircle,
  Star,
  Clock,
  Heart,
  UserCheck,
  ClipboardList,
  TrendingUp,
  Activity,
  AlertCircle
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, doc, deleteDoc, updateDoc, query, setDoc, serverTimestamp, addDoc, orderBy, increment } from "firebase/firestore";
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
import { cn } from "@/lib/utils";

const TRIBES = ["Eagles", "Lions", "Authorities", "All Tribes"];
const ROLES = [
  { id: "Member", label: "Member" },
  { id: "Secretary", label: "Secretary" },
  { id: "Treasurer", label: "Treasurer" },
  { id: "Coordinator", label: "Coordinator" },
  { id: "Admin", label: "Admin" }
];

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

type ServiceType = "SUNDAY_GATHERING" | "WEDNESDAY_IMPARTATION" | "FRIDAY_WARFARE";

const MANDATE_SERVICES: { id: ServiceType; label: string; icon: any; day: number }[] = [
  { id: "SUNDAY_GATHERING", label: "Sunday Service", icon: Globe, day: 0 },
  { id: "WEDNESDAY_IMPARTATION", label: "Wednesday Service", icon: Zap, day: 3 },
  { id: "FRIDAY_WARFARE", label: "Friday Meeting", icon: Swords, day: 5 }
];

const formatDate = (date: any) => {
  if (!date) return "N/A";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Recently";
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return "Recently";
  }
};

export default function MemberRegistry() {
  const { user: currentUser } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = setSearchTerm("");
  const [activeTab, setActiveTab] = useState("members");
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [isFollowingUp, setIsFollowingUp] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [followupForm, setFollowupForm] = useState({
    type: "PHONE_CALL",
    summary: "",
    status: "CONTACTED"
  });

  const [enrollForm, setEnrollForm] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    tribe: "All Tribes",
    roleId: "Member",
    gender: "male"
  });

  const [selectedService, setSelectedService] = useState<ServiceType>("SUNDAY_GATHERING");
  const [mandateDate, setMandateDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const profilesQuery = useMemoFirebase(() => query(collection(firestore, "profiles"), orderBy("fullName", "asc")), [firestore]);
  const { data: profiles, isLoading: profilesLoading } = useCollection(profilesQuery);

  const transactionsQuery = useMemoFirebase(() => query(collection(firestore, "transactions")), [firestore]);
  const { data: allTransactions } = useCollection(transactionsQuery);

  const followupsQuery = useMemoFirebase(() => query(collection(firestore, "followup_logs"), orderBy("createdAt", "desc")), [firestore]);
  const { data: followups } = useCollection(followupsQuery);

  const attendanceId = `${mandateDate}_${selectedService}`;
  const globalAttendanceRef = useMemoFirebase(() => doc(firestore, "global_attendance", attendanceId), [firestore, attendanceId]);
  const { data: attendance } = useDoc(globalAttendanceRef);

  const handleLogFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember || !currentUser) return;
    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "followup_logs"), {
        userId: selectedMember.id,
        userName: selectedMember.fullName,
        adminId: currentUser.uid,
        adminName: currentUser.displayName || "Admin",
        type: followupForm.type,
        summary: followupForm.summary,
        status: followupForm.status,
        createdAt: serverTimestamp()
      });
      toast({ title: "Follow-up Logged" });
      setIsFollowingUp(false);
      setFollowupForm({ type: "PHONE_CALL", summary: "", status: "CONTACTED" });
    } catch (e) {
      toast({ variant: "destructive", title: "Failed to log" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEnrollMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const newId = doc(collection(firestore, "profiles")).id;
      await setDoc(doc(firestore, "profiles", newId), {
        ...enrollForm,
        id: newId,
        status: "Active",
        attendanceCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      toast({ title: "Member Added" });
      setIsEnrolling(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Failed to add member" });
    } finally {
      setSubmitting(false);
    }
  };

  const togglePresence = async (memberId: string) => {
    const currentPresent = attendance?.presentUserIds || [];
    const isPresent = currentPresent.includes(memberId);
    const newPresent = isPresent ? currentPresent.filter((id: string) => id !== memberId) : [...currentPresent, memberId];
    try {
      await setDoc(globalAttendanceRef, {
        gatheringType: "GLOBAL",
        serviceType: selectedService,
        date: mandateDate,
        presentUserIds: newPresent,
        updatedAt: serverTimestamp()
      }, { merge: true });

      // Vitality Sync: Update member profile attendanceCount
      const memberProfileRef = doc(firestore, "profiles", memberId);
      await updateDoc(memberProfileRef, {
        attendanceCount: increment(isPresent ? -1 : 1),
        updatedAt: serverTimestamp()
      });

      toast({ title: isPresent ? "Presence Removed" : "Presence Verified" });
    } catch (e) {
      toast({ variant: "destructive", title: "Update Failed" });
    }
  };

  const calculateMembership = (userId: string) => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const userTx = (allTransactions || []).filter(tx => {
      const d = tx.createdAt?.toDate ? tx.createdAt.toDate() : (tx.createdAt?.seconds ? new Date(tx.createdAt.seconds * 1000) : new Date(tx.createdAt));
      return tx.userId === userId && tx.type === "MEMBERSHIP" && d >= startOfMonth;
    });
    return userTx.length > 0;
  };

  const filteredUsers = (profiles || []).filter(p => 
    p.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalMembers = profiles?.length || 0;
  const activePaidMembers = (profiles || []).filter(p => calculateMembership(p.id)).length;
  const presentMembers = attendance?.presentUserIds?.length || 0;
  const pendingFollowups = (profiles || []).filter(p => {
    const lastFollowup = (followups || []).find(f => f.userId === p.id);
    return !lastFollowup || lastFollowup.status === "FOLLOW_UP_REQUIRED";
  }).length;

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-20 px-1">
      <header className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-[9px]">
              <UserCheck className="h-3.5 w-3.5 text-accent" />
              Member Directory
            </div>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Members</h2>
          </div>
          <Button onClick={() => setIsEnrolling(true)} className="h-11 px-8 rounded-xl bg-primary text-white font-black uppercase text-[10px] shadow-lg">
            <UserPlus className="h-4 w-4 mr-2 text-accent" /> Add New Member
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="rounded-2xl border-none bg-primary text-white p-5 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><Users className="h-10 w-10" /></div>
            <div className="relative z-10 space-y-1">
              <span className="text-[8px] font-black uppercase tracking-widest text-accent/60">Total Members</span>
              <h4 className="text-2xl font-black italic leading-none">{totalMembers}</h4>
              <p className="text-[7px] font-bold uppercase text-white/40">Registered People</p>
            </div>
          </Card>
          <Card className="rounded-2xl border-none bg-white shadow-xl p-5 border border-slate-100 group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><TrendingUp className="h-10 w-10 text-emerald-500" /></div>
            <div className="relative z-10 space-y-1">
              <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Membership Paid</span>
              <h4 className="text-2xl font-black italic leading-none text-emerald-600">{activePaidMembers}</h4>
              <p className="text-[7px] font-bold uppercase text-slate-400">Monthly Commitment</p>
            </div>
          </Card>
          <Card className="rounded-2xl border-none bg-white shadow-xl p-5 border border-slate-100 group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><Activity className="h-10 w-10 text-primary" /></div>
            <div className="relative z-10 space-y-1">
              <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Attendance</span>
              <h4 className="text-2xl font-black italic leading-none text-primary">{presentMembers}</h4>
              <p className="text-[7px] font-bold uppercase text-slate-400">Current Presence</p>
            </div>
          </Card>
          <Card className="rounded-2xl border-none bg-white shadow-xl p-5 border border-slate-100 group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><AlertCircle className="h-10 w-10 text-red-500" /></div>
            <div className="relative z-10 space-y-1">
              <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Attention Needed</span>
              <h4 className="text-2xl font-black italic leading-none text-red-600">{pendingFollowups}</h4>
              <p className="text-[7px] font-bold uppercase text-slate-400">Pending Outreach</p>
            </div>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full flex">
            <TabsTrigger value="members" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Registry</TabsTrigger>
            <TabsTrigger value="attendance" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Attendance</TabsTrigger>
            <TabsTrigger value="followups" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Follow-up</TabsTrigger>
          </TabsList>

          <TabsContent value="members" className="mt-8 space-y-6">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search by name or email..." 
                className="pl-10 h-12 rounded-xl border-none ring-1 ring-slate-200 bg-white shadow-sm focus-visible:ring-accent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden border border-slate-100">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow className="border-slate-100">
                    <TableHead className="text-[9px] font-black uppercase tracking-widest py-5 pl-8">Member Name</TableHead>
                    <TableHead className="text-[9px] font-black uppercase tracking-widest">Membership</TableHead>
                    <TableHead className="text-[9px] font-black uppercase tracking-widest">Last Follow-up</TableHead>
                    <TableHead className="text-right text-[9px] font-black uppercase tracking-widest pr-8">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {profilesLoading ? (
                    <TableRow><TableCell colSpan={4} className="h-64 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-accent" /></TableCell></TableRow>
                  ) : filteredUsers.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="h-64 text-center text-slate-400 uppercase font-black text-[10px]">No members found</TableCell></TableRow>
                  ) : filteredUsers.map((profile) => {
                    const isPaid = calculateMembership(profile.id);
                    const lastFollowup = (followups || []).find(f => f.userId === profile.id);
                    
                    return (
                      <TableRow key={profile.id} className="hover:bg-slate-50 transition-colors border-slate-50">
                        <TableCell className="py-4 pl-8">
                          <div className="flex items-center gap-4">
                            <Avatar className="h-10 w-10 rounded-xl ring-2 ring-primary/5">
                              <AvatarImage src={profile.photoURL} />
                              <AvatarFallback className="bg-primary text-white font-black">{profile.fullName?.[0]}</AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col">
                              <span className="font-black uppercase italic text-xs text-slate-900">{profile.fullName}</span>
                              <span className="text-[7px] font-bold text-slate-400 uppercase">{profile.tribe} • {profile.roleId === "High Command" ? "Admin" : profile.roleId}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={cn("text-[7px] font-black uppercase border-none px-3 py-1", isPaid ? "bg-accent text-white shadow-sm shadow-accent/20" : "bg-red-500/10 text-red-500")}>
                            {isPaid ? "Paid" : "Pending"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-[8px] font-bold text-slate-500 uppercase">{lastFollowup ? formatDate(lastFollowup.createdAt) : "No history"}</span>
                            {lastFollowup && <Badge variant="outline" className="text-[6px] font-black uppercase w-fit h-4 mt-1 border-accent/20 text-accent">{lastFollowup.type.replace('_', ' ')}</Badge>}
                          </div>
                        </TableCell>
                        <TableCell className="text-right pr-8">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-slate-100"><MoreHorizontal className="h-4 w-4 text-slate-400" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 shadow-2xl border-none">
                              <DropdownMenuItem className="gap-3 text-xs font-bold uppercase cursor-pointer py-3" onClick={() => { setSelectedMember(profile); setIsFollowingUp(true); }}>
                                <Heart className="h-4 w-4 text-red-500" /> Start Follow-up
                              </DropdownMenuItem>
                              <DropdownMenuItem className="gap-3 text-xs font-bold uppercase cursor-pointer py-3">
                                <Edit3 className="h-4 w-4 text-accent" /> Edit Profile
                              </DropdownMenuItem>
                              <DropdownMenuSeparator className="bg-slate-100" />
                              <DropdownMenuItem className="gap-3 text-xs font-bold uppercase text-red-500 cursor-pointer py-3" onClick={() => deleteDoc(doc(firestore, "profiles", profile.id))}>
                                <Trash2 className="h-4 w-4" /> Remove Member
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
          </TabsContent>

          <TabsContent value="attendance" className="mt-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-1">
              <div className="space-y-3">
                <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Select Service</Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {MANDATE_SERVICES.map(s => (
                    <Button 
                      key={s.id} 
                      onClick={() => setSelectedService(s.id)}
                      variant={selectedService === s.id ? 'default' : 'outline'}
                      className={cn("h-11 rounded-xl text-[8px] font-black uppercase", selectedService === s.id ? 'bg-primary text-white' : 'border-slate-100 text-slate-400')}
                    >
                      <s.icon className="h-3 w-3 mr-2" /> {s.label.split(' ')[0]}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Date</Label>
                <Input type="date" value={mandateDate} onChange={e => setMandateDate(e.target.value)} className="h-11 rounded-xl border-slate-100" />
              </div>
            </div>

            <Card className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden">
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-slate-50/50">
                    <TableRow>
                      <TableHead className="text-[9px] font-black uppercase py-5 pl-8">Member Identity</TableHead>
                      <TableHead className="text-right text-[9px] font-black uppercase pr-8">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map(p => {
                      const isPresent = attendance?.presentUserIds?.includes(p.id);
                      return (
                        <TableRow key={p.id} className="border-slate-50">
                          <TableCell className="py-4 pl-8">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-9 w-9 rounded-xl"><AvatarFallback className="bg-primary/5 text-primary font-black text-xs">{p.fullName?.[0]}</AvatarFallback></Avatar>
                              <span className="font-black uppercase italic text-xs text-slate-700">{p.fullName}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right pr-8">
                            <Button 
                              onClick={() => togglePresence(p.id)}
                              className={cn("h-10 px-6 rounded-xl font-black uppercase text-[9px] shadow-sm", isPresent ? 'bg-emerald-500 text-white' : 'bg-slate-50 text-slate-400')}
                            >
                              {isPresent ? <CheckCircle2 className="h-3.5 w-3.5 mr-2" /> : null}
                              {isPresent ? "Present" : "Mark Present"}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="followups" className="mt-8 space-y-6">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
                <ClipboardList className="h-5 w-5 text-accent" />
                Member Follow-up Log
              </h3>
              <Badge className="bg-accent/10 text-accent border-none font-black text-[8px] uppercase px-4 py-1">Outreach Status</Badge>
            </div>

            <div className="grid gap-4">
              {(!followups || followups.length === 0) ? (
                <div className="text-center py-20 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                  <p className="text-[10px] font-black uppercase text-slate-400">No follow-up history found</p>
                </div>
              ) : followups.map((log) => (
                <Card key={log.id} className="rounded-3xl border-none shadow-md bg-white p-6 group hover:shadow-lg transition-all border border-slate-50">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="h-11 w-11 rounded-2xl bg-primary/10 flex items-center justify-center text-accent">
                        {log.type === 'PHONE_CALL' ? <Phone className="h-5 w-5" /> : log.type === 'HOME_VISIT' ? <Globe className="h-5 w-5" /> : <Heart className="h-5 w-5" />}
                      </div>
                      <div>
                        <h4 className="font-black uppercase italic text-sm text-slate-900">{log.userName}</h4>
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">By {log.adminName} • {formatDate(log.createdAt)}</p>
                      </div>
                    </div>
                    <Badge className={cn("text-[7px] font-black uppercase px-3 py-1", log.status === 'CONTACTED' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white')}>
                      {log.status}
                    </Badge>
                  </div>
                  <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 italic text-xs text-slate-600 leading-relaxed font-medium">
                    "{log.summary}"
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </header>

      {/* FOLLOW-UP DIALOG */}
      <Dialog open={isFollowingUp} onOpenChange={setIsFollowingUp}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-lg shadow-2xl">
          <DialogHeader>
            <div className="flex items-center gap-2 text-accent font-black uppercase text-[9px] mb-2">
              <Heart className="h-3 w-3" /> Outreach Protocol
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic">Log Follow-up</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleLogFollowup} className="space-y-6 pt-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Contact Type</Label>
                <Select value={followupForm.type} onValueChange={v => setFollowupForm({...followupForm, type: v})}>
                  <SelectTrigger className="h-11 bg-white/5 border-white/10 rounded-xl text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white border-white/10">
                    <SelectItem value="PHONE_CALL">PHONE CALL</SelectItem>
                    <SelectItem value="HOME_VISIT">HOME VISIT</SelectItem>
                    <SelectItem value="PRAYER">PRAYER SESSION</SelectItem>
                    <SelectItem value="OFFICE_MEETING">OFFICE MEETING</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Status</Label>
                <Select value={followupForm.status} onValueChange={v => setFollowupForm({...followupForm, status: v})}>
                  <SelectTrigger className="h-11 bg-white/5 border-white/10 rounded-xl text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white border-white/10">
                    <SelectItem value="CONTACTED">CONTACTED</SelectItem>
                    <SelectItem value="UNREACHABLE">UNREACHABLE</SelectItem>
                    <SelectItem value="FOLLOW_UP_REQUIRED">MORE FOLLOW-UP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Summary</Label>
              <Textarea 
                required 
                className="bg-white/5 border-white/10 min-h-[120px] rounded-2xl text-xs p-4" 
                placeholder="Details of the outreach..."
                value={followupForm.summary}
                onChange={e => setFollowupForm({...followupForm, summary: e.target.value})}
              />
            </div>
            <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl text-[11px]">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "Save Follow-up Entry"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* ENROLLMENT DIALOG */}
      <Dialog open={isEnrolling} onOpenChange={setIsEnrolling}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-lg shadow-2xl">
          <DialogHeader className="space-y-4">
            <div className="flex flex-col items-center gap-2">
              <span className="text-[9px] font-black text-primary uppercase tracking-[0.4em]">Growing In Faith Global Church</span>
              <DialogTitle className="text-2xl font-black uppercase italic">Membership Enrollment</DialogTitle>
            </div>
          </DialogHeader>
          <form onSubmit={handleEnrollMember} className="space-y-6 pt-4">
            <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase">Full Name</Label><Input required className="bg-white/5 border-white/10 rounded-xl h-11 text-xs" value={enrollForm.fullName} onChange={e => setEnrollForm({...enrollForm, fullName: e.target.value})} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase">Tribe</Label>
                <Select value={enrollForm.tribe} onValueChange={v => setEnrollForm({...enrollForm, tribe: v})}>
                  <SelectTrigger className="h-11 bg-white/5 border-white/10 rounded-xl text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white border-white/10">{TRIBES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label className="text-[9px] font-black text-slate-500 uppercase">Role</Label>
                <Select value={enrollForm.roleId} onValueChange={v => setEnrollForm({...enrollForm, roleId: v})}>
                  <SelectTrigger className="h-11 bg-white/5 border-white/10 rounded-xl text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white border-white/10">{ROLES.map(r => <SelectItem key={r.id} value={r.id}>{r.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full text-[11px]">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "Confirm and Save"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
