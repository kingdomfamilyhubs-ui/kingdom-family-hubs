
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
import { Search, MoreHorizontal, Shield, User, Clock, CheckCircle, AlertTriangle, Lock } from "lucide-react";
import { useUser } from "@/firebase";

const ADMIN_EMAIL = "kingdomfamilyhubs@gmail.com";

const INITIAL_USERS = [
  { id: 1, name: "Admin User", email: "kingdomfamilyhubs@gmail.com", role: "Admin", status: "Active", hub: "Central Office" },
  { id: 2, name: "Sarah Johnson", email: "sarah@hub.net", role: "Coordinator", status: "Active", hub: "London Central" },
  { id: 3, name: "Mark Davis", email: "mark.d@email.com", role: "Member", status: "Active", hub: "London Central" },
  { id: 4, name: "Maria Garcia", email: "m.garcia@outlook.com", role: "Member", status: "Pending", hub: "New York Uptown" },
  { id: 5, name: "David Miller", email: "miller.d@domain.org", role: "Coordinator", status: "Suspended", hub: "New York Uptown" },
];

export default function UserManagement() {
  const { user, isLoading: authLoading } = useUser();
  const router = useRouter();
  const [users, setUsers] = useState(INITIAL_USERS);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!authLoading && user?.email !== ADMIN_EMAIL) {
      router.push("/dashboard");
    }
  }, [user, authLoading, router]);

  if (authLoading || user?.email !== ADMIN_EMAIL) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4 animate-fade-in">
        <Lock className="h-12 w-12 text-primary opacity-20" />
        <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs italic">Verifying Clearance...</p>
      </div>
    );
  }

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Active": return <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20 border-none"><CheckCircle className="h-3 w-3 mr-1" /> Active</Badge>;
      case "Pending": return <Badge className="bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 border-none"><Clock className="h-3 w-3 mr-1" /> Pending</Badge>;
      case "Suspended": return <Badge className="bg-red-500/10 text-red-600 hover:bg-red-500/20 border-none"><AlertTriangle className="h-3 w-3 mr-1" /> Suspended</Badge>;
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
            {filteredUsers.map((user) => (
              <TableRow key={user.id} className="hover:bg-slate-50 transition-colors">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 ring-2 ring-primary/10">
                      <AvatarImage src={`https://picsum.photos/seed/${user.id}/100/100`} />
                      <AvatarFallback>{user.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">{user.name}</span>
                      <span className="text-[10px] text-muted-foreground font-medium">{user.email}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {user.role === "Admin" ? <Shield className="h-4 w-4 text-primary" /> : <User className="h-4 w-4 text-muted-foreground" />}
                    <span className="text-xs font-bold uppercase tracking-tight">{user.role}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-xs font-medium text-muted-foreground uppercase">{user.hub}</span>
                </TableCell>
                <TableCell>
                  {getStatusBadge(user.status)}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2">
                      <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-2 py-3">Manage Access</DropdownMenuLabel>
                      <DropdownMenuItem className="rounded-xl h-10 font-bold text-xs">View Dossier</DropdownMenuItem>
                      <DropdownMenuItem className="rounded-xl h-10 font-bold text-xs">Modify Clearance</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-2 py-3">Status Protocols</DropdownMenuLabel>
                      <DropdownMenuItem className="text-green-600 rounded-xl h-10 font-bold text-xs">Activate Signal</DropdownMenuItem>
                      <DropdownMenuItem className="text-yellow-600 rounded-xl h-10 font-bold text-xs">Mark Pending</DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600 rounded-xl h-10 font-bold text-xs">Suspend Access</DropdownMenuItem>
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
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="rounded-full px-6 h-9" disabled>Previous</Button>
          <Button variant="outline" size="sm" className="rounded-full px-6 h-9" disabled>Next</Button>
        </div>
      </div>
    </div>
  );
}
