
"use client";

import React, { useState } from "react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, doc, serverTimestamp, orderBy, where, deleteDoc } from "firebase/firestore";
import { setDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Trash2, 
  Swords, 
  X, 
  Edit3, 
  Loader2, 
  ShieldCheck, 
  Zap, 
  Target, 
  Flame, 
  Wifi, 
  FileText, 
  Activity,
  History,
  Search,
  Globe,
  ChevronRight,
  ChevronLeft,
  ShieldAlert,
  BookOpen,
  Megaphone
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useMemoFirebase } from "@/firebase/provider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { AutoTranslate } from "@/components/auto-translate";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null, roleId?: string) => {
  if (roleId === "High Command" || roleId === "Admin") return true;
  return email && ADMIN_EMAILS.includes(email.toLowerCase());
};

const SECTORS = [
  { id: "GLOBAL", label: "GLOBAL HUB" },
  { id: "eagles", label: "EAGLES (AIR FORCE)" },
  { id: "lions", label: "LIONS (LAND FORCE)" },
  { id: "authorities", label: "AUTHORITIES (MARINE)" }
];

export default function WarfareAdminTerminal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  
  const [isEditing, setIsEditing] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [form, setForm] = useState({
    title: "",
    content: "",
    sectorId: "GLOBAL",
    classification: "RESTRICTED" as "RESTRICTED" | "SECRET" | "TOP_SECRET",
    author: "High Command"
  });

  const profileRef = useMemoFirebase(() => (user && firestore) ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  const briefingsQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "warfare_briefings"), orderBy("createdAt", "desc")) : null,
    [firestore]
  );
  const { data: briefings, isLoading } = useCollection(briefingsQuery);

  const isAdmin = checkIsAdmin(user?.email, profile?.roleId);
  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Command Access</div>;

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;
    setLoading(true);
    
    const id = editingItem ? editingItem.id : doc(collection(firestore, "warfare_briefings")).id;
    const payload = {
      ...form,
      id,
      createdAt: editingItem ? editingItem.createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
      authorId: user.uid
    };

    setDocumentNonBlocking(doc(firestore, "warfare_briefings", id), payload, { merge: true });
    
    toast({ 
      title: editingItem ? "Article Updated" : "Teaching Dispatched", 
      description: `The new signal is active for ${form.sectorId} sector.` 
    });
    
    setIsEditing(false);
    setEditingItem(null);
    setForm({ title: "", content: "", sectorId: "GLOBAL", classification: "RESTRICTED", author: profile?.fullName || "High Command" });
    setLoading(false);
  };

  const startEdit = (brief: any) => {
    setEditingItem(brief);
    setForm({
      title: brief.title,
      content: brief.content,
      sectorId: brief.sectorId || "GLOBAL",
      classification: brief.classification || "RESTRICTED",
      author: brief.author || "High Command"
    });
    setIsEditing(true);
  };

  const handleDelete = (id: string) => {
    if (!firestore) return;
    deleteDocumentNonBlocking(doc(firestore, "warfare_briefings", id));
    toast({ title: "Signal Terminated" });
  };

  const filteredBriefings = (briefings || []).filter(b => 
    b.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.sectorId?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50" onClick={() => router.push('/dashboard/warfare')}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back to Grounds
          </Button>
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
            <ShieldAlert className="h-5 w-5" />
            Warfare Command Hub
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Manage Teachings</h2>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Post articles and training materials</p>
          </div>
          
          <Dialog open={isEditing} onOpenChange={(v) => { if(!v) { setIsEditing(false); setEditingItem(null); } }}>
            <DialogTrigger asChild>
              <Button 
                onClick={() => {
                  setEditingItem(null);
                  setForm({ title: "", content: "", sectorId: "GLOBAL", classification: "RESTRICTED", author: profile?.fullName || "High Command" });
                  setIsEditing(true);
                }} 
                className="h-14 px-8 rounded-2xl bg-[#0b0e14] text-white font-black uppercase text-[10px] shadow-2xl"
              >
                <Plus className="h-4 w-4 mr-2 text-primary" /> New Intel Dispatch
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-3xl font-black uppercase italic text-primary">
                  {editingItem ? 'Sync Article' : 'New Teaching'}
                </DialogTitle>
                <DialogDescription className="text-slate-500">
                  Dispatch spiritual intelligence or training protocols to the grid.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleDispatch} className="space-y-6 pt-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Target Sector</Label>
                  <Select value={form.sectorId} onValueChange={(v) => setForm({...form, sectorId: v})}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-11 text-white text-[10px] font-black uppercase">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                      {SECTORS.map(s => <SelectItem key={s.id} value={s.id} className="text-[10px] font-black uppercase">{s.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Classification</Label>
                  <Select value={form.classification} onValueChange={(v: any) => setForm({...form, classification: v})}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-11 text-white text-[10px] font-black uppercase">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                      <SelectItem value="RESTRICTED" className="text-[10px] font-black uppercase">RESTRICTED</SelectItem>
                      <SelectItem value="SECRET" className="text-[10px] font-black uppercase">SECRET</SelectItem>
                      <SelectItem value="TOP_SECRET" className="text-[10px] font-black uppercase">TOP SECRET</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Article Title</Label>
                  <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Article Content / Teaching</Label>
                  <Textarea required className="bg-white/5 border-white/10 min-h-[200px] rounded-xl text-white text-xs p-4 leading-relaxed" value={form.content} onChange={e => setForm({...form, content: e.target.value})} />
                </div>

                <Button type="submit" disabled={loading} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                  {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2 text-accent" /> : <Zap className="h-4 w-4 mr-2" />}
                  {editingItem ? 'Authorize Correction' : 'Dispatch to Grid'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative group pt-4">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Scan dispatched articles..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 px-2">
        {isLoading ? (
          <div className="py-20 text-center opacity-30"><Loader2 className="h-10 w-10 animate-spin mx-auto text-accent" /></div>
        ) : filteredBriefings.length === 0 ? (
          <Card className="rounded-[3rem] border-none bg-slate-50 p-20 text-center space-y-4 border-2 border-dashed border-slate-100">
            <Activity className="h-12 w-12 mx-auto text-slate-200" />
            <p className="text-[10px] font-black uppercase text-slate-400">Registry Clear</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredBriefings.map((b) => (
              <Card key={b.id} className="rounded-[2.5rem] border-none shadow-md bg-white p-6 hover:shadow-xl transition-all border border-slate-50 group">
                <div className="flex items-center justify-between gap-6">
                  <div className="flex items-center gap-5 min-w-0 flex-1">
                    <div className={cn(
                      "h-14 w-14 rounded-2xl flex items-center justify-center shrink-0 shadow-lg text-white",
                      b.sectorId === 'GLOBAL' ? 'bg-[#0b0e14]' : 'bg-primary'
                    )}>
                      {b.sectorId === 'GLOBAL' ? <Globe className="h-7 w-7" /> : <Swords className="h-7 w-7" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h4 className="text-sm md:text-base font-black uppercase italic text-slate-900 truncate">{b.title}</h4>
                        <Badge variant="outline" className={cn("text-[7px] font-black uppercase shrink-0", b.classification === 'TOP_SECRET' ? 'text-red-500 border-red-100' : 'text-slate-400 border-slate-100')}>
                          {b.classification}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                        <span className="text-primary">{b.sectorId.toUpperCase()} SECTOR</span>
                        <span>•</span>
                        <span>BY {b.author}</span>
                        <span>•</span>
                        <span>{b.createdAt?.toDate?.()?.toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button variant="ghost" size="icon" className="text-slate-300 hover:text-primary rounded-xl h-10 w-10" onClick={() => startEdit(b)}>
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-slate-300 hover:text-red-500 rounded-xl h-10 w-10" onClick={() => handleDelete(b.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
