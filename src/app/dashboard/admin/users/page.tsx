
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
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
import { Search, MoreHorizontal, Shield, User, Clock, CheckCircle, AlertTriangle, Lock, UserPlus, Trash2, Ban } from "lucide-react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collectionGroup, doc, deleteDoc, updateDoc, query, where } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { useMemoFirebase } from "@/firebase/provider";

const ADMIN_EMAIL = "kingdomfamilyhubs@gmail.com";

export default function UserManagement() {
  const { user: currentUser, isLoading: authLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");

  // Using collectionGroup to find all UserProfile docs regardless of which user they belong to
  // This requires a Firestore index, but for the prototype we use it as the primary way to list citizens
  const profilesQuery = useMemoFirebase(() => collectionGroup(firestore, "profile"), [firestore]);
  const { data: profiles, isLoading: profilesLoading } = useCollection(profilesQuery);

  useEffect(() => {
    if (!authLoading && currentUser?.email !== ADMIN_EMAIL) {
      router.push("/dashboard");
    }
  }, [currentUser, authLoading, router]);

  if (authLoading || currentUser?.email !== ADMIN_EMAIL) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4 animate-fade-in">
        <Lock className="h-12 w-12 text-primary opacity-20" />
        <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs italic">Verifying Clearance...</p>
      </div>
    );
  }

  const handleUpdateStatus = async (userId: string, newStatus: string) => {
    try {
      const profileRef = doc(firestore, "users", userId, "profile", "UserProfile");
      await updateDoc(profileRef, { status: newStatus, updatedAt: new Date().toISOString() });
      toast({ title: "Status Synchronized", description: `Citizen status updated to ${newStatus}.` });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Error", description: e.message });
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      const profileRef = doc(firestore, "users", userId, "profile", "UserProfile");
      await updateDoc(profileRef, { roleId: newRole, updatedAt: new Date().toISOString() });
      toast({ title: "Clearance Modified", description: `Citizen authority level set to ${newRole}.` });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Error", description: e.message });
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to permanently remove this citizen from the grid?")) return;
    try {
      const profileRef = doc(firestore, "users", userId, "profile", "UserProfile");
      await deleteDoc(profileRef);
      toast({ title: "Identity Terminated", description: "The citizen dossier has been removed from the network." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Error", description: e.message });
    }
  };

  const filteredUsers = (profiles || []).filter(p => 
    p.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.username?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Active": return <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20 border-none"><CheckCircle className="h-3 w-3 mr-1" /> Active</Badge>;
      case "Pending": return <Badge className="bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 border-none"><Clock className="h-3 w-3 mr-1" /> Pending</Badge>;
      case "Suspended": return <Badge className="bg-red-500/10 text-red-600 hover:bg-red-500/20 border-none"><Ban className="h-3 w-3 mr-1" /> Suspended</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold font-headline text-primary uppercase italic">Command Center</h2>
          <p className="text-muted-foreground font-medium">Manage citizen roles, access levels, and community status.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name or email..." 
            className="pl-10 h-12 rounded-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="bg-card rounded-[2rem] border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="w-[300px] font-black uppercase tracking-widest text-[10px]">Citizen</TableHead>
              <TableHead className="font-black uppercase tracking-widest text-[10px]">Authority</TableHead>
              <TableHead className="font-black uppercase tracking-widest text-[10px]">Assigned Hub</TableHead>
              <TableHead className="font-black uppercase tracking-widest text-[10px]">Signal Status</TableHead>
              <TableHead className="text-right font-black uppercase tracking-widest text-[10px]">Protocols</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {profilesLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-20 uppercase font-black text-[10px] tracking-widest text-slate-400">Scanning Grid...</TableCell>
              </TableRow>
            ) : filteredUsers.map((profile) => (
              <TableRow key={profile.id} className="hover:bg-slate-50 transition-colors">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 ring-2 ring-primary/10">
                      <AvatarImage src={profile.photoURL || `https://picsum.photos/seed/${profile.id}/100/100`} />
                      <AvatarFallback>{profile.username?.[0] || profile.email?.[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">{profile.firstName} {profile.lastName}</span>
                      <span className="text-[10px] text-muted-foreground font-medium">{profile.email}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {profile.roleId === "Admin" ? <Shield className="h-4 w-4 text-primary" /> : <User className="h-4 w-4 text-muted-foreground" />}
                    <span className="text-xs font-bold uppercase tracking-tight">{profile.roleId}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-xs font-medium text-muted-foreground uppercase">{profile.hubId || "Unassigned"}</span>
                </TableCell>
                <TableCell>
                  {getStatusBadge(profile.status)}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 shadow-xl border-slate-100">
                      <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-2 py-3">Manage Access</DropdownMenuLabel>
                      <DropdownMenuItem className="rounded-xl h-10 font-bold text-xs" onClick={() => handleUpdateRole(profile.id, "Coordinator")}>
                        <Shield className="h-3 w-3 mr-2 text-primary" /> Assign Leader
                      </DropdownMenuItem>
                      <DropdownMenuItem className="rounded-xl h-10 font-bold text-xs" onClick={() => handleUpdateRole(profile.id, "Member")}>
                        <User className="h-3 w-3 mr-2" /> Assign Member
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-2 py-3">Status Protocols</DropdownMenuLabel>
                      <DropdownMenuItem className="text-green-600 rounded-xl h-10 font-bold text-xs" onClick={() => handleUpdateStatus(profile.id, "Active")}>
                        <CheckCircle className="h-3 w-3 mr-2" /> Activate Signal
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600 rounded-xl h-10 font-bold text-xs" onClick={() => handleUpdateStatus(profile.id, "Suspended")}>
                        <Ban className="h-3 w-3 mr-2" /> Suspend Access
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive rounded-xl h-10 font-bold text-xs" onClick={() => handleDeleteUser(profile.id)}>
                        <Trash2 className="h-3 w-3 mr-2" /> Terminate Identity
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-muted-foreground pt-4">
        <p>Verified: {filteredUsers.length} Citizens</p>
      </div>
    </div>
  );
}
