"use client";

import React, { useState, useEffect, useRef } from "react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, doc, serverTimestamp, query, orderBy, where, getDocs, getDoc, setDoc } from "firebase/firestore";
import { updateDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Trash2, 
  GraduationCap, 
  Edit3, 
  Loader2, 
  Layers, 
  Users, 
  Zap, 
  ImageIcon, 
  Camera, 
  BookOpen,
  History,
  LayoutGrid,
  ShieldAlert
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useMemoFirebase } from "@/firebase/provider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { storeMedia } from "@/lib/media-vault";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null, roleId?: string) => {
  if (roleId === "High Command" || roleId === "Admin") return true;
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  return false;
};

export default function AdminAcademyManager() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isAddingCourse, setIsAddingCourse] = useState(false);
  const [isManagingLessons, setIsManagingLessons] = useState(false);
  const [isEditingCourse, setIsEditingCourse] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [gradedSubmissions, setGradedSubmissions] = useState<any[]>([]);
  
  const [newCourse, setNewCourse] = useState({ 
    title: "", 
    description: "", 
    level: "FOUNDATIONAL",
    targetAccount: "HUB", // Default to Family Hub
    thumbnailUrl: "",
    price: 0
  });

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null, 
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const coursesQuery = useMemoFirebase(() => 
    (user && firestore) ? query(collection(firestore, "courses"), orderBy("createdAt", "desc")) : null, 
    [firestore, user]
  );
  const { data: courses } = useCollection(coursesQuery);

  const submissionsQuery = useMemoFirebase(() => {
    return firestore ? query(collection(firestore, "submissions"), where("status", "==", "PENDING")) : null;
  }, [firestore]);
  const { data: pendingSubmissions } = useCollection(submissionsQuery);

  const isAdmin = checkIsAdmin(user?.email, profile?.roleId);
  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;
    const courseId = selectedCourse ? selectedCourse.id : doc(collection(firestore, "courses")).id;
    
    const courseData = {
      ...newCourse,
      id: courseId,
      creatorId: user.uid,
      createdAt: selectedCourse ? selectedCourse.createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
      thumbnailUrl: newCourse.thumbnailUrl || (selectedCourse ? selectedCourse.thumbnailUrl : `https://picsum.photos/seed/${courseId}/1200/800`)
    };

    try {
      setDocumentNonBlocking(doc(firestore, "courses", courseId), courseData, { merge: true });
      setIsAddingCourse(false);
      setIsEditingCourse(false);
      setSelectedCourse(null);
      setNewCourse({ title: "", description: "", level: "FOUNDATIONAL", targetAccount: "HUB", thumbnailUrl: "", price: 0 });
      toast({ title: selectedCourse ? "Course Updated" : "Course Created" });
    } catch (e) {
      toast({ variant: "destructive", title: "Operation failed" });
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const signalId = `academy_thumb_${Date.now()}`;
      await storeMedia(signalId, file);
      setNewCourse(prev => ({ ...prev, thumbnailUrl: signalId }));
      toast({ title: "Visual Signal Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 animate-fade-in px-1">
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
          <GraduationCap className="h-5 w-5" /> 
          Academy Control
        </div>
        <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Bifurcated Management</h2>
        
        <Tabs defaultValue="courses" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-slate-100 rounded-2xl h-14 p-1">
            <TabsTrigger value="courses" className="rounded-xl font-black uppercase italic text-[10px]">Active Modules</TabsTrigger>
            <TabsTrigger value="grading" className="rounded-xl font-black uppercase italic text-[10px] relative">
              Grading Queue {pendingSubmissions && pendingSubmissions.length > 0 && <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-600 text-white rounded-full flex items-center justify-center text-[8px] font-black">{pendingSubmissions.length}</span>}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="courses" className="mt-8 space-y-8">
            <Dialog open={isAddingCourse || isEditingCourse} onOpenChange={(v) => { if(!v) { setIsAddingCourse(false); setIsEditingCourse(false); setSelectedCourse(null); } }}>
              <DialogTrigger asChild>
                <Button onClick={() => setIsAddingCourse(true)} className="w-full h-16 rounded-2xl bg-[#0b0e14] text-white font-black uppercase tracking-widest text-[10px] shadow-2xl">
                  <Plus className="h-4 w-4 mr-2 text-primary" /> Establish New Module
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader><DialogTitle className="text-3xl font-black uppercase italic">Module Architect</DialogTitle></DialogHeader>
                <form onSubmit={handleCreateCourse} className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Target Perspective</Label>
                    <Select value={newCourse.targetAccount} onValueChange={(v) => setNewCourse({...newCourse, targetAccount: v})}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white text-[10px] font-black uppercase">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                        <SelectItem value="HUB" className="text-[10px] font-black uppercase">FAMILY HUB (Life Skills)</SelectItem>
                        <SelectItem value="CHURCH" className="text-[10px] font-black uppercase">CHURCH (Bible Institute)</SelectItem>
                        <SelectItem value="VISITOR" className="text-[10px] font-black uppercase">VISITOR (Foundations)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Course Title</Label>
                    <Input required value={newCourse.title} onChange={e => setNewCourse({...newCourse, title: e.target.value})} className="bg-white/5 border-white/10 h-12 rounded-xl text-white" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Complexity</Label>
                      <Select onValueChange={v => setNewCourse({...newCourse, level: v})} defaultValue={newCourse.level}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-12 text-white"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] text-white">
                          <SelectItem value="FOUNDATIONAL">FOUNDATIONAL</SelectItem>
                          <SelectItem value="INTERMEDIATE">INTERMEDIATE</SelectItem>
                          <SelectItem value="ADVANCED">ADVANCED</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Price (ZMW)</Label>
                      <Input type="number" step="0.01" value={newCourse.price} onChange={e => setNewCourse({...newCourse, price: parseFloat(e.target.value)})} className="bg-white/5 border-white/10 h-12 text-white" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Module Banner</Label>
                    <div className="aspect-video bg-white/5 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-2 cursor-pointer relative overflow-hidden" onClick={() => fileInputRef.current?.click()}>
                       {newCourse.thumbnailUrl ? (
                         <img src={newCourse.thumbnailUrl} className="w-full h-full object-cover opacity-60" alt="" />
                       ) : (
                         <ImageIcon className="h-8 w-8 text-slate-600" />
                       )}
                       {isUploading && <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
                    </div>
                    <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Mission Description</Label>
                    <Textarea required value={newCourse.description} onChange={e => setNewCourse({...newCourse, description: e.target.value})} className="bg-white/5 border-white/10 min-h-[100px] text-white text-xs" />
                  </div>

                  <Button type="submit" disabled={isUploading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                    {selectedCourse ? 'Synchronize Record' : 'Dispatch Module'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <div className="grid grid-cols-1 gap-6">
              {courses?.map((course) => (
                <Card key={course.id} className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden group border border-slate-100">
                  <div className="p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
                     <div className="flex items-center gap-6 flex-1 min-w-0">
                        <div className="h-20 w-20 rounded-3xl bg-slate-50 overflow-hidden shrink-0 shadow-lg border border-slate-100">
                           <img src={course.thumbnailUrl || `https://picsum.photos/seed/${course.id}/200/200`} className="w-full h-full object-cover" alt="" />
                        </div>
                        <div className="min-w-0 flex-1">
                           <div className="flex items-center gap-2 mb-2">
                              <Badge className={cn("text-white border-none font-black text-[7px] uppercase", course.targetAccount === 'CHURCH' ? 'bg-primary' : 'bg-emerald-600')}>
                                 {course.targetAccount || 'HUB'} SECTOR
                              </Badge>
                              <Badge variant="outline" className="text-[7px] font-bold border-slate-200">{course.level}</Badge>
                           </div>
                           <h4 className="text-xl font-black uppercase italic text-slate-900 truncate"><AutoTranslate>{course.title}</AutoTranslate></h4>
                        </div>
                     </div>
                     <div className="flex gap-2 shrink-0">
                        <Button variant="ghost" size="icon" className="h-11 w-11 rounded-xl bg-slate-50 text-slate-400 hover:text-primary" onClick={() => { setSelectedCourse(course); setNewCourse(course); setIsEditingCourse(true); }}><Edit3 className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" className="h-11 w-11 rounded-xl bg-slate-50 text-slate-400 hover:text-red-500" onClick={() => deleteDocumentNonBlocking(doc(firestore, "courses", course.id))}><Trash2 className="h-4 w-4" /></Button>
                     </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="grading" className="mt-8">
             <div className="text-center py-32 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-100">
                <ShieldAlert className="h-12 w-12 mx-auto text-slate-200 mb-4" />
                <p className="text-[10px] font-black uppercase text-slate-400">Queue processing logic active.</p>
             </div>
          </TabsContent>
        </Tabs>
      </header>
    </div>
  );
}
