"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, doc, serverTimestamp } from "firebase/firestore";
import { setDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  ChevronLeft, 
  Plus, 
  Search, 
  Loader2, 
  Trash2, 
  BabyIcon, 
  ShieldCheck,
  UserCheck,
  Camera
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
import { storeMedia } from "@/lib/media-vault";

const CHURCH_ID = "global-grid";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null, roleId?: string) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (["High Command", "Admin", "Coordinator"].includes(roleId || "")) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

export default function KidsRosterTerminal() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const guardian1InputRef = useRef<HTMLInputElement>(null);
  const guardian2InputRef = useRef<HTMLInputElement>(null);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState<"PHOTO" | "G1" | "G2" | null>(null);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    photoURL: "",
    gender: "male" as "male" | "female",
    dateOfBirth: "",
    city: "",
    country: "Zambia",
    guardian1Name: "",
    guardian1Photo: "",
    guardian2Name: "",
    guardian2Photo: "",
    medicalInfo: "",
    status: "active" as "active" | "inactive"
  });

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null, 
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const childrenQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, `churches/${CHURCH_ID}/ministries/kids/children`), orderBy("createdAt", "desc")) : null,
    [firestore]
  );
  const { data: children, isLoading } = useCollection(childrenQuery);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber, profile?.roleId);
  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: "PHOTO" | "G1" | "G2") => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(type);
    try {
      const signalId = `kids_${type.toLowerCase()}_${Date.now()}`;
      await storeMedia(signalId, file);
      if (type === "PHOTO") setForm(prev => ({ ...prev, photoURL: signalId }));
      if (type === "G1") setForm(prev => ({ ...prev, guardian1Photo: signalId }));
      if (type === "G2") setForm(prev => ({ ...prev, guardian2Photo: signalId }));
      toast({ title: "Visual Signal Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setUploading(null);
    }
  };

  const handleAddChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !user) return;
    setSubmitting(true);
    
    try {
      const childId = doc(collection(firestore, `churches/${CHURCH_ID}/ministries/kids/children`)).id;
      const { guardian1Name, guardian1Photo, guardian2Name, guardian2Photo, ...rest } = form;

      setDocumentNonBlocking(doc(firestore, `churches/${CHURCH_ID}/ministries/kids/children`, childId), {
        ...rest,
        id: childId,
        churchId: CHURCH_ID,
        ministryId: "kids",
        guardianNames: [guardian1Name, guardian2Name].filter(Boolean),
        guardianPhotos: [guardian1Photo, guardian2Photo].filter(Boolean),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        registeredBy: user.uid
      }, { merge: true });

      toast({ title: "Child Registered", description: `${form.firstName} has been synchronized with the safeguarding grid.` });
      setIsAdding(false);
      setForm({ firstName: "", lastName: "", photoURL: "", gender: "male", dateOfBirth: "", city: "", country: "Zambia", guardian1Name: "", guardian1Photo: "", guardian2Name: "", guardian2Photo: "", medicalInfo: "", status: "active" });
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
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-3xl font-black uppercase italic">Child Registration</DialogTitle>
                <DialogDescription className="text-slate-500">Securely archive child information in the global grid.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddChild} className="space-y-8 pt-6">
                
                <section className="space-y-6">
                   <div className="flex flex-col items-center gap-4">
                      <div className="relative group cursor-pointer" onClick={() => !uploading && fileInputRef.current?.click()}>
                        <SmartAvatar src={form.photoURL} fallback={<Camera className="h-6 w-6" />} className="h-24 w-24 rounded-3xl border-2 border-dashed border-white/20" />
                        {uploading === "PHOTO" && <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-3xl"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>}
                      </div>
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={e => handleMediaUpload(e, "PHOTO")} />
                      <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Child Photo Signal</span>
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">First Name</Label><Input required value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} className="bg-white/5 border-white/10 text-white h-12" /></div>
                      <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Last Name</Label><Input required value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} className="bg-white/5 border-white/10 text-white h-12" /></div>
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Gender</Label>
                        <Select value={form.gender} onValueChange={(v: any) => setForm({...form, gender: v})}>
                          <SelectTrigger className="bg-white/5 border-white/10 h-12 text-[10px] font-black uppercase text-white"><SelectValue /></SelectTrigger>
                          <SelectContent className="bg-[#0b0e14] text-white border-white/10"><SelectItem value="male">MALE</SelectItem><SelectItem value="female">FEMALE</SelectItem></SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Date of Birth</Label>
                        <Input type="date" required value={form.dateOfBirth} onChange={e => setForm({...form, dateOfBirth: e.target.value})} className="bg-white/5 border-white/10 text-white h-12 text-xs" />
                      </div>
                   </div>

                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">City</Label><Input required value={form.city} onChange={e => setForm({...form, city: e.target.value})} className="bg-white/5 border-white/10 text-white h-12" /></div>
                      <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Country</Label><Input required value={form.country} onChange={e => setForm({...form, country: e.target.value})} className="bg-white/5 border-white/10 text-white h-12" /></div>
                   </div>
                </section>

                <section className="space-y-6 pt-6 border-t border-white/5">
                   <div className="flex items-center gap-3">
                      <ShieldCheck className="h-5 w-5 text-primary" />
                      <h4 className="text-sm font-black uppercase italic">Guardian Oversight</h4>
                   </div>

                   <div className="grid grid-cols-1 gap-6">
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                         <div className="flex items-center gap-4">
                            <div className="relative group cursor-pointer" onClick={() => !uploading && guardian1InputRef.current?.click()}>
                               <SmartAvatar src={form.guardian1Photo} fallback={<Camera className="h-4 w-4" />} className="h-14 w-14 rounded-xl border border-white/10" />
                               {uploading === "G1" && <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-xl"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div>}
                            </div>
                            <input type="file" ref={guardian1InputRef} className="hidden" accept="image/*" onChange={e => handleMediaUpload(e, "G1")} />
                            <div className="flex-1 space-y-2">
                               <Label className="text-[9px] font-black uppercase text-slate-500">Primary Guardian Name</Label>
                               <Input value={form.guardian1Name} onChange={e => setForm({...form, guardian1Name: e.target.value})} className="bg-white/5 border-white/5 h-10 text-white text-xs" />
                            </div>
                         </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                         <div className="flex items-center gap-4">
                            <div className="relative group cursor-pointer" onClick={() => !uploading && guardian2InputRef.current?.click()}>
                               <SmartAvatar src={form.guardian2Photo} fallback={<Camera className="h-4 w-4" />} className="h-14 w-14 rounded-xl border border-white/10" />
                               {uploading === "G2" && <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-xl"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div>}
                            </div>
                            <input type="file" ref={guardian2InputRef} className="hidden" accept="image/*" onChange={e => handleMediaUpload(e, "G2")} />
                            <div className="flex-1 space-y-2">
                               <Label className="text-[9px] font-black uppercase text-slate-500">Secondary Guardian Name</Label>
                               <Input value={form.guardian2Name} onChange={e => setForm({...form, guardian2Name: e.target.value})} className="bg-white/5 border-white/5 h-10 text-white text-xs" />
                            </div>
                         </div>
                      </div>
                   </div>
                </section>

                <section className="space-y-6 pt-6 border-t border-white/5">
                   <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase text-slate-500">Medical Intelligence (Allergies, etc.)</Label>
                     <Textarea value={form.medicalInfo} onChange={e => setForm({...form, medicalInfo: e.target.value})} className="bg-white/5 border-white/10 text-white text-xs p-4 rounded-xl min-h-[80px]" placeholder="e.g. Nut allergy, asthma..." />
                   </div>
                </section>

                <Button type="submit" disabled={submitting || !!uploading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl transition-all">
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
              <TableHead className="text-[10px] font-black uppercase tracking-widest">Oversight (Guardians)</TableHead>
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
                      <SmartAvatar src={c.photoURL} fallback={c.firstName[0]} className="h-12 w-12 rounded-2xl ring-4 ring-slate-100 shadow-lg" />
                      <div>
                        <p className="font-black uppercase italic text-sm text-slate-900 leading-none">{c.firstName} {c.lastName}</p>
                        <div className="flex items-center gap-2 mt-2">
                           <Badge variant="ghost" className="p-0 h-auto text-[7px] font-bold text-primary uppercase tracking-widest">{c.gender || 'GENDER UNKNOWN'}</Badge>
                           <span className="text-[7px] font-black uppercase tracking-widest text-slate-400">• DOB: {c.dateOfBirth}</span>
                        </div>
                      </div>
                   </div>
                </TableCell>
                <TableCell>
                   <div className="flex -space-x-2">
                      {c.guardianPhotos?.map((p: string, i: number) => (
                        <SmartAvatar key={i} src={p} fallback="G" className="h-8 w-8 rounded-full border-2 border-white shadow-sm" />
                      ))}
                      {(c.guardianNames || []).length > 0 && (
                        <div className="pl-6 flex flex-col justify-center">
                           <span className="text-[8px] font-black uppercase text-slate-500 tracking-widest truncate max-w-[100px]">{c.guardianNames[0]}</span>
                           {c.guardianNames.length > 1 && <span className="text-[7px] text-slate-300 font-bold uppercase">+{c.guardianNames.length - 1} More</span>}
                        </div>
                      )}
                   </div>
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
