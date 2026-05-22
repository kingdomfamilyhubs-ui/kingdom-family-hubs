
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, doc, setDoc, deleteDoc, serverTimestamp, addDoc, getDocs } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Mic, 
  Headphones, 
  Upload, 
  Camera, 
  Loader2, 
  CheckCircle2, 
  ShieldCheck, 
  Zap,
  PlayCircle,
  Clock,
  History,
  Target,
  ArrowRight,
  Library,
  Network,
  Radio,
  Music,
  FileAudio,
  Wifi,
  ChevronRight,
  X,
  AlertCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const CATEGORIES = ["Prophetic", "Doctrinal", "Leadership", "Family", "Warfare", "Kids"];

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null) => email && ADMIN_EMAILS.includes(email.toLowerCase());

function PodcastThumbnailPreview({ src }: { src?: string }) {
  const resolved = useResolvedMedia(src);
  if (!src) return <Camera className="h-8 w-8 text-white/20" />;
  if (!resolved) return <Loader2 className="h-6 w-6 animate-spin text-primary" />;
  return <img src={resolved} className="w-full h-full object-cover rounded-2xl" alt="Thumbnail Preview" />;
}

function SeriesRosterImage({ src, id }: { src?: string, id: string }) {
  const resolved = useResolvedMedia(src);
  return (
    <img 
      src={resolved || `https://picsum.photos/seed/pod_${id}/200/200`} 
      className="w-full h-full object-cover" 
      alt="" 
    />
  );
}

export default function PodcastStudioAdmin() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState("series");
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isUploadingThumb, setIsUploadingThumb] = useState(false);
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [selectedSeries, setSelectedSeries] = useState<any>(null);

  const [seriesForm, setSeriesForm] = useState({ title: "", description: "", author: "High Command", thumbnailUrl: "", category: "Prophetic" });
  const [episodeForm, setEpisodeForm] = useState({ title: "", description: "", audioUrl: "", duration: "15:00", order: 1 });

  const seriesQuery = useMemoFirebase(() => 
    query(collection(firestore, "podcasts"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: allSeries } = useCollection(seriesQuery);

  const episodesQuery = useMemoFirebase(() => 
    selectedSeries ? query(collection(firestore, "podcasts", selectedSeries.id, "episodes"), orderBy("order", "asc")) : null,
    [firestore, selectedSeries]
  );
  const { data: currentEpisodes } = useCollection(episodesQuery);

  const handleSaveSeries = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const id = editingItem ? editingItem.id : doc(collection(firestore, "podcasts")).id;
      await setDoc(doc(firestore, "podcasts", id), {
        ...seriesForm,
        id,
        episodeCount: editingItem ? (editingItem.episodeCount || 0) : 0,
        createdAt: editingItem ? editingItem.createdAt : serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      
      toast({ title: editingItem ? "Coordinates Updated" : "Series Established" });
      setIsEditing(false);
      setEditingItem(null);
      setSeriesForm({ title: "", description: "", author: "High Command", thumbnailUrl: "", category: "Prophetic" });
    } catch (e) { toast({ variant: "destructive", title: "Sync Failed" }); } finally { setLoading(false); }
  };

  const handleEditSeries = (series: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingItem(series);
    setSeriesForm({
      title: series.title,
      description: series.description,
      author: series.author,
      thumbnailUrl: series.thumbnailUrl,
      category: series.category || "Prophetic"
    });
    setIsEditing(true);
  };

  const handleDeleteSeries = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Confirm termination of this series and all associated signals?")) return;
    
    try {
      await deleteDoc(doc(firestore, "podcasts", id));
      if (selectedSeries?.id === id) setSelectedSeries(null);
      toast({ title: "Series Terminated" });
    } catch (e) {
      toast({ variant: "destructive", title: "Termination Failed" });
    }
  };

  const handleSaveEpisode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSeries) return;
    setLoading(true);
    try {
      const id = doc(collection(firestore, "podcasts", selectedSeries.id, "episodes")).id;
      await setDoc(doc(firestore, "podcasts", selectedSeries.id, "episodes", id), {
        ...episodeForm,
        id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      await setDoc(doc(firestore, "podcasts", selectedSeries.id), {
        episodeCount: (currentEpisodes?.length || 0) + 1
      }, { merge: true });

      toast({ title: "Episode Dispatched" });
      setEpisodeForm({ title: "", description: "", audioUrl: "", duration: "15:00", order: (currentEpisodes?.length || 0) + 2 });
    } catch (e) { toast({ variant: "destructive", title: "Sync Failed" }); } finally { setLoading(false); }
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingThumb(true);
    const inputRef = e.target;
    try {
      const signalId = `pod_thumb_${Date.now()}`;
      await storeMedia(signalId, file);
      setSeriesForm(prev => ({ ...prev, thumbnailUrl: signalId }));
      toast({ title: "Visual Signal Captured" });
    } catch (err: any) { 
      console.error("[PODCAST_THUMB_ERR]", err);
      toast({ variant: "destructive", title: "Visual Capture Failed", description: err.message || "Signal lost." }); 
    } finally { 
      setIsUploadingThumb(false); 
      if (inputRef) inputRef.value = "";
    }
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingAudio(true);
    const inputRef = e.target;
    try {
      const signalId = `pod_audio_${Date.now()}`;
      // CRITICAL: Handled via Cloudflare R2 Server Gateway
      await storeMedia(signalId, file);
      setEpisodeForm(prev => ({ ...prev, audioUrl: signalId }));
      toast({ title: "Acoustic Signal Linked" });
    } catch (err: any) { 
      console.error("[PODCAST_AUDIO_ERR]", err);
      // HARDENED FEEDBACK: Capture exact server/network reason
      const reason = err.message?.includes("unexpected response") 
        ? "Infrastructure synchronization timeout. Try a smaller file or a faster connection."
        : (err.message || "The browser aborted the large binary transmission.");
        
      toast({ 
        variant: "destructive", 
        title: "Audio Capture Failed", 
        description: reason 
      }); 
    } finally { 
      setIsUploadingAudio(false); 
      if (inputRef) inputRef.value = "";
    }
  };

  if (!user || !checkIsAdmin(user.email)) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <Mic className="h-5 w-5 text-accent" />
              Acoustic Command
            </div>
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Podcast Studio</h2>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Institutional Broadcast Oversight</p>
          </div>
          
          <div className="flex gap-3 flex-wrap">
             <Button 
               onClick={() => router.push('/dashboard/admin/live?network=PODCAST')} 
               className="h-11 px-6 rounded-xl bg-red-600 text-white font-black uppercase text-[10px] shadow-2xl animate-pulse"
             >
               <Wifi className="h-4 w-4 mr-2" /> Go Live
             </Button>
             <Button onClick={() => router.push('/dashboard/admin/podcasts/record')} className="h-11 px-6 rounded-xl bg-[#0b0e14] text-white font-black uppercase text-[10px] shadow-2xl">
               <Zap className="h-4 w-4 mr-2 text-primary" /> Recording Room
             </Button>
             <Dialog open={isEditing} onOpenChange={(v) => { if(!v) { setIsEditing(false); setEditingItem(null); } }}>
               <DialogTrigger asChild>
                 <Button onClick={() => { setEditingItem(null); setSeriesForm({ title: "", description: "", author: "High Command", thumbnailUrl: "", category: "Prophetic" }); setIsEditing(true); }} className="h-11 px-6 rounded-xl bg-primary text-white font-black uppercase text-[10px] shadow-xl">
                   <Plus className="h-4 w-4 mr-2 text-accent" /> New Series
                 </Button>
               </DialogTrigger>
               <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg max-h-[90vh] overflow-y-auto">
                 <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">{editingItem ? 'Update Series Coordinates' : 'New Series Coordinate'}</DialogTitle></DialogHeader>
                 <form onSubmit={handleSaveSeries} className="space-y-6 pt-6">
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Series Title</Label><Input required value={seriesForm.title} onChange={e => setSeriesForm(prev => ({...prev, title: e.target.value}))} className="bg-white/5 border-white/10 h-12 rounded-xl text-white" /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Mantle (Author)</Label>
                        <Input 
                          required 
                          value={seriesForm.author} 
                          onChange={e => setSeriesForm(prev => ({...prev, author: e.target.value}))} 
                          className="bg-white/5 border-white/10 h-12 rounded-xl text-white" 
                        />
                      </div>
                      <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Category</Label>
                        <Select onValueChange={v => setSeriesForm(prev => ({...prev, category: v}))} value={seriesForm.category}>
                          <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white text-[10px]"><SelectValue /></SelectTrigger>
                          <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                            {CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-[10px] font-black uppercase">{c}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase text-slate-500">Strategic Banner</Label>
                       <div className="relative group cursor-pointer h-32 w-full rounded-2xl bg-white/5 border-2 border-dashed border-white/10 flex items-center justify-center overflow-hidden" onClick={() => !isUploadingThumb && thumbInputRef.current?.click()}>
                          <PodcastThumbnailPreview src={seriesForm.thumbnailUrl} />
                          {isUploadingThumb && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                              <Loader2 className="h-6 w-6 animate-spin text-primary" />
                            </div>
                          )}
                          <input type="file" ref={thumbInputRef} className="hidden" accept="image/*" onChange={handleThumbnailUpload} />
                       </div>
                    </div>
                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Instructional Brief</Label><Textarea required value={seriesForm.description} onChange={e => setSeriesForm(prev => ({...prev, description: e.target.value}))} className="bg-white/5 border-white/10 min-h-[100px] rounded-xl text-white text-xs p-4" /></div>
                    <Button type="submit" disabled={loading || isUploadingThumb} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                      {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} {editingItem ? 'Sync Coordinates' : 'Deploy Series'}
                    </Button>
                 </form>
               </DialogContent>
             </Dialog>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-1">
        <div className="lg:col-span-4 space-y-6">
           <h3 className="text-xl font-black uppercase italic px-2 flex items-center gap-3"><Library className="h-5 w-5 text-primary" /> Series Roster</h3>
           <div className="space-y-4">
              {allSeries?.map(series => (
                <Card 
                  key={series.id} 
                  className={cn(
                    "rounded-[2rem] border-none shadow-md bg-white p-5 cursor-pointer transition-all hover:scale-[1.02] relative group",
                    selectedSeries?.id === series.id ? "ring-2 ring-primary bg-primary/[0.02]" : ""
                  )}
                  onClick={() => setSelectedSeries(series)}
                >
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 z-20">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 rounded-full bg-slate-100 hover:bg-primary hover:text-white"
                      onClick={(e) => handleEditSeries(series, e)}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 rounded-full bg-slate-100 hover:bg-red-500 hover:text-white"
                      onClick={(e) => handleDeleteSeries(series.id, e)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-4">
                     <div className="h-16 w-16 rounded-2xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                        <SeriesRosterImage src={series.thumbnailUrl} id={series.id} />
                     </div>
                     <div className="min-w-0 flex-1">
                        <Badge variant="ghost" className="p-0 h-auto text-[7px] font-black uppercase text-primary tracking-widest">{series.category}</Badge>
                        <h4 className="text-sm font-black uppercase italic truncate text-slate-900 leading-none mt-1">{series.title}</h4>
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-2">{series.episodeCount || 0} Briefings • {series.author}</p>
                     </div>
                     <ChevronRight className="h-4 w-4 text-slate-200" />
                  </div>
                </Card>
              ))}
           </div>
        </div>

        <div className="lg:col-span-8 space-y-8">
          {selectedSeries ? (
            <div className="space-y-10 animate-fade-in">
              <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 relative overflow-hidden shadow-2xl">
                 <div className="absolute top-0 right-0 p-8 opacity-5"><Zap className="h-48 w-48 text-accent" /></div>
                 <div className="relative z-10 space-y-8">
                    <div className="space-y-2">
                       <h3 className="text-3xl font-black uppercase italic leading-none">{selectedSeries.title}</h3>
                       <p className="text-[10px] font-bold text-accent uppercase tracking-[0.4em]">EPISODE DISPATCH CENTER</p>
                    </div>
                    
                    <form onSubmit={handleSaveEpisode} className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/5 p-8 rounded-[2rem] border border-white/10">
                       <div className="space-y-4 md:col-span-2">
                          <Label className="text-[9px] font-black uppercase text-slate-500">Briefing Title</Label>
                          <Input required value={episodeForm.title} onChange={e => setEpisodeForm(prev => ({...prev, title: e.target.value}))} className="bg-white/5 border-white/10 text-white h-11" />
                       </div>
                       
                       <div className="space-y-4">
                          <Label className="text-[9px] font-black uppercase text-slate-500">Audio Signal (MP3 Upload)</Label>
                          <div className="flex flex-col gap-3">
                             <Button 
                                type="button" 
                                variant="outline" 
                                onClick={() => !isUploadingAudio && audioInputRef.current?.click()}
                                disabled={isUploadingAudio}
                                className={cn(
                                  "w-full h-11 rounded-xl border-white/10 text-white font-bold uppercase text-[9px] gap-2 bg-white/5",
                                  episodeForm.audioUrl && "border-emerald-500/50 bg-emerald-500/10 text-emerald-500"
                                )}
                             >
                                {isUploadingAudio ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : episodeForm.audioUrl ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Upload className="h-3.5 w-3.5" />}
                                {isUploadingAudio ? "Capturing..." : episodeForm.audioUrl ? "Signal Captured" : "Upload MP3 Signal"}
                             </Button>
                             <input ref={audioInputRef} type="file" className="hidden" accept="audio/mpeg,audio/mp3,audio/wav" onChange={handleAudioUpload} />
                          </div>
                       </div>

                       <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-4">
                             <Label className="text-[9px] font-black uppercase text-slate-500">Duration</Label>
                             <Input required value={episodeForm.duration} onChange={e => setEpisodeForm(prev => ({...prev, duration: e.target.value}))} className="bg-white/5 border-white/10 text-white h-11 text-xs" placeholder="15:00" />
                          </div>
                          <div className="space-y-4">
                             <Label className="text-[9px] font-black uppercase text-slate-500">Sequence Order</Label>
                             <Input type="number" required value={episodeForm.order} onChange={e => setEpisodeForm(prev => ({...prev, order: parseInt(e.target.value)}))} className="bg-white/5 border-white/10 text-white h-11 text-xs" />
                          </div>
                       </div>
                       <div className="space-y-4 md:col-span-2">
                          <Label className="text-[9px] font-black uppercase text-slate-500">Intelligence Description</Label>
                          <Textarea required value={episodeForm.description} onChange={e => setEpisodeForm(prev => ({...prev, description: e.target.value}))} className="bg-white/5 border-white/10 text-white text-xs min-h-[80px] p-4 rounded-xl" />
                       </div>
                       <Button type="submit" disabled={loading || isUploadingAudio} className="w-full md:col-span-2 h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                          {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ShieldCheck className="h-4 w-4 mr-2 text-primary" />} Establish Episode
                       </Button>
                    </form>
                 </div>
              </Card>

              <div className="space-y-4">
                 <h4 className="text-sm font-black uppercase italic px-2 flex items-center gap-3"><History className="h-5 w-5 text-primary" /> Dispatched Signals</h4>
                 <div className="space-y-3">
                    {currentEpisodes?.map((ep) => (
                      <Card key={ep.id} className="rounded-2xl border-none shadow-sm bg-white p-5 flex items-center justify-between group border border-slate-50">
                         <div className="flex items-center gap-5">
                            <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-white transition-all"><PlayCircle className="h-5 w-5" /></div>
                            <div>
                               <h5 className="text-sm font-black uppercase italic text-slate-900">{ep.title}</h5>
                               <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Order {ep.order} • {ep.duration}</p>
                            </div>
                         </div>
                         <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-50 rounded-xl" onClick={() => deleteDoc(doc(firestore, "podcasts", selectedSeries.id, "episodes", ep.id))}><Trash2 className="h-4 w-4" /></Button>
                      </Card>
                    ))}
                 </div>
              </div>
            </div>
          ) : (
            <Card className="rounded-[3rem] border-none bg-slate-50 p-24 text-center space-y-4 border-2 border-dashed border-slate-200">
               <Radio className="h-16 w-16 mx-auto text-slate-200 animate-pulse" />
               <h3 className="text-xl font-black uppercase italic text-slate-300">Awaiting Series Coordinate</h3>
               <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Select a series from the roster to manage episodes</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
