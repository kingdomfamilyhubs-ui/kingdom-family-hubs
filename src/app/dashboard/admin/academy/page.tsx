"use client";

import React, { useState, useRef } from "react";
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
  ShieldAlert,
  ChevronLeft,
  Settings,
  ShieldCheck,
  Clock,
  HelpCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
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
  const [isAddingLesson, setIsAddingLesson] = useState(false);
  
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [editingLesson, setEditingLesson] = useState<any>(null);
  
  const [newCourse, setNewCourse] = useState({ 
    title: "", 
    description: "", 
    level: "FOUNDATIONAL",
    targetAccount: "HUB",
    thumbnailUrl: "",
    price: 0
  });

  const [lessonForm, setLessonForm] = useState({
    title: "",
    content: "",
    order: 1,
    duration: "15 mins",
    hasQuiz: false
  });

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null, 
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const isAdmin = checkIsAdmin(user?.email, profile?.roleId);

  const coursesQuery = useMemoFirebase(() => 
    (user && firestore && isAdmin) ? query(collection(firestore, "courses"), orderBy("createdAt", "desc")) : null, 
    [firestore, user, isAdmin]
  );
  const { data: courses, isLoading: coursesLoading } = useCollection(coursesQuery);

  const lessonsQuery = useMemoFirebase(() => {
    if (!firestore || !selectedCourse || !isAdmin) return null;
    return query(collection(firestore, "courses", selectedCourse.id, "lessons"), orderBy("order", "asc"));
  }, [firestore, selectedCourse, isAdmin]);
  const { data: lessons, isLoading: lessonsLoading } = useCollection(lessonsQuery);

  const submissionsQuery = useMemoFirebase(() => {
    if (!firestore || !isAdmin) return null;
    return query(collection(firestore, "submissions"), where("status", "==", "PENDING"));
  }, [firestore, isAdmin]);
  const { data: pendingSubmissions } = useCollection(submissionsQuery);

  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;
    const courseId = selectedCourse && isEditingCourse ? selectedCourse.id : doc(collection(firestore, "courses")).id;
    
    const courseData = {
      ...newCourse,
      id: courseId,
      creatorId: user.uid,
      createdAt: selectedCourse && isEditingCourse ? selectedCourse.createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
      thumbnailUrl: newCourse.thumbnailUrl || (selectedCourse ? selectedCourse.thumbnailUrl : `https://picsum.photos/seed/${courseId}/1200/800`)
    };

    setDocumentNonBlocking(doc(firestore, "courses", courseId), courseData, { merge: true });
    setIsAddingCourse(false);
    setIsEditingCourse(false);
    setSelectedCourse(null);
    setNewCourse({ title: "", description: "", level: "FOUNDATIONAL", targetAccount: "HUB", thumbnailUrl: "", price: 0 });
    toast({ title: isEditingCourse ? "Course Updated" : "Course Created" });
  };

  const handleSaveLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !selectedCourse) return;
    
    const lessonId = editingLesson ? editingLesson.id : doc(collection(firestore, "courses", selectedCourse.id, "lessons")).id;
    const lessonRef = doc(firestore, "courses", selectedCourse.id, "lessons", lessonId);
    
    setDocumentNonBlocking(lessonRef, {
      ...lessonForm,
      id: lessonId,
      updatedAt: serverTimestamp(),
      createdAt: editingLesson ? editingLesson.createdAt : serverTimestamp()
    }, { merge: true });

    setIsAddingLesson(false);
    setEditingLesson(null);
    setLessonForm({ title: "", content: "", order: (lessons?.length || 0) + 1, duration: "15 mins", hasQuiz: false });
    toast({ title: editingLesson ? "Lesson Adjusted" : "Lesson Dispatched" });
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

  const startManagingLessons = (course: any) => {
    setSelectedCourse(course);
    setIsManagingLessons(true);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-20 animate-fade-in px-1">
      <header className="space-y-4 px-1">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
          <GraduationCap className="h-5 w-5" /> 
          Academy Control
        </div>
        <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Module Command</h2>
        
        {!isManagingLessons ? (
          <Tabs defaultValue="courses" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-slate-100 rounded-2xl h-14 p-1">
              <TabsTrigger value="courses" className="rounded-xl font-black uppercase italic text-[10px]">Active Modules</TabsTrigger>
              <TabsTrigger value="grading" className="rounded-xl font-black uppercase italic text-[10px] relative">
                Grading Queue {pendingSubmissions && pendingSubmissions.length > 0 && <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-600 text-white rounded-full flex items-center justify-center text-[8px] font-black">{pendingSubmissions.length}</span>}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="courses" className="mt-8 space-y-8 animate-fade-in">
              <Dialog open={isAddingCourse || isEditingCourse} onOpenChange={(v) => { if(!v) { setIsAddingCourse(false); setIsEditingCourse(false); setSelectedCourse(null); } }}>
                <DialogTrigger asChild>
                  <Button onClick={() => { setNewCourse({ title: "", description: "", level: "FOUNDATIONAL", targetAccount: "HUB", thumbnailUrl: "", price: 0 }); setIsAddingCourse(true); }} className="w-full h-16 rounded-2xl bg-[#0b0e14] text-white font-black uppercase tracking-widest text-[10px] shadow-2xl">
                    <Plus className="h-4 w-4 mr-2 text-primary" /> Establish New Module
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
                  <DialogHeader><DialogTitle className="text-3xl font-black uppercase italic">Module Architect</DialogTitle></DialogHeader>
                  <form onSubmit={handleCreateCourse} className="space-y-6 pt-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Target Perspective</Label>
                      <Select value={newCourse.targetAccount} onValueChange={(v) => setNewCourse({...newCourse, targetAccount: v})}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white text-[10px] font-black uppercase"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                          <SelectItem value="HUB" className="text-[10px] font-black uppercase">FAMILY HUB (Life Skills)</SelectItem>
                          <SelectItem value="CHURCH" className="text-[10px] font-black uppercase">CHURCH (Bible Institute)</SelectItem>
                          <SelectItem value="VISITOR" className="text-[10px] font-black uppercase">VISITOR (Foundations)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Course Title</Label><Input required value={newCourse.title} onChange={e => setNewCourse({...newCourse, title: e.target.value})} className="bg-white/5 border-white/10 h-12 rounded-xl text-white" /></div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Complexity</Label>
                        <Select onValueChange={v => setNewCourse({...newCourse, level: v})} defaultValue={newCourse.level}>
                          <SelectTrigger className="bg-white/5 border-white/10 h-12 text-white"><SelectValue /></SelectTrigger>
                          <SelectContent className="bg-[#0b0e14] text-white"><SelectItem value="FOUNDATIONAL">FOUNDATIONAL</SelectItem><SelectItem value="INTERMEDIATE">INTERMEDIATE</SelectItem><SelectItem value="ADVANCED">ADVANCED</SelectItem></SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Price (ZMW)</Label><Input type="number" step="0.01" value={newCourse.price} onChange={e => setNewCourse({...newCourse, price: parseFloat(e.target.value)})} className="bg-white/5 border-white/10 h-12 text-white" /></div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Module Banner</Label>
                      <div className="aspect-video bg-white/5 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-2 cursor-pointer relative overflow-hidden" onClick={() => fileInputRef.current?.click()}>
                         {newCourse.thumbnailUrl ? <img src={newCourse.thumbnailUrl} className="w-full h-full object-cover opacity-60" alt="" /> : <ImageIcon className="h-8 w-8 text-slate-600" />}
                         {isUploading && <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
                      </div>
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                    </div>

                    <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Mission Description</Label><Textarea required value={newCourse.description} onChange={e => setNewCourse({...newCourse, description: e.target.value})} className="bg-white/5 border-white/10 min-h-[100px] text-white text-xs" /></div>

                    <Button type="submit" disabled={isUploading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">{isEditingCourse ? 'Synchronize Record' : 'Dispatch Module'}</Button>
                  </form>
                </DialogContent>
              </Dialog>

              <div className="grid grid-cols-1 gap-6">
                {coursesLoading ? <div className="text-center py-20 opacity-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div> : courses?.map((course) => (
                  <Card key={course.id} className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden group border border-slate-100">
                    <div className="p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
                       <div className="flex items-center gap-6 flex-1 min-w-0" onClick={() => startManagingLessons(course)}>
                          <div className="h-20 w-20 rounded-3xl bg-slate-50 overflow-hidden shrink-0 shadow-lg border border-slate-100"><img src={course.thumbnailUrl || `https://picsum.photos/seed/${course.id}/200/200`} className="w-full h-full object-cover" alt="" /></div>
                          <div className="min-w-0 flex-1 cursor-pointer">
                             <div className="flex items-center gap-2 mb-2"><Badge className={cn("text-white border-none font-black text-[7px] uppercase", course.targetAccount === 'CHURCH' ? 'bg-primary' : 'bg-emerald-600')}>{course.targetAccount || 'HUB'} SECTOR</Badge><Badge variant="outline" className="text-[7px] font-bold border-slate-200">{course.level}</Badge></div>
                             <h4 className="text-xl font-black uppercase italic text-slate-900 truncate"><AutoTranslate>{course.title}</AutoTranslate></h4>
                          </div>
                       </div>
                       <div className="flex gap-2 shrink-0">
                          <Button variant="ghost" size="icon" className="h-11 w-11 rounded-xl bg-slate-50 text-slate-400 hover:text-primary" onClick={() => startManagingLessons(course)}><Layers className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-11 w-11 rounded-xl bg-slate-50 text-slate-400 hover:text-primary" onClick={() => { setSelectedCourse(course); setNewCourse(course); setIsEditingCourse(true); }}><Edit3 className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-11 w-11 rounded-xl bg-slate-50 text-slate-400 hover:text-red-500" onClick={() => deleteDocumentNonBlocking(doc(firestore, "courses", course.id))}><Trash2 className="h-4 w-4" /></Button>
                       </div>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="grading" className="mt-8 animate-fade-in">
               <div className="text-center py-32 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-100">
                  <ShieldAlert className="h-12 w-12 mx-auto text-slate-200 mb-4" />
                  <p className="text-[10px] font-black uppercase text-slate-400">Queue processing logic active.</p>
               </div>
            </TabsContent>
          </Tabs>
        ) : (
          <div className="space-y-10 animate-fade-in">
             <div className="flex items-center justify-between px-2">
                <Button variant="ghost" onClick={() => { setIsManagingLessons(false); setSelectedCourse(null); }} className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 border border-slate-100"><ChevronLeft className="h-4 w-4 mr-2" /> Back to Modules</Button>
                <div className="text-right"><h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">{selectedCourse.title}</h3><p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">CURRICULUM ARCHITECT</p></div>
             </div>

             <Dialog open={isAddingLesson} onOpenChange={setIsAddingLesson}>
                <DialogTrigger asChild>
                   <Button onClick={() => { setEditingLesson(null); setLessonForm({ title: "", content: "", order: (lessons?.length || 0) + 1, duration: "15 mins", hasQuiz: false }); setIsAddingLesson(true); }} className="w-full h-16 bg-[#0b0e14] text-white font-black uppercase rounded-2xl shadow-xl">
                      <Plus className="h-4 w-4 mr-2 text-primary" /> Dispatch New Lesson
                   </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                   <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">{editingLesson ? 'Edit Lesson' : 'New Lesson Signal'}</DialogTitle></DialogHeader>
                   <form onSubmit={handleSaveLesson} className="space-y-6 pt-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Order</Label><Input type="number" value={lessonForm.order} onChange={e => setLessonForm({...lessonForm, order: parseInt(e.target.value)})} className="bg-white/5 border-white/10 h-11" /></div>
                        <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Duration</Label><Input value={lessonForm.duration} onChange={e => setLessonForm({...lessonForm, duration: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
                      </div>
                      <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Lesson Title</Label><Input required value={lessonForm.title} onChange={e => setLessonForm({...lessonForm, title: e.target.value})} className="bg-white/5 border-white/10 h-12 rounded-xl text-white" /></div>
                      <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Lesson Intelligence (Content)</Label><Textarea required value={lessonForm.content} onChange={e => setLessonForm({...lessonForm, content: e.target.value})} className="bg-white/5 border-white/10 min-h-[300px] text-xs p-6" /></div>
                      
                      <div className="flex items-center space-x-3 p-4 bg-white/5 rounded-xl border border-white/10">
                        <input type="checkbox" id="has-quiz" checked={lessonForm.hasQuiz} onChange={e => setLessonForm({...lessonForm, hasQuiz: e.target.checked})} className="h-4 w-4 rounded border-white/20" />
                        <Label htmlFor="has-quiz" className="text-[10px] font-black uppercase">Enable Assessment Protocol</Label>
                      </div>

                      <Button type="submit" className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">Authorize Briefing</Button>
                   </form>
                </DialogContent>
             </Dialog>

             <div className="space-y-4">
                {lessonsLoading ? <div className="text-center py-20 opacity-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div> : (!lessons || lessons.length === 0) ? (
                   <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-100"><p className="text-[10px] font-black uppercase text-slate-400">Curriculum signal lost • dispatch lessons</p></div>
                ) : lessons.map((l) => (
                  <Card key={l.id} className="rounded-3xl border-none shadow-md bg-white p-6 border border-slate-50 group hover:shadow-xl transition-all">
                     <div className="flex items-center justify-between gap-6">
                        <div className="flex items-center gap-5 flex-1 min-w-0">
                           <div className="h-12 w-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary font-black shadow-inner">{l.order}</div>
                           <div className="min-w-0 flex-1"><h4 className="text-lg font-black uppercase italic text-slate-900 truncate"><AutoTranslate>{l.title}</AutoTranslate></h4><div className="flex items-center gap-3 text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1"><span>{l.duration}</span><span>•</span>{l.hasQuiz && <Badge className="bg-emerald-500 text-white text-[7px] border-none">QUIZ ACTIVE</Badge>}</div></div>
                        </div>
                        <div className="flex gap-2">
                           <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-300 hover:text-primary" onClick={() => { setEditingLesson(l); setLessonForm(l); setIsAddingLesson(true); }}><Edit3 className="h-4 w-4" /></Button>
                           <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-300 hover:text-red-500" onClick={() => deleteDocumentNonBlocking(doc(firestore, "courses", selectedCourse.id, "lessons", l.id))}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                     </div>
                  </Card>
                ))}
             </div>
          </div>
        )}
      </header>
    </div>
  );
}