
"use client";

import React, { useState, useRef } from "react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, doc, setDoc, serverTimestamp, query, orderBy, deleteDoc, updateDoc } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Library, ShoppingBag, Edit3, Loader2, Upload, Camera, X, Zap, ShieldCheck, ExternalLink, ChevronRight, MonitorPlay, FileText, Clock, Star, Crown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMemoFirebase } from "@/firebase/provider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

function VaultItemImage({ src, itemId }: { src?: string, itemId: string }) {
  const resolved = useResolvedMedia(src);
  return <img src={resolved || `https://picsum.photos/seed/${itemId}/200/300`} className="w-full h-full object-cover" alt="" />;
}

export default function VaultAdminManager() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("store");
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  
  const [storeForm, setStoreForm] = useState({ title: "", description: "", price: "", type: "BOOK", imageUrl: "", downloadUrl: "" });
  const [libraryForm, setLibraryForm] = useState({ title: "", description: "", type: "PDF", imageUrl: "", downloadUrl: "" });

  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const storeQuery = useMemoFirebase(() => query(collection(firestore, "store"), orderBy("createdAt", "desc")), [firestore]);
  const { data: storeItems } = useCollection(storeQuery);

  const libraryQuery = useMemoFirebase(() => query(collection(firestore, "library"), orderBy("createdAt", "desc")), [firestore]);
  const { data: libraryItems } = useCollection(libraryQuery);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber);
  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: "imageUrl" | "downloadUrl") => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingField(field);
    try {
      const signalId = `vault_${field}_${Date.now()}`;
      await storeMedia(signalId, file);
      
      if (activeTab === "store") {
        setStoreForm(prev => ({ ...prev, [field]: signalId }));
      } else {
        setLibraryForm(prev => ({ ...prev, [field]: signalId }));
      }
      
      toast({ title: "Signal Captured", description: "Resource coordinate established in cloud grid." });
    } catch (err) {
      toast({ variant: "destructive", title: "Dispatch Failed" });
    } finally {
      setUploadingField(null);
    }
  };

  const handleSaveStoreItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const id = editingItem ? editingItem.id : doc(collection(firestore, "store")).id;
      await setDoc(doc(firestore, "store", id), {
        ...storeForm,
        id,
        price: parseFloat(storeForm.price),
        createdAt: editingItem ? editingItem.createdAt : serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      toast({ title: editingItem ? "Coordinates Synchronized" : "Mantle Dispatched" });
      setIsEditing(false);
      setEditingItem(null);
      setStoreForm({ title: "", description: "", price: "", type: "BOOK", imageUrl: "", downloadUrl: "" });
    } catch (e) { toast({ variant: "destructive", title: "Dispatch Failure" }); } finally { setLoading(false); }
  };

  const handleSaveLibraryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const id = editingItem ? editingItem.id : doc(collection(firestore, "library")).id;
      await setDoc(doc(firestore, "library", id), {
        ...libraryForm,
        id,
        createdAt: editingItem ? editingItem.createdAt : serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      toast({ title: editingItem ? "Reference Corrected" : "Text Established" });
      setIsEditing(false);
      setEditingItem(null);
      setLibraryForm({ title: "", description: "", type: "PDF", imageUrl: "", downloadUrl: "" });
    } catch (e) { toast({ variant: "destructive", title: "Establishment Failure" }); } finally { setLoading(false); }
  };

  const openEdit = (item: any, source: "store" | "library") => {
    setEditingItem(item);
    if (source === "store") setStoreForm({ title: item.title, description: item.description, price: item.price.toString(), type: item.type, imageUrl: item.imageUrl || "", downloadUrl: item.downloadUrl || "" });
    else setLibraryForm({ title: item.title, description: item.description, type: item.type, imageUrl: item.imageUrl || "", downloadUrl: item.downloadUrl || "" });
    setIsEditing(true);
  };

  const handleDelete = async (id: string, source: "store" | "library") => {
    try {
      await deleteDoc(doc(firestore, source, id));
      toast({ title: "Signal Terminated" });
    } catch (e) { toast({ variant: "destructive", title: "Termination Failed" }); }
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-1">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
          <Crown className="h-5 w-5" />
          Vault Management
        </div>
        <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Vault Terminal</h2>
        
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v)} className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-slate-100 rounded-2xl h-14 p-1">
            <TabsTrigger value="store" className="rounded-xl font-black uppercase italic text-[10px]">Marketplace</TabsTrigger>
            <TabsTrigger value="library" className="rounded-xl font-black uppercase italic text-[10px]">Repository</TabsTrigger>
          </TabsList>

          <TabsContent value="store" className="mt-8 space-y-8 animate-fade-in">
            <Dialog open={isEditing && activeTab === "store"} onOpenChange={(v) => { setIsEditing(v); if(!v) setEditingItem(null); }}>
              <DialogTrigger asChild>
                <Button onClick={() => { setEditingItem(null); setStoreForm({ title: "", description: "", price: "", type: "BOOK", imageUrl: "", downloadUrl: "" }); setIsEditing(true); }} className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-2xl">
                  <Plus className="h-4 w-4 mr-2 text-accent" /> Dispatch New Item
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader><DialogTitle className="text-3xl font-black uppercase italic">Store Dispatch</DialogTitle></DialogHeader>
                <form onSubmit={handleSaveStoreItem} className="space-y-6 pt-6">
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Item Title (e.g. Anointing Oil)</Label><Input required value={storeForm.title} onChange={e => setStoreForm({...storeForm, title: e.target.value})} className="bg-white/5 border-white/10 h-12 rounded-xl text-white" /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Stewardship Price (ZMW)</Label><Input required type="number" step="0.01" value={storeForm.price} onChange={e => setStoreForm({...storeForm, price: e.target.value})} className="bg-white/5 border-white/10 h-12 rounded-xl text-white" /></div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Category</Label>
                      <Select onValueChange={v => setStoreForm({...storeForm, type: v})} value={storeForm.type}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                          <SelectItem value="BOOK">BOOK</SelectItem>
                          <SelectItem value="AUDIO">AUDIO</SelectItem>
                          <SelectItem value="VIDEO">VIDEO</SelectItem>
                          <SelectItem value="MANTLE">MANTLE (Oil/Water)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Banner Coordinate</Label>
                      <div className="flex gap-2">
                        <Input value={storeForm.imageUrl} onChange={e => setStoreForm({...storeForm, imageUrl: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white text-[10px]" placeholder="ID or URL" />
                        <Button type="button" size="icon" onClick={() => { setUploadingField('imageUrl'); fileInputRef.current?.click(); }} className="bg-white/5 h-11 w-11 rounded-xl shrink-0">
                          {uploadingField === 'imageUrl' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Download/Source Signal</Label>
                      <div className="flex gap-2">
                        <Input value={storeForm.downloadUrl} onChange={e => setStoreForm({...storeForm, downloadUrl: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white text-[10px]" placeholder={storeForm.type === 'MANTLE' ? 'Optional for physical' : 'ID or URL'} />
                        <Button type="button" size="icon" onClick={() => { setUploadingField('downloadUrl'); fileInputRef.current?.click(); }} className="bg-white/5 h-11 w-11 rounded-xl shrink-0">
                          {uploadingField === 'downloadUrl' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>

                  <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => handleFileUpload(e, uploadingField === 'imageUrl' ? 'imageUrl' : 'downloadUrl')} />

                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Item Intelligence (Description)</Label><Textarea required value={storeForm.description} onChange={e => setStoreForm({...storeForm, description: e.target.value})} className="bg-white/5 border-white/10 min-h-[100px] rounded-xl text-white text-xs p-4" /></div>
                  <Button type="submit" disabled={loading || !!uploadingField} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2" />} {editingItem ? 'Sync Item' : 'Dispatch to Grid'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <div className="grid grid-cols-1 gap-4">
              {storeItems?.map(item => (
                <Card key={item.id} className="rounded-3xl border-none shadow-md bg-white p-6 hover:shadow-lg transition-all border border-slate-50 group">
                  <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-5 min-w-0 flex-1">
                      <div className="h-16 w-12 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                         <VaultItemImage src={item.imageUrl} itemId={item.id} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1"><h4 className="text-sm font-black uppercase italic truncate">{item.title}</h4><Badge className="bg-primary/5 text-primary border-none text-[7px] font-black uppercase">{item.type}</Badge></div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate">ZMW {item.price} • Established 2026</p>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button variant="ghost" size="icon" className="text-slate-300 hover:text-primary rounded-xl" onClick={() => openEdit(item, "store")}><Edit3 className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-slate-300 hover:text-red-500 rounded-xl" onClick={() => handleDelete(item.id, "store")}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="library" className="mt-8 space-y-8 animate-fade-in">
            <Dialog open={isEditing && activeTab === "library"} onOpenChange={(v) => { setIsEditing(v); if(!v) setEditingItem(null); }}>
              <DialogTrigger asChild>
                <Button onClick={() => { setEditingItem(null); setLibraryForm({ title: "", description: "", type: "PDF", imageUrl: "", downloadUrl: "" }); setIsEditing(true); }} className="w-full h-14 rounded-2xl bg-[#0b0e14] text-white font-black uppercase tracking-widest text-[10px] shadow-2xl border border-white/5 hover:bg-black">
                  <Plus className="h-4 w-4 mr-2 text-primary" /> Establish Global Reference
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
                <DialogHeader><DialogTitle className="text-3xl font-black uppercase italic">Vault Establishment</DialogTitle></DialogHeader>
                <form onSubmit={handleSaveLibraryItem} className="space-y-6 pt-6">
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Resource Title</Label><Input required value={libraryForm.title} onChange={e => setLibraryForm({...libraryForm, title: e.target.value})} className="bg-white/5 border-white/10 h-12 rounded-xl text-white" /></div>
                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Category</Label>
                    <Select onValueChange={v => setLibraryForm({...libraryForm, type: v})} value={libraryForm.type}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] border-white/10 text-white"><SelectItem value="PDF">PDF</SelectItem><SelectItem value="ARTICLE">ARTICLE</SelectItem><SelectItem value="REFERENCE">REFERENCE</SelectItem></SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Source Dispatch</Label>
                    <div className="flex gap-2">
                      <Input required value={libraryForm.downloadUrl} onChange={e => setLibraryForm({...libraryForm, downloadUrl: e.target.value})} className="bg-white/5 border-white/10 h-11 text-white text-[10px]" placeholder="ID or URL" />
                      <Button type="button" size="icon" onClick={() => { setUploadingField('downloadUrl'); fileInputRef.current?.click(); }} className="bg-white/5 h-11 w-11 rounded-xl shrink-0">
                        {uploadingField === 'downloadUrl' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Public Brief</Label><Textarea required value={libraryForm.description} onChange={e => setLibraryForm({...libraryForm, description: e.target.value})} className="bg-white/5 border-white/10 min-h-[120px] rounded-xl text-white text-xs p-4" /></div>
                  <Button type="submit" disabled={loading || !!uploadingField} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Library className="h-4 w-4 mr-2" />} {editingItem ? 'Correct Text' : 'Establish Reference'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <div className="grid grid-cols-1 gap-4">
              {libraryItems?.map(item => (
                <Card key={item.id} className="rounded-3xl border-none shadow-md bg-white p-6 hover:shadow-md transition-all border border-slate-50 group">
                  <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-5 min-w-0 flex-1">
                      <div className="h-12 w-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors"><FileText className="h-6 w-6" /></div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1"><h4 className="text-sm font-black uppercase italic truncate">{item.title}</h4><Badge variant="outline" className="text-[7px] font-black uppercase">{item.type}</Badge></div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate">Global Repository • 2026 Cycle</p>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button variant="ghost" size="icon" className="text-slate-300 hover:text-primary rounded-xl" onClick={() => openEdit(item, "library")}><Edit3 className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-slate-300 hover:text-red-500 rounded-xl" onClick={() => handleDelete(item.id, "library")}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </header>
    </div>
  );
}
