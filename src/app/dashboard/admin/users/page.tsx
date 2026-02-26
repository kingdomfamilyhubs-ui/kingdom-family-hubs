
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
import { Search, MoreHorizontal, Shield, User, Trash2, Loader2, CheckCircle2, ShieldAlert, Signal } from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, doc, deleteDoc, updateDoc, query } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { useMemoFirebase } from "@/firebase/provider";

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com"];
const ADMIN_PHONES = ["+260961797238", "+0961797238", "0961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\s/g, "");
    return ADMIN_PHONES.some(p => cleaned.includes(p));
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
        <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs italic">Verifying Clearance...</p>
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
    p.phoneNumber?.includes(searchTerm)
  );

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20">
      <header className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <Shield className="h-5 w-5" />
              High Command
            </div>
            <h2 className="text-4xl font-black italic uppercase leading-none">Citizen Registry</h2>
          </div>
          <Badge className="bg-primary/10 text-primary border-none font-black text-[10px] px-3 py-1.5 rounded-full">
            <Signal className="h-3 w-3 mr-2 inline" />
            {profiles?.length || 0} Registered
          </Badge>
        </div>
        
        <div className="relative group pt-4">
          <Search className="absolute left-4 top-[calc(50%+8px)] -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Scan grid (name, email, phone)..." 
            className="pl-10 h-14 rounded-2xl border-none ring-1 ring-slate-200"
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
            {filteredUsers.length === 0 ? (
              <div className="p-20 text-center space-y-4">
                <User className="h-10 w-10 mx-auto text-slate-200" />
                <p className="text-[10px] font-black uppercase text-slate-400">No citizens found in this sector.</p>
              </div>
            ) : filteredUsers.map((profile) => (
              <div key={profile.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4 min-w-0">
                  <Avatar className="h-12 w-12 ring-2 ring-primary/5 shrink-0">
                    <AvatarImage src={profile.photoURL} className="object-cover" />
                    <AvatarFallback className="bg-primary text-white font-black text-xs">{profile.fullName?.[0] || profile.phoneNumber?.[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-sm leading-tight truncate">{profile.fullName || profile.phoneNumber}</span>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className="bg-primary/10 text-primary border-none text-[7px] font-black uppercase px-1.5">{profile.roleId}</Badge>
                      <Badge className={profile.status === "Active" || checkIsAdmin(profile.email, profile.phoneNumber) ? "bg-emerald-500 text-white border-none text-[7px] font-black uppercase px-1.5" : "bg-yellow-500 text-white border-none text-[7px] font-black uppercase px-1.5"}>
                        {checkIsAdmin(profile.email, profile.phoneNumber) ? "Verified" : profile.status}
                      </Badge>
                    </div>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl shrink-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 shadow-xl">
                    <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-2 py-3">Access Protocol</DropdownMenuLabel>
                    
                    {profile.status !== "Active" && !checkIsAdmin(profile.email, profile.phoneNumber) && (
                      <DropdownMenuItem className="rounded-xl h-10 font-bold text-xs text-emerald-600 focus:bg-emerald-50" onClick={() => handleUpdateStatus(profile.id, "Active")}>
                        <CheckCircle2 className="h-3 w-3 mr-2" /> Verify Citizen
                      </DropdownMenuItem>
                    )}
                    
                    <DropdownMenuItem className="rounded-xl h-10 font-bold text-xs" onClick={() => handleUpdateRole(profile.id, "Coordinator")}>
                      <Shield className="h-3 w-3 mr-2 text-primary" /> Assign Leader
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-xl h-10 font-bold text-xs" onClick={() => handleUpdateRole(profile.id, "Member")}>
                      <User className="h-3 w-3 mr-2" /> Assign Member
                    </DropdownMenuItem>
                    
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive rounded-xl h-10 font-bold text-xs disabled:opacity-50" disabled={checkIsAdmin(profile.email, profile.phoneNumber)} onClick={() => handleDeleteUser(profile.id)}>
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
