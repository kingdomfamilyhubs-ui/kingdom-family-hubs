
"use client";

import React, { useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  LayoutGrid, 
  ChevronRight, 
  Plus, 
  Edit3, 
  Trash2, 
  Loader2, 
  Settings, 
  CheckCircle2,
  ArrowRight,
  Globe,
  AlertCircle,
  Shield,
  Zap,
  ImageIcon,
  Camera,
  ShieldCheck,
  Banknote,
  Heart
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, doc, setDoc, serverTimestamp, where } from "firebase/firestore";
import { updateDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { cn } from "@/lib/utils";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";
import { AutoTranslate } from "@/components/auto-translate";
import { PaymentForm } from "@/components/payments/PaymentForm";

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com"];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

const PHASES = ["RECRUIT", "IDENTIFY", "EQUIP", "DEPLOY"];

function ProgramBanner({ src, id, alt }: { src?: string, id: string, alt: string }) {
  const resolved = useResolvedMedia(src);
  if (!resolved && !src) return <div className="w-full h-full bg-[#0b0e14] flex items-center justify-center opacity-20"><LayoutGrid className="h-12 w-12 text-white" /></div>;
  return <img src={resolved || src} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt={alt} />;
}

export default function ChurchPrograms() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isManaging, setIsManaging] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [programToDelete, setProgramToDelete] = useState<string | null>(null);
  const [selectedProgram, setSelectedProgram] = useState<any>(null);
  const [contributingProgram, setContributingProgram] = useState<any>(null);
  
  const [form, setForm] = useState({
    title: "",
    phase: "RECRUIT",
    frequency: "Annual",
    focus: "",
    description: "",
    image: ""
  });

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const programsQuery = useMemoFirebase(() => 
    query(collection(firestore, "church_programs"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: programs, isLoading } = useCollection(programsQuery);

  const alignmentsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "program_alignments"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: userAlignments } = useCollection(alignmentsQuery);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber) || profile?.roleId === "High Command";

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const signalId = `prog_banner_${Date.now()}`;
      await storeMedia(signalId, file);
      setForm(prev => ({ ...prev, image: signalId }));
      toast({ title: "Visual Signal Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveProgram = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;

    const programId = selectedProgram ? selectedProgram.id : doc(collection(firestore, "church_programs")).id;
    const programRef = doc(firestore, "church_programs", programId);
    
    setDocumentNonBlocking(programRef, {
      ...form,
      id: programId,
      createdAt: selectedProgram ? selectedProgram.createdAt : serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true });

    toast({ title: selectedProgram ? "Program Updated" : "Program Added" });
    setIsEditing(false);
    setSelectedProgram(null);
    setForm({ title: "", phase: "RECRUIT", frequency: "Annual", focus: "", description: "", image: "" });
  };

  const handleDeleteProgram = () => {
    if (!programToDelete) return;
    deleteDocumentNonBlocking(doc(firestore, "church_programs", programToDelete));
    toast({ title: "Program Deleted" });
    setProgramToDelete(null);
  };

  const handleAlignWithProgram = (program: any) => {
    if (!user) return;
    
    const alignmentId = `${user.uid}_${program.id}`;
    const alignmentRef = doc(firestore, "program_alignments", alignmentId);
    
    setDocumentNonBlocking(alignmentRef, {
      id: alignmentId,
      userId: user.uid,
      userName: profile?.fullName || user.displayName || "Member",
      programId: program.id,
      programTitle: program.title,
      status: "ALIGNED",
      createdAt: serverTimestamp()
    }, { merge: true });

    toast({ 
      title: "Program Joined", 
      description: `You are now part of ${program.title}.` 
    });
  };

  const openEdit = (program: any) => {
    setSelectedProgram(program);
    setForm({
      title: program.title,
      phase: program.phase,
      frequency: program.frequency,
      focus: program.focus,
      description: program.description,
      image: program.image || ""
    });
    setIsEditing(true);
  };

  const openNew = () => {
    setSelectedProgram(null);
    setForm({
      title: "",
      phase: "RECRUIT",
      frequency: "Annual",
      focus: "",
      description: "",
      image: ""
    });
    setIsEditing(true);
  };

  const handleSupportSuccess = (amount: string) => {
    setContributingProgram(null);
    toast({ title: "Stewardship Logged", description: `Transmission of K${amount} archived for ${contributingProgram.title}.` });
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]">
              <LayoutGrid className="h-3.5 w-3.5" />
              Church Network
            </div>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Church Programs</h2>
          </div>
          
          {isAdmin && (
            <Button 
              variant="outline" 
              className={cn(
                "h-11 px-6 rounded-xl font-black uppercase text-[10px] gap-2 border-2",
                isManaging ? 'bg-primary text-white border-primary' : 'text-slate-400 border-slate-200'
              )}
              onClick={() => setIsManaging(!isManaging)}
            >
              <Settings className="h-4 w-4" />
              {isManaging ? "Close Manager" : "Manage Programs"}
            </Button>
          )}
        </div>
        <p className="text-muted-foreground text-sm font-medium max-w-2xl italic">
          Initiatives designed to support our global mission and local community members.
        </p>
      </header>

      {isManaging && (
        <div className="px-1 animate-in fade-in slide-in-from-top-4 duration-500">
          <Dialog open={isEditing} onOpenChange={setIsEditing}>
            <DialogTrigger asChild>
              <Button onClick={openNew} className="w-full h-14 bg-primary text-white font-black uppercase rounded-2xl shadow-xl text-[10px]">
                <Plus className="h-4 w-4 mr-2 text-accent" />
                Add New Program
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black uppercase italic text-white">
                  {selectedProgram ? 'Edit Program' : 'New Program'}
                </DialogTitle>
                <DialogDescription className="text-slate-400">
                  {selectedProgram ? "Update the details for this program." : "Create a new mission program for the church."}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSaveProgram} className="space-y-6 pt-6">
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Program Title</Label>
                  <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} required />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Strategic Banner</Label>
                  <div 
                    className="aspect-video bg-white/5 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-3 cursor-pointer overflow-hidden relative group"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {form.image ? (
                      <ProgramBanner src={form.image} id="form" alt="Program Preview" />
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
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Main Phase</Label>
                    <Select onValueChange={(v) => setForm({...form, phase: v})} value={form.phase}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                        <SelectValue placeholder="Phase" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                        {PHASES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Frequency</Label>
                    <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.frequency} onChange={(e) => setForm({...form, frequency: e.target.value})} placeholder="e.g. Annual" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Main Focus</Label>
                  <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.focus} onChange={(e) => setForm({...form, focus: e.target.value})} placeholder="e.g. Local Outreach" />
                </div>

                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Description</Label>
                  <Textarea className="bg-white/5 border-white/10 min-h-[120px] rounded-xl text-white text-xs p-4" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} required />
                </div>

                <Button type="submit" disabled={isUploading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl text-[10px]">
                  {isUploading ? <Loader2 className="h-6 w-6 animate-spin mr-2" /> : <ShieldCheck className="h-5 w-5 mr-2 text-primary" />}
                  {selectedProgram ? 'Update Program' : 'Dispatch Program'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32">
          <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
          <p className="text-[9px] font-black uppercase text-slate-400 mt-4 tracking-widest">Loading Programs...</p>
        </div>
      ) : (!programs || programs.length === 0) ? (
        <div className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 mx-1">
          <Globe className="h-10 w-10 mx-auto text-slate-200 mb-4" />
          <h3 className="text-lg font-black uppercase italic text-slate-300">No active programs found.</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-1">
          {programs.map((program) => {
            const isAligned = userAlignments?.some(a => a.programId === program.id);
            
            return (
              <Card key={program.id} className="group rounded-[2.5rem] border-none shadow-xl bg-[#0b0e14] text-white overflow-hidden flex flex-col transition-all hover:scale-[1.02] relative border border-white/5 h-full">
                {isManaging && (
                  <div className="absolute top-4 left-4 z-30 flex gap-2">
                    <Button size="icon" variant="ghost" className="h-9 w-9 bg-white/10 backdrop-blur-md rounded-full hover:bg-accent transition-all" onClick={() => openEdit(program)}>
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-9 w-9 bg-red-500/20 backdrop-blur-md rounded-full hover:bg-red-500 transition-all" onClick={() => setProgramToDelete(program.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
                
                <div className="aspect-video relative overflow-hidden bg-slate-950">
                  <ProgramBanner src={program.image} id={program.id} alt={program.title} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-transparent to-transparent" />
                  <div className="absolute top-6 right-6">
                    <Badge className="bg-accent text-white border-none font-black text-[7px] px-3 py-1 uppercase tracking-widest rounded-full">{program.phase}</Badge>
                  </div>
                </div>
                
                <CardContent className="p-8 space-y-6 relative z-10 flex-1 flex flex-col">
                  <div className="space-y-2">
                    <h4 className="text-xl font-black uppercase italic group-hover:text-accent transition-colors leading-none truncate"><AutoTranslate>{program.title}</AutoTranslate></h4>
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em]">{program.focus} • {program.frequency}</p>
                  </div>
                  
                  <p className="text-slate-400 text-xs font-medium leading-relaxed italic line-clamp-3">"<AutoTranslate>{program.description}</AutoTranslate>"</p>
                  
                  <div className="mt-auto pt-6 border-t border-white/5 flex flex-col gap-3">
                    <div className="flex gap-2">
                      {isAligned ? (
                        <div className="flex-1 h-11 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center gap-3">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <span className="text-emerald-500 font-black uppercase text-[9px] tracking-widest">Registered</span>
                        </div>
                      ) : (
                        <Button 
                          onClick={() => handleAlignWithProgram(program)}
                          className="flex-1 h-11 bg-white text-black hover:bg-slate-100 rounded-xl font-black uppercase text-[9px] transition-all shadow-xl"
                        >
                          Join Program
                        </Button>
                      )}
                      <Button 
                        onClick={() => setContributingProgram(program)}
                        className="flex-1 h-11 bg-accent hover:brightness-110 text-primary font-black uppercase text-[9px] rounded-xl shadow-lg gap-2"
                      >
                        <Banknote className="h-4 w-4" /> Support
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* PROJECT SUPPORT DIALOG */}
      <Dialog open={!!contributingProgram} onOpenChange={(v) => !v && setContributingProgram(null)}>
        <DialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
          <DialogHeader className="flex flex-col items-center text-center">
            <div className="h-20 w-20 rounded-[2.2rem] bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl mb-6">
              <Zap className="h-10 w-10 text-primary" />
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic">Project Support</DialogTitle>
            <DialogDescription className="text-slate-500 pt-2">
              Authorize stewardship dispatch for <span className="text-white font-black italic">{contributingProgram?.title}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-8">
            <PaymentForm 
              defaultType="PROJECT_SUPPORT" 
              metadata={{ 
                projectId: contributingProgram?.id, 
                projectTitle: contributingProgram?.title 
              }}
              onSuccess={handleSupportSuccess} 
            />
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!programToDelete} onOpenChange={() => setProgramToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6">
              <Trash2 className="h-8 w-8 text-red-500" />
            </div>
            <AlertDialogTitle className="text-xl font-black uppercase italic text-center">Delete Program?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-center pt-4 italic">
              "This action will remove the program from the church network."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-8 flex gap-4">
            <AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1 h-12 text-[10px] font-black uppercase text-slate-400">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteProgram} className="bg-red-600 rounded-full flex-1 h-12 text-[10px] font-black uppercase">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card className="rounded-[3rem] border-none bg-white shadow-xl p-12 overflow-hidden relative mx-1 border border-slate-50">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Globe className="h-40 w-40 text-primary" />
        </div>
        <div className="max-w-2xl space-y-8 relative z-10">
          <div className="space-y-4">
            <h3 className="text-3xl font-black uppercase italic text-slate-900 leading-none">Propose a Program</h3>
            <p className="text-slate-500 text-base font-medium italic leading-relaxed">
              "Have an idea for a new church initiative or outreach? Send your suggestion to the leadership team."
            </p>
          </div>
          <Button 
            className="h-14 px-10 bg-primary text-white rounded-2xl font-black uppercase text-[10px] shadow-2xl"
            onClick={() => router.push('/dashboard/communications')}
          >
            Send Suggestion
          </Button>
        </div>
      </Card>
    </div>
  );
}
