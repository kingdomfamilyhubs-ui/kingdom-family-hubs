"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Plus, 
  Users, 
  Flame, 
  BookOpen, 
  Home, 
  Sparkles, 
  Heart, 
  Loader2, 
  Network,
  ChevronRight,
  Zap,
  Globe,
  Wallet,
  UserPlus,
  ShieldCheck,
  Compass,
  Edit3,
  Trash2,
  MoreVertical,
  MoreHorizontal
} from "lucide-react";
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, setDoc, arrayUnion, updateDoc, deleteDoc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useResponsive } from "@/hooks/use-responsive";
import { cn } from "@/lib/utils";

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com", "growinginfaithglobalchurch@gmail.com"];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

const COMMUNITY_TYPES = [
  { id: "COMPOUND", label: "Neighborhood / Compound", icon: Home, color: "bg-emerald-500", example: "Chipata Community" },
  { id: "MINISTRY", label: "Church Ministry", icon: Zap, color: "bg-amber-500", example: "Youth Ministry" },
  { id: "LEADERSHIP", label: "Leadership Team", icon: ShieldCheck, color: "bg-primary", example: "Grid Sector Command" },
  { id: "PRAYER", label: "Prayer & Warfare", icon: Flame, color: "bg-red-500", example: "Midnight Intercession" },
  { id: "BIBLE_STUDY", label: "Bible Study", icon: BookOpen, color: "bg-blue-500", example: "Foundations Class" },
  { id: "FELLOWSHIP", label: "Fellowship", icon: Heart, color: "bg-purple-500", example: "Couples Circle" },
  { id: "DISCIPLESHIP", label: "Discipleship", icon: Compass, color: "bg-indigo-500", example: "Mastery Group" },
  { id: "GLOBAL", label: "Global Network", icon: Globe, color: "bg-slate-900", example: "International Hub" },
];

export default function CommunitiesDiscovery() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { isMobile } = useResponsive();
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedCommunity, setSelectedCommunity] = useState<any>(null);
  const [communityToDelete, setCommunityToDelete] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  
  const [form, setForm] = useState({
    name: "",
    description: "",
    type: "GLOBAL",
  });

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const communitiesQuery = useMemoFirebase(() => 
    query(collection(firestore, "communities"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: communities, isLoading } = useCollection(communitiesQuery);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber) || 
                  profile?.roleId === "High Command" || profile?.roleId === "Coordinator";

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !form.name.trim()) return;

    setSubmitting(true);
    try {
      const groupId = doc(collection(firestore, "communities")).id;
      const groupData = {
        id: groupId,
        name: form.name,
        description: form.description,
        type: form.type,
        creatorId: user.uid,
        memberIds: [user.uid],
        lastMessage: "Community established.",
        lastMessageAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await setDoc(doc(firestore, "communities", groupId), groupData);
      
      toast({ title: "Community Established", description: `${form.name} signal is now active.` });
      setIsCreating(false);
      resetForm();
      router.push(`/dashboard/communities/${groupId}`);
    } catch (e) {
      toast({ variant: "destructive", title: "Establishment Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCommunity) return;

    setSubmitting(true);
    try {
      await updateDoc(doc(firestore, "communities", selectedCommunity.id), {
        name: form.name,
        description: form.description,
        type: form.type,
        updatedAt: serverTimestamp()
      });
      
      toast({ title: "Signal Synchronized", description: "Community dossier updated." });
      setIsEditing(false);
      resetForm();
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!communityToDelete) return;
    setSubmitting(true);
    try {
      await deleteDoc(doc(firestore, "communities", communityToDelete.id));
      toast({ title: "Signal Terminated", description: "Community removed from the grid." });
      setCommunityToDelete(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Termination Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm({ name: "", description: "", type: "GLOBAL" });
    setSelectedCommunity(null);
  };

  const openEdit = (community: any) => {
    setSelectedCommunity(community);
    setForm({
      name: community.name,
      description: community.description,
      type: community.type
    });
    setIsEditing(true);
  };

  const handleJoin = async (community: any) => {
    if (!user) return;
    try {
      await updateDoc(doc(firestore, "communities", community.id), {
        memberIds: arrayUnion(user.uid)
      });
      toast({ title: "Signal Joined", description: `You are now part of ${community.name}.` });
      router.push(`/dashboard/communities/${community.id}`);
    } catch (e) {
      toast({ variant: "destructive", title: "Join Failed" });
    }
  };

  const filteredCommunities = (communities || []).filter(c => 
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.type?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-6 px-2">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <Network className="h-4 w-4" />
              Community Sectors
            </div>
            <h2 className={cn("font-black italic uppercase leading-none text-slate-900 truncate", isMobile ? "text-3xl" : "text-5xl")}>Connect Groups</h2>
            <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">Categorized neighborhood hubs, ministry teams, and leadership strategy circles.</p>
          </div>
          
          <Dialog open={isCreating} onOpenChange={(v) => { setIsCreating(v); if (!v) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="h-14 px-8 bg-[#0b0e14] text-white font-black uppercase rounded-2xl tracking-widest text-[10px] shadow-xl shrink-0 w-full md:w-auto hover:bg-black transition-all">
                <Plus className="h-4 w-4 mr-2 text-primary" /> Establish Group
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg overflow-y-auto max-h-[90vh]">
              <DialogHeader>
                <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] tracking-widest mb-2">
                  <ShieldCheck className="h-4 w-4" /> Sector Establishment
                </div>
                <DialogTitle className="text-3xl font-black uppercase italic">New Community Signal</DialogTitle>
                <DialogDescription className="text-slate-400 font-medium pt-2">Establish a specialized coordinate for your community sector.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-6 pt-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Sector Category</Label>
                  <Select value={form.type} onValueChange={(v) => setForm({...form, type: v})}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                      {COMMUNITY_TYPES.map(t => (
                        <SelectItem key={t.id} value={t.id} className="text-[10px] font-bold uppercase py-3">{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Group Title</Label>
                  <Input required placeholder="e.g. Chipata Fellowship" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Mission Description</Label>
                  <Textarea className="bg-white/5 border-white/10 rounded-xl text-white min-h-[100px] text-sm" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} placeholder="Describe the purpose of this sector..." />
                </div>
                <Button type="submit" disabled={submitting} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Network className="h-4 w-4 mr-2" />}
                  Finalize Coordinate
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        
        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan for community sectors (e.g. Youth, Chipata)..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Scanning Grid...</p>
        </div>
      ) : filteredCommunities.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 mx-2">
          <Network className="h-12 w-12 mx-auto text-slate-200 mb-4" />
          <h3 className="text-lg font-black uppercase italic text-slate-300">No matching signals found.</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-2">
          {filteredCommunities.map((community) => {
            const typeInfo = COMMUNITY_TYPES.find(t => t.id === community.type) || COMMUNITY_TYPES[COMMUNITY_TYPES.length - 1];
            const isMember = community.memberIds?.includes(user?.uid);
            const canManage = isAdmin || community.creatorId === user?.uid;

            return (
              <Card key={community.id} className="rounded-[3rem] border-none bg-white shadow-xl hover:shadow-2xl transition-all overflow-hidden flex flex-col group h-full border border-slate-100">
                <CardHeader className="p-8 pb-4">
                  <div className="flex justify-between items-start mb-6">
                    <div className={`h-16 w-16 rounded-[1.8rem] ${typeInfo.color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0`}>
                      <typeInfo.icon className="h-8 w-8" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="ghost" className="text-[8px] font-black uppercase tracking-widest bg-slate-100 text-slate-500 shrink-0 px-3 py-1">{community.type}</Badge>
                      {canManage && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-slate-100">
                              <MoreHorizontal className="h-4 w-4 text-slate-400" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 bg-[#0b0e14] text-white border-white/10 rounded-2xl p-2 shadow-2xl">
                            <DropdownMenuItem onClick={() => openEdit(community)} className="rounded-xl h-10 font-bold text-xs gap-3 focus:bg-white/5 cursor-pointer">
                              <Edit3 className="h-4 w-4 text-primary" /> Manage Signal
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setCommunityToDelete(community)} className="rounded-xl h-10 font-bold text-xs gap-3 text-red-500 focus:bg-red-500/10 cursor-pointer">
                              <Trash2 className="h-4 w-4" /> Terminate Signal
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </div>
                  <CardTitle className="text-2xl font-black uppercase italic leading-none group-hover:text-primary transition-colors truncate">{community.name}</CardTitle>
                  <p className="text-xs text-slate-400 font-medium leading-relaxed italic line-clamp-2 mt-4 min-h-[3rem]">"{community.description || 'Strategic Kingdom community sector coordinate.'}"</p>
                </CardHeader>
                <CardContent className="px-8 py-0 flex-1">
                  <div className="flex items-center gap-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-t border-slate-50 pt-6 pb-6">
                    <span className="flex items-center gap-2"><Users className="h-4 w-4 text-primary shrink-0" /> {community.memberIds?.length || 1} Citizens</span>
                    {isMember && (
                      <div className="flex items-center gap-1.5 ml-auto bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full border border-emerald-100">
                        <ShieldCheck className="h-3 w-3" />
                        <span>Aligned</span>
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="p-8 pt-0">
                  {isMember ? (
                    <Button onClick={() => router.push(`/dashboard/communities/${community.id}`)} className="w-full h-14 bg-[#0b0e14] text-white rounded-2xl font-black uppercase text-[10px] hover:bg-black transition-all">
                      Access Signal <ChevronRight className="ml-2 h-4 w-4 text-primary" />
                    </Button>
                  ) : (
                    <Button onClick={() => handleJoin(community)} className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase text-[10px] shadow-lg hover:bg-primary/90 transition-all">
                      Align with Sector <Plus className="ml-2 h-4 w-4" />
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* EDIT DIALOG */}
      <Dialog open={isEditing} onOpenChange={(v) => { setIsEditing(v); if (!v) resetForm(); }}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg overflow-y-auto max-h-[90vh]">
          <DialogHeader>
            <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] tracking-widest mb-2">
              <ShieldCheck className="h-4 w-4" /> Sector Management
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic">Update Community Signal</DialogTitle>
            <DialogDescription className="text-slate-400 font-medium pt-2">Modify the specialized coordinate for this community sector.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-6 pt-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Sector Category</Label>
              <Select value={form.type} onValueChange={(v) => setForm({...form, type: v})}>
                <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                  {COMMUNITY_TYPES.map(t => (
                    <SelectItem key={t.id} value={t.id} className="text-[10px] font-bold uppercase py-3">{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Group Title</Label>
              <Input required placeholder="e.g. Chipata Fellowship" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Mission Description</Label>
              <Textarea className="bg-white/5 border-white/10 rounded-xl text-white min-h-[100px] text-sm" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} placeholder="Describe the purpose of this sector..." />
            </div>
            <Button type="submit" disabled={submitting} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Network className="h-4 w-4 mr-2" />}
              Sync Signal
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* DELETE ALERT */}
      <AlertDialog open={!!communityToDelete} onOpenChange={(v) => !v && setCommunityToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10 shadow-2xl">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6">
              <Trash2 className="h-8 w-8 text-red-500" />
            </div>
            <AlertDialogTitle className="text-2xl md:text-3xl font-black uppercase italic text-center">Terminate Signal?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-sm md:text-base font-medium italic pt-4 text-center leading-relaxed">
              "This action will permanently remove <strong>{communityToDelete?.name}</strong> from the global grid. All messages and tactical reports within this sector will be lost."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-8 flex flex-col sm:flex-row gap-4">
            <AlertDialogCancel className="bg-white/5 border-none rounded-full h-14 flex-1 px-8 text-slate-400 font-black uppercase text-[10px] tracking-widest">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white rounded-full h-14 flex-1 px-10 font-black uppercase text-[10px] tracking-widest shadow-xl shadow-red-600/20">
              Terminate Signal
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
