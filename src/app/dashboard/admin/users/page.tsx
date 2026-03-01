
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
  LayoutGrid
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, doc, deleteDoc, updateDoc, query } from "firebase/firestore";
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

export default function UserManagement() {
  const { user: currentUser, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");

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

  const filteredUsers = (profiles || []).filter(p => 
    p.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.phoneNumber?.includes(searchTerm) ||
    p.tribe?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <Shield className="h-5 w-5" />
              High Command Terminal
            </div>
            <h2 className="text-4xl md:text-5xl font-black italic uppercase leading-none">Membership List</h2>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mt-2">Growing In Faith Global Church Grid</p>
          </div>
          <Badge className="bg-primary/10 text-primary border-none font-black text-[10px] px-4 py-2 rounded-full w-fit">
            <Signal className="h-3 w-3 mr-2 inline" />
            {profiles?.length || 0} Citizens Enrolled
          </Badge>
        </div>
        
        <div className="relative group pt-4">
          <Search className="absolute left-4 top-[calc(50%+8px)] -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
          <Input 
            placeholder="Scan membership (name, email, phone, tribe)..." 
            className="pl-10 h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white/50 backdrop-blur-sm focus-visible:ring-primary shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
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
                                  {profile.fullName?.[0] || profile.phoneNumber?.[0]}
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
                              <MapPin className="h-3 w-3 text-primary" />
                              {profile.hubId || "Global Network"}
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
