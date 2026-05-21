"use client";

import React, { useState } from "react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, doc, setDoc, serverTimestamp, query, orderBy, deleteDoc, updateDoc, where } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Trash2, 
  Crown, 
  X, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  Users, 
  Sparkles,
  Calendar,
  Clock,
  Check,
  BookOpen,
  FileText,
  ChevronRight,
  Shield,
  Activity,
  Zap,
  Library,
  Link2,
  Settings
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useMemoFirebase } from "@/firebase/provider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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

const formatSignalDate = (date: any) => {
  if (!date) return "Recently";
  try {
    const d = date?.toDate ? date.toDate() : new Date(date);
    if (isNaN(d.getTime())) return "Recently";
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return "Recently";
  }
};

export default function AdminMentorshipManager() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [isAddingProgram, setIsAddingProgram] = useState(false);
  const [isManagingResources, setIsManagingResources] = useState<any>(null);
  const [newProgram, setNewProgram] = useState({ title: "", description: "", office: "APOSTLE", duration: "12 Weeks" });
  const [resourceForm, setResourceForm] = useState({ title: "", content: "", type: "LESSON", link: "" });
  const [globalResourceForm, setGlobalResourceForm] = useState({ title: "", content: "", type: "BOOK", link: "" });
  const [sessionProcessing, setSessionProcessing] = useState<string | null>(null);

  const programsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "mentorship_programs"), orderBy("createdAt", "desc")) : null, 
    [firestore, user]
  );
  const { data: programs } = useCollection(programsQuery);

  const appsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "mentorship_applications"), where("status", "==", "PENDING")) : null,
    [firestore, user]
  );
  const { data: applications } = useCollection(appsQuery);

  const sessionsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "mentorship_requests"), orderBy("createdAt", "desc")) : null,
    [firestore, user]
  );
  const { data: sessionRequests } = useCollection(sessionsQuery);

  const resourcesQuery = useMemoFirebase(() => 
    isManagingResources ? query(collection(firestore, "mentorship_programs", isManagingResources.id, "resources"), orderBy("createdAt", "desc")) : null,
    [firestore, isManagingResources]
  );
  const { data: currentResources } = useCollection(resourcesQuery);

  const globalLibraryQuery = useMemoFirebase(() => 
    query(collection(firestore, "global_library"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: globalLibrary } = useCollection(globalLibraryQuery);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber);
  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const handleCreateProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const programId = doc(collection(firestore, "mentorship_programs")).id;
      await setDoc(doc(firestore, "mentorship_programs", programId), {
        ...newProgram,
        id: programId,
        mentorId: user.uid,
        mentorName: user.displayName || "High Command",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setIsAddingProgram(false);
      setNewProgram({ title: "", description: "", office: "APOSTLE", duration: "12 Weeks" });
      toast({ title: "Mentorship Track Established" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Deployment Error" });
    }
  };

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isManagingResources) return;
    try {
      const resId = doc(collection(firestore, "mentorship_programs", isManagingResources.id, "resources")).id;
      await setDoc(doc(firestore, "mentorship_programs", isManagingResources.id, "resources", resId), {
        ...resourceForm,
        id: resId,
        createdAt: serverTimestamp()
      });
      setResourceForm({ title: "", content: "", type: "LESSON", link: "" });
      toast({ title: "Resource Dispatched" });
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    }
  };

  const handleAddGlobalResource = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const resId = doc(collection(firestore, "global_library")).id;
      await setDoc(doc(firestore, "global_library", resId), {
        ...globalResourceForm,
        id: resId,
        createdAt: serverTimestamp()
      });
      setGlobalResourceForm({ title: "", content: "", type: "BOOK", link: "" });
      toast({ title: "Global Resource Dispatched" });
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    }
  };

  const handleUpdateAppStatus = async (appId: string, newStatus: string) => {
    try {
      await updateDoc(doc(firestore, "mentorship_applications", appId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
        markedBy: user.uid
      });
      toast({ title: `Application ${newStatus.toLowerCase()}` });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Protocol Error" });
    }
  };

  const handleProcessSession = async (requestId: string, status: "COMPLETED" | "ARCHIVED") => {
    setSessionProcessing(requestId);
    try {
      await updateDoc(doc(firestore, "mentorship_requests", requestId), {
        status,
        updatedAt: serverTimestamp(),
        processedBy: user.uid
      });
      toast({ title: `Session ${status.toLowerCase()}` });
    } catch (e) {
      toast({ variant: "destructive", title: "Update Failed" });
    } finally {
      setSessionProcessing(null);
    }
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24">
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
          <Crown className="h-5 w-5" />
          Mantle Command
        </div>
        <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Mentorship Terminal</h2>
        
        <Tabs defaultValue="applications" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-slate-100 rounded-2xl h-14 p-1">
            <TabsTrigger value="applications" className="rounded-xl font-black uppercase italic text-[10px] relative">
              Apps
              {applications && applications.length > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[8px] font-black">{applications.length}</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="sessions" className="rounded-xl font-black uppercase italic text-[10px]">1-on-1</TabsTrigger>
            <TabsTrigger value="tracks" className="rounded-xl font-black uppercase italic text-[10px]">Tracks</TabsTrigger>
            <TabsTrigger value="global" className="rounded-xl font-black uppercase italic text-[10px]">Global Lib</TabsTrigger>
          </TabsList>

          <TabsContent value="applications" className="mt-8 space-y-6">
            {!applications || applications.length === 0 ? (
              <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                <Users className="h-10 w-10 mx-auto text-slate-200 mb-4" />
                <h3 className="text-lg font-black uppercase italic text-slate-300">All applications verified.</h3>
              </div>
            ) : (
              <div className="grid gap-6">
                {applications.map((app) => (
                  <Card key={app.id} className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden group">
                    <CardHeader className="p-8 pb-4">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-12 w-12 ring-2 ring-primary/10">
                            <AvatarFallback className="bg-primary text-white font-black">{app.userName[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <h4 className="text-lg font-black uppercase italic leading-none">{app.userName}</h4>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Applying for: {app.office}</p>
                          </div>
                        </div>
                        <Badge className="bg-yellow-500 text-white border-none font-black text-[8px] uppercase">Pending Review</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="px-8 pb-8 space-y-6">
                      <div className="bg-slate-50 p-6 rounded-2xl italic text-sm text-slate-600 leading-relaxed border border-slate-100">
                        "{app.intent}"
                      </div>
                      <div className="flex gap-3">
                        <Button 
                          className="flex-1 bg-primary text-white h-12 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg"
                          onClick={() => handleUpdateAppStatus(app.id, "APPROVED")}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-2" /> Align Mantle
                        </Button>
                        <Button 
                          variant="outline" 
                          className="flex-1 h-12 rounded-xl text-[9px] font-black uppercase tracking-widest border-slate-200"
                          onClick={() => handleUpdateAppStatus(app.id, "REJECTED")}
                        >
                          <XCircle className="h-4 w-4 mr-2" /> Deny Alignment
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="sessions" className="mt-8 space-y-6">
            {!sessionRequests || sessionRequests.length === 0 ? (
              <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                <Calendar className="h-10 w-10 mx-auto text-slate-200 mb-4" />
                <h3 className="text-lg font-black uppercase italic text-slate-300">No session requests.</h3>
              </div>
            ) : (
              <div className="grid gap-4">
                {sessionRequests.map((req) => (
                  <Card key={req.id} className={`rounded-[2rem] border-none shadow-md p-6 ${req.status === 'PENDING' ? 'bg-white' : 'bg-slate-50 opacity-60'}`}>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-10 w-10 ring-2 ring-primary/5">
                          <AvatarFallback className="bg-slate-100 text-[10px] font-black">{req.userName[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-black uppercase italic text-sm">{req.userName}</h4>
                          <div className="flex items-center gap-2 text-[8px] font-bold text-slate-400 uppercase">
                            <Badge className="bg-primary/5 text-primary border-none px-1.5 py-0">{req.office}</Badge>
                            <span>•</span>
                            <Clock className="h-2.5 w-2.5" />
                            {formatSignalDate(req.createdAt)}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        {req.status === 'PENDING' ? (
                          <>
                            <Button size="sm" className="h-9 px-4 rounded-xl bg-primary text-white font-black uppercase text-[10px]" onClick={() => handleProcessSession(req.id, "COMPLETED")}>
                              {sessionProcessing === req.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3 mr-2" />}
                              Complete
                            </Button>
                            <Button size="icon" variant="ghost" className="h-9 w-9 text-slate-400" onClick={() => handleProcessSession(req.id, "ARCHIVED")}>
                              <X className="h-4 w-4" />
                            </Button>
                          </>
                        ) : (
                          <Badge variant="outline" className="text-[8px] font-black uppercase">{req.status}</Badge>
                        )}
                      </div>
                    </div>
                    {req.note && (
                      <div className="mt-4 p-4 rounded-xl bg-slate-50 italic text-xs text-slate-500 border border-slate-100">
                        "{req.note}"
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="tracks" className="mt-8 space-y-8">
            <Dialog open={isAddingProgram} onOpenChange={setIsAddingProgram}>
              <DialogTrigger asChild>
                <Button className="w-full h-14 bg-primary text-white font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-xl">
                  <Plus className="h-4 w-4 mr-2" /> Establish Mentorship Track
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black uppercase italic">New Track Protocol</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateProgram} className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Office Alignment</Label>
                    <Select onValueChange={(v) => setNewProgram({...newProgram, office: v})} defaultValue={newProgram.office}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                        <SelectValue placeholder="Select Office" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="APOSTLE">Apostle</SelectItem>
                        <SelectItem value="PROPHET">Prophet</SelectItem>
                        <SelectItem value="EVANGELIST">Evangelist</SelectItem>
                        <SelectItem value="PASTOR">Pastor</SelectItem>
                        <SelectItem value="TEACHER">Teacher</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Track Title</Label>
                    <Input required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={newProgram.title} onChange={(e) => setNewProgram({...newProgram, title: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Duration</Label>
                    <Input placeholder="e.g. 12 Weeks" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={newProgram.duration} onChange={(e) => setNewProgram({...newProgram, duration: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Track Intelligence</Label>
                    <Textarea required className="bg-white/5 border-white/10 min-h-[120px] rounded-xl text-white p-4" value={newProgram.description} onChange={(e) => setNewProgram({...newProgram, description: e.target.value})} />
                  </div>
                  <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">Deploy Track</Button>
                </form>
              </DialogContent>
            </Dialog>

            <div className="grid gap-6">
              {programs?.map((track) => (
                <Card key={track.id} className="rounded-[2.5rem] border-none shadow-xl bg-[#0b0e14] text-white overflow-hidden group">
                  <CardHeader className="p-8 pb-4 flex flex-row justify-between items-start">
                    <div className="space-y-2">
                      <Badge className="bg-primary text-white border-none font-black text-[8px] uppercase">{track.office}</Badge>
                      <CardTitle className="text-xl font-black uppercase italic leading-tight group-hover:text-primary transition-colors">{track.title}</CardTitle>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" className="text-white/40 hover:text-white" onClick={() => setIsManagingResources(track)}>
                        <Settings className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-red-500 h-10 w-10 rounded-full" onClick={() => deleteDoc(doc(firestore, "mentorship_programs", track.id))}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="px-8 pb-8">
                    <p className="text-slate-400 text-xs italic leading-relaxed line-clamp-3 mb-6">"{track.description}"</p>
                    <div className="flex items-center gap-4 text-[10px] font-black uppercase text-slate-500 border-t border-white/5 pt-6">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-primary" />
                        {track.duration}
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-primary" />
                        Active Intel
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="global" className="mt-8 space-y-8">
            <div className="bg-[#0b0e14] text-white p-8 rounded-[2.5rem] space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-black uppercase italic">Global Library Command</h3>
                <Library className="h-6 w-6 text-primary" />
              </div>

              <form onSubmit={handleAddGlobalResource} className="space-y-4 bg-white/5 p-6 rounded-[2rem] border border-white/10">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Resource Title</Label>
                    <Input required className="bg-white/5 border-white/10 h-11 text-white text-xs" value={globalResourceForm.title} onChange={e => setGlobalResourceForm({...globalResourceForm, title: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Category</Label>
                    <Select value={globalResourceForm.type} onValueChange={v => setGlobalResourceForm({...globalResourceForm, type: v})}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-11 text-white text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="BOOK">BOOK (Library)</SelectItem>
                        <SelectItem value="PDF">PDF (Library)</SelectItem>
                        <SelectItem value="REFERENCE">REFERENCE (Library)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Link (Optional)</Label>
                    <Input className="bg-white/5 border-white/10 h-11 text-white text-xs" placeholder="https://..." value={globalResourceForm.link} onChange={e => setGlobalResourceForm({...globalResourceForm, link: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500">Content / Description</Label>
                  <Textarea required className="bg-white/5 border-white/10 min-h-[100px] text-white text-xs" value={globalResourceForm.content} onChange={e => setGlobalResourceForm({...globalResourceForm, content: e.target.value})} />
                </div>
                <Button type="submit" className="w-full h-11 bg-white text-black font-black uppercase rounded-full text-[10px]">Dispatch Global Text</Button>
              </form>

              <div className="space-y-3">
                {globalLibrary?.map((res) => (
                  <div key={res.id} className="p-4 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between group">
                    <div className="min-w-0 flex-1 pr-4">
                      <div className="flex items-center gap-2">
                        <Library className="h-3.5 w-3.5 text-primary" />
                        <span className="text-xs font-black uppercase italic text-white truncate">{res.title}</span>
                        <Badge className="bg-white/5 text-slate-400 border-none text-[7px] font-black">{res.type}</Badge>
                      </div>
                      <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-1">Global Foundation • {formatSignalDate(res.createdAt)}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="text-red-500 h-8 w-8 hover:bg-red-500/10 rounded-full" onClick={() => deleteDoc(doc(firestore, "global_library", res.id))}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </header>

      {/* RESOURCE MANAGEMENT DIALOG FOR TRACKS */}
      <Dialog open={!!isManagingResources} onOpenChange={(v) => !v && setIsManagingResources(null)}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 max-w-[90vw] h-[85vh] flex flex-col">
          <DialogHeader className="shrink-0 mb-6">
            <div className="flex items-center gap-3 text-primary font-black uppercase tracking-widest text-[10px] mb-2">
              <Shield className="h-4 w-4" />
              Resource Command
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic">
              {isManagingResources?.title} Resources
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleAddResource} className="space-y-4 mb-8 bg-white/5 p-6 rounded-[2rem] border border-white/5 shrink-0">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Resource Title</Label>
                <Input required className="bg-white/5 border-white/10 h-11 text-white text-xs" value={resourceForm.title} onChange={e => setResourceForm({...resourceForm, title: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Category</Label>
                <Select value={resourceForm.type} onValueChange={v => setResourceForm({...resourceForm, type: v})}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-11 text-white text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LESSON">LESSON (Intelligence)</SelectItem>
                    <SelectItem value="ARTICLE">ARTICLE (Intelligence)</SelectItem>
                    <SelectItem value="BOOK">BOOK (Library)</SelectItem>
                    <SelectItem value="PDF">PDF (Library)</SelectItem>
                    <SelectItem value="REFERENCE">REFERENCE (Library)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500">Tactical Link (Optional)</Label>
                <Input className="bg-white/5 border-white/10 h-11 text-white text-xs" placeholder="https://..." value={resourceForm.link} onChange={e => setResourceForm({...resourceForm, link: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500">Content / Description</Label>
              <Textarea required className="bg-white/5 border-white/10 min-h-[100px] text-white text-xs" value={resourceForm.content} onChange={e => setResourceForm({...resourceForm, content: e.target.value})} />
            </div>
            <Button type="submit" className="w-full h-11 bg-white text-black font-black uppercase rounded-full text-[10px]">Dispatch Resource</Button>
          </form>

          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-3 pb-10">
              {!currentResources || currentResources.length === 0 ? (
                <div className="p-10 text-center bg-white/5 rounded-2xl border border-dashed border-white/10">
                  <p className="text-[10px] font-black uppercase text-slate-600 italic">No resources dispatched.</p>
                </div>
              ) : currentResources.map((res) => (
                <div key={res.id} className="p-4 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between group">
                  <div className="min-w-0 flex-1 pr-4">
                    <div className="flex items-center gap-2">
                      {res.type === 'LESSON' || res.type === 'ARTICLE' ? <FileText className="h-3.5 w-3.5 text-primary" /> : <Library className="h-3.5 w-3.5 text-amber-500" />}
                      <span className="text-xs font-black uppercase italic text-white truncate">{res.title}</span>
                      <Badge className="bg-white/5 text-slate-400 border-none text-[7px] font-black">{res.type}</Badge>
                    </div>
                    <p className="text-[8px] font-bold text-slate-500 uppercase mt-1">Status: Operational • {formatSignalDate(res.createdAt)}</p>
                  </div>
                  <Button variant="ghost" size="icon" className="text-red-500 h-8 w-8 hover:bg-red-500/10 rounded-full" onClick={() => deleteDoc(doc(firestore, "mentorship_programs", isManagingResources.id, "resources", res.id))}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
