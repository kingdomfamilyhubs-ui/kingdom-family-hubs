"use client";

import React, { useState, useRef, useEffect } from "react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, doc, serverTimestamp, setDoc, deleteDoc } from "firebase/firestore";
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
  CheckCircle2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useMemoFirebase } from "@/firebase/provider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { storeMedia } from "@/lib/media-vault";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const CATEGORIES = ["PROPHETIC", "WARFARE", "HEALING", "DECLARATION", "INSTRUCTIONAL"];

export default function AudioVaultAdmin() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const audioInputRef = useRef<HTMLInputElement>(null);
  
  const [isAdding, setIsAdding] = useState(false);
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
    query(collection(firestore, "audio_vault"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: audioItems, isLoading } = useCollection(audioQuery);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.audioUrl) {
      toast({ variant: "destructive", title: "Audio Signal Missing" });
      return;
    }

    const id = doc(collection(firestore, "audio_vault")).id;
    setDocumentNonBlocking(doc(firestore, "audio_vault", id), {
      ...form,
      id,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true });

    toast({ title: "Acoustic Signal Archived" });
    setIsAdding(false);
    resetForm();
  };

  const resetForm = () => {
    setForm({ title: "", author: "High Command", category: "PROPHETIC", audioUrl: "", duration: "0:00", description: "" });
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
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      const chunks: any[] = [];

      mediaRecorder.current.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.current.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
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

      mediaRecorder.current.start();
      setIsRecording(true);
      setRecordingTime(0);
      recordingInterval.current = setInterval(() => setRecordingTime(prev => prev + 1), 1000);
      toast({ title: "Recording Signal Active" });
    } catch (e) {
      toast({ variant: "destructive", title: "Hardware Obstruction" });
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      if (recordingInterval.current) clearInterval(recordingInterval.current);
      
      // TACTICAL: Terminate the tracks immediately to release the microphone light
      if (mediaRecorder.current.stream) {
        mediaRecorder.current.stream.getTracks().forEach(track => track.stop());
      }
    }
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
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
              Acoustic Dispatch
            </div>
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Audio Vault Admin</h2>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Manage prophetic audio signals and declarations</p>
          </div>
          
          <Dialog open={isAdding} onOpenChange={setIsAdding}>
            <DialogTrigger asChild>
              <Button className="h-14 px-8 rounded-2xl bg-[#0b0e14] text-white font-black uppercase text-[10px] shadow-2xl">
                <Plus className="h-4 w-4 mr-2 text-primary" /> Dispatch New Audio
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-3xl font-black uppercase italic">Audio Dispatch</DialogTitle>
                <DialogDescription className="text-slate-400">Establish a new acoustic coordinate in the global grid.</DialogDescription>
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
                      <SelectTrigger className="bg-white/5 border-white/10 text-white text-[10px] uppercase font-bold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] text-white border-white/10">
                        {CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-[10px] font-black uppercase">{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Duration</Label>
                    <Input value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} className="bg-white/5 border-white/10 text-white text-xs h-11" placeholder="e.g. 5:20" />
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Audio Signal Source</Label>
                  <div className="grid grid-cols-2 gap-3">
                     <Button 
                        type="button"
                        onClick={() => audioInputRef.current?.click()}
                        disabled={isUploading || isRecording}
                        className="h-14 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 text-[9px] font-black uppercase"
                     >
                       {isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Upload className="h-4 w-4 mr-2" />}
                       Upload MP3
                     </Button>
                     <Button 
                        type="button"
                        onClick={handleToggleRecording}
                        disabled={isUploading}
                        className={cn(
                          "h-14 rounded-xl border-none font-black uppercase text-[9px]",
                          isRecording ? "bg-red-600 animate-pulse" : "bg-primary text-white"
                        )}
                     >
                        {isRecording ? <Square className="h-4 w-4 mr-2 fill-current" /> : <Mic2 className="h-4 w-4 mr-2" />}
                        {isRecording ? `Stop (${recordingTime}s)` : "Start Recording"}
                     </Button>
                     <input type="file" ref={audioInputRef} className="hidden" accept="audio/*" onChange={handleAudioUpload} />
                  </div>
                  {form.audioUrl && (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl flex items-center justify-center gap-2">
                       <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                       <span className="text-[9px] font-black text-emerald-500 uppercase">Signal Captured</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Acoustic Description</Label>
                  <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="bg-white/5 border-white/10 rounded-xl min-h-[100px] text-xs" />
                </div>

                <Button type="submit" disabled={isUploading || !form.audioUrl} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                   Dispatch to Vault
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative group pt-4">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Scan vault coordinates..." 
            className="h-12 bg-white border-slate-100 rounded-xl pl-12 text-xs"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 px-1">
        {isLoading ? (
          <div className="py-20 text-center opacity-30"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
        ) : filteredItems.length === 0 ? (
          <Card className="rounded-[3rem] border-none bg-white p-20 text-center space-y-4 border-2 border-dashed border-slate-100">
            <Volume2 className="h-12 w-12 mx-auto text-slate-200" />
            <p className="text-[10px] font-black uppercase text-slate-400">Vault Roster Empty</p>
          </Card>
        ) : (
          <div className="space-y-3">
             {filteredItems.map(item => (
               <Card key={item.id} className="rounded-3xl border-none shadow-md bg-white p-6 hover:shadow-xl transition-all border border-slate-50 group">
                  <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-5 min-w-0 flex-1">
                      <div className="h-14 w-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                        <Volume2 className="h-6 w-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h4 className="text-base font-black uppercase italic text-slate-900 truncate">{item.title}</h4>
                          <Badge className="bg-slate-100 text-slate-500 border-none text-[7px] font-black uppercase">{item.category}</Badge>
                        </div>
                        <div className="flex items-center gap-3 text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                           <span className="flex items-center gap-1"><Activity className="h-2.5 w-2.5" /> {item.duration}</span>
                           <span>•</span>
                           <span className="flex items-center gap-1"><Zap className="h-2.5 w-2.5" /> VERIFIED SIGNAL</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                       <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-50 rounded-xl" onClick={() => deleteDocumentNonBlocking(doc(firestore, "audio_vault", item.id))}>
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
