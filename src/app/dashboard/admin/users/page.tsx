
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
  ChevronRight
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, doc, deleteDoc, updateDoc, query, setDoc, serverTimestamp } from "firebase/firestore";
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
  { id: "Coordinator", label: "Sector Commander" },
  { id: "High Command", label: "High Command" }
];

export default function UserManagement() {
  const { user: currentUser, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [enrollmentLoading, setEnrollmentLoading] = useState(false);

  const [newMember, setNewMember] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    tribe: "All Tribes",
    roleId: "Member",
    gender: "Male",
    city: "",
    country: "Zambia",
    spiritualInfo: ""
  });

  const profileRef = useMemoFirebase(() => 
    currentUser ? doc(firestore, "profiles", currentUser.uid) : null,
    [firestore, currentUser]
  );
  const { data: adminProfile } = useDoc(profileRef);

  const profilesQuery = useMemoFirebase(() => {
    if (!currentUser) return null;
    return query(collection(firestore, "profiles"));
  }, [firestore, currentUser]);
  
  const { data: profiles, isLoading: profilesLoading } = useCollection(profilesQuery);

  const isAdmin = checkIsAdmin(currentUser?.email, currentUser?.phoneNumber) || 
                  checkIsAdmin(adminProfile?.email, adminProfile?.phoneNumber);

  useEffect(() => {
    if (!isUserLoading && currentUser && !isAdmin && adminProfile) {
      router.push("/dashboard");
    }
  }, [currentUser, isUserLoading, router, isAdmin, adminProfile]);

  if (isUserLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
        <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs italic">Verifying High Command Clearance...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;
  }

  const handleUpdateStatus = async (userId: string, newStatus: string) => {
    try {
      const profileRef = doc(firestore, "profiles", userId);
      await updateDoc(profileRef, { status: newStatus, updatedAt: new Date().toISOString() });
      toast({ title: "Citizen Verified", description: `Dossier updated to ${newStatus}.` });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Error", description: e.message });
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      const profileRef = doc(firestore, "profiles", userId);
      await updateDoc(profileRef, { roleId: newRole, updatedAt: new Date().toISOString() });
      toast({ title: "Clearance Modified", description: `Authority level set to ${newRole}.` });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Error", description: e.message });
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to permanently remove this citizen from the grid?")) return;
    try {
      const profileRef = doc(firestore, "profiles", userId);
      await deleteDoc(profileRef);
      toast({ title: "Identity Terminated" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Error", description: e.message });
    }
  };

  const handleEnrollMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnrollmentLoading(true);
    try {
      const citizenId = `CIT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      const newDocRef = doc(firestore, "profiles", citizenId);
      
      await setDoc(newDocRef, {
        ...newMember,
        id: citizenId,
        status: "Active",
        hubId: "Global Network",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        enrolledBy: currentUser?.uid
      });

      toast({ title: "Citizen Enrolled", description: `${newMember.fullName} has been added to the GIFGC grid.` });
      setIsEnrolling(false);
      setNewMember({
        fullName: "",
        email: "",
        phoneNumber: "",
        tribe: "All Tribes",
        roleId: "Member",
        gender: "Male",
        city: "",
        country: "Zambia",
        spiritualInfo: ""
      });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Enrollment Failed", description: err.message });
    } finally {
      setEnrollmentLoading(false);
    }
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
              High Command Terminal
            </div>
            <h2 className="text-4xl md:text-5xl font-black italic uppercase leading-none">Membership List</h2>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mt-2">Growing In Faith Global Church Grid</p>
          </div>
          
          <Dialog open={isEnrolling} onOpenChange={setIsEnrolling}>
            <DialogTrigger asChild>
              <Button className="h-14 px-8 rounded-2xl bg-primary text-white font-black uppercase text-[10px] tracking-widest shadow-2xl transition-all hover:scale-[1.02]">
                <UserPlus className="h-4 w-4 mr-2" />
                Enroll New Citizen
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] mb-2">
                  <UserPlus className="h-4 w-4" />
                  Enrollment Protocol
                </div>
                <DialogTitle className="text-3xl font-black uppercase italic">New Citizen Dossier</DialogTitle>
                <DialogDescription className="text-slate-400 font-medium">
                  Manually establish coordinates for a new church member within the global grid.
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleEnrollMember} className="space-y-8 pt-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Full Legal Name</Label>
                    <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={newMember.fullName} onChange={(e) => setNewMember({...newMember, fullName: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Contact Email</Label>
                    <Input type="email" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={newMember.email} onChange={(e) => setNewMember({...newMember, email: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Signal (Phone)</Label>
                    <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={newMember.phoneNumber} onChange={(e) => setNewMember({...newMember, phoneNumber: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Tribe Alignment</Label>
                    <Select onValueChange={(v) => setNewMember({...newMember, tribe: v})} defaultValue={newMember.tribe}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                        <SelectValue placeholder="Select Tribe" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                        {TRIBES.map(t => <SelectItem key={t} value={t} className="uppercase font-bold text-[10px]">{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Mandate Clearance</Label>
                    <Select onValueChange={(v) => setNewMember({...newMember, roleId: v})} defaultValue={newMember.roleId}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                        <SelectValue placeholder="Select Role" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                        {ROLES.map(r => <SelectItem key={r.id} value={r.id} className="uppercase font-bold text-[10px]">{r.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Gender</Label>
                    <Select onValueChange={(v) => setNewMember({...newMember, gender: v})} defaultValue={newMember.gender}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                        <SelectValue placeholder="Select Gender" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                        <SelectItem value="Male" className="uppercase font-bold text-[10px]">MALE</SelectItem>
                        <SelectItem value="Female" className="uppercase font-bold text-[10px]">FEMALE</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">City</Label>
                    <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={newMember.city} onChange={(e) => setNewMember({...newMember, city: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Country</Label>
                    <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={newMember.country} onChange={(e) => setNewMember({...newMember, country: e.target.value})} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Spiritual Intel / Giftings</Label>
                  <Textarea className="bg-white/5 border-white/10 min-h-[100px] rounded-xl text-white text-xs" value={newMember.spiritualInfo} onChange={(e) => setNewMember({...newMember, spiritualInfo: e.target.value})} placeholder="Describe ministry focus, giftings, etc." />
                </div>

                <Button type="submit" disabled={enrollmentLoading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl transition-all active:scale-95">
                  {enrollmentLoading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <CheckCircle2 className="h-5 w-5 mr-2" />}
                  Finalize Enrollment
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="relative group flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
            <Input 
              placeholder="Scan membership (name, email, phone, tribe)..." 
              className="pl-10 h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Badge className="bg-primary/10 text-primary border-none font-black text-[10px] px-6 h-14 rounded-2xl flex items-center justify-center shrink-0">
            <Signal className="h-3 w-3 mr-2" />
            {profiles?.length || 0} Citizens Enrolled
          </Badge>
        </div>
      </header>

      <div className="bg-white rounded-[2.5rem] border shadow-2xl overflow-hidden mx-2">
        {profilesLoading ? (
          <div className="p-32 text-center uppercase font-black text-[10px] tracking-widest text-slate-400 animate-pulse flex flex-col items-center gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            Synchronizing Member Dossiers...
          </div>
        ) : (
          <ScrollArea className="w-full">
            <div className="min-w-[1000px]">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow className="hover:bg-transparent border-slate-100">
                    <TableHead className="w-[300px] text-[10px] font-black uppercase tracking-widest text-slate-400 py-6 pl-8">Citizen Identity</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Contact Signal</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Mandate Alignment</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Sector</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-400">Status</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest text-slate-400 pr-8">Protocol</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-64 text-center">
                        <div className="space-y-4">
                          <Users className="h-12 w-12 mx-auto text-slate-200" />
                          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">No citizens found in this sector intelligence.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((profile) => {
                      const isMemberAdmin = checkIsAdmin(profile.email, profile.phoneNumber);
                      return (
                        <TableRow key={profile.id} className="hover:bg-slate-50/50 transition-colors border-slate-50 group">
                          <TableCell className="py-5 pl-8">
                            <div className="flex items-center gap-4">
                              <Avatar className="h-12 w-12 ring-2 ring-primary/5 shadow-sm group-hover:scale-105 transition-transform">
                                <AvatarImage src={profile.photoURL} className="object-cover" />
                                <AvatarFallback className="bg-primary text-white font-black text-xs">
                                  {profile.fullName?.[0] || profile.phoneNumber?.[0] || 'C'}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col min-w-0">
                                <span className="font-black uppercase italic text-sm text-slate-900 truncate">{profile.fullName || "Recruit"}</span>
                                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">ID: {profile.id.substring(0,12).toUpperCase()}</span>
                              </div>
                            </div>
                          </TableCell>
                          
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                                <Mail className="h-3 w-3 text-primary/40" />
                                <span className="truncate max-w-[150px]">{profile.email || "No Email"}</span>
                              </div>
                              <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                                <Phone className="h-3 w-3 text-primary/40" />
                                <span>{profile.phoneNumber || "No Signal"}</span>
                              </div>
                            </div>
                          </TableCell>

                          <TableCell>
                            <div className="space-y-1.5">
                              <Badge className="bg-primary/10 text-primary border-none text-[8px] font-black uppercase tracking-tighter px-2">
                                {profile.roleId}
                              </Badge>
                              <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                <LayoutGrid className="h-2.5 w-2.5" />
                                {profile.tribe || "All Tribes"}
                              </div>
                            </div>
                          </TableCell>

                          <TableCell>
                            <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase italic">
                              <MapPin className="h-3.5 w-3.5 text-primary" />
                              <span className="truncate max-w-[120px]">{profile.hubId || "Global Network"}</span>
                            </div>
                          </TableCell>

                          <TableCell>
                            <Badge className={
                              profile.status === "Active" || isMemberAdmin 
                                ? "bg-emerald-500 text-white border-none text-[8px] font-black uppercase" 
                                : "bg-yellow-500 text-white border-none text-[8px] font-black uppercase"
                            }>
                              {isMemberAdmin ? "High Command" : profile.status}
                            </Badge>
                          </TableCell>

                          <TableCell className="text-right pr-8">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-100 transition-all">
                                  <MoreHorizontal className="h-5 w-5 text-slate-400" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-64 rounded-2xl p-2 shadow-2xl border-slate-100 bg-white">
                                <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-3 py-3">Access Protocol</DropdownMenuLabel>
                                
                                {(profile.status !== "Active" && !isMemberAdmin) && (
                                  <DropdownMenuItem className="rounded-xl h-11 font-bold text-xs text-emerald-600 focus:bg-emerald-50 cursor-pointer gap-3" onClick={() => handleUpdateStatus(profile.id, "Active")}>
                                    <CheckCircle2 className="h-4 w-4" /> Verify Citizen
                                  </DropdownMenuItem>
                                )}
                                
                                <DropdownMenuItem className="rounded-xl h-11 font-bold text-xs cursor-pointer gap-3" onClick={() => handleUpdateRole(profile.id, "Coordinator")}>
                                  <Shield className="h-4 w-4 text-primary" /> Assign Leader Mantle
                                </DropdownMenuItem>
                                <DropdownMenuItem className="rounded-xl h-11 font-bold text-xs cursor-pointer gap-3" onClick={() => handleUpdateRole(profile.id, "Member")}>
                                  <User className="h-4 w-4 text-slate-400" /> Revert to Member
                                </DropdownMenuItem>
                                
                                <DropdownMenuSeparator className="bg-slate-50 mx-2" />
                                <DropdownMenuItem 
                                  className="text-destructive rounded-xl h-11 font-bold text-xs disabled:opacity-50 cursor-pointer gap-3 focus:bg-red-50 focus:text-red-600" 
                                  disabled={isMemberAdmin} 
                                  onClick={() => handleDeleteUser(profile.id)}
                                >
                                  <Trash2 className="h-4 w-4" /> Terminate Signal Link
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
    </div>
  );
}
