
"use client";

import React, { useState, useRef } from "react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, doc, serverTimestamp, query, orderBy } from "firebase/firestore";
import { setDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Zap, 
  Loader2, 
  Sun, 
  CloudSun, 
  Moon, 
  Save,
  ShieldCheck,
  History,
  Camera,
  Trash2,
  Search,
  Edit3,
  User,
  ChevronLeft
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useMemoFirebase } from "@/firebase/provider";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AutoTranslate } from "@/components/auto-translate";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null) => {
  return email && ADMIN_EMAILS.includes(email.toLowerCase());
};

const DEFAULT_SLOTS = [
  { id: "morning", label: "Morning Manna", icon: Sun },
  { id: "afternoon", label: "Afternoon Alignment", icon: CloudSun },
  { id: "evening", label: "Evening Encounter", icon: Moon }
];

function DevotionalThumb({ src }: { src?: string }) {
  const resolved = useResolvedMedia(src);
  if (!src) return <Camera className="h-6 w-6 text-white/20" />;
  return <img src={resolved} className="w-full h-full object-cover" alt="Devotional Thumbnail" />;
}

export default function AdminDevotionalManager() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isUploading, setIsUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    slot: "morning",
    title: "",
    subtitle: "",
    verse: "",
    reference: "",
    message: "",
    focus: "Identity",
    author: "High Command",
    imageUrl: ""
  });

  const devotionalsQuery = useMemoFirebase(() => 
    query(collection(firestore, "devotionals"), orderBy("id", "desc")),
    [firestore]
  );
  const { data: allDevotionals, isLoading } = useCollection(devotionalsQuery);

  const filteredDevs = (allDevotionals || []).filter(d => 
    d.id.includes(searchTerm) || d.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isAdmin = checkIsAdmin(user?.email);
  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const docId = `${formData.date}_${formData.slot}`;
    setDocumentNonBlocking(doc(firestore, "devotionals", docId), {
      ...formData,
      id: docId,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid
    }, { merge: true });

    toast({ title: "Signal Synchronized", description: "Daily devotion has been updated." });
    if (!editingId) resetForm();
    else setEditingId(null);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const signalId = `dev_thumb_${Date.now()}`;
      await storeMedia(signalId, file);
      setFormData(prev => ({ ...prev, imageUrl: signalId }));
      toast({ title: "Banner Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      date: new Date().toISOString().split('T')[0],
      slot: "morning",
      title: "",
      subtitle: "",
      verse: "",
      reference: "",
      message: "",
      focus: "Identity",
      author: "High Command",
      imageUrl: ""
    });
    setEditingId(null);
  };

  const startEdit = (dev: any) => {
    setEditingId(dev.id);
    const [date, slot] = dev.id.split('_');
    setFormData({
      date: date || new Date().toISOString().split('T')[0],
      slot: slot || "morning",
      title: dev.title || "",
      subtitle: dev.subtitle || "",
      verse: dev.verse || "",
      reference: dev.reference || "",
      message: dev.message || "",
      focus: dev.focus || "Identity",
      author: dev.author || "High Command",
      imageUrl: dev.imageUrl || ""
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: string) => {
    if (!confirm("Confirm termination of this devotion signal? This cannot be undone.")) return;
    deleteDocumentNonBlocking(doc(firestore, "devotionals", id));
    toast({ title: "Signal Terminated" });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50" onClick={() => router.push('/dashboard/devotional')}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back to Devotions
          </Button>
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
            <Zap className="h-5 w-5 text-accent" />
            Devotion Command
          </div>
        </div>
        <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Manage Daily Devotions</h2>
        <p className="text-muted-foreground text-sm font-medium italic">"Schedule and synchronize devotions across the global grid."</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-2">
        <div className="lg:col-span-7">
          <Card className="rounded-[3rem] border-none bg-white shadow-2xl overflow-hidden border border-slate-50">
            <CardHeader className="p-8 md:p-10 pb-6 bg-[#0b0e14] text-white">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                  <Badge className="bg-primary text-accent border-none font-black text-[9px] uppercase tracking-widest px-4 py-1">Mission Control</Badge>
                  <CardTitle className="text-2xl font-black uppercase italic">{editingId ? 'Edit Devotion' : 'New Dispatch'}</CardTitle>
                </div>
                <Button variant="ghost" onClick={resetForm} className="text-white/40 hover:text-white uppercase text-[8px] font-black p-0 h-auto">Reset Form</Button>
              </div>
            </CardHeader>
            <CardContent className="p-8 md:p-10">
              <form onSubmit={handleUpdate} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Date Coordinate</Label>
                    <Input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="h-12 bg-slate-50 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Signal Slot</Label>
                    <Select value={formData.slot} onValueChange={v => setFormData({...formData, slot: v})}>
                      <SelectTrigger className="h-12 bg-slate-50 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] text-white">
                        {DEFAULT_SLOTS.map(s => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-4">
                   <Label className="text-[10px] font-black uppercase text-slate-500">Cover Banner</Label>
                   <div className="relative group cursor-pointer h-48 w-full rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden" onClick={() => fileInputRef.current?.click()}>
                      <DevotionalThumb src={formData.imageUrl} />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        {isUploading ? <Loader2 className="h-6 w-6 animate-spin text-white" /> : <Camera className="h-8 w-8 text-white" />}
                      </div>
                   </div>
                   <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Devotion Title</Label>
                    <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="h-12 bg-slate-50 rounded-xl font-black uppercase italic" required />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Author / Mantle</Label>
                    <Input value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} className="h-12 bg-slate-50 rounded-xl" placeholder="e.g. High Command" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Focus Coordinate</Label>
                  <Input value={formData.focus} onChange={e => setFormData({...formData, focus: e.target.value})} className="h-12 bg-slate-50 rounded-xl" />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Secondary Subtitle</Label>
                  <Input value={formData.subtitle} onChange={e => setFormData({...formData, subtitle: e.target.value})} className="h-12 bg-slate-50 rounded-xl" />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Canonical Verse</Label>
                  <Textarea value={formData.verse} onChange={e => setFormData({...formData, verse: e.target.value})} className="min-h-[100px] bg-slate-50 rounded-2xl italic p-6" required />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Scripture Reference</Label>
                  <Input value={formData.reference} onChange={e => setFormData({...formData, reference: e.target.value})} className="h-12 bg-slate-50 rounded-xl" required />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Detailed Intelligence</Label>
                  <Textarea value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} className="min-h-[200px] bg-slate-50 rounded-2xl p-6" required />
                </div>

                <Button type="submit" disabled={isUploading} className="w-full h-16 bg-[#0b0e14] text-white rounded-full font-black uppercase italic text-xs shadow-2xl px-6 py-2">
                   <Save className="h-5 w-5 mr-2 text-primary shrink-0" />
                   <span className="truncate">{editingId ? 'Sync Devotion' : 'Dispatch to Grid'}</span>
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-8">
           <div className="space-y-4 px-2">
              <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
                <History className="h-5 w-5 text-primary" /> Recent Signals
              </h3>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input placeholder="Filter by date or title..." className="pl-10 h-11 rounded-xl bg-white border-slate-100 shadow-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              </div>
           </div>

           <ScrollArea className="h-[800px] pr-4">
              <div className="space-y-4">
                {isLoading ? (
                  <div className="py-20 text-center opacity-20"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>
                ) : filteredDevs.length === 0 ? (
                  <div className="py-20 text-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-100"><p className="text-[10px] font-black uppercase text-slate-400 italic">No devotions archived.</p></div>
                ) : filteredDevs.map(dev => (
                  <Card key={dev.id} className="rounded-3xl bg-white border-none shadow-md overflow-hidden group hover:shadow-xl transition-all">
                    <div className="flex items-center p-4 gap-4">
                       <div className="h-16 w-16 rounded-2xl bg-slate-100 overflow-hidden shrink-0 border border-slate-100">
                         <DevotionalThumb src={dev.imageUrl} />
                       </div>
                       <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                             <Badge variant="ghost" className="p-0 h-auto text-[7px] font-black uppercase text-primary shrink-0">{dev.id.split('_')[1]}</Badge>
                             <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest truncate">{dev.id.split('_')[0]}</span>
                          </div>
                          <h4 className="text-sm font-black uppercase italic truncate text-slate-900 leading-none mt-1">
                            <AutoTranslate>{dev.title}</AutoTranslate>
                          </h4>
                          <div className="flex items-center gap-2 mt-2">
                             <User className="h-2.5 w-2.5 text-primary shrink-0" />
                             <p className="text-[8px] text-slate-500 font-bold uppercase truncate">{dev.author || 'High Command'}</p>
                          </div>
                       </div>
                       <div className="flex gap-1 shrink-0">
                          <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg hover:bg-slate-100 text-slate-400" onClick={() => startEdit(dev)}><Edit3 className="h-3.5 w-3.5" /></Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg hover:bg-red-50 text-red-500" onClick={() => handleDelete(dev.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                       </div>
                    </div>
                  </Card>
                ))}
              </div>
           </ScrollArea>
        </div>
      </div>
    </div>
  );
}
