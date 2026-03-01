
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  UserPlus, 
  Search, 
  Calendar, 
  Globe, 
  MapPin, 
  ShieldCheck, 
  Loader2, 
  Users, 
  Activity, 
  AlertCircle,
  MoreHorizontal,
  Trash2,
  CheckCircle2,
  Clock,
  ArrowRight,
  BookOpen,
  Zap,
  X,
  Plus,
  Edit3,
  Layers,
  XCircle,
  ShieldAlert
} from "lucide-react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, doc, deleteDoc, updateDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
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

export default function VisitorCommand() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVisitor, setSelectedVisitor] = useState<any>(null);
  const [isManagingTraining, setIsManagingTraining] = useState(false);
  const [isManagingCurriculum, setIsManagingCurriculum] = useState(false);
  const [postToDelete, setPostToDelete] = useState<string | null>(null);
  
  const [moduleForm, setModuleForm] = useState({ title: "", description: "", order: 1 });

  const appsQuery = useMemoFirebase(() => 
    query(collection(firestore, "visitor_applications"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: apps, isLoading: appsLoading } = useCollection(appsQuery);

  const curriculumQuery = useMemoFirebase(() => 
    query(collection(firestore, "visitor_curriculum"), orderBy("order", "asc")),
    [firestore]
  );
  const { data: curriculum } = useCollection(curriculumQuery);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber);
  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const filteredApps = (apps || []).filter(app => 
    app.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.visitDay?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sundayCount = (apps || []).filter(app => app.visitDay === "Sunday").length;
  const wednesdayCount = (apps || []).filter(app => app.visitDay === "Wednesday").length;
  const fridayCount = (apps || []).filter(app => app.visitDay === "Friday").length;
  const internationalCount = (apps || []).filter(app => app.type === "INTERNATIONAL").length;

  const handleDelete = async () => {
    if (!postToDelete) return;
    try {
      await deleteDoc(doc(firestore, "visitor_applications", postToDelete));
      toast({ title: "Signal Terminated" });
      setPostToDelete(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Error" });
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await updateDoc(doc(firestore, "visitor_applications", id), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      toast({ title: `Signal ${newStatus}`, description: `Visitor status updated to ${newStatus}.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Update Failed" });
    }
  };

  const handleUpdateTraining = async (id: string, progress: number) => {
    try {
      const isCertified = progress === 100;
      await updateDoc(doc(firestore, "visitor_applications", id), {
        trainingProgress: progress,
        status: isCertified ? "CERTIFIED" : "TRAINING",
        certifiedAt: isCertified ? serverTimestamp() : null,
        updatedAt: serverTimestamp()
      });
      toast({ title: "Training Synchronized", description: `Progress updated to ${progress}%.` });
      setIsManagingTraining(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Update Failed" });
    }
  };

  const handleSaveModule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const moduleId = doc(collection(firestore, "visitor_curriculum")).id;
      await setDoc(doc(firestore, "visitor_curriculum", moduleId), {
        ...moduleForm,
        id: moduleId,
        createdAt: serverTimestamp()
      });
      setModuleForm({ title: "", description: "", order: (curriculum?.length || 0) + 2 });
      toast({ title: "Module Established" });
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    }
  };

  const handleDeleteModule = async (id: string) => {
    try {
      await deleteDoc(doc(firestore, "visitor_curriculum", id));
      toast({ title: "Module Deleted" });
    } catch (e) {
      toast({ variant: "destructive", title: "Delete Failed" });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING": return <Badge className="bg-yellow-500 text-white border-none font-black text-[8px] uppercase">PENDING REVIEW</Badge>;
      case "TRAINING": return <Badge className="bg-blue-500 text-white border-none font-black text-[8px] uppercase">TRAINING ACTIVE</Badge>;
      case "CERTIFIED": return <Badge className="bg-emerald-500 text-white border-none font-black text-[8px] uppercase">CERTIFIED</Badge>;
      case "DENIED": return <Badge className="bg-red-600 text-white border-none font-black text-[8px] uppercase">REJECTED</Badge>;
      default: return <Badge className="bg-slate-500 text-white border-none font-black text-[8px] uppercase">{status}</Badge>;
    }
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-6 px-2">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <ShieldCheck className="h-4 w-4" />
              High Command Oversight
            </div>
            <h2 className="text-5xl font-black italic uppercase leading-none text-slate-900">Visitor Terminal</h2>
            <p className="text-muted-foreground text-sm font-medium tracking-tight">Oversight of local and international mobilization signals.</p>
          </div>

          <Dialog open={isManagingCurriculum} onOpenChange={setIsManagingCurriculum}>
            <DialogTrigger asChild>
              <Button className="h-14 px-8 rounded-2xl bg-[#0b0e14] text-white font-black uppercase text-[10px] tracking-widest shadow-2xl transition-all hover:scale-[1.02]">
                <Layers className="h-4 w-4 mr-2 text-primary" />
                Manage Curriculum
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-2xl max-h-[90vh] flex flex-col">
              <DialogHeader>
                <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] mb-2">
                  <BookOpen className="h-4 w-4" />
                  Orientation Engine
                </div>
                <DialogTitle className="text-3xl font-black uppercase italic">Training Curriculum</DialogTitle>
                <DialogDescription className="text-slate-400">Establish and sequence orientation modules for visitors.</DialogDescription>
              </DialogHeader>
              
              <div className="flex-1 overflow-hidden flex flex-col gap-8 pt-6">
                <form onSubmit={handleSaveModule} className="space-y-4 bg-white/5 p-6 rounded-[2rem] border border-white/5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Module Title</Label>
                      <Input required className="bg-white/5 border-white/10 h-11 text-white text-xs" value={moduleForm.title} onChange={(e) => setModuleForm({...moduleForm, title: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Sequence Order</Label>
                      <Input type="number" required className="bg-white/5 border-white/10 h-11 text-white text-xs" value={moduleForm.order} onChange={(e) => setModuleForm({...moduleForm, order: parseInt(e.target.value)})} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Instructional Intelligence</Label>
                    <Textarea required className="bg-white/5 border-white/10 min-h-[80px] text-white text-xs" value={moduleForm.description} onChange={(e) => setModuleForm({...moduleForm, description: e.target.value})} />
                  </div>
                  <Button type="submit" className="w-full bg-primary text-white h-11 rounded-xl text-[10px] font-black uppercase">Establish Module</Button>
                </form>

                <ScrollArea className="flex-1 pr-4">
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] mb-4">Active Modules</h4>
                    {curriculum?.map((module) => (
                      <div key={module.id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-between group">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="h-8 w-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center font-black text-xs">{module.order}</div>
                          <div className="min-w-0">
                            <p className="text-xs font-black uppercase italic truncate">{module.title}</p>
                            <p className="text-[9px] text-slate-500 uppercase truncate">{module.description}</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDeleteModule(module.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="rounded-3xl border-none bg-[#0b0e14] text-white p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><Users className="h-16 w-16" /></div>
            <div className="relative z-10 space-y-1">
              <span className="text-[8px] font-black uppercase tracking-[0.3em] text-primary">Sunday Grid</span>
              <h4 className="text-4xl font-black italic leading-none">{sundayCount}</h4>
              <p className="text-[9px] font-bold text-slate-500 uppercase">Total Visitors</p>
            </div>
          </Card>
          <Card className="rounded-3xl border-none bg-[#0b0e14] text-white p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><Activity className="h-16 w-16" /></div>
            <div className="relative z-10 space-y-1">
              <span className="text-[8px] font-black uppercase tracking-[0.3em] text-amber-500">Wed. Signal</span>
              <h4 className="text-4xl font-black italic leading-none">{wednesdayCount}</h4>
              <p className="text-[9px] font-bold text-slate-500 uppercase">Total Visitors</p>
            </div>
          </Card>
          <Card className="rounded-3xl border-none bg-[#0b0e14] text-white p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><AlertCircle className="h-16 w-16" /></div>
            <div className="relative z-10 space-y-1">
              <span className="text-[8px] font-black uppercase tracking-[0.3em] text-red-500">Friday Warfare</span>
              <h4 className="text-4xl font-black italic leading-none">{fridayCount}</h4>
              <p className="text-[9px] font-bold text-slate-500 uppercase">Total Visitors</p>
            </div>
          </Card>
          <Card className="rounded-3xl border-none bg-primary text-white p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Globe className="h-16 w-16" /></div>
            <div className="relative z-10 space-y-1">
              <span className="text-[8px] font-black uppercase tracking-[0.4em] text-white/60">Global Reach</span>
              <h4 className="text-4xl font-black italic leading-none">{internationalCount}</h4>
              <p className="text-[9px] font-bold text-white/40 uppercase">Intl. Visitors</p>
            </div>
          </Card>
        </div>

        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
          <Input 
            placeholder="Scan visitor logs..." 
            className="pl-10 h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="bg-[#0b0e14] text-white rounded-[2.5rem] shadow-2xl overflow-hidden mx-2 border-none">
        {appsLoading ? (
          <div className="p-32 text-center flex flex-col items-center gap-4 opacity-30">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase tracking-widest">Synchronizing Logs...</p>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <div className="min-w-[1000px]">
              <Table>
                <TableHeader className="bg-white/5">
                  <TableRow className="hover:bg-transparent border-white/5">
                    <TableHead className="w-[250px] text-[10px] font-black uppercase tracking-widest text-slate-500 py-6 pl-8">Visitor Identity</TableHead>
                    <TableHead className="w-[150px] text-[10px] font-black uppercase tracking-widest text-slate-500">Visit Day</TableHead>
                    <TableHead className="w-[150px] text-[10px] font-black uppercase tracking-widest text-slate-500">Status</TableHead>
                    <TableHead className="w-[200px] text-[10px] font-black uppercase tracking-widest text-slate-500">Training Progress</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest text-slate-500 pr-8">Command</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApps.length === 0 ? (
                    <TableRow className="border-none"><TableCell colSpan={5} className="h-64 text-center text-[10px] font-black uppercase text-slate-600">No active visitor signals detected.</TableCell></TableRow>
                  ) : (
                    filteredApps.map((app) => (
                      <TableRow key={app.id} className="hover:bg-white/[0.02] transition-colors border-white/5">
                        <TableCell className="py-5 pl-8">
                          <div className="flex items-center gap-4 min-w-0">
                            <Avatar className="h-10 w-10 ring-2 ring-primary/20 shrink-0">
                              <AvatarFallback className="bg-primary text-white font-black text-xs">{app.fullName?.[0] || 'V'}</AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col min-w-0">
                              <span className="font-black uppercase italic text-sm text-white truncate">{app.fullName}</span>
                              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest truncate">{app.email}</span>
                            </div>
                          </div>
                        </TableCell>
                        
                        <TableCell>
                          <Badge className="bg-white/5 text-slate-300 border-none font-black text-[8px] uppercase px-3 py-1">
                            {app.visitDay}
                          </Badge>
                        </TableCell>

                        <TableCell>
                          {getStatusBadge(app.status)}
                        </TableCell>

                        <TableCell>
                          <div className="space-y-2 max-w-[120px]">
                            <div className="flex justify-between text-[7px] font-black uppercase text-slate-500">
                              <span>PROGRESS</span>
                              <span>{app.trainingProgress || 0}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-primary" style={{ width: `${app.trainingProgress || 0}%` }} />
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="text-right pr-8">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-white/5 transition-all">
                                <MoreHorizontal className="h-5 w-5 text-slate-500" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56 bg-[#0b0e14] border-white/10 text-white rounded-2xl p-2 shadow-2xl">
                              <DropdownMenuLabel className="text-[10px] font-black uppercase text-slate-500 px-3 py-3">Visitor Protocol</DropdownMenuLabel>
                              {app.status === "PENDING" && (
                                <DropdownMenuItem 
                                  onClick={() => handleUpdateStatus(app.id, "TRAINING")}
                                  className="rounded-xl h-10 font-bold text-xs gap-3 focus:bg-white/5 cursor-pointer text-emerald-500"
                                >
                                  <CheckCircle2 className="h-4 w-4" /> Approve Signal
                                </DropdownMenuItem>
                              )}
                              {app.status === "PENDING" && (
                                <DropdownMenuItem 
                                  onClick={() => handleUpdateStatus(app.id, "DENIED")}
                                  className="rounded-xl h-10 font-bold text-xs gap-3 focus:bg-white/5 cursor-pointer text-red-500"
                                >
                                  <XCircle className="h-4 w-4" /> Reject Signal
                                </DropdownMenuItem>
                              )}
                              {app.status !== "PENDING" && app.status !== "DENIED" && (
                                <DropdownMenuItem 
                                  onClick={() => { setSelectedVisitor(app); setIsManagingTraining(true); }}
                                  className="rounded-xl h-10 font-bold text-xs gap-3 focus:bg-white/5 cursor-pointer"
                                >
                                  <BookOpen className="h-4 w-4 text-primary" /> Manage Training
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator className="bg-white/5 mx-2" />
                              <DropdownMenuItem onClick={() => setPostToDelete(app.id)} className="text-red-500 focus:bg-red-500/10 cursor-pointer rounded-xl h-10 font-bold text-xs gap-3">
                                <Trash2 className="h-4 w-4" /> Terminate Log
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </div>

      <Dialog open={isManagingTraining} onOpenChange={setIsManagingTraining}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
          <DialogHeader>
            <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] mb-2">
              <Zap className="h-4 w-4" />
              Training Override
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic">Orientation Control</DialogTitle>
            <DialogDescription className="text-slate-400">
              Manually adjust or verify training modules for {selectedVisitor?.fullName}.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-8 pt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Protocol Progress</span>
                <Badge className="bg-primary/20 text-primary border-none">{selectedVisitor?.trainingProgress || 0}%</Badge>
              </div>
              <div className="grid grid-cols-1 gap-3">
                <Button 
                  onClick={() => handleUpdateTraining(selectedVisitor.id, 50)}
                  variant="outline" 
                  className="h-12 bg-white/5 text-white border-white/10 rounded-xl font-bold uppercase text-[9px] hover:bg-white/10"
                >
                  Verify Module (50%)
                </Button>
                <Button 
                  onClick={() => handleUpdateTraining(selectedVisitor.id, 100)}
                  className="h-12 bg-primary text-white rounded-xl font-black uppercase text-[9px] shadow-lg"
                >
                  Certify Training (100%)
                </Button>
                <Button 
                  onClick={() => handleUpdateTraining(selectedVisitor.id, 0)}
                  variant="ghost" 
                  className="h-12 text-red-500 font-bold uppercase text-[9px] hover:bg-red-500/10"
                >
                  Reset Protocol (0%)
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!postToDelete} onOpenChange={(open) => !open && setPostToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-black uppercase italic">Terminate Signal?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              This will permanently remove this visitor application from the grid. This action cannot be rescinded.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-white/5 border-none rounded-full text-slate-400 hover:bg-white/10 hover:text-white">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white rounded-full">Terminate Protocol</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
