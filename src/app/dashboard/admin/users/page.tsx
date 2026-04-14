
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
  Crown,
  Star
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
import { cn } from "@/lib/utils";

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
  { code: "GBP", symbol: "£", label: "British Pound" },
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
  
  const [nowDate, setNowDate] = useState<Date | null>(null);
  useEffect(() => {
    setNowDate(new Date());
  }, []);

  const [isLoggingGiving, setIsLoggingGiving] = useState(false);
  const [targetCitizen, setTargetCitizen] = useState<any>(null);
  const [givingForm, setGivingForm] = useState({
    amount: "",
    type: "TITHE" as "TITHE" | "SEED" | "OFFERING" | "MEMBERSHIP",
    currency: "ZMW"
  });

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
    if (service) setMandateDate(getMostRecentDate(service.day));
  }, [selectedService]);

  const attendanceId = mandateDate ? `${mandateDate}_${selectedService}` : "";

  const [memberForm, setMemberForm] = useState({
    fullName: "", email: "", phoneNumber: "", tribe: "All Tribes", roleId: "Member",
    gender: "Male", city: "", country: "Zambia", spiritualInfo: "",
    isNewCreation: true, waterBaptized: false, spiritBaptized: false, completedCourses: []
  });

  const profilesQuery = useMemoFirebase(() => query(collection(firestore, "profiles")), [firestore]);
  const { data: profiles, isLoading: profilesLoading } = useCollection(profilesQuery);

  const transactionsQuery = useMemoFirebase(() => query(collection(firestore, "transactions")), [firestore]);
  const { data: allTransactions } = useCollection(transactionsQuery);

  const globalAttendanceRef = useMemoFirebase(() => 
    attendanceId ? doc(firestore, "global_attendance", attendanceId) : null,
    [firestore, attendanceId]
  );
  const { data: attendance } = useDoc(globalAttendanceRef);

  const isAdmin = true; // High-level admin view

  const calculateGiving = (userId: string) => {
    if (!nowDate) return { weekly: 0, monthly: 0, annual: 0, isMembershipPaid: false };
    const userTx = (allTransactions || []).filter(tx => tx.userId === userId && tx.status === "VERIFIED");
    const sum = (txs: any[]) => txs.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

    const startOfMonth = new Date(nowDate.getFullYear(), nowDate.getMonth(), 1);
    const getParsedDate = (tx: any) => tx.createdAt?.toDate ? tx.createdAt.toDate() : (tx.createdAt?.seconds ? new Date(tx.createdAt.seconds * 1000) : new Date(tx.createdAt));

    const isMembershipPaid = userTx.some(tx => {
      const d = getParsedDate(tx);
      return tx.type === "MEMBERSHIP" && d >= startOfMonth;
    });

    return { isMembershipPaid };
  };

  const handleLogGiving = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCitizen || !givingForm.amount) return;
    try {
      await addDoc(collection(firestore, "transactions"), {
        userId: targetCitizen.id,
        userName: targetCitizen.fullName,
        amount: parseFloat(givingForm.amount),
        currency: givingForm.currency,
        currencySymbol: "K",
        type: givingForm.type,
        status: "VERIFIED",
        createdAt: serverTimestamp()
      });
      toast({ title: "Treasury Sync Active" });
      setIsLoggingGiving(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Error" });
    }
  };

  const toggleGlobalAttendance = async (memberId: string) => {
    if (!globalAttendanceRef) return;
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
      toast({ title: isPresent ? "Presence Rescinded" : "Presence Logged" });
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failure" });
    }
  };

  const filteredUsers = (profiles || []).filter(p => 
    p.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.tribe?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden">
      <header className="space-y-6 px-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <Shield className="h-5 w-5" />
              Member Registry
            </div>
            <h2 className="text-4xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Church Register</h2>
          </div>
          <Button onClick={() => setIsEnrolling(true)} className="h-14 px-8 rounded-2xl bg-primary text-white font-black uppercase text-[10px] shadow-2xl">
            <UserPlus className="h-4 w-4 mr-2" /> Enroll Member
          </Button>
        </div>

        <Tabs value={activeView} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full flex overflow-x-auto scrollbar-hide">
            <TabsTrigger value="members" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Personnel</TabsTrigger>
            <TabsTrigger value="attendance" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Attendance</TabsTrigger>
            <TabsTrigger value="treasury" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Membership Tracking</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Scan registry..." 
            className="pl-10 h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="bg-[#0b0e14] text-white rounded-[2.5rem] shadow-2xl overflow-hidden mx-2">
        <div className="overflow-x-auto w-full">
          <Table>
            <TableHeader className="bg-white/5">
              <TableRow className="hover:bg-transparent border-white/5">
                <TableHead className="min-w-[200px] text-[10px] font-black uppercase tracking-widest text-slate-500 py-6 pl-8">Member Identity</TableHead>
                <TableHead className="min-w-[120px] text-[10px] font-black uppercase tracking-widest text-slate-500">Maturity</TableHead>
                <TableHead className="min-w-[100px] text-[10px] font-black uppercase tracking-widest text-slate-500 text-center">Membership</TableHead>
                <TableHead className="min-w-[100px] text-[10px] font-black uppercase tracking-widest text-slate-500">Signal</TableHead>
                <TableHead className="text-right text-[10px] font-black uppercase tracking-widest text-slate-500 pr-8">Protocol</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow className="border-none"><TableCell colSpan={5} className="h-64 text-center text-[10px] font-black uppercase text-slate-600">No personnel detected.</TableCell></TableRow>
              ) : (
                filteredUsers.map((profile) => {
                  const giving = calculateGiving(profile.id);
                  const isPresent = attendance?.presentUserIds?.includes(profile.id);
                  return (
                    <TableRow key={profile.id} className="hover:bg-white/[0.02] transition-colors border-white/5">
                      <TableCell className="py-5 pl-8">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-12 w-12 ring-2 ring-primary/20"><AvatarImage src={profile.photoURL} /><AvatarFallback>{profile.fullName?.[0]}</AvatarFallback></Avatar>
                          <div className="flex flex-col">
                            <span className="font-black uppercase italic text-sm">{profile.fullName}</span>
                            <span className="text-[8px] font-bold text-slate-500 uppercase">{profile.tribe} Tribe • {profile.roleId}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          {profile.waterBaptized && <Badge className="bg-emerald-600 text-white text-[7px] font-black uppercase">Water</Badge>}
                          {profile.spiritBaptized && <Badge className="bg-amber-600 text-white text-[7px] font-black uppercase">Spirit</Badge>}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge className={cn("text-[7px] font-black", giving.isMembershipPaid ? "bg-emerald-600 text-white" : "bg-red-600/20 text-red-500")}>
                          {giving.isMembershipPaid ? <Star className="h-2 w-2 mr-1 inline fill-current" /> : <AlertCircle className="h-2 w-2 mr-1 inline" />}
                          {giving.isMembershipPaid ? "COVENANT MET" : "PENDING"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={isPresent ? "bg-emerald-600 text-white text-[7px] font-black" : "bg-red-600 text-white text-[7px] font-black"}>
                          {isPresent ? "PRESENT" : "ABSENT"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-8">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-white/5"><MoreHorizontal className="h-5 w-5 text-slate-500" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-64 bg-[#0b0e14] text-white border-white/10 rounded-2xl">
                            <DropdownMenuItem className="gap-3 text-xs font-bold uppercase"><Edit3 className="h-4 w-4 text-primary" /> Edit Dossier</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { setTargetCitizen(profile); setIsLoggingGiving(true); }} className="gap-3 text-xs font-bold uppercase"><Star className="h-4 w-4 text-amber-500" /> Log Membership</DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-white/5" />
                            <DropdownMenuItem className="text-red-500 gap-3 text-xs font-bold uppercase"><Trash2 className="h-4 w-4" /> Terminate Link</DropdownMenuItem>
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
      </div>

      <Dialog open={isLoggingGiving} onOpenChange={setIsLoggingGiving}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10">
          <DialogHeader>
            <DialogTitle className="text-3xl font-black uppercase italic">Membership Tracking</DialogTitle>
            <DialogDescription className="text-slate-400">Recording citizenship fulfillment for {targetCitizen?.fullName}.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleLogGiving} className="space-y-6 pt-6">
            <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Amount (ZMW)</Label><Input type="number" required value={givingForm.amount} onChange={e => setGivingForm({...givingForm, amount: e.target.value})} className="h-14 bg-white/5 border-white/10 text-white" /></div>
            <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Authorize Entry</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
