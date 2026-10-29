"use client";

import React, { useState, useRef } from "react";
import { 
  BookOpen, 
  Search, 
  Plus, 
  Users, 
  Calendar, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  Loader2, 
  Edit3, 
  Trash2,
  ChevronDown,
  User,
  BookMarked,
  Video,
  ArrowRight,
  Layout,
  ImageIcon,
  Camera,
  Globe,
  Home,
  Shield,
  Zap,
  MoreHorizontal
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, setDoc, arrayUnion, arrayRemove, where } from "firebase/firestore";
import { setDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";
import { AutoTranslate } from "@/components/auto-translate";
import { usePerspective } from "@/context/PerspectiveContext";
import { motion, AnimatePresence } from "framer-motion";

function StudyImage({ src, studyId }: { src?: string, studyId: string }) {
  const resolved = useResolvedMedia(src);
  if (!resolved && !src) return <div className="w-full h-full bg-[#0b0e14] flex items-center justify-center"><BookMarked className="h-10 w-10 text-white/5" /></div>;
  return <img src={resolved || src} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="" />;
}

export default function BibleStudyHub() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { perspective } = usePerspective();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedStudy, setSelectedStudy] = useState<any>(null);
  const [studyToDelete, setStudyToDelete] = useState<string | null>(null);
  
  const [form, setForm] = useState({
    title: "",
    description: "",
    leaderName: "",
    day: "Wednesday",
    time: "18:00",
    location: "Online",
    meetingUrl: "",
    headerURL: "",
    targetAccount: perspective
  });

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const isAdmin = ["High Command", "Admin", "Coordinator"].includes(profile?.roleId || "");

  const studiesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, "bible_studies"), orderBy("createdAt", "desc"));
  }, [firestore]);

  const { data: rawStudies, isLoading } = useCollection(studiesQuery);

  const filteredStudies = React.useMemo(() => {
    const all = (rawStudies || []).filter(s => 
      s.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // ADMIN: View everything for management
    if (isAdmin) return all;

    // USERS: Filter strictly by active perspective
    return all.filter(s => {
      if (perspective === 'CHURCH') {
        // Church sees CHURCH tagged studies OR legacy studies (null/undefined)
        return !s.targetAccount || s.targetAccount === 'CHURCH';
      }
      return s.targetAccount === perspective;
    });
  }, [rawStudies, searchTerm, perspective, isAdmin]);

  const handleHeaderUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const signalId = `study_header_${Date.now()}`;
      await storeMedia(signalId, file);
      setForm(prev => ({ ...prev, headerURL: signalId }));
      toast({ title: "Visual Signal Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveStudy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;

    const studyId = selectedStudy ? selectedStudy.id : doc(collection(firestore, "bible_studies")).id;
    const studyRef = doc(firestore, "bible_studies", studyId);
    
    setDocumentNonBlocking(studyRef, {
      ...form,
      id: studyId,
      memberIds: selectedStudy ? (selectedStudy.memberIds || []) : [user.uid],
      createdAt: selectedStudy ? selectedStudy.createdAt : serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true });

    toast({ title: selectedStudy ? "Study Updated" : "Bible Study Added" });
    setIsEditing(false);
    setSelectedStudy(null);
    resetForm();
  };

  const handleDeleteStudy = () => {
    if (!studyToDelete) return;
    deleteDocumentNonBlocking(doc(firestore!, "bible_studies", studyToDelete));
    toast({ title: "Study Removed" });
    setStudyToDelete(null);
  };

  const handleJoinLeave = (study: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    const isMember = study.memberIds?.includes(user.uid);
    const studyRef = doc(firestore!, "bible_studies", study.id);

    updateDocumentNonBlocking(studyRef, {
      memberIds: isMember ? arrayRemove(user.uid) : arrayUnion(user.uid)
    });
    
    toast({ 
      title: isMember ? "Left Study Group" : "Joined Bible Study",
      description: isMember ? "You have been removed from this group." : `You are now a member of ${study.title}.`
    });
  };

  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      leaderName: profile?.fullName || "",
      day: "Wednesday",
      time: "18:00",
      location: "Online",
      meetingUrl: "",
      headerURL: "",
      targetAccount: perspective
    });
  };

  const openEdit = (study: any) => {
    setSelectedStudy(study);
    setForm({
      title: study.title,
      description: study.description,
      leaderName: study.leaderName,
      day: study.day,
      time: study.time,
      location: study.location,
      meetingUrl: study.meetingUrl || "",
      headerURL: study.headerURL || "",
      targetAccount: study.targetAccount || (isAdmin ? "CHURCH" : perspective)
    });
    setIsEditing(true);
  };

  const getPathLabel = () => {
    if (isAdmin) return "Global Repository Overview";
    switch(perspective) {
      case 'VISITOR': return "Foundational Orientation Path";
      case 'HUB': return "Community Fellowship Path";
      case 'CHURCH': return "Apostolic Equipment Path";
      default: return "Scripture Hub";
    }
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <BookMarked className="h-4 w-4" />
              {getPathLabel()}
            </div>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Scripture Hub</h2>
            <p className="text-muted-foreground text-xs font-medium max-w-xl italic">
              {isAdmin 
                ? "Manage and redirect study coordinates across the global grid sectors."
                : `Active equipment tracks for the ${perspective} sector mandate.`
              }
            </p>
          </div>
          
          {isAdmin && (
            <div className="flex gap-3">
              <Dialog open={isEditing} onOpenChange={(v) => { setIsEditing(v); if (!v) setSelectedStudy(null); }}>
                <DialogTrigger asChild>
                  <Button onClick={() => { resetForm(); setSelectedStudy(null); }} className="h-11 px-8 bg-primary text-white font-black uppercase rounded-xl text-[10px] shadow-lg transition-all hover:scale-105 active:scale-95">
                    <Plus className="h-4 w-4 mr-2 text-accent" /> Dispatch New Group
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg overflow-y-auto max-h-[90vh] shadow-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-3xl font-black uppercase italic">New Bible Study</DialogTitle>
                    <DialogDescription className="text-slate-400">Set the details for your new study group.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSaveStudy} className="space-y-6 pt-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Target Perspective</Label>
                      <Select value={form.targetAccount} onValueChange={(v) => setForm({...form, targetAccount: v})}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white text-[10px] font-bold uppercase">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                          <SelectItem value="VISITOR" className="text-[10px] font-bold uppercase">VISITOR CENTRE</SelectItem>
                          <SelectItem value="HUB" className="text-[10px] font-bold uppercase">FAMILY HUB</SelectItem>
                          <SelectItem value="CHURCH" className="text-[10px] font-bold uppercase">CHURCH CITIZENSHIP</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Group Title</Label>
                      <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white focus:ring-primary" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Strategic Banner</Label>
                      <div 
                        className="aspect-video bg-white/5 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-3 cursor-pointer overflow-hidden relative group"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {form.headerURL ? (
                          <StudyImage src={form.headerURL} studyId="form" />
                        ) : (
                          <>
                            <ImageIcon className="h-8 w-8 text-slate-600 group-hover:text-primary transition-colors" />
                            <span className="text-[9px] font-black uppercase text-slate-500">Authorized Image Sync</span>
                          </>
                        )}
                        {isUploading && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                          </div>
                        )}
                      </div>
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleHeaderUpload} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Meeting Day</Label>
                        <Input required className="bg-white/5 border-white/10 h-11 rounded-xl text-white text-xs" value={form.day} onChange={e => setForm({...form, day: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Meeting Time</Label>
                        <Input required type="time" className="bg-white/5 border-white/10 h-11 rounded-xl text-white text-xs" value={form.time} onChange={e => setForm({...form, time: e.target.value})} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Location (or 'Online')</Label>
                      <Input required className="bg-white/5 border-white/10 h-11 rounded-xl text-white text-xs" value={form.location} onChange={e => setForm({...form, location: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Study Leader</Label>
                      <Input required className="bg-white/5 border-white/10 h-11 rounded-xl text-white text-xs" value={form.leaderName} onChange={e => setForm({...form, leaderName: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Description</Label>
                      <Textarea className="bg-white/5 border-white/10 rounded-xl text-white text-xs min-h-[100px] focus:ring-primary" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                    </div>
                    <Button type="submit" disabled={isUploading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl transition-all hover:scale-105">
                      {isUploading ? <Loader2 className="h-6 w-6 animate-spin mr-2" /> : <ShieldCheck className="h-5 w-5 mr-2 text-primary" />}
                      {selectedStudy ? 'Synchronize Record' : 'Dispatch Group'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </div>
        
        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search by topic, book, or leader..." 
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm focus-visible:ring-primary fluid-transition"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <AnimatePresence mode="popLayout">
        {isLoading ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Searching Grid...</p>
          </motion.div>
        ) : filteredStudies.length === 0 ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 mx-2">
            <BookOpen className="h-12 w-12 mx-auto text-slate-200 mb-4" />
            <h3 className="text-lg font-black uppercase italic text-slate-300">No active signals found for this path.</h3>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-2">
            {filteredStudies.map((study) => {
              const isMember = study.memberIds?.includes(user?.uid);
              const isOnline = study.location?.toLowerCase().includes("online");
              
              return (
                <motion.div 
                  key={study.id} 
                  initial={{ opacity: 0, y: 20 }} 
                  animate={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  layout
                >
                  <Card 
                    className={cn(
                      "rounded-[2.5rem] border-none bg-white shadow-xl hover:shadow-2xl transition-all overflow-hidden flex flex-col h-full border border-slate-100 relative group cursor-pointer"
                    )}
                    onClick={() => router.push(`/dashboard/bible-study/${study.id}`)}
                  >
                    <div className="aspect-video relative overflow-hidden bg-slate-900 shrink-0">
                      <StudyImage src={study.headerURL} studyId={study.id} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                        <div className="flex items-center gap-2">
                          {isOnline ? (
                            <Badge className="bg-emerald-500 text-white border-none text-[7px] font-black uppercase px-2 py-0.5 rounded-full">Online</Badge>
                          ) : (
                            <Badge className="bg-slate-100 text-slate-500 border-none text-[7px] font-black uppercase px-2 py-0.5 rounded-full">In-Person</Badge>
                          )}
                          {isAdmin && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-white/10 backdrop-blur-md text-white border border-white/10" onClick={e => e.stopPropagation()}>
                                  <ChevronDown className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="bg-[#0b0e14] text-white border-white/10 rounded-xl p-1 shadow-2xl">
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); openEdit(study); }} className="text-[10px] font-black uppercase gap-2 cursor-pointer focus:bg-white/5 py-2 px-3">
                                  <Edit3 className="h-3.5 w-3.5 text-primary" /> Edit Signal
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setStudyToDelete(study.id); }} className="text-[10px] font-black uppercase gap-2 text-red-500 cursor-pointer focus:bg-red-500/10 py-2 px-3">
                                  <Trash2 className="h-3.5 w-3.5" /> Terminate Signal
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                        <Badge className="bg-white/90 backdrop-blur-md text-[#0b0e14] border-none text-[6px] font-black uppercase px-2 py-0.5 rounded-sm">
                          {(study.targetAccount || 'CHURCH').replace('_', ' ')} SECTOR
                        </Badge>
                      </div>
                      <div className="absolute bottom-4 left-6 right-6">
                        <h4 className="text-white font-black uppercase italic text-xl leading-none truncate drop-shadow-xl">
                          <AutoTranslate>{study.title}</AutoTranslate>
                        </h4>
                      </div>
                    </div>

                    <CardContent className="px-8 py-6 flex-1 space-y-6">
                      <p className="text-xs text-slate-500 italic leading-relaxed line-clamp-2">"{study.description || 'Join us for an in-depth exploration of scriptural truths.'}"</p>
                      
                      <div className="space-y-3 border-t border-slate-50 pt-6">
                        <div className="flex items-center gap-3 text-[9px] font-black uppercase text-slate-400">
                          <User className="h-4 w-4 text-primary" />
                          Leader: {study.leaderName}
                        </div>
                        <div className="flex items-center gap-3 font-black uppercase text-slate-400 text-[9px]">
                          <Calendar className="h-4 w-4 text-primary" />
                          {study.day} @ {study.time}
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="p-8 pt-0 flex flex-col gap-3">
                      <div className="flex items-center justify-between w-full mb-2">
                        <div className="flex items-center gap-2 text-[9px] font-black uppercase text-slate-400">
                          <Users className="h-4 w-4 text-primary" />
                          {study.memberIds?.length || 0} Members
                        </div>
                        {isMember && <Badge className="bg-emerald-500/10 text-emerald-600 border-none px-3 py-1 font-black text-[7px] uppercase rounded-full">ALIGNED</Badge>}
                      </div>
                      
                      {isMember ? (
                        <Button 
                          onClick={() => router.push(`/dashboard/bible-study/${study.id}`)} 
                          className="w-full h-14 bg-[#0b0e14] text-white rounded-2xl font-black uppercase text-[10px] shadow-lg hover:bg-black transition-all hover:scale-[1.02] active:scale-95"
                        >
                          <Layout className="h-4 w-4 mr-2 text-primary" /> Open Study Portal
                        </Button>
                      ) : (
                        <Button 
                          onClick={(e) => handleJoinLeave(study, e)} 
                          className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase text-[10px] shadow-lg transition-all hover:scale-[1.02] active:scale-95"
                        >
                          Join Bible Study
                        </Button>
                      )}
                    </CardFooter>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      <AlertDialog open={!!studyToDelete} onOpenChange={(v) => !v && setStudyToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10 shadow-2xl">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6">
              <Trash2 className="h-8 w-8 text-red-500" />
            </div>
            <AlertDialogTitle className="text-2xl md:text-3xl font-black uppercase italic text-center">Terminate Group?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-sm md:text-base font-medium italic pt-4 text-center leading-relaxed">
              "This action will permanently remove this Bible study group from the hub."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-8 flex flex-col sm:flex-row gap-4">
            <AlertDialogCancel className="bg-white/5 border-none rounded-full h-14 flex-1 px-8 text-slate-400 font-black uppercase text-[10px] tracking-widest">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteStudy} className="bg-red-600 hover:bg-red-700 text-white rounded-full h-14 flex-1 px-10 font-black uppercase text-[10px] tracking-widest shadow-xl shadow-red-600/20">Delete Group</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}