
"use client";

import React, { useState, useRef } from "react";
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
  MoreHorizontal,
  Camera,
  ImageIcon
} from "lucide-react";
import { useFirestore, useCollection, useUser, useDoc } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, setDoc, arrayUnion, updateDoc, deleteDoc, where } from "firebase/firestore";
import { setDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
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
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";
import { AutoTranslate } from "@/components/auto-translate";
import { usePerspective } from "@/context/PerspectiveContext";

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

function CommunityCover({ src, communityId }: { src?: string, communityId: string }) {
  const resolved = useResolvedMedia(src);
  return <img src={resolved || `https://picsum.photos/seed/comm_${communityId}/800/400`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />;
}

export default function CommunitiesDiscovery() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { isMobile } = useResponsive();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { perspective } = usePerspective();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedCommunity, setSelectedCommunity] = useState<any>(null);
  const [communityToDelete, setCommunityToDelete] = useState<any>(null);
  
  const [form, setForm] = useState({
    name: "",
    description: "",
    type: "GLOBAL",
    headerURL: "",
    targetAccount: perspective
  });

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  // SECTOR SEGMENTATION: Filter communities by the active mantle
  const communitiesQuery = useMemoFirebase(() => 
    firestore ? query(
      collection(firestore, "communities"), 
      where("targetAccount", "==", perspective),
      orderBy("createdAt", "desc")
    ) : null,
    [firestore, perspective]
  );
  const { data: communities, isLoading } = useCollection(communitiesQuery);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber) || 
                  profile?.roleId === "High Command" || profile?.roleId === "Coordinator";

  const handleHeaderUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const signalId = `comm_header_${Date.now()}`;
      await storeMedia(signalId, file);
      setForm(prev => ({ ...prev, headerURL: signalId }));
      toast({ title: "Banner Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !form.name.trim()) return;

    const groupId = doc(collection(firestore!, "communities")).id;
    const groupData = {
      id: groupId,
      name: form.name,
      description: form.description,
      type: form.type,
      headerURL: form.headerURL,
      targetAccount: form.targetAccount,
      creatorId: user.uid,
      memberIds: [user.uid],
      lastMessage: "Community established.",
      lastMessageAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    setDocumentNonBlocking(doc(firestore!, "communities", groupId), groupData, { merge: true });
    
    toast({ title: "Community Established", description: `${form.name} signal is now active.` });
    setIsCreating(false);
    resetForm();
    router.push(`/dashboard/communities/${groupId}`);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCommunity) return;

    updateDocumentNonBlocking(doc(firestore!, "communities", selectedCommunity.id), {
      name: form.name,
      description: form.description,
      type: form.type,
      headerURL: form.headerURL,
      targetAccount: form.targetAccount,
      updatedAt: serverTimestamp()
    });
    
    toast({ title: "Signal Synchronized", description: "Community dossier updated." });
    setIsEditing(false);
    resetForm();
  };

  const handleDelete = () => {
    if (!communityToDelete) return;
    deleteDocumentNonBlocking(doc(firestore!, "communities", communityToDelete.id));
    toast({ title: "Signal Terminated", description: "Community removed from the grid." });
    setCommunityToDelete(null);
  };

  const resetForm = () => {
    setForm({ name: "", description: "", type: "GLOBAL", headerURL: "", targetAccount: perspective });
    setSelectedCommunity(null);
  };

  const openEdit = (community: any) => {
    setSelectedCommunity(community);
    setForm({
      name: community.name,
      description: community.description,
      type: community.type,
      headerURL: community.headerURL || "",
      targetAccount: community.targetAccount || perspective
    });
    setIsEditing(true);
  };

  const handleJoin = (community: any) => {
    if (!user) return;
    updateDocumentNonBlocking(doc(firestore!, "communities", community.id), {
      memberIds: arrayUnion(user.uid)
    });
    toast({ title: "Signal Joined", description: `You are now part of ${community.name}.` });
    router.push(`/dashboard/communities/${community.id}`);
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
              {perspective} Sector Communities
            </div>
            <h2 className={cn("font-black italic uppercase leading-none text-slate-900 truncate", isMobile ? "text-3xl" : "text-5xl")}>Connect Groups</h2>
            <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">Neighborhood hubs, ministry teams, and leadership strategy circles.</p>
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
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Target Perspective</Label>
                  <Select value={form.targetAccount} onValueChange={(v) => setForm({...form, targetAccount: v})}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white text-[10px] font-bold uppercase">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                      <SelectItem value="VISITOR" className="text-[10px] font-bold uppercase">VISITOR CENTRE</SelectItem>
                      <SelectItem value="HUB" className="text-[10px] font-bold uppercase">FAMILY HUB</SelectItem>
                      <SelectItem value="CHURCH" className="text-[10px] font-bold uppercase">CHURCH CITIZENSHIP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Sector Category</Label>
                  <Select value={form.type} onValueChange={(v) => setForm({...form, type: v})}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white text-[10px] font-bold uppercase">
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
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Strategic Banner</Label>
                  <div 
                    className="aspect-video bg-white/5 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-3 cursor-pointer overflow-hidden relative group"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {form.headerURL ? (
                      <CommunityCover src={form.headerURL} communityId="form" />
                    ) : (
                      <>
                        <ImageIcon className="h-8 w-8 text-slate-600 group-hover:text-primary transition-colors" />
                        <span className="text-[9px] font-black uppercase text-slate-500">Authorized Image Sync</span>
                      </>
                    )}
                    {isUploading && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      </div>
                    )}
                  </div>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleHeaderUpload} />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Group Title</Label>
                  <Input required placeholder="e.g. Chipata Fellowship" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Mission Description</Label>
                  <Textarea className="bg-white/5 border-white/10 rounded-xl text-white min-h-[100px] text-sm" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} placeholder="Describe the purpose of this sector..." />
                </div>
                <Button type="submit" disabled={isUploading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                  {isUploading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Network className="h-4 w-4 mr-2" />}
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
          <h3 className="text-lg font-black uppercase italic text-slate-300">No matching signals found for this sector.</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-2">
          {filteredCommunities.map((community) => {
            const typeInfo = COMMUNITY_TYPES.find(t => t.id === community.type) || COMMUNITY_TYPES[COMMUNITY_TYPES.length - 1];
            const isMember = community.memberIds?.includes(user?.uid);
            const canManage = isAdmin || community.creatorId === user?.uid;

            return (
              <Card key={community.id} className="rounded-[2.5rem] border-none bg-white shadow-xl hover:shadow-2xl transition-all overflow-hidden flex flex-col group h-full border border-slate-100 relative">
                <div className="aspect-video relative overflow-hidden bg-slate-900 shrink-0">
                  <CommunityCover src={community.headerURL} communityId={community.id} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute top-4 right-4 flex gap-2">
                    <Badge className={cn("text-white border-none font-black text-[7px] uppercase px-3 py-1 rounded-full shadow-lg", typeInfo.color)}>
                      {community.type}
                    </Badge>
                  </div>
                  {canManage && (
                    <div className="absolute top-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl bg-white/10 backdrop-blur-md text-white border border-white/10">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-48 bg-[#0b0e14] text-white border-white/10 rounded-2xl p-2 shadow-2xl">
                          <DropdownMenuItem onClick={() => openEdit(community)} className="rounded-xl h-10 font-bold text-xs gap-3 focus:bg-white/5 cursor-pointer">
                            <Edit3 className="h-4 w-4 text-primary" /> Manage Signal
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setCommunityToDelete(community)} className="rounded-xl h-10 font-bold text-xs gap-3 text-red-500 focus:bg-red-500/10 cursor-pointer">
                            <Trash2 className="h-4 w-4" /> Terminate Signal
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  )}
                  <div className="absolute bottom-4 left-6 right-6">
                     <h4 className="text-white font-black uppercase italic text-xl leading-none truncate drop-shadow-xl">
                       <AutoTranslate>{community.name}</AutoTranslate>
                     </h4>
                  </div>
                </div>

                <CardContent className="p-8 space-y-6 flex-1 flex flex-col justify-between">
                  <p className="text-xs text-slate-500 italic leading-relaxed line-clamp-2">
                    "<AutoTranslate>{community.description || 'Strategic Kingdom community sector coordinate.'}</AutoTranslate>"
                  </p>
                  
                  <div className="flex items-center gap-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-t border-slate-50 pt-6">
                    <span className="flex items-center gap-2"><Users className="h-4 w-4 text-primary shrink-0" /> {community.memberIds?.length || 1} Aligned</span>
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

      <Dialog open={isEditing} onOpenChange={(v) => { setIsEditing(v); if (!v) resetForm(); }}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg overflow-y-auto max-h-[90vh]">
          <DialogHeader>
            <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] tracking-widest mb-2">
              <ShieldCheck className="h-4 w-4" /> Sector Management
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic">Update Community Signal</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-6 pt-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Target Perspective</Label>
              <Select value={form.targetAccount} onValueChange={(v) => setForm({...form, targetAccount: v})}>
                <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white text-[10px] font-bold uppercase">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                  <SelectItem value="VISITOR" className="text-[10px] font-bold uppercase">VISITOR CENTRE</SelectItem>
                  <SelectItem value="HUB" className="text-[10px] font-bold uppercase">FAMILY HUB</SelectItem>
                  <SelectItem value="CHURCH" className="text-[10px] font-bold uppercase">CHURCH CITIZENSHIP</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Sector Category</Label>
              <Select value={form.type} onValueChange={(v) => setForm({...form, type: v})}>
                <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white text-[10px] font-bold uppercase">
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
              <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Strategic Banner</Label>
              <div 
                className="aspect-video bg-white/5 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-3 cursor-pointer overflow-hidden relative group"
                onClick={() => fileInputRef.current?.click()}
              >
                <CommunityCover src={form.headerURL} communityId="form" />
                {isUploading && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Camera className="h-8 w-8 text-white" />
                </div>
              </div>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleHeaderUpload} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Group Title</Label>
              <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Mission Description</Label>
              <Textarea className="bg-white/5 border-white/10 rounded-xl text-white min-h-[100px] text-sm" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} />
            </div>
            <Button type="submit" disabled={isUploading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
              <Network className="h-4 w-4 mr-2" /> Sync Signal
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!communityToDelete} onOpenChange={(v) => !v && setCommunityToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10 shadow-2xl">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6">
              <Trash2 className="h-8 w-8 text-red-500" />
            </div>
            <AlertDialogTitle className="text-2xl font-black uppercase italic text-center">Terminate Signal?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-center pt-4 italic">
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
