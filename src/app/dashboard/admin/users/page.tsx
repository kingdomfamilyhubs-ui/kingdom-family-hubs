
"use client";

import React, { useState, useRef, useEffect } from "react";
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
import { 
  Search, 
  MoreHorizontal, 
  Trash2, 
  Loader2, 
  UserPlus, 
  Edit3, 
  Users, 
  Banknote, 
  FileText, 
  KeyRound, 
  Mail, 
  Camera, 
  Handshake, 
  Heart,
  ShieldCheck,
  CheckCircle2,
  Zap,
  Clock,
  MapPin,
  Flame,
  Target,
  Sparkles,
  Shield,
  Bird,
  Crown,
  Anchor,
  Globe,
  X,
  Activity,
  User,
  Home
} from "lucide-react";
import { useUser, useFirestore, useCollection, useAuth } from "@/firebase";
import { sendPasswordResetEmail } from "firebase/auth";
import { collection, doc, query, serverTimestamp, orderBy, increment, where, getDoc, getDocs } from "firebase/firestore";
import { deleteDocumentNonBlocking, updateDocumentNonBlocking, setDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";
import { useMemoFirebase } from "@/firebase/provider";
import { storeMedia } from "@/lib/media-vault";
import { SmartAvatar } from "@/components/smart-avatar";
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
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const TRIBES = [
  { id: "Eagles", label: "Eagles", icon: Bird },
  { id: "Lions", label: "Lions", icon: Crown },
  { id: "Authorities", label: "Authorities (Marines)", icon: Anchor },
  { id: "All Tribes", label: "All Tribes", icon: Globe },
];

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com", "growinginfaithglobalchurch@gmail.com"];
const checkIsAdmin = (email?: string | null) => email && ADMIN_EMAILS.includes(email.toLowerCase());

export default function MemberRegistry() {
  const { user: currentUser } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("registry");
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [isViewingDossier, setIsViewingDossier] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<any>(null);

  const profilesQuery = useMemoFirebase(() => query(collection(firestore, "profiles"), orderBy("fullName", "asc")), [firestore]);
  const { data: profiles, isLoading: profilesLoading } = useCollection(profilesQuery);

  const filteredUsers = (profiles || []).filter(p => 
    (p.fullName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.email || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteRecord = () => {
    if (!recordToDelete) return;
    deleteDocumentNonBlocking(doc(firestore, "profiles", recordToDelete.id));
    toast({ title: "Record Deleted" });
    setRecordToDelete(null);
  };

  if (!currentUser || !checkIsAdmin(currentUser.email)) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-20 px-1">
      <header className="space-y-4 px-1">
        <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[10px]"><Users className="h-4 w-4" /> MEMBER REGISTRY</div>
        <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">CITIZENSHIP COMMAND</h2>
      </header>

      <div className="px-1">
        <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100">
          <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row gap-4 items-center">
            <Search className="h-5 w-5 text-slate-300" />
            <Input placeholder="Scan signals (Names, Emails)..." className="border-none shadow-none focus-visible:ring-0 text-sm font-bold" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow><TableHead className="py-8 pl-12 text-[10px] font-black uppercase">CITIZEN NAME</TableHead><TableHead className="text-[10px] font-black uppercase">ROLE / TRIBE</TableHead><TableHead className="text-[10px] font-black uppercase text-right pr-12">COMMAND</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {profilesLoading ? (
                <TableRow><TableCell colSpan={3} className="h-64 text-center"><Loader2 className="animate-spin mx-auto text-primary opacity-20" /></TableCell></TableRow>
              ) : filteredUsers.map(p => (
                <TableRow key={p.id} className="hover:bg-slate-50 border-slate-50">
                  <TableCell className="pl-12 py-6"><div className="flex items-center gap-6"><SmartAvatar src={p.photoURL} fallback={p.fullName?.[0]} className="h-12 w-12 rounded-2xl" /><span className="font-black italic uppercase text-sm text-slate-900 cursor-pointer" onClick={() => { setSelectedMember(p); setIsViewingDossier(true); }}>{p.fullName}</span></div></TableCell>
                  <TableCell><Badge className="bg-primary/5 text-primary border-none text-[7px] font-black uppercase px-2">{p.roleId || 'Member'}</Badge></TableCell>
                  <TableCell className="text-right pr-12">
                    <Button variant="ghost" size="icon" onClick={() => { setSelectedMember(p); setIsViewingDossier(true); }}><FileText className="h-5 w-5 text-slate-300" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={isViewingDossier} onOpenChange={setIsViewingDossier}>
        <DialogContent className="rounded-[2.5rem] bg-white text-slate-900 p-0 max-w-5xl h-[85vh] flex flex-col overflow-hidden shadow-2xl">
          <div className="p-10 bg-[#0b0e14] text-white shrink-0 flex items-center gap-8 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-10 opacity-5"><Shield className="h-48 w-48 text-accent" /></div>
             <SmartAvatar src={selectedMember?.photoURL} fallback={selectedMember?.fullName?.[0]} className="h-28 w-28 rounded-[2.5rem] border-4 border-white/10 relative z-10" />
             <div className="relative z-10 space-y-2">
                <Badge className="bg-primary text-accent border-none font-black text-[9px] uppercase tracking-widest">{selectedMember?.roleId || 'Citizen'}</Badge>
                <h2 className="text-4xl font-black uppercase italic leading-none">{selectedMember?.fullName}</h2>
                <div className="flex items-center gap-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest pt-2">
                   <span className="flex items-center gap-1.5"><MapPin className="h-3 w-3 text-primary" /> {selectedMember?.city}, {selectedMember?.countryOfResidence || selectedMember?.country}</span>
                   <span className="flex items-center gap-1.5"><Users className="h-3 w-3 text-primary" /> {selectedMember?.tribe} Tribe</span>
                </div>
             </div>
          </div>
          <ScrollArea className="flex-1 p-10">
            <div className="space-y-12">
               <section className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-6">
                    <h4 className="text-lg font-black uppercase italic border-b border-slate-100 pb-2 flex items-center gap-3"><User className="h-5 w-5 text-primary" /> Personal Intelligence</h4>
                    <div className="space-y-4">
                       <div className="flex flex-col gap-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Profession</span><p className="text-sm font-bold uppercase">{selectedMember?.occupation} @ {selectedMember?.employer || 'N/A'}</p></div>
                       <div className="flex flex-col gap-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">ID Coordinate</span><p className="text-sm font-medium">{selectedMember?.idNumber || 'N/A'}</p></div>
                       <div className="flex flex-col gap-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Contact Signal</span><p className="text-sm font-bold">{selectedMember?.mobileNumber || selectedMember?.phoneNumber}</p><p className="text-xs text-primary">{selectedMember?.email}</p></div>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <h4 className="text-lg font-black uppercase italic border-b border-slate-100 pb-2 flex items-center gap-3"><Flame className="h-5 w-5 text-red-500" /> Spiritual Dossier</h4>
                    <div className="space-y-4">
                       <div className="flex flex-col gap-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Salvation</span><p className="text-sm font-bold text-emerald-600">{selectedMember?.salvationDate || 'N/A'}</p></div>
                       <div className="flex gap-4">
                          <Badge variant="outline" className={cn("px-4 py-1 rounded-full text-[8px] font-black uppercase", selectedMember?.waterBaptized ? "border-emerald-500 text-emerald-600" : "opacity-30")}>Water: {selectedMember?.waterBaptized ? 'YES' : 'NO'}</Badge>
                          <Badge variant="outline" className={cn("px-4 py-1 rounded-full text-[8px] font-black uppercase", selectedMember?.spiritBaptized ? "border-amber-500 text-amber-600" : "opacity-30")}>Spirit: {selectedMember?.spiritBaptized ? 'YES' : 'NO'}</Badge>
                       </div>
                    </div>
                  </div>
               </section>

               <section className="space-y-6">
                  <h4 className="text-lg font-black uppercase italic flex items-center gap-3"><Activity className="h-5 w-5 text-accent" /> Grid Performance</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                     <div className="p-5 bg-slate-50 rounded-[1.5rem] border border-slate-100 text-center"><span className="text-[8px] font-black text-slate-400 uppercase block mb-1">Attendance</span><p className="text-xl font-black">{selectedMember?.attendanceCount || 0}</p></div>
                  </div>
               </section>

               <section className="space-y-6">
                  <h4 className="text-lg font-black uppercase italic flex items-center gap-3"><Home className="h-5 w-5 text-primary" /> Family Grid</h4>
                  <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Marital Status</span><p className="text-sm font-bold uppercase">{selectedMember?.maritalStatus}</p></div>
                     <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Spouse</span><p className="text-sm font-medium">{selectedMember?.spouseName || 'N/A'}</p></div>
                     <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase">Children</span><p className="text-sm font-medium">{selectedMember?.childrenCount || 0} Kids: {selectedMember?.childrenDetails || 'None listed'}</p></div>
                  </div>
               </section>

               <section className="space-y-6">
                  <h4 className="text-lg font-black uppercase italic flex items-center gap-3"><Sparkles className="h-5 w-5 text-accent" /> Interests & Gifting</h4>
                  <div className="flex flex-wrap gap-2">
                     {selectedMember?.ministryInterests?.map((i: string) => <Badge key={i} className="bg-slate-900 text-white font-black text-[9px] uppercase px-4 py-2 rounded-xl">{i}</Badge>)}
                     {selectedMember?.skillsGifts?.map((s: string) => <Badge key={s} className="bg-primary/10 text-primary border-none font-black text-[9px] uppercase px-4 py-2 rounded-xl">{s}</Badge>)}
                  </div>
               </section>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!recordToDelete} onOpenChange={() => setRecordToDelete(null)}><AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white p-10 border-none"><AlertDialogHeader><AlertDialogTitle className="text-2xl font-black uppercase italic text-center">Terminate Record?</AlertDialogTitle></AlertDialogHeader><AlertDialogFooter className="pt-8 flex gap-4"><AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1 h-12 text-slate-400">Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDeleteRecord} className="bg-red-600 rounded-full flex-1 h-12">Confirm</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    </div>
  );
}
