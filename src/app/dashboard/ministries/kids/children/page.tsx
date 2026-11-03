"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, doc, serverTimestamp } from "firebase/firestore";
import { setDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent } from "@/components/ui/card";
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
  BabyIcon, 
  ShieldCheck,
  Heart,
  Calendar,
  Lock,
  UserCheck
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { SmartAvatar } from "@/components/smart-avatar";
import { useToast } from "@/hooks/use-toast";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";

const CHURCH_ID = "global-grid";

export default function KidsRosterTerminal() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    medicalInfo: "",
    status: "active" as "active" | "inactive"
  });

  const childrenQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, `churches/${CHURCH_ID}/ministries/kids/children`), orderBy("createdAt", "desc")) : null,
    [firestore]
  );
  const { data: children, isLoading } = useCollection(childrenQuery);

  const handleAddChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !user) return;
    setSubmitting(true);
    
    try {
      const childId = doc(collection(firestore, `churches/${CHURCH_ID}/ministries/kids/children`)).id;
      setDocumentNonBlocking(doc(firestore, `churches/${CHURCH_ID}/ministries/kids/children`, childId), {
        ...form,
        id: childId,
        churchId: CHURCH_ID,
        ministryId: "kids",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        registeredBy: user.uid
      }, { merge: true });

      toast({ title: "Child Registered", description: `${form.firstName} has been synchronized with the safeguarding grid.` });
      setIsAdding(false);
      setForm({ firstName: "", lastName: "", dateOfBirth: "", medicalInfo: "", status: "active" });
    } catch (err) {
      toast({ variant: "destructive", title: "Registration Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id: string) => {
    if (!confirm("Confirm termination of this child coordinate?")) return;
    deleteDocumentNonBlocking(doc(firestore!, `churches/${CHURCH_ID}/ministries/kids/children`, id));
    toast({ title: "Signal Rescinded" });
  };

  const filteredChildren = (children || []).filter(c => 
    c.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (date: any) => {
    if (!date) return "Syncing...";
    try {
      const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) { return "Recently"; }
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 mb-4" onClick={() => router.push('/dashboard/ministries/kids')}>
              <ChevronLeft className="h-4 w-4 mr-2" /> Back
            </Button>
            <div className="flex items-center gap-2 text-emerald-600 font-black uppercase tracking-widest text-xs">
              <BabyIcon className="h-5 w-5" />
              Safeguarding Roster
            </div>
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Kids Directory</h2>
          </div>
          
          <Dialog open={isAdding} onOpenChange={setIsAdding}>
            <DialogTrigger asChild>
              <Button className="h-14 px-8 rounded-2xl bg-emerald-600 text-white font-black uppercase text-[10px] shadow-2xl hover:bg-emerald-700 transition-all">
                <Plus className="h-4 w-4 mr-2 text-white" /> Register Child
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-3xl font-black uppercase italic">Child Registration</DialogTitle>
                <DialogDescription className="text-slate-500">Securely archive child information in the global grid.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddChild} className="space-y-6 pt-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">First Name</Label><Input required value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} className="bg-white/5 border-white/10 text-white h-12" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Last Name</Label><Input required value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} className="bg-white/5 border-white/10 text-white h-12" /></div>
                </div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Date of Birth</Label><Input type="date" required value={form.dateOfBirth} onChange={e => setForm({...form, dateOfBirth: e.target.value})} className="bg-white/5 border-white/10 text-white h-12" /></div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Medical Intelligence (Allergies, etc.)</Label>
                  <Textarea value={form.medicalInfo} onChange={e => setForm({...form, medicalInfo: e.target.value})} className="bg-white/5 border-white/10 text-white text-xs p-4 rounded-xl min-h-[80px]" placeholder="e.g. Nut allergy, asthma..." />
                </div>
                <Button type="submit" disabled={submitting} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl transition-all">
                  {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <ShieldCheck className="h-5 w-5 mr-2 text-emerald-600" />}
                  Authorize Entry
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative group pt-4">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input placeholder="Scan safe-grid (First/Last Name)..." className="h-14 bg-white border-slate-100 rounded-2xl pl-12 shadow-sm text-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
      </header>

      <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-50 mx-1">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow>
              <TableHead className="py-6 pl-10 text-[10px] font-black uppercase tracking-widest">Child Dossier</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest">Medical / Safety</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-right pr-10">Command</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={3} className="h-64 text-center"><Loader2 className="h-10 w-10 animate-spin mx-auto text-emerald-600 opacity-20" /></TableCell></TableRow>
            ) : filteredChildren.length === 0 ? (
              <TableRow><TableCell colSpan={3} className="h-64 text-center text-slate-400 font-black uppercase text-[10px]">Safe-grid clear</TableCell></TableRow>
            ) : filteredChildren.map(c => (
              <TableRow key={c.id} className="hover:bg-slate-50 transition-colors border-slate-50">
                <TableCell className="py-5 pl-10">
                   <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-inner font-black text-sm">{c.firstName[0]}</div>
                      <div>
                        <p className="font-black uppercase italic text-sm text-slate-900 leading-none">{c.firstName} {c.lastName}</p>
                        <div className="flex items-center gap-2 mt-2">
                           <Calendar className="h-2.5 w-2.5 text-slate-300" />
                           <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">DOB: {c.dateOfBirth}</span>
                        </div>
                      </div>
                   </div>
                </TableCell>
                <TableCell>
                   {c.medicalInfo ? (
                     <div className="flex items-center gap-2 text-red-500 bg-red-50 px-3 py-1.5 rounded-xl border border-red-100 w-fit">
                        <Lock className="h-3 w-3" />
                        <span className="text-[8px] font-black uppercase tracking-widest truncate max-w-[120px]">{c.medicalInfo}</span>
                     </div>
                   ) : (
                     <Badge variant="ghost" className="text-[8px] font-bold text-slate-400 uppercase border-slate-100">NO ALERTS</Badge>
                   )}
                </TableCell>
                <TableCell className="text-right pr-10">
                   <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-300 hover:text-emerald-600"><UserCheck className="h-4.5 w-4.5" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(c.id)} className="h-9 w-9 rounded-xl text-slate-300 hover:text-red-500">
                        <Trash2 className="h-4.5 w-4.5" />
                      </Button>
                   </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
