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
import { Search, MoreHorizontal, Shield, User, Clock, CheckCircle2, Ban, Lock, Trash2, Loader2 } from "lucide-react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collectionGroup, doc, deleteDoc, updateDoc, query } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { useMemoFirebase } from "@/firebase/provider";

const ADMIN_EMAIL = "kingdomfamilyhubs@gmail.com";

export default function UserManagement() {
  const { user: currentUser, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");

  const profilesQuery = useMemoFirebase(() => {
    // UNRESTRICTED SCAN: Accessing all profiles for management
    if (!currentUser) return null;
    return collectionGroup(firestore, "profile");
  }, [firestore, currentUser]);
  
  const { data: profiles, isLoading: profilesLoading } = useCollection(profilesQuery);

  useEffect(() => {
    if (!isUserLoading && currentUser?.email !== ADMIN_EMAIL) {
      router.push("/dashboard");
    }
  }, [currentUser, isUserLoading, router]);

  if (isUserLoading || currentUser?.email !== ADMIN_EMAIL) {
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
    p.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.username?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-8 animate-fade-in">
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
          <Shield className="h-5 w-5" />
          High Command
        </div>
        <h2 className="text-4xl font-black italic uppercase leading-none">Citizen Registry</h2>
        
        <div className="relative group pt-4">
          <Search className="absolute left-4 top-[calc(50%+8px)] -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Scan grid..." 
            className="pl-10 h-12 rounded-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="bg-white rounded-[2rem] border shadow-sm overflow-hidden">
        {profilesLoading ? (
          <div className="p-20 text-center uppercase font-black text-[10px] tracking-widest text-slate-400 animate-pulse flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin" />
            Syncing...
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredUsers.map((profile) => (
              <div key={profile.id} className="p-5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12 ring-2 ring-primary/5">
                    <AvatarImage src={profile.photoURL} />
                    <AvatarFallback className="bg-primary text-white font-black text-xs">{profile.fullName?.[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="font-bold text-sm leading-tight">{profile.fullName}</span>
                    <span className="text-[9px] text-muted-foreground font-black uppercase tracking-widest">{profile.roleId} • {profile.hubId || "Global"}</span>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 shadow-xl">
                    <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-2 py-3">Access Protocol</DropdownMenuLabel>
                    <DropdownMenuItem className="rounded-xl h-10 font-bold text-xs" onClick={() => handleUpdateRole(profile.id, "Coordinator")}>
                      <Shield className="h-3 w-3 mr-2 text-primary" /> Assign Leader
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-xl h-10 font-bold text-xs" onClick={() => handleUpdateRole(profile.id, "Member")}>
                      <User className="h-3 w-3 mr-2" /> Assign Member
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive rounded-xl h-10 font-bold text-xs" onClick={() => handleDeleteUser(profile.id)}>
                      <Trash2 className="h-3 w-3 mr-2" /> Terminate Link
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}