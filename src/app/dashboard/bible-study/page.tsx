"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  Search, 
  Plus, 
  Users, 
  Calendar, 
  Clock, 
  MapPin, 
  ExternalLink, 
  ShieldCheck, 
  Loader2, 
  Edit3, 
  Trash2,
  ChevronRight,
  ChevronDown,
  User,
  BookMarked,
  Video,
  Globe
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, setDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove } from "firebase/firestore";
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
import { cn } from "@/lib/utils";

export default function BibleStudyHub() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [selectedStudy, setSelectedStudy] = useState<any>(null);
  const [studyToDelete, setStudyToDelete] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  
  const [form, setForm] = useState({
    title: "",
    description: "",
    leaderName: "",
    day: "Wednesday",
    time: "18:00",
    location: "Online",
    meetingUrl: ""
  });

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const studiesQuery = useMemoFirebase(() => 
    query(collection(firestore, "bible_studies"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: studies, isLoading } = useCollection(studiesQuery);

  const isAdmin = ["High Command", "Coordinator", "Secretary"].includes(profile?.roleId || "");

  const handleSaveStudy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;

    setSubmitting(true);
    try {
      const studyId = selectedStudy ? selectedStudy.id : doc(collection(firestore, "bible_studies")).id;
      const studyRef = doc(firestore, "bible_studies", studyId);
      
      await setDoc(studyRef, {
        ...form,
        id: studyId,
        memberIds: selectedStudy ? selectedStudy.memberIds : [user.uid],
        createdAt: selectedStudy ? selectedStudy.createdAt : serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });

      toast({ title: selectedStudy ? "Study Updated" : "Bible Study Added" });
      setIsEditing(false);
      setSelectedStudy(null);
      resetForm();
    } catch (e) {
      toast({ variant: "destructive", title: "Operation Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteStudy = async () => {
    if (!studyToDelete) return;
    try {
      await deleteDoc(doc(firestore, "bible_studies", studyToDelete));
      toast({ title: "Study Removed" });
      setStudyToDelete(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Deletion Failed" });
    }
  };

  const handleJoinLeave = async (study: any) => {
    if (!user) return;
    const isMember = study.memberIds?.includes(user.uid);
    const studyRef = doc(firestore, "bible_studies", study.id);

    try {
      await updateDoc(studyRef, {
        memberIds: isMember ? arrayRemove(user.uid) : arrayUnion(user.uid)
      });
      toast({ 
        title: isMember ? "Left Study Group" : "Joined Bible Study",
        description: isMember ? "You have been removed from this group." : `You are now a member of ${study.title}.`
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Update Failed" });
    }
  };

  const handleAttend = (study: any) => {
    if (study.location === "Online") {
      if (study.meetingUrl) {
        window.open(study.meetingUrl, "_blank");
      } else {
        router.push(`/dashboard/meetings/${study.id}?title=${encodeURIComponent(study.title + ' Study')}`);
      }
    } else {
      toast({ 
        title: "In-Person Meeting", 
        description: `This group meets at: ${study.location}. Check the scheduled time.` 
      });
    }
  };

  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      leaderName: profile?.fullName || "",
      day: "Wednesday",
      time: "18:00",
      location: "Online",
      meetingUrl: ""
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
      meetingUrl: study.meetingUrl || ""
    });
    setIsEditing(true);
  };

  const filteredStudies = (studies || []).filter(s => 
    s.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <BookMarked className="h-4 w-4" />
              Bible Study Hub
            </div>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Scripture Groups</h2>
            <p className="text-muted-foreground text-xs font-medium max-w-xl">Deepen your understanding of God's Word with our community study groups.</p>
          </div>
          
          {isAdmin && (
            <div className="flex gap-3">
              <Dialog open={isEditing} onOpenChange={(v) => { setIsEditing(v); if (!v) setSelectedStudy(null); }}>
                <DialogTrigger asChild>
                  <Button onClick={() => { resetForm(); setSelectedStudy(null); }} className="h-11 px-8 bg-primary text-white font-black uppercase rounded-xl text-[10px] shadow-lg">
                    <Plus className="h-4 w-4 mr-2 text-accent" /> Add Group
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg">
                  <DialogHeader>
                    <DialogTitle className="text-3xl font-black uppercase italic">{selectedStudy ? 'Edit Study Group' : 'New Bible Study'}</DialogTitle>
                    <DialogDescription className="text-slate-400">Set the details for your new study group.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSaveStudy} className="space-y-6 pt-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Group Title</Label>
                      <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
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
                      <Label className="text-[10px] font-black uppercase text-slate-500">Online Link (Optional)</Label>
                      <Input className="bg-white/5 border-white/10 h-11 rounded-xl text-white text-xs" placeholder="https://..." value={form.meetingUrl} onChange={e => setForm({...form, meetingUrl: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Study Leader</Label>
                      <Input required className="bg-white/5 border-white/10 h-11 rounded-xl text-white text-xs" value={form.leaderName} onChange={e => setForm({...form, leaderName: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Description</Label>
                      <Textarea className="bg-white/5 border-white/10 rounded-xl text-white text-xs min-h-[100px]" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                    </div>
                    <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ShieldCheck className="h-4 w-4 mr-2 text-accent" />}
                      Finalize Group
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
            className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm pl-12 text-sm focus-visible:ring-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Scanning Grid...</p>
        </div>
      ) : filteredStudies.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 mx-2">
          <BookOpen className="h-12 w-12 mx-auto text-slate-200 mb-4" />
          <h3 className="text-lg font-black uppercase italic text-slate-300">No study groups found.</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-2">
          {filteredStudies.map((study) => {
            const isMember = study.memberIds?.includes(user?.uid);
            const isOnline = study.location?.toLowerCase().includes("online");
            
            return (
              <Card key={study.id} className="rounded-[2.5rem] border-none bg-white shadow-xl hover:shadow-2xl transition-all overflow-hidden flex flex-col group h-full border border-slate-100">
                <CardHeader className="p-8 pb-4">
                  <div className="flex justify-between items-start mb-4">
                    <div className="h-14 w-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform">
                      <BookMarked className="h-7 w-7" />
                    </div>
                    <div className="flex items-center gap-1">
                      {isOnline ? (
                        <Badge className="bg-emerald-100 text-emerald-600 border-none text-[7px] font-black uppercase px-2 py-0.5">Online</Badge>
                      ) : (
                        <Badge className="bg-slate-100 text-slate-500 border-none text-[7px] font-black uppercase px-2 py-0.5">In-Person</Badge>
                      )}
                      {isAdmin && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                              <ChevronDown className="h-4 w-4 text-slate-400" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-[#0b0e14] text-white border-white/10 rounded-xl p-1">
                            <DropdownMenuItem onClick={() => openEdit(study)} className="text-[10px] font-black uppercase gap-2 cursor-pointer focus:bg-white/5 py-2">
                              <Edit3 className="h-3.5 w-3.5" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setStudyToDelete(study.id)} className="text-[10px] font-black uppercase gap-2 text-red-500 cursor-pointer focus:bg-red-500/10 py-2">
                              <Trash2 className="h-3.5 w-3.5" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </div>
                  <CardTitle className="text-2xl font-black uppercase italic leading-none group-hover:text-primary transition-colors truncate">{study.title}</CardTitle>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2 flex items-center gap-2">
                    <User className="h-3 w-3 text-primary" />
                    Leader: {study.leaderName}
                  </p>
                </CardHeader>
                <CardContent className="px-8 py-0 flex-1 space-y-6">
                  <p className="text-xs text-slate-500 leading-relaxed italic line-clamp-3">"{study.description || 'Join us for an in-depth exploration of scriptural truths.'}"</p>
                  
                  <div className="space-y-3 border-t border-slate-50 pt-6">
                    <div className="flex items-center gap-3 text-[9px] font-black uppercase text-slate-400">
                      <Calendar className="h-4 w-4 text-primary" />
                      {study.day}
                    </div>
                    <div className="flex items-center gap-3 text-[9px] font-black uppercase text-slate-400">
                      <Clock className="h-4 w-4 text-primary" />
                      {study.time}
                    </div>
                    <div className="flex items-center gap-3 text-[9px] font-black uppercase text-slate-400">
                      <MapPin className="h-4 w-4 text-primary" />
                      {study.location}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-8 pt-6 flex flex-col gap-3">
                  <div className="flex items-center justify-between w-full mb-2">
                    <div className="flex items-center gap-2 text-[9px] font-black uppercase text-slate-400">
                      <Users className="h-4 w-4 text-primary" />
                      {study.memberIds?.length || 0} Members
                    </div>
                    {isMember && <Badge className="bg-emerald-50 text-emerald-600 border-none px-3 py-1 font-black text-[7px] uppercase">Member</Badge>}
                  </div>
                  
                  {isMember ? (
                    <div className="space-y-2 w-full">
                      <Button 
                        onClick={() => handleAttend(study)} 
                        className="w-full h-11 bg-accent text-white rounded-xl font-black uppercase text-[10px] shadow-lg hover:brightness-110"
                      >
                        <Video className="h-4 w-4 mr-2" /> Attend Meeting
                      </Button>
                      <Button 
                        onClick={() => handleJoinLeave(study)} 
                        variant="ghost"
                        className="w-full h-11 rounded-xl font-black uppercase text-[9px] text-slate-400 hover:text-red-500"
                      >
                        Leave Study Group
                      </Button>
                    </div>
                  ) : (
                    <Button 
                      onClick={() => handleJoinLeave(study)} 
                      className="w-full h-11 bg-primary text-white hover:bg-accent rounded-xl font-black uppercase text-[10px] shadow-lg transition-all"
                    >
                      Join Bible Study
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      <AlertDialog open={!!studyToDelete} onOpenChange={(v) => !v && setStudyToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10 shadow-2xl">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6">
              <Trash2 className="h-8 w-8 text-red-500" />
            </div>
            <AlertDialogTitle className="text-2xl md:text-3xl font-black uppercase italic text-center">Terminate Group?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-sm md:text-base font-medium italic pt-4 text-center leading-relaxed">
              "This action will permanently remove this Bible study group from the directory. Members will no longer have access to the schedule."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-8 flex flex-col sm:flex-row gap-4">
            <AlertDialogCancel className="bg-white/5 border-none rounded-full h-12 flex-1 text-slate-400 font-black uppercase text-[10px]">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteStudy} className="bg-red-600 hover:bg-red-700 text-white rounded-full h-12 flex-1 font-black uppercase text-[10px]">Delete Group</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
