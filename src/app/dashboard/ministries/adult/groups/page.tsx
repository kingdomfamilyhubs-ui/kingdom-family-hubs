"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, doc, serverTimestamp } from "firebase/firestore";
import { setDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  ChevronLeft, 
  Plus, 
  Search, 
  Loader2, 
  Trash2, 
  Users, 
  ShieldCheck,
  Edit3,
  MapPin,
  Clock,
  Layers,
  Zap,
  ImageIcon,
  Camera,
  ChevronRight,
  UserCheck
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";

const CHURCH_ID = "global-grid";

function GroupCover({ src, groupId }: { src?: string, groupId: string }) {
  const resolved = useResolvedMedia(src);
  if (!resolved && !src) return <div className="w-full h-full bg-[#0b0e14] flex items-center justify-center opacity-20"><Users className="h-10 w-10 text-white" /></div>;
  return <img src={resolved || src} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />;
}

export default function AdultGroupsRoster() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    leaderName: "",
    location: "Online",
    meetingTime: "18:00",
    headerURL: ""
  });

  const groupsQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`), orderBy("name", "asc")) : null,
    [firestore]
  );
  const { data: groups, isLoading } = useCollection(groupsQuery);

  const handleHeaderUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const signalId = `group_header_${Date.now()}`;
      await storeMedia(signalId, file);
      setForm(prev => ({ ...prev, headerURL: signalId }));
      toast({ title: "Visual Signal Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !user) return;
    setSubmitting(true);
    
    try {
      const groupId = isEditing && selectedGroup ? selectedGroup.id : doc(collection(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`)).id;
      
      const payload = {
        ...form,
        id: groupId,
        churchId: CHURCH_ID,
        ministryId: "adult",
        updatedAt: serverTimestamp(),
        createdAt: isEditing && selectedGroup ? selectedGroup.createdAt : serverTimestamp(),
        createdBy: isEditing && selectedGroup ? selectedGroup.createdBy : user.uid
      };

      setDocumentNonBlocking(doc(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId), payload, { merge: true });

      toast({ title: isEditing ? "Group Updated" : "Group Established", description: `${form.name} coordinates synchronized.` });
      setIsAdding(false);
      setIsEditing(false);
      setSelectedGroup(null);
      resetForm();
    } catch (err) {
      toast({ variant: "destructive", title: "Operation Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Confirm termination of this group signal? This action is irreversible.")) return;
    deleteDocumentNonBlocking(doc(firestore!, `churches/${CHURCH_ID}/ministries/adult/groups`, id));
    toast({ title: "Signal Rescinded" });
  };

  const startEdit = (group: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedGroup(group);
    setForm({
      name: group.name,
      description: group.description || "",
      leaderName: group.leaderName || "",
      location: group.location || "Online",
      meetingTime: group.meetingTime || "18:00",
      headerURL: group.headerURL || ""
    });
    setIsEditing(true);
    setIsAdding(true);
  };

  const resetForm = () => {
    setForm({ name: "", description: "", leaderName: "", location: "Online", meetingTime: "18:00", headerURL: "" });
  };

  const filteredGroups = (groups || []).filter(g => 
    g.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.leaderName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 mb-4" onClick={() => router.push('/dashboard/ministries/adult')}>
              <ChevronLeft className="h-4 w-4 mr-2" /> Back
            </Button>
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <Layers className="h-5 w-5" />
              Sector Roster
            </div>
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Adult Groups</h2>
          </div>
          
          <Dialog open={isAdding} onOpenChange={(v) => { setIsAdding(v); if(!v) { setIsEditing(false); setSelectedGroup(null); resetForm(); } }}>
            <DialogTrigger asChild>
              <Button onClick={() => { setIsEditing(false); resetForm(); }} className="h-14 px-8 rounded-2xl bg-[#0b0e14] text-white font-black uppercase text-[10px] shadow-2xl">
                <Plus className="h-4 w-4 mr-2 text-primary" /> Establish Group
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-3xl font-black uppercase italic">{isEditing ? 'Correct Signal' : 'New Group Signal'}</DialogTitle>
                <DialogDescription className="text-slate-500">Archive group coordinates within the Adult Ministry grid.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSaveGroup} className="space-y-6 pt-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Group Banner</Label>
                  <div 
                    className="aspect-video bg-white/5 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-3 cursor-pointer overflow-hidden relative group"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {form.headerURL ? (
                      <GroupCover src={form.headerURL} groupId="form" />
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
                  <Label className="text-[10px] font-black uppercase text-slate-500">Group Name</Label>
                  <Input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="bg-white/5 border-white/10 h-12 text-white" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Group Leader</Label>
                  <Input required value={form.leaderName} onChange={e => setForm({...form, leaderName: e.target.value})} className="bg-white/5 border-white/10 h-12 text-white" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Location</Label><Input value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="bg-white/5 border-white/10 text-white h-12" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Meeting Time</Label><Input type="time" value={form.meetingTime} onChange={e => setForm({...form, meetingTime: e.target.value})} className="bg-white/5 border-white/10 text-white h-12" /></div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Intelligence Description</Label>
                  <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="bg-white/5 border-white/10 rounded-xl text-white text-xs h-24" />
                </div>
                <Button type="submit" disabled={submitting || isUploading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl transition-all">
                  {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Zap className="h-5 w-5 mr-2 text-primary" />}
                  {isEditing ? 'Authorize Overwrite' : 'Finalize Induction'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative group pt-4">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input placeholder="Scan groups by name or leader..." className="h-14 bg-white border-slate-100 rounded-2xl pl-12 shadow-sm text-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-1">
        {isLoading ? (
          <div className="col-span-full py-20 text-center opacity-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
        ) : filteredGroups.length === 0 ? (
          <Card className="col-span-full py-24 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100 mx-1">
             <p className="text-[10px] font-black uppercase text-slate-400">No active group signals detected.</p>
          </Card>
        ) : filteredGroups.map(g => (
          <Card key={g.id} className="rounded-[2.5rem] border-none shadow-md bg-white overflow-hidden hover:shadow-xl transition-all border border-slate-50 group flex flex-col h-full cursor-pointer" onClick={() => router.push(`/dashboard/ministries/adult/groups/${g.id}`)}>
             <div className="aspect-video relative overflow-hidden bg-slate-900 shrink-0">
                <GroupCover src={g.headerURL} groupId={g.id} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute top-4 right-4 flex gap-2">
                   <Badge className="bg-primary text-white border-none text-[7px] font-black uppercase px-2 py-0.5 rounded-full shadow-lg">ACTIVE</Badge>
                   <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={(e) => startEdit(g, e)} className="h-8 w-8 rounded-xl bg-white/10 backdrop-blur-md text-white border border-white/10 hover:bg-white/20">
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={(e) => handleDelete(g.id, e)} className="h-8 w-8 rounded-xl bg-red-600/20 backdrop-blur-md text-white border border-white/10 hover:bg-red-600">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                   </div>
                </div>
                <div className="absolute bottom-4 left-6 right-6">
                   <h4 className="text-white font-black uppercase italic text-xl leading-none truncate drop-shadow-lg"><AutoTranslate>{g.name}</AutoTranslate></h4>
                </div>
             </div>

             <CardContent className="p-8 space-y-6 flex-1 flex flex-col">
                <p className="text-xs text-slate-500 italic leading-relaxed line-clamp-2">"{g.description || 'Sector group for adult mandate alignment.'}"</p>
                <div className="space-y-3">
                   <div className="flex items-center gap-3 text-[9px] font-black uppercase text-slate-400"><UserCheck className="h-3.5 w-3.5 text-primary" /> Leader: {g.leaderName}</div>
                   <div className="flex items-center gap-3 text-[9px] font-black uppercase text-slate-400"><Clock className="h-3.5 w-3.5 text-primary" /> {g.meetingTime} • {g.location}</div>
                </div>
                <div className="pt-6 border-t border-slate-50 mt-auto">
                   <Button className="w-full h-11 bg-[#0b0e14] text-white rounded-xl font-black uppercase text-[9px] gap-2 hover:bg-black transition-all">
                      Open Group Portal <ChevronRight className="h-3.5 w-3.5" />
                   </Button>
                </div>
             </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}