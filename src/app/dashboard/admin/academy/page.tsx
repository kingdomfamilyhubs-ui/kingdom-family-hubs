"use client";

import React, { useState } from "react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, doc, setDoc, serverTimestamp, query, orderBy, deleteDoc, updateDoc } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, BookOpen, Trash2, Edit2, GraduationCap, Layers, X, Loader2, Save, Video, Edit3 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useMemoFirebase } from "@/firebase/provider";
import { ScrollArea } from "@/components/ui/scroll-area";

const ADMIN_EMAIL = "kingdomfamilyhubs@gmail.com";

export default function AdminAcademyManager() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [isAddingCourse, setIsAddingCourse] = useState(false);
  const [isEditingCourse, setIsEditingCourse] = useState(false);
  const [isManagingLessons, setIsManagingLessons] = useState(false);
  const [isEditingLesson, setIsEditingLesson] = useState(false);
  
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  
  const [newCourse, setNewCourse] = useState({ title: "", description: "", level: "FOUNDATIONAL" });
  const [lessonForm, setLessonForm] = useState({ title: "", content: "", duration: "15 mins", order: 1, videoUrl: "" });

  const coursesQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "courses"), orderBy("createdAt", "desc")) : null, 
    [firestore, user]
  );
  const { data: courses, isLoading } = useCollection(coursesQuery);

  const lessonsQuery = useMemoFirebase(() => {
    if (!selectedCourse) return null;
    return query(collection(firestore, "courses", selectedCourse.id, "lessons"), orderBy("order", "asc"));
  }, [firestore, selectedCourse]);
  const { data: lessons, isLoading: lessonsLoading } = useCollection(lessonsQuery);

  if (!user || user.email !== ADMIN_EMAIL) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const courseId = doc(collection(firestore, "courses")).id;
      await setDoc(doc(firestore, "courses", courseId), {
        ...newCourse,
        id: courseId,
        creatorId: user.uid,
        createdAt: serverTimestamp(),
        thumbnailUrl: `https://picsum.photos/seed/${courseId}/1200/800`
      });
      setIsAddingCourse(false);
      setNewCourse({ title: "", description: "", level: "FOUNDATIONAL" });
      toast({ title: "Course Established", description: "The strategic module has been deployed." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Deployment Error", description: err.message });
    }
  };

  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    try {
      await updateDoc(doc(firestore, "courses", selectedCourse.id), {
        title: selectedCourse.title,
        description: selectedCourse.description,
        level: selectedCourse.level,
        updatedAt: serverTimestamp()
      });
      setIsEditingCourse(false);
      toast({ title: "Dossier Synchronized", description: "Module intelligence updated." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Update Failed", description: err.message });
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm("Are you sure you want to terminate this module? All lessons will be lost.")) return;
    try {
      await deleteDoc(doc(firestore, "courses", courseId));
      toast({ title: "Module Terminated", description: "The course has been removed from the Academy." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Termination Error", description: err.message });
    }
  };

  const handleAddLessonClick = () => {
    setSelectedLesson(null);
    setLessonForm({ 
      title: "", 
      content: "", 
      duration: "15 mins", 
      order: (lessons?.length || 0) + 1, 
      videoUrl: "" 
    });
    setIsEditingLesson(true);
  };

  const handleEditLessonClick = (lesson: any) => {
    setSelectedLesson(lesson);
    setLessonForm({
      title: lesson.title,
      content: lesson.content,
      duration: lesson.duration,
      order: lesson.order,
      videoUrl: lesson.videoUrl || ""
    });
    setIsEditingLesson(true);
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    try {
      const lessonId = selectedLesson ? selectedLesson.id : doc(collection(firestore, "courses", selectedCourse.id, "lessons")).id;
      const lessonRef = doc(firestore, "courses", selectedCourse.id, "lessons", lessonId);
      
      await setDoc(lessonRef, {
        ...lessonForm,
        id: lessonId,
        updatedAt: serverTimestamp(),
        createdAt: selectedLesson ? selectedLesson.createdAt : serverTimestamp()
      }, { merge: true });

      setIsEditingLesson(false);
      toast({ 
        title: selectedLesson ? "Intel Synchronized" : "Lesson Dispatched", 
        description: selectedLesson ? "Tactical updates saved." : "New lesson added to protocol." 
      });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Protocol Breach", description: err.message });
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!selectedCourse || !confirm("Delete this lesson?")) return;
    try {
      await deleteDoc(doc(firestore, "courses", selectedCourse.id, "lessons", lessonId));
      toast({ title: "Lesson Deleted", description: "Intel removed from grid." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Deletion Error", description: err.message });
    }
  };

  return (
    <div className="max-w-full space-y-8 pb-20 animate-fade-in">
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
          <GraduationCap className="h-5 w-5" />
          Academy Command
        </div>
        <h2 className="text-4xl font-black italic uppercase leading-none">Module Control</h2>
        
        <Dialog open={isAddingCourse} onOpenChange={setIsAddingCourse}>
          <DialogTrigger asChild>
            <Button className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-2xl">
              <Plus className="h-4 w-4 mr-2" />
              Establish New Module
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-none p-8 max-w-[90vw]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black uppercase italic">New Course Dispatch</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateCourse} className="space-y-6 pt-4">
              <div className="space-y-2">
                <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Module Title</Label>
                <Input 
                  className="bg-white/5 border-white/10 h-12 rounded-xl text-white"
                  value={newCourse.title}
                  onChange={(e) => setNewCourse({...newCourse, title: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Strategic Description</Label>
                <Textarea 
                  className="bg-white/5 border-white/10 rounded-xl min-h-[100px] text-white"
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({...newCourse, description: e.target.value})}
                  required
                />
              </div>
              <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Deploy Course</Button>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Scanning Academy Signal...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {courses?.map((course) => (
            <Card key={course.id} className="group overflow-hidden border-none shadow-xl bg-[#0b0e14] text-white rounded-[2.5rem] flex flex-col">
              <CardHeader className="p-8 pb-4">
                <div className="flex justify-between items-start mb-2">
                  <Badge className="bg-primary text-white uppercase font-black text-[8px] px-2 py-0.5">{course.level}</Badge>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-red-500 hover:bg-red-500/10 h-8 w-8 rounded-full"
                    onClick={() => handleDeleteCourse(course.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <CardTitle className="text-xl font-black uppercase italic leading-tight">{course.title}</CardTitle>
                <CardDescription className="text-slate-400 font-medium line-clamp-2 mt-2 text-xs">{course.description}</CardDescription>
              </CardHeader>
              <CardContent className="px-8 pb-8 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    variant="outline" 
                    className="bg-white/5 text-white border-white/10 rounded-xl h-11 font-bold uppercase text-[9px] tracking-widest"
                    onClick={() => { setSelectedCourse(course); setIsEditingCourse(true); }}
                  >
                    <Edit2 className="h-3 w-3 mr-2" />
                    Edit Intel
                  </Button>
                  <Button 
                    className="bg-white text-black rounded-xl h-11 font-black uppercase text-[9px] tracking-widest"
                    onClick={() => { setSelectedCourse(course); setIsManagingLessons(true); }}
                  >
                    <Layers className="h-3 w-3 mr-2" />
                    Lessons
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Course Dialog */}
      <Dialog open={isEditingCourse} onOpenChange={setIsEditingCourse}>
        <DialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-none p-8 max-w-[90vw]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase italic">Edit Module Intel</DialogTitle>
          </DialogHeader>
          {selectedCourse && (
            <form onSubmit={handleUpdateCourse} className="space-y-6 pt-4">
              <div className="space-y-2">
                <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Module Title</Label>
                <Input 
                  className="bg-white/5 border-white/10 h-12 rounded-xl text-white"
                  value={selectedCourse.title}
                  onChange={(e) => setSelectedCourse({...selectedCourse, title: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Strategic Description</Label>
                <Textarea 
                  className="bg-white/5 border-white/10 rounded-xl min-h-[100px] text-white"
                  value={selectedCourse.description}
                  onChange={(e) => setSelectedCourse({...selectedCourse, description: e.target.value})}
                  required
                />
              </div>
              <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Save Changes</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Lesson Management Dialog */}
      <Dialog open={isManagingLessons} onOpenChange={setIsManagingLessons}>
        <DialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-none p-8 max-w-[95vw] max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase italic">Lesson Protocol</DialogTitle>
            <DialogDescription className="text-slate-500 font-bold uppercase text-[8px] tracking-widest truncate">{selectedCourse?.title}</DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="flex-1 mt-6">
            <div className="space-y-8">
              <Button 
                onClick={handleAddLessonClick}
                className="w-full h-12 bg-primary text-white font-black uppercase text-[10px] rounded-full mb-4"
              >
                <Plus className="h-4 w-4 mr-2" /> Dispatch New Lesson
              </Button>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Current Protocol Feed</h4>
                {lessonsLoading ? (
                  <p className="text-center py-4 text-[10px] font-black uppercase text-slate-600">Syncing...</p>
                ) : lessons?.length === 0 ? (
                  <p className="text-center py-10 text-[10px] font-black uppercase text-slate-700 italic">No Intel Dispatched</p>
                ) : (
                  <div className="space-y-3">
                    {lessons?.map((lesson) => (
                      <div key={lesson.id} className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between group hover:bg-white/10 transition-all">
                        <div className="flex items-center gap-3">
                          <div className="h-7 w-7 rounded-lg bg-primary/20 flex items-center justify-center font-black text-[10px] text-primary">{lesson.order}</div>
                          <div className="flex flex-col">
                            <span className="text-xs font-bold uppercase italic truncate max-w-[120px]">{lesson.title}</span>
                            <span className="text-[8px] text-slate-500 font-bold uppercase">{lesson.duration}</span>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-white/40 hover:text-white rounded-full"
                            onClick={() => handleEditLessonClick(lesson)}
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-red-500 hover:bg-red-500/10 rounded-full"
                            onClick={() => handleDeleteLesson(lesson.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Lesson Edit/Add Dialog */}
      <Dialog open={isEditingLesson} onOpenChange={setIsEditingLesson}>
        <DialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-none p-8 max-w-[90vw]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase italic">{selectedLesson ? 'Edit Lesson' : 'Dispatch Lesson'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveLesson} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label className="uppercase text-[10px] font-black text-slate-500">Title</Label>
              <Input 
                className="bg-white/5 border-white/10 h-11 rounded-xl text-white"
                value={lessonForm.title}
                onChange={(e) => setLessonForm({...lessonForm, title: e.target.value})}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="uppercase text-[10px] font-black text-slate-500">Duration</Label>
                <Input 
                  className="bg-white/5 border-white/10 h-11 rounded-xl text-white"
                  value={lessonForm.duration}
                  onChange={(e) => setLessonForm({...lessonForm, duration: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label className="uppercase text-[10px] font-black text-slate-500">Order</Label>
                <Input 
                  type="number"
                  className="bg-white/5 border-white/10 h-11 rounded-xl text-white"
                  value={lessonForm.order}
                  onChange={(e) => setLessonForm({...lessonForm, order: parseInt(e.target.value)})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="uppercase text-[10px] font-black text-slate-500">Video URL</Label>
              <Input 
                className="bg-white/5 border-white/10 h-11 rounded-xl text-white"
                value={lessonForm.videoUrl}
                onChange={(e) => setLessonForm({...lessonForm, videoUrl: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label className="uppercase text-[10px] font-black text-slate-500">Content</Label>
              <Textarea 
                className="bg-white/5 border-white/10 min-h-[150px] rounded-xl text-white"
                value={lessonForm.content}
                onChange={(e) => setLessonForm({...lessonForm, content: e.target.value})}
                required
              />
            </div>
            <Button type="submit" className="w-full h-14 bg-primary text-white font-black uppercase rounded-full mt-4">
              {selectedLesson ? 'Synchronize Intel' : 'Dispatch Intel'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}