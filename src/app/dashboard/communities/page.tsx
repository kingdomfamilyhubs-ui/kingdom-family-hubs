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
  UserPlus
} from "lucide-react";
import { useFirestore, useCollection, useUser } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, setDoc, arrayUnion } from "firebase/firestore";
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
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useResponsive } from "@/hooks/use-responsive";
import { cn } from "@/lib/utils";

const COMMUNITY_TYPES = [
  { id: "PRAYER", label: "Prayer & Warfare", icon: Flame, color: "bg-red-500" },
  { id: "COMPOUND", label: "Compound / Neighborhood", icon: Home, color: "bg-emerald-500" },
  { id: "BIBLE_STUDY", label: "Bible Study", icon: BookOpen, color: "bg-blue-500" },
  { id: "FELLOWSHIP", label: "Fellowship", icon: Heart, color: "bg-purple-500" },
  { id: "DISCIPLESHIP", label: "Discipleship", icon: Zap, color: "bg-amber-500" },
  { id: "BRIDGE_EVENT", label: "Bridge Event", icon: Sparkles, color: "bg-primary" },
  { id: "MIRACLE_HOUSE", label: "Miracle House", icon: Zap, color: "bg-indigo-500" },
  { id: "CONTRIBUTION", label: "Contribution", icon: Wallet, color: "bg-slate-700" },
  { id: "FOLLOWUP", label: "Follow-up & Visitation", icon: UserPlus, color: "bg-pink-500" },
  { id: "GENERAL", label: "General Community", icon: Globe, color: "bg-slate-900" },
];

export default function CommunitiesDiscovery() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { isMobile } = useResponsive();
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [newGroup, setNewGroup] = useState({
    name: "",
    description: "",
    type: "GENERAL",
  });

  const communitiesQuery = useMemoFirebase(() => 
    query(collection(firestore, "communities"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: communities, isLoading } = useCollection(communitiesQuery);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newGroup.name.trim()) return;

    setSubmitting(true);
    try {
      const groupId = doc(collection(firestore, "communities")).id;
      const groupData = {
        id: groupId,
        name: newGroup.name,
        description: newGroup.description,
        type: newGroup.type,
        creatorId: user.uid,
        memberIds: [user.uid],
        lastMessage: "Community established.",
        lastMessageAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await setDoc(doc(firestore, "communities", groupId), groupData);
      
      toast({ title: "Community Established", description: `${newGroup.name} signal is now active.` });
      setIsCreating(false);
      setNewGroup({ name: "", description: "", type: "GENERAL" });
      router.push(`/dashboard/communities/${groupId}`);
    } catch (e) {
      toast({ variant: "destructive", title: "Establishment Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoin = async (community: any) => {
    if (!user) return;
    try {
      await setDoc(doc(firestore, "communities", community.id), {
        memberIds: arrayUnion(user.uid)
      }, { merge: true });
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
              Kingdom Grid
            </div>
            <h2 className={cn("font-black italic uppercase leading-none text-slate-900 truncate", isMobile ? "text-3xl" : "text-5xl")}>Communities</h2>
            <p className="text-muted-foreground text-xs font-medium leading-relaxed max-w-2xl">Establish neighborhood compound signals, Bible study groups, and strategic intercession circles.</p>
          </div>
          
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button className="h-14 px-8 bg-primary text-white font-black uppercase rounded-2xl tracking-widest text-[10px] shadow-xl shrink-0 w-full md:w-auto">
                <Plus className="h-4 w-4 mr-2" /> Establish Community
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg overflow-y-auto max-h-[90vh]">
              <DialogHeader>
                <DialogTitle className="text-3xl font-black uppercase italic">New Community Signal</DialogTitle>
                <DialogDescription className="text-slate-400 font-medium pt-2">Establish a new coordinate for fellowship and coordination.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-6 pt-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Community Type</Label>
                  <Select value={newGroup.type} onValueChange={(v) => setNewGroup({...newGroup, type: v})}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                      {COMMUNITY_TYPES.map(t => (
                        <SelectItem key={t.id} value={t.id} className="text-[10px] font-bold uppercase">{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Community Name</Label>
                  <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={newGroup.name} onChange={(e) => setNewGroup({...newGroup, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Brief Intelligence (Description)</Label>
                  <Textarea className="bg-white/5 border-white/10 rounded-xl text-white min-h-[100px]" value={newGroup.description} onChange={(e) => setNewGroup({...newGroup, description: e.target.value})} />
                </div>
                <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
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
            placeholder="Scan for communities..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-[10px] font-black uppercase text-slate-400 mt-4">Scanning Grid...</p>
        </div>
      ) : filteredCommunities.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 mx-2">
          <Network className="h-12 w-12 mx-auto text-slate-200 mb-4" />
          <h3 className="text-lg font-black uppercase italic text-slate-300">No matching signals found.</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-2">
          {filteredCommunities.map((community) => {
            const typeInfo = COMMUNITY_TYPES.find(t => t.id === community.type) || COMMUNITY_TYPES[COMMUNITY_TYPES.length - 1];
            const isMember = community.memberIds?.includes(user?.uid);

            return (
              <Card key={community.id} className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-xl hover:shadow-2xl transition-all overflow-hidden flex flex-col group border border-white/5 h-full">
                <CardHeader className="p-8 pb-4">
                  <div className="flex justify-between items-start mb-6">
                    <div className={`h-14 w-14 rounded-2xl ${typeInfo.color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform shrink-0`}>
                      <typeInfo.icon className="h-7 w-7" />
                    </div>
                    <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-white/10 shrink-0">{community.type}</Badge>
                  </div>
                  <CardTitle className="text-2xl font-black uppercase italic leading-none group-hover:text-primary transition-colors truncate">{community.name}</CardTitle>
                  <p className="text-xs text-slate-400 font-medium leading-relaxed italic line-clamp-2 mt-3 min-h-[3rem]">"{community.description || 'Strategic Kingdom community coordinate.'}"</p>
                </CardHeader>
                <CardContent className="p-8 pt-4 flex-1">
                  <div className="flex items-center gap-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-t border-white/5 pt-6">
                    <span className="flex items-center gap-1.5 min-w-0 flex-1 truncate"><Users className="h-3.5 w-3.5 text-primary shrink-0" /> {community.memberIds?.length || 1} citizens</span>
                    {isMember && <Badge className="bg-emerald-500/10 text-emerald-500 border-none px-2 py-0.5 ml-auto shrink-0">ALIGNED</Badge>}
                  </div>
                </CardContent>
                <CardFooter className="p-8 pt-0">
                  {isMember ? (
                    <Button onClick={() => router.push(`/dashboard/communities/${community.id}`)} className="w-full h-12 bg-white text-black rounded-xl font-black uppercase text-[10px] hover:bg-slate-100 transition-colors">
                      Access Signal <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : (
                    <Button onClick={() => handleJoin(community)} className="w-full h-12 bg-primary text-white rounded-xl font-black uppercase text-[10px] shadow-lg hover:bg-primary/90 transition-all">
                      Join Community <Plus className="ml-2 h-4 w-4" />
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
