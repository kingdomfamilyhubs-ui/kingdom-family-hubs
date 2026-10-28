"use client";

import React, { useState, useRef, useEffect } from "react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, doc, serverTimestamp, setDoc, deleteDoc, updateDoc } from "firebase/firestore";
import { setDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  Plus, 
  Trash2, 
  Mic2, 
  Upload, 
  Loader2, 
  Zap, 
  ShieldCheck, 
  Play, 
  Square, 
  Volume2,
  ChevronLeft,
  Search,
  History,
  Activity,
  CheckCircle2,
  Edit3,
  X
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useMemoFirebase } from "@/firebase/provider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { storeMedia } from "@/lib/media-vault";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";

const CATEGORIES = ["PROPHETIC", "WARFARE", "HEALING", "DECLARATION", "INSTRUCTIONAL"];

export default function AudioVaultAdmin() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const audioInputRef = useRef<HTMLInputElement>(null);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const recordingInterval = useRef<NodeJS.Timeout | null>(null);

  const [form, setForm] = useState({
    title: "",
    author: "High Command",
    category: "PROPHETIC",
    audioUrl: "",
    duration: "0:00",
    description: ""
  });

  const audioQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "audio_vault"), orderBy("createdAt", "desc")) : null,
    [firestore]
  );
  const { data: audioItems, isLoading } = useCollection(audioQuery);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;
    if (!form.audioUrl) {
      toast({ variant: "destructive", title: "Audio Signal Missing" });
      return;
    }

    const id = editingItem ? editingItem.id : doc(collection(firestore, "audio_vault")).id;
    try {
      setDocumentNonBlocking(doc(firestore, "audio_vault", id), {
        ...form,
        id,
        updatedAt: serverTimestamp(),
        createdAt: editingItem ? editingItem.createdAt : serverTimestamp()
      }, { merge: true });

      toast({ title: editingItem ? "Signal Adjusted" : "Signal Archived" });
      setIsEditing(false);
      resetForm();
    } catch (err) {
      toast({ variant: "destructive", title: "Archive Failed" });
    }
  };

  const resetForm = () => {
    setForm({ title: "", author: "High Command", category: "PROPHETIC", audioUrl: "", duration: "0:00", description: "" });
    setEditingItem(null);
  };

  const startEdit = (item: any) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      author: item.author || "High Command",
      category: item.category || "PROPHETIC",
      audioUrl: item.audioUrl,
      duration: item.duration || "0:00",
      description: item.description || ""
    });
    setIsEditing(true);
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const signalId = `audio_vault_${Date.now()}`;
      await storeMedia(signalId, file);
      setForm(prev => ({ ...prev, audioUrl: signalId }));
      toast({ title: "Signal Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Transmission Failure" });
    } finally {
      setIsUploading(false);
      if (e.target) e.target.value = "";
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      const chunks: any[] = [];

      mediaRecorder.current.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      
      mediaRecorder.current.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        
        // Clean up tracks
        stream.getTracks().forEach(t => t.stop());
        
        setIsUploading(true);
        try {
          const signalId = `audio_rec_${Date.now()}`;
          await storeMedia(signalId, blob);
          setForm(prev => ({ 
            ...prev, 
            audioUrl: signalId, 
            duration: `${Math.floor(recordingTime / 60)}:${(recordingTime % 60).toString().padStart(2, '0')}` 
          }));
          toast({ title: "Voice Capture Synchronized" });
        } catch (e) {
          toast({ variant: "destructive", title: "Archive Failed" });
        } finally {
          setIsUploading(false);
        }
      };

      mediaRecorder.current.start(200);
      setIsRecording(true);
      setRecordingTime(0);
      recordingInterval.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
    } catch (e) {
      toast({ variant: "destructive", title: "Hardware Obstruction" });
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      if (recordingInterval.current) clearInterval(recordingInterval.current);
    }
  };

  const handleDelete = (id: string) => {
    if (!firestore) return;
    if (!confirm("Confirm termination of this acoustic coordinate?")) return;
    deleteDocumentNonBlocking(doc(firestore, "audio_vault", id));
    toast({ title: "Signal Terminated" });
  };

  const filteredItems = (audioItems || []).filter(item => 
    item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <Mic2 className="h-5 w-5 text-accent" />
              Vault Command
            </div>
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Audio Admin</h2>
          </div>
          
          <Dialog open={isEditing} onOpenChange={(v) => { setIsEditing(v); if(!v) resetForm(); }}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); setIsEditing(true); }} className="h-14 px-8 rounded-2xl bg-[#0b0e14] text-white font-black uppercase text-[10px] shadow-2xl">
                <Plus className="h-4 w-4 mr-2 text-primary" /> Dispatch New Signal
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-3xl font-black uppercase italic">{editingItem ? 'Adjust Signal' : 'Audio Dispatch'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSave} className="space-y-6 pt-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Dispatch Title</Label>
                  <Input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="bg-white/5 border-white/10 text-white h-12 rounded-xl" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Category</Label>
                    <Select value={form.category} onValueChange={v => setForm({...form, category: v})}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-11 text-white text-[10px] uppercase font-bold"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] text-white">
                        {CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-[10px] font-black uppercase">{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Duration</Label>
                    <Input value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} className="bg-white/5 border-white/10 text-white text-xs h-11" placeholder="e.g. 5:20" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Acoustic Signal Source</Label>
                  <div className="grid grid-cols-2 gap-3">
                     <Button type="button" onClick={() => audioInputRef.current?.click()} disabled={isUploading || isRecording} className="h-14 bg-white/5 border border-white/10 text-[9px] font-black uppercase">
                       {isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-2 text-accent" /> : <Upload className="h-4 w-4 mr-2" />} Upload MP3
                     </Button>
                     <Button type="button" onClick={() => isRecording ? stopRecording() : startRecording()} disabled={isUploading} className={cn("h-14 rounded-xl font-black uppercase text-[9px] transition-all", isRecording ? "bg-red-600 animate-pulse" : "bg-primary text-white")}>
                        {isRecording ? <><Square className="h-4 w-4 mr-2 fill-current" /> STOP ({recordingTime}s)</> : <><Mic2 className="h-4 w-4 mr-2" /> Capture Voice</>}
                     </Button>
                     <input type="file" ref={audioInputRef} className="hidden" accept="audio/*" onChange={handleAudioUpload} />
                  </div>
                  {isUploading && (
                    <div className="flex items-center gap-2 mt-2 px-2">
                      <div className="h-1 w-1 bg-emerald-500 rounded-full animate-ping" />
                      <span className="text-[7px] font-black uppercase text-slate-500 tracking-[0.3em]">Grid Synchronization in Progress...</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Description</Label>
                  <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="bg-white/5 border-white/10 rounded-xl min-h-[100px] text-xs" />
                </div>

                <Button type="submit" disabled={isUploading || !form.audioUrl} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                   <ShieldCheck className="h-5 w-5 text-primary mr-2" /> {editingItem ? 'Authorize Adjustment' : 'Archive Intelligence'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative group pt-4">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input placeholder="Scan acoustic roster..." className="h-12 bg-white border-slate-100 rounded-xl pl-12 text-xs" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
      </header>

      <div className="space-y-3 px-1">
        {isLoading ? <div className="py-20 text-center opacity-30"><Loader2 className="h-10 w-10 animate-spin mx-auto text-accent" /></div> : filteredItems.map(item => (
           <Card key={item.id} className="rounded-3xl border-none shadow-md bg-white p-6 hover:shadow-xl transition-all border border-slate-50 group">
              <div className="flex items-center justify-between gap-6">
                <div className="flex items-center gap-5 flex-1 min-w-0">
                  <div className="h-14 w-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-inner"><Volume2 className="h-6 w-6" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-base font-black uppercase italic text-slate-900 truncate">
                        <AutoTranslate>{item.title}</AutoTranslate>
                      </h4>
                      <Badge className="bg-slate-100 text-slate-500 border-none text-[7px] font-black uppercase">{item.category}</Badge>
                    </div>
                    <div className="flex items-center gap-3 text-[8px] font-bold text-slate-400 uppercase tracking-widest"><span className="flex items-center gap-1"><Activity className="h-2.5 w-2.5" /> {item.duration}</span><span>•</span><span className="flex items-center gap-1"><Zap className="h-2.5 w-2.5 text-primary" /> RECORDED SIGNAL</span></div>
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
