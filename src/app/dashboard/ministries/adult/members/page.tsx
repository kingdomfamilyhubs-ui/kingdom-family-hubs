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
import { 
  ChevronLeft, 
  Plus, 
  Search, 
  Loader2, 
  Trash2, 
  Users, 
  ShieldCheck,
  Mail,
  Phone,
  Camera,
  MapPin
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SmartAvatar } from "@/components/smart-avatar";
import { useToast } from "@/hooks/use-toast";
import { AutoTranslate } from "@/components/auto-translate";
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

export default function AdultMembersRoster() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    photoURL: "",
    gender: "male" as "male" | "female",
    dateOfBirth: "",
    city: "",
    country: "Zambia",
    status: "active" as "active" | "visitor" | "new" | "inactive"
  });

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null, 
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const membersQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, `churches/${CHURCH_ID}/ministries/adult/members`), orderBy("lastName", "asc")) : null,
    [firestore]
  );
  const { data: members, isLoading } = useCollection(membersQuery);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber, profile?.roleId);
  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const signalId = `adult_member_${Date.now()}`;
      await storeMedia(signalId, file);
      setForm(prev => ({ ...prev, photoURL: signalId }));
      toast({ title: "Photo Signal Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !user) return;
    setSubmitting(true);
    
    try {
      const memberId = doc(collection(firestore, `churches/${CHURCH_ID}/ministries/adult/members`)).id;
      setDocumentNonBlocking(doc(firestore, `churches/${CHURCH_ID}/ministries/adult/members`, memberId), {
        ...form,
        id: memberId,
        churchId: CHURCH_ID,
        ministryId: "adult",
        joinedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: user.uid
      }, { merge: true });

      toast({ title: "Member Enrolled", description: `${form.firstName} has been synchronized with the adult roster.` });
      setIsAdding(false);
      setForm({ firstName: "", lastName: "", email: "", phone: "", photoURL: "", gender: "male", dateOfBirth: "", city: "", country: "Zambia", status: "active" });
    } catch (err) {
      toast({ variant: "destructive", title: "Enrollment Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id: string) => {
    if (!confirm("Confirm termination of this member coordinate?")) return;
    deleteDocumentNonBlocking(doc(firestore!, `churches/${CHURCH_ID}/ministries/adult/members`, id));
    toast({ title: "Signal Rescinded" });
  };

  const filteredMembers = (members || []).filter(m => 
    m.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.email?.toLowerCase().includes(searchTerm.toLowerCase())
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
              <Users className="h-5 w-5" />
              Member Roster
            </div>
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Adult Saints</h2>
          </div>
          
          <Dialog open={isAdding} onOpenChange={setIsAdding}>
            <DialogTrigger asChild>
              <Button className="h-14 px-8 rounded-2xl bg-[#0b0e14] text-white font-black uppercase text-[10px] shadow-2xl">
                <Plus className="h-4 w-4 mr-2 text-primary" /> Enroll New Saint
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-3xl font-black uppercase italic">Member Enrollment</DialogTitle>
                <DialogDescription className="text-slate-500">Add a new coordinate to the Adult Ministry grid.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddMember} className="space-y-6 pt-6">
                <div className="space-y-4 flex flex-col items-center">
                  <div className="relative group cursor-pointer" onClick={() => !uploadingPhoto && fileInputRef.current?.click()}>
                    <SmartAvatar src={form.photoURL} fallback={<Camera className="h-6 w-6" />} className="h-24 w-24 rounded-3xl border-2 border-dashed border-white/20" />
                    {uploadingPhoto && <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-3xl"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>}
                  </div>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                  <span className="text-[9px] font-black uppercase text-slate-500">Citizen Photo Signal</span>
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
                      <SelectContent className="bg-[#0b0e14] text-white border-white/10">
                        <SelectItem value="male">MALE</SelectItem>
                        <SelectItem value="female">FEMALE</SelectItem>
                      </SelectContent>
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

                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Email Dispatch</Label><Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="bg-white/5 border-white/10 text-white h-12" /></div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Mobile Signal</Label><Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="bg-white/5 border-white/10 text-white h-12" /></div>
                
                <Button type="submit" disabled={submitting || uploadingPhoto} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                  {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <ShieldCheck className="h-5 w-5 mr-2 text-primary" />}
                  Authorize Enrollment
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative group pt-4">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input placeholder="Scan roster (Names, Emails)..." className="h-14 bg-white border-slate-100 rounded-2xl pl-12 shadow-sm text-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
      </header>

      <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-50 mx-1">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow>
              <TableHead className="py-6 pl-10 text-[10px] font-black uppercase tracking-widest">Saint Identity</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest">Territorial Link</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-right pr-10">Command</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={3} className="h-64 text-center"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary opacity-20" /></TableCell></TableRow>
            ) : filteredMembers.length === 0 ? (
              <TableRow><TableCell colSpan={3} className="h-64 text-center text-slate-400 font-black uppercase text-[10px]">No saints found</TableCell></TableRow>
            ) : filteredMembers.map(m => (
              <TableRow key={m.id} className="hover:bg-slate-50 transition-colors border-slate-50">
                <TableCell className="py-5 pl-10">
                   <div className="flex items-center gap-4">
                      <SmartAvatar src={m.photoURL} fallback={m.firstName[0]} className="h-12 w-12 rounded-2xl ring-4 ring-slate-100 shadow-lg" />
                      <div>
                        <p className="font-black uppercase italic text-sm text-slate-900 leading-none">{m.firstName} {m.lastName}</p>
                        <div className="flex items-center gap-2 mt-2">
                           <Badge variant="ghost" className="p-0 h-auto text-[7px] font-bold text-primary uppercase tracking-widest">{m.gender || 'GENDER UNKNOWN'}</Badge>
                           <span className="text-[7px] font-black uppercase tracking-widest text-slate-400">• DOB: {m.dateOfBirth || 'N/A'}</span>
                        </div>
                      </div>
                   </div>
                </TableCell>
                <TableCell>
                   <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2 text-slate-500 font-bold uppercase text-[9px]"><MapPin className="h-3 w-3 text-primary" /> {m.city || 'GLOBAL'}, {m.country || 'ZAMBIA'}</div>
                      <div className="flex items-center gap-2 text-slate-400 text-[8px] uppercase font-black"><Mail className="h-2.5 w-2.5" /> {m.email || 'SIGNAL MISSING'}</div>
                   </div>
                </TableCell>
                <TableCell className="text-right pr-10">
                   <Button variant="ghost" size="icon" onClick={() => handleDelete(m.id)} className="text-slate-300 hover:text-red-500 rounded-xl">
                      <Trash2 className="h-4.5 w-4.5" />
                   </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
