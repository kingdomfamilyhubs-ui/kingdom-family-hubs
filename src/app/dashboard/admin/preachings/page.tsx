
"use client";

import React, { useState, useRef } from "react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, doc, serverTimestamp, query, orderBy, setDoc, deleteDoc } from "firebase/firestore";
import { setDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  Plus, 
  Trash2, 
  Upload, 
  Loader2, 
  Zap, 
  ShieldCheck, 
  ChevronLeft,
  Search,
  History,
  CheckCircle2,
  Edit3,
  MicVocal,
  Video,
  MonitorPlay,
  Calendar,
  FileText,
  Camera,
  Globe,
  Volume2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useMemoFirebase } from "@/firebase/provider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { usePerspective } from "@/context/PerspectiveContext";

const SERVICE_TYPES = [
  { id: "SUNDAY", label: "Sunday Main Service" },
  { id: "WEDNESDAY", label: "Wednesday Mid-Week" },
  { id: "FRIDAY", label: "Friday Prayer Night" },
  { id: "SPECIAL", label: "Special Conference" }
];

function PreachingThumbPreview({ src }: { src?: string }) {
  const resolved = useResolvedMedia(src);
  if (!src) return <Camera className="h-8 w-8 text-white/20" />;
  if (!resolved) return <Loader2 className="h-6 w-6 animate-spin text-accent" />;
  return <img src={resolved} className="w-full h-full object-cover rounded-xl" alt="Thumbnail Preview" />;
}

function PreachingRosterThumb({ src }: { src?: string }) {
  const resolved = useResolvedMedia(src);
  if (!src) return null;
  if (!resolved) return <div className="w-full h-full bg-slate-900 animate-pulse" />;
  return <img src={resolved} className="w-full h-full object-cover" alt="" />;
}

export default function PreachingAdminTerminal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const audioInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const { perspective } = usePerspective();
  
  const [isEditing, setIsEditing] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [uploadingType, setUploadingType] = useState<"AUDIO" | "VIDEO" | "THUMB" | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [form, setForm] = useState({
    title: "",
    author: "Apostle Joseph Tryson",
    serviceType: "SUNDAY",
    date: new Date().toISOString().split('T')[0],
    audioUrl: "",
    videoUrl: "",
    imageUrl: "",
    description: "",
    reference: "",
    articleContent: "",
    targetAccount: perspective
  });

  const preachingQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "preachings"), orderBy("date", "desc")) : null,
    [firestore]
  );
  const { data: preachings, isLoading } = useCollection(preachingQuery);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;
    const id = editingItem ? editingItem.id : doc(collection(firestore, "preachings")).id;
    try {
      setDocumentNonBlocking(doc(firestore, "preachings", id), {
        ...form,
        id,
        updatedAt: serverTimestamp(),
        createdAt: editingItem ? editingItem.createdAt : serverTimestamp()
      }, { merge: true });

      toast({ title: editingItem ? "Signal Adjusted" : "Preaching Archived" });
      setIsEditing(false);
      resetForm();
    } catch (err: any) {
      toast({ 
        variant: "destructive", 
        title: "Archive Failed", 
        description: err.message || "Failed to establish signal coordinates." 
      });
    }
  };

  const resetForm = () => {
    setForm({ 
      title: "", 
      author: "Apostle Joseph Tryson", 
      serviceType: "SUNDAY", 
      date: new Date().toISOString().split('T')[0], 
      audioUrl: "", 
      videoUrl: "", 
      imageUrl: "",
      description: "",
      reference: "",
      articleContent: "",
      targetAccount: perspective
    });
    setEditingItem(null);
  };

  const startEdit = (item: any) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      author: item.author || "Apostle Joseph Tryson",
      serviceType: item.serviceType || "SUNDAY",
      date: item.date || new Date().toISOString().split('T')[0],
      audioUrl: item.audioUrl || "",
      videoUrl: item.videoUrl || "",
      imageUrl: item.imageUrl || "",
      description: item.description || "",
      reference: item.reference || "",
      articleContent: item.articleContent || "",
      targetAccount: item.targetAccount || perspective
    });
    setIsEditing(true);
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingType("AUDIO");
    try {
      const signalId = `preaching_audio_${Date.now()}`;
      await storeMedia(signalId, file);
      setForm(prev => ({ ...prev, audioUrl: signalId }));
      toast({ title: "Acoustic Signal Captured" });
    } catch (err: any) {
      toast({ 
        variant: "destructive", 
        title: "Upload Failed", 
        description: err.message 
      });
    } finally {
      setUploadingType(null);
      if (e.target) e.target.value = "";
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingType("VIDEO");
    try {
      const signalId = `preaching_video_${Date.now()}`;
      await storeMedia(signalId, file);
      setForm(prev => ({ ...prev, videoUrl: signalId }));
      toast({ title: "Visual Dispatch Captured" });
    } catch (err: any) {
      toast({ 
        variant: "destructive", 
        title: "Video Dispatch Failed", 
        description: err.message 
      });
    } finally {
      setUploadingType(null);
      if (e.target) e.target.value = "";
    }
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingType("THUMB");
    try {
      const signalId = `preaching_thumb_${Date.now()}`;
      await storeMedia(signalId, file);
      setForm(prev => ({ ...prev, imageUrl: signalId }));
      toast({ title: "Visual Signal Captured" });
    } catch (err: any) {
      toast({ 
        variant: "destructive", 
        title: "Visual Capture Failed", 
        description: err.message 
      });
    } finally {
      setUploadingType(null);
      if (e.target) e.target.value = "";
    }
  };

  const handleDelete = (id: string) => {
    if (!firestore) return;
    if (!confirm("Confirm termination of this preaching coordinate?")) return;
    deleteDocumentNonBlocking(doc(firestore, "preachings", id));
    toast({ title: "Signal Removed" });
  };

  const filteredPreachings = (preachings || []).filter(item => 
    item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.serviceType?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <MicVocal className="h-5 w-5 text-accent" />
              Service Dispatch
            </div>
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Preaching Admin</h2>
          </div>
          
          <div className="flex gap-3 flex-wrap">
            <Dialog open={isEditing} onOpenChange={(v) => { setIsEditing(v); if(!v) resetForm(); }}>
              <DialogTrigger asChild>
                <Button onClick={() => { resetForm(); setIsEditing(true); }} className="h-14 px-8 rounded-2xl bg-[#0b0e14] text-white font-black uppercase text-[10px] shadow-2xl">
                  <Plus className="h-4 w-4 mr-2 text-primary" /> Dispatch New Preaching
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black uppercase italic">Preaching Archive</DialogTitle>
                  <DialogDescription className="text-slate-500">Log Sunday, Wednesday, or Friday service impartations with audio, video, or article text.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSave} className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Target Perspective</Label>
                    <Select value={form.targetAccount} onValueChange={(v) => setForm({...form, targetAccount: v})}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-11 text-white text-[10px] font-bold uppercase"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                        <SelectItem value="VISITOR" className="text-[10px] font-black uppercase">VISITOR CENTRE</SelectItem>
                        <SelectItem value="HUB" className="text-[10px] font-black uppercase">FAMILY HUB</SelectItem>
                        <SelectItem value="CHURCH" className="text-[10px] font-black uppercase">CHURCH CITIZENSHIP</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Preaching Title</Label>
                    <Input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="bg-white/5 border-white/10 text-white h-12 rounded-xl" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Service Type</Label>
                      <Select value={form.serviceType} onValueChange={v => setForm({...form, serviceType: v})}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-11 text-white text-[10px] uppercase font-bold"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                          {SERVICE_TYPES.map(s => <SelectItem key={s.id} value={s.id} className="text-[10px] font-black uppercase">{s.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Date</Label>
                      <Input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} className="bg-white/5 border-white/10 text-white text-xs h-11" required />
                    </div>
                  </div>

                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Strategic Banner (Cover Photo)</Label>
                     <div 
                      className="aspect-video bg-white/5 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-3 cursor-pointer overflow-hidden relative group"
                      onClick={() => uploadingType === null && thumbInputRef.current?.click()}
                     >
                       <PreachingThumbPreview src={form.imageUrl} />
                       {uploadingType === "THUMB" && (
                         <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-2">
                           <Loader2 className="h-8 w-8 animate-spin text-accent" />
                           <span className="text-[8px] font-black text-accent uppercase tracking-widest">Archiving Visual...</span>
                         </div>
                       )}
                       <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <Camera className="h-8 w-8 text-white" />
                       </div>
                     </div>
                     <input type="file" ref={thumbInputRef} className="hidden" accept="image/*" onChange={handleThumbnailUpload} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Audio Signal (MP3/WAV)</Label>
                      <div className="flex gap-2">
                         <Button type="button" onClick={() => audioInputRef.current?.click()} disabled={uploadingType !== null} className="flex-1 h-12 bg-white/5 border border-white/10 text-[9px] font-black uppercase">
                           {uploadingType === "AUDIO" ? <Loader2 className="h-4 w-4 animate-spin mr-2 text-accent" /> : <Upload className="h-4 w-4 mr-2" />} {form.audioUrl ? "Acoustic Synced" : "Upload Audio"}
                         </Button>
                         <input type="file" ref={audioInputRef} className="hidden" accept="audio/*" onChange={handleAudioUpload} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Video Signal (Universal Dispatch)</Label>
                      <div className="flex gap-2">
                        <Input value={form.videoUrl} onChange={e => setForm({...form, videoUrl: e.target.value})} className="bg-white/5 border-white/10 text-white text-xs h-12 flex-1" placeholder="YouTube Link or Upload File" />
                        <Button type="button" size="icon" onClick={() => videoInputRef.current?.click()} disabled={uploadingType !== null} className="h-12 w-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center">
                          {uploadingType === "VIDEO" ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <Video className="h-4 w-4" />}
                        </Button>
                        <input type="file" ref={videoInputRef} className="hidden" accept="video/*" onChange={handleVideoUpload} />
                      </div>
                      {uploadingType === 'VIDEO' && (
                        <div className="flex items-center gap-2 mt-2 px-2">
                          <div className="h-1 w-1 bg-emerald-500 rounded-full animate-ping" />
                          <span className="text-[7px] font-black uppercase text-slate-500 tracking-[0.3em]">Grid Synchronization in Progress...</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Mantle (Preacher)</Label>
                      <Input value={form.author} onChange={e => setForm({...form, author: e.target.value})} className="bg-white/5 border-white/10 text-white h-12" required />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Scriptural Anchor</Label>
                      <Input value={form.reference} onChange={e => setForm({...form, reference: e.target.value})} className="bg-white/5 border-white/10 text-white h-12" placeholder="e.g. John 3:16" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Short Summary</Label>
                    <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="bg-white/5 border-white/10 rounded-xl min-h-[80px] text-xs" />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Article Content (Optional)</Label>
                    <Textarea value={form.articleContent} onChange={e => setForm({...form, articleContent: e.target.value})} className="bg-white/5 border-white/10 rounded-xl min-h-[250px] text-sm p-4 leading-relaxed" placeholder="Type the full message text here..." />
                  </div>

                  <Button type="submit" disabled={uploadingType !== null} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                     <ShieldCheck className="h-5 w-5 text-primary mr-2" /> {editingItem ? 'Authorize Adjustment' : 'Archive Impartation'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="relative group pt-4">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input placeholder="Scan archive roster..." className="h-12 bg-white border-slate-100 rounded-xl pl-12 text-xs" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </div>
      </header>

      <div className="space-y-3 px-1">
        {isLoading ? <div className="py-20 text-center opacity-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-accent" /></div> : filteredPreachings.map(item => (
           <Card key={item.id} className="rounded-3xl border-none shadow-md bg-white p-6 hover:shadow-xl transition-all border border-slate-50 group">
              <div className="flex items-center justify-between gap-6">
                <div className="flex items-center gap-5 min-w-0 flex-1">
                  <div className="h-16 w-16 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-inner overflow-hidden">
                    {item.imageUrl ? (
                      <PreachingRosterThumb src={item.imageUrl} />
                    ) : (
                      item.articleContent ? <FileText className="h-6 w-6" /> : item.videoUrl ? <MonitorPlay className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-base font-black uppercase italic text-slate-900 truncate">
                        <AutoTranslate>{item.title}</AutoTranslate>
                      </h4>
                      <Badge className="bg-slate-100 text-slate-500 border-none text-[7px] font-black uppercase">{item.serviceType}</Badge>
                      <Badge variant="outline" className="text-[6px] font-black uppercase text-slate-400">{item.targetAccount || 'HUB'}</Badge>
                    </div>
                    <div className="flex items-center gap-3 text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                      <span className="flex items-center gap-1"><Calendar className="h-2.5 w-2.5" /> {item.date}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1"><Zap className="h-2.5 w-2.5 text-primary" /> {item.author}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                   <Button variant="ghost" size="icon" className="text-slate-300 hover:text-primary rounded-xl" onClick={() => startEdit(item)}><Edit3 className="h-4 w-4" /></Button>
                   <Button variant="ghost" size="icon" className="text-slate-300 hover:text-red-500 rounded-xl" onClick={() => handleDelete(item.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
           </Card>
         ))}
      </div>
    </div>
  );
}
