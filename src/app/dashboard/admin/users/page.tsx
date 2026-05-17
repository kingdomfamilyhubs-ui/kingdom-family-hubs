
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
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, 
  MoreHorizontal, 
  Shield, 
  Trash2, 
  Loader2, 
  CheckCircle2, 
  Signal,
  UserPlus,
  Zap,
  Edit3,
  Users,
  Calendar,
  Swords,
  Globe,
  Phone,
  MessageCircle,
  Star,
  Clock,
  Heart,
  User,
  Check,
  ClipboardList,
  TrendingUp,
  Activity,
  AlertCircle,
  FileText,
  ShieldCheck,
  Banknote,
  BookOpen,
  MapPin,
  X
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, doc, deleteDoc, updateDoc, query, setDoc, serverTimestamp, addDoc, orderBy, increment, getDocs, where } from "firebase/firestore";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

const TRIBES = ["Eagles", "Lions", "Authorities", "All Tribes"];
const ROLES = ["Member", "Secretary", "Treasurer", "Coordinator", "High Command"];
const MARITAL_STATUS = ["SINGLE", "MARRIED", "ENGAGED", "DIVORCED", "SEPARATED", "WIDOWED"];
const INTEREST_AREAS = ["Worship", "Media", "Intercession", "Outreach", "Kids", "Hospitality", "Finance", "Leadership"];

const formatDate = (date: any) => {
  if (!date) return "N/A";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Recently";
    return d.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric'
    });
  } catch (e) {
    return "Recently";
  }
};

export default function MemberRegistry() {
  const { user: currentUser } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("members");
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [isViewingDossier, setIsViewingDossier] = useState(false);
  const [isEditingDossier, setIsEditingDossier] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const profilesQuery = useMemoFirebase(() => query(collection(firestore, "profiles"), orderBy("fullName", "asc")), [firestore]);
  const { data: profiles, isLoading: profilesLoading } = useCollection(profilesQuery);

  const transactionsQuery = useMemoFirebase(() => query(collection(firestore, "transactions")), [firestore]);
  const { data: allTransactions } = useCollection(transactionsQuery);

  const progressQuery = useMemoFirebase(() => query(collection(firestore, "progress"), where("isCompleted", "==", true)), [firestore]);
  const { data: allProgress } = useCollection(progressQuery);

  const filteredUsers = (profiles || []).filter(p => 
    p.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUpdateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) return;
    setSubmitting(true);
    try {
      await updateDoc(doc(firestore, "profiles", selectedMember.id), {
        ...selectedMember,
        updatedAt: serverTimestamp()
      });
      toast({ title: "Dossier Synchronized" });
      setIsEditingDossier(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Update Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const getMemberFinancials = (userId: string) => {
    return (allTransactions || []).filter(tx => tx.userId === userId && tx.status === "VERIFIED");
  };

  const getMemberCourses = (userId: string) => {
    return (allProgress || []).filter(p => p.userId === userId);
  };

  const calculateTotalGiving = (userId: string) => {
    return getMemberFinancials(userId).reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-20 px-1">
      <header className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-[10px] font-black uppercase text-primary tracking-[0.5em]">Growing In Faith Global Church</h2>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Member Registry</h2>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full flex">
            <TabsTrigger value="members" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Active Grid</TabsTrigger>
            <TabsTrigger value="followups" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Follow-up</TabsTrigger>
          </TabsList>

          <TabsContent value="members" className="mt-8 space-y-6">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input placeholder="Scan dossiers..." className="pl-12 h-14 rounded-2xl border-none ring-1 ring-slate-200" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>

            <div className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden border border-slate-100">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow><TableHead className="py-6 pl-8">Identity</TableHead><TableHead>Marital</TableHead><TableHead>Giving</TableHead><TableHead className="text-right pr-8">Actions</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {profilesLoading ? <TableRow><TableCell colSpan={4} className="h-64 text-center"><Loader2 className="animate-spin mx-auto text-primary" /></TableCell></TableRow> : 
                  filteredUsers.map(p => (
                    <TableRow key={p.id} className="hover:bg-slate-50">
                      <TableCell className="pl-8 py-5">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-10 w-10 ring-2 ring-primary/5"><AvatarImage src={p.photoURL} /><AvatarFallback>{p.fullName?.[0]}</AvatarFallback></Avatar>
                          <div className="flex flex-col"><span className="font-black uppercase italic text-xs">{p.fullName}</span><span className="text-[7px] font-bold text-slate-400 uppercase">{p.roleId} • {p.tribe}</span></div>
                        </div>
                      </TableCell>
                      <TableCell><Badge variant="outline" className="text-[7px] font-black">{p.maritalStatus}</Badge></TableCell>
                      <TableCell><span className="text-xs font-black text-emerald-600">K{calculateTotalGiving(p.id).toLocaleString()}</span></TableCell>
                      <TableCell className="text-right pr-8">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 rounded-2xl p-2 shadow-2xl">
                            <DropdownMenuItem onClick={() => { setSelectedMember(p); setIsViewingDossier(true); }} className="gap-2 font-bold uppercase text-[10px] py-3 cursor-pointer"><FileText className="h-3.5 w-3.5" /> View Dossier</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { setSelectedMember(p); setIsEditingDossier(true); }} className="gap-2 font-bold uppercase text-[10px] py-3 cursor-pointer"><Edit3 className="h-3.5 w-3.5 text-primary" /> Edit Signal</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => deleteDoc(doc(firestore, "profiles", p.id))} className="gap-2 font-bold uppercase text-[10px] py-3 text-red-500 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /> Terminate Log</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </header>

      {/* VIEW DOSSIER DIALOG */}
      <Dialog open={isViewingDossier} onOpenChange={setIsViewingDossier}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-0 max-w-4xl h-[85vh] flex flex-col overflow-hidden">
           <div className="p-8 md:p-12 bg-primary shrink-0 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-10 opacity-10"><Shield className="h-48 w-48" /></div>
             <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
               <Avatar className="h-32 w-32 rounded-3xl border-4 border-white/10 shadow-2xl"><AvatarImage src={selectedMember?.photoURL} /><AvatarFallback>{selectedMember?.fullName?.[0]}</AvatarFallback></Avatar>
               <div className="space-y-2 text-center md:text-left">
                 <Badge className="bg-white text-primary border-none font-black text-[9px] uppercase tracking-widest px-4 py-1">{selectedMember?.roleId}</Badge>
                 <DialogTitle className="text-4xl font-black uppercase italic leading-none">{selectedMember?.fullName}</DialogTitle>
                 <div className="flex flex-wrap gap-4 justify-center md:justify-start text-[10px] font-black uppercase text-white/50 tracking-widest">
                    <span className="flex items-center gap-2"><MapPin className="h-3 w-3" /> {selectedMember?.city}, {selectedMember?.country}</span>
                    <span className="flex items-center gap-2"><Phone className="h-3 w-3" /> {selectedMember?.phoneNumber}</span>
                 </div>
               </div>
             </div>
           </div>
           <ScrollArea className="flex-1 p-8 md:p-12 bg-white">
             <div className="space-y-12">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 <section className="space-y-6">
                    <h4 className="text-sm font-black uppercase italic text-primary border-l-4 border-primary pl-4">Personal Metrics</h4>
                    <div className="space-y-3">
                      {[
                        { l: "Marital Status", v: selectedMember?.maritalStatus },
                        { l: "Partner", v: selectedMember?.partnerName || "None Listed" },
                        { l: "Occupation", v: selectedMember?.occupation || "N/A" },
                        { l: "Birth Date", v: selectedMember?.dateOfBirth },
                        { l: "Address", v: selectedMember?.street }
                      ].map(m => (
                        <div key={m.l} className="flex justify-between border-b border-slate-50 py-2"><span className="text-[9px] font-bold text-slate-400 uppercase">{m.l}</span><span className="text-[10px] font-black uppercase text-slate-900">{m.v}</span></div>
                      ))}
                    </div>
                 </section>
                 <section className="space-y-6">
                    <h4 className="text-sm font-black uppercase italic text-primary border-l-4 border-primary pl-4">Spiritual Dossier</h4>
                    <div className="space-y-3">
                      {[
                        { l: "Salvation", v: selectedMember?.salvationDate || "N/A" },
                        { l: "Water Baptized", v: selectedMember?.waterBaptized ? "YES" : "NO" },
                        { l: "Spirit Baptized", v: selectedMember?.spiritBaptized ? "YES" : "NO" },
                        { l: "Cell Group", v: selectedMember?.cellGroupName || "None" },
                        { l: "Prev Church", v: selectedMember?.previousChurchName || "None" }
                      ].map(m => (
                        <div key={m.l} className="flex justify-between border-b border-slate-50 py-2"><span className="text-[9px] font-bold text-slate-400 uppercase">{m.l}</span><span className="text-[10px] font-black uppercase text-slate-900">{m.v}</span></div>
                      ))}
                    </div>
                 </section>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 <section className="space-y-6">
                    <h4 className="text-sm font-black uppercase italic text-primary border-l-4 border-primary pl-4">Mastered Protocols</h4>
                    <div className="space-y-2">
                       {getMemberCourses(selectedMember?.id).length === 0 ? (
                         <p className="text-xs italic text-slate-400">No certifications logged.</p>
                       ) : getMemberCourses(selectedMember?.id).map(p => (
                         <div key={p.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                           <ShieldCheck className="h-4 w-4 text-emerald-500" />
                           <span className="text-[10px] font-black uppercase text-slate-700 italic">{p.courseTitle}</span>
                         </div>
                       ))}
                    </div>
                 </section>
                 <section className="space-y-6">
                    <h4 className="text-sm font-black uppercase italic text-primary border-l-4 border-primary pl-4">Ministry Interests</h4>
                    <div className="flex flex-wrap gap-2">
                       {selectedMember?.ministryInterests?.map((i: string) => (
                         <Badge key={i} className="bg-primary/5 text-primary border-none text-[8px] font-black uppercase">{i}</Badge>
                       ))}
                    </div>
                 </section>
               </div>

               <section className="space-y-6">
                 <h4 className="text-sm font-black uppercase italic text-primary border-l-4 border-primary pl-4">Mission Intent</h4>
                 <div className="bg-slate-50 p-6 rounded-3xl italic text-slate-600 text-sm leading-relaxed">"{selectedMember?.reasonForJoining || "No declaration logged."}"</div>
               </section>

               <section className="space-y-6">
                 <h4 className="text-sm font-black uppercase italic text-primary border-l-4 border-primary pl-4">Giving History</h4>
                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {getMemberFinancials(selectedMember?.id).map((tx, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-white border border-slate-100 shadow-sm flex items-center justify-between">
                        <div className="space-y-0.5"><p className="text-[9px] font-black uppercase text-slate-400">{tx.type}</p><p className="text-[11px] font-bold text-slate-900">{formatDate(tx.createdAt)}</p></div>
                        <span className="text-xs font-black text-emerald-600">K{tx.amount}</span>
                      </div>
                    ))}
                 </div>
               </section>
             </div>
           </ScrollArea>
           <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 shrink-0">
             <Button variant="outline" onClick={() => setIsViewingDossier(false)} className="rounded-xl font-black uppercase text-[10px] border-2">Close</Button>
             <Button onClick={() => { setIsViewingDossier(false); setIsEditingDossier(true); }} className="rounded-xl font-black uppercase text-[10px] bg-[#0b0e14] text-white">Edit Coordinate</Button>
           </div>
        </DialogContent>
      </Dialog>

      {/* EDIT DOSSIER DIALOG */}
      <Dialog open={isEditingDossier} onOpenChange={setIsEditingDossier}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-0 max-w-4xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
          <DialogHeader className="p-10 shrink-0 border-b border-white/5">
            <DialogTitle className="text-3xl font-black uppercase italic">Edit Signal: {selectedMember?.fullName}</DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 p-10">
            <form onSubmit={handleUpdateMember} className="space-y-12 pb-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-8">
                  <h4 className="text-[10px] font-black uppercase text-primary tracking-widest border-b border-white/5 pb-2">Personal Coordinates</h4>
                  <div className="space-y-4">
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Full Name</Label><Input value={selectedMember?.fullName} onChange={e => setSelectedMember({...selectedMember, fullName: e.target.value})} className="bg-white/5 border-white/10 text-white" /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Gender</Label><Select onValueChange={v => setSelectedMember({...selectedMember, gender: v})} value={selectedMember?.gender}><SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white"><SelectItem value="male">MALE</SelectItem><SelectItem value="female">FEMALE</SelectItem></SelectContent></Select></div>
                      <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Birth Date</Label><Input type="date" value={selectedMember?.dateOfBirth} onChange={e => setSelectedMember({...selectedMember, dateOfBirth: e.target.value})} className="bg-white/5 border-white/10 text-white" /></div>
                    </div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Phone (WhatsApp)</Label><Input value={selectedMember?.phoneNumber} onChange={e => setSelectedMember({...selectedMember, phoneNumber: e.target.value})} className="bg-white/5 border-white/10 text-white" /></div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Marital Status</Label><Select onValueChange={v => setSelectedMember({...selectedMember, maritalStatus: v})} value={selectedMember?.maritalStatus}><SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white">{MARITAL_STATUS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent></Select></div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Partner / Fiancee Name</Label><Input value={selectedMember?.partnerName} onChange={e => setSelectedMember({...selectedMember, partnerName: e.target.value})} className="bg-white/5 border-white/10 text-white" /></div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Occupation</Label><Input value={selectedMember?.occupation} onChange={e => setSelectedMember({...selectedMember, occupation: e.target.value})} className="bg-white/5 border-white/10 text-white" /></div>
                  </div>
                </div>
                <div className="space-y-8">
                  <h4 className="text-[10px] font-black uppercase text-primary tracking-widest border-b border-white/5 pb-2">Institutional Alignment</h4>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Role</Label><Select onValueChange={v => setSelectedMember({...selectedMember, roleId: v})} value={selectedMember?.roleId}><SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white">{ROLES.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent></Select></div>
                      <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Tribe</Label><Select onValueChange={v => setSelectedMember({...selectedMember, tribe: v})} value={selectedMember?.tribe}><SelectTrigger className="bg-white/5 border-white/10"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 text-white">{TRIBES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select></div>
                    </div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">City</Label><Input value={selectedMember?.city} onChange={e => setSelectedMember({...selectedMember, city: e.target.value})} className="bg-white/5 border-white/10 text-white" /></div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Salvation Date</Label><Input type="date" value={selectedMember?.salvationDate} onChange={e => setSelectedMember({...selectedMember, salvationDate: e.target.value})} className="bg-white/5 border-white/10 text-white" /></div>
                    <div className="flex gap-4">
                       <div className="flex items-center gap-2"><Checkbox checked={selectedMember?.waterBaptized} onCheckedChange={v => setSelectedMember({...selectedMember, waterBaptized: !!v})} className="border-white" /><Label className="text-[9px] uppercase">Water Baptized</Label></div>
                       <div className="flex items-center gap-2"><Checkbox checked={selectedMember?.spiritBaptized} onCheckedChange={v => setSelectedMember({...selectedMember, spiritBaptized: !!v})} className="border-white" /><Label className="text-[9px] uppercase">Spirit Baptized</Label></div>
                    </div>
                    <div className="space-y-1.5"><Label className="text-[9px] uppercase text-slate-500">Cell Group Name</Label><Input value={selectedMember?.cellGroupName} onChange={e => setSelectedMember({...selectedMember, cellGroupName: e.target.value})} className="bg-white/5 border-white/10 text-white" /></div>
                  </div>
                </div>
              </div>
              <div className="space-y-6">
                 <h4 className="text-[10px] font-black uppercase text-primary tracking-widest border-b border-white/5 pb-2">Ministry Interests</h4>
                 <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {INTEREST_AREAS.map(area => (
                      <div key={area} className="flex items-center gap-3">
                         <Checkbox 
                           checked={(selectedMember?.ministryInterests || []).includes(area)} 
                           onCheckedChange={(checked) => {
                             const current = selectedMember?.ministryInterests || [];
                             const next = checked ? [...current, area] : current.filter((a: string) => a !== area);
                             setSelectedMember({...selectedMember, ministryInterests: next});
                           }}
                           className="border-white"
                         />
                         <Label className="text-[9px] font-bold uppercase text-slate-400">{area}</Label>
                      </div>
                    ))}
                 </div>
              </div>
              <Button type="submit" disabled={submitting} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">Save Coordinate Update</Button>
            </form>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
