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
import { Plus, BookOpen, Trash2, Edit2, Save, GraduationCap, Clock, Layers, X, Loader2, ChevronRight } from "lucide-react";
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
  
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [newCourse, setNewCourse] = useState({ title: "", description: "", level: "FOUNDATIONAL" });
  const [newLesson, setNewLesson] = useState({ title: "", content: "", duration: "15 mins", order: 1 });

  const coursesQuery = useMemoFirebase(() => query(collection(firestore, "courses"), orderBy("createdAt", "desc")), [firestore]);
  const { data: courses, isLoading } = useCollection(coursesQuery);

  const lessonsQuery = useMemoFirebase(() => {
    if (!selectedCourse) return null;
    return query(collection(firestore, "courses", selectedCourse.id, "lessons"), orderBy("order", "asc"));
  }, [firestore, selectedCourse]);
  const { data: lessons, isLoading: lessonsLoading } = useCollection(lessonsQuery);

  if (!user || user.email !== ADMIN_EMAIL) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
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
  };

  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    await updateDoc(doc(firestore, "courses", selectedCourse.id), {
      title: selectedCourse.title,
      description: selectedCourse.description,
      level: selectedCourse.level,
      updatedAt: serverTimestamp()
    });
    setIsEditingCourse(false);
    toast({ title: "Dossier Synchronized", description: "Module intelligence updated." });
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm("Are you sure you want to terminate this module? All lessons will be lost.")) return;
    await deleteDoc(doc(firestore, "courses", courseId));
    toast({ title: "Module Terminated", description: "The course has been removed from the Academy." });
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    const lessonId = doc(collection(firestore, "courses", selectedCourse.id, "lessons")).id;
    await setDoc(doc(firestore, "courses", selectedCourse.id, "lessons", lessonId), {
      ...newLesson,
      id: lessonId,
      createdAt: serverTimestamp()
    });
    setNewLesson({ title: "", content: "", duration: "15 mins", order: (lessons?.length || 0) + 1 });
    toast({ title: "Lesson Dispatched", description: "Tactical intel added to module." });
  };

  const handleDeleteLesson = async (lessonId: string) => {
    if (!selectedCourse) return;
    await deleteDoc(doc(firestore, "courses", selectedCourse.id, "lessons", lessonId));
    toast({ title: "Lesson Deleted", description: "Intel removed from grid." });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
            <GraduationCap className="h-5 w-5" />
            Academy Command
          </div>
          <h2 className="text-5xl md:text-8xl font-black italic uppercase leading-none">Module Control</h2>
          <p className="text-muted-foreground text-lg md:text-xl font-medium max-w-2xl">Create and oversee the strategic curriculum for the Hub network.</p>
        </div>
        
        <Dialog open={isAddingCourse} onOpenChange={setIsAddingCourse}>
          <DialogTrigger asChild>
            <Button className="h-16 px-10 rounded-full bg-primary text-white font-black uppercase tracking-widest text-xs shadow-2xl">
              <Plus className="h-5 w-5 mr-2" />
              Establish New Module
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-none p-10">
            <DialogHeader>
              <DialogTitle className="text-3xl font-black uppercase italic">New Course Dispatch</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateCourse} className="space-y-6 pt-4">
              <div className="space-y-2">
                <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Module Title</Label>
                <Input 
                  className="bg-white/5 border-white/10 h-12 rounded-xl"
                  value={newCourse.title}
                  onChange={(e) => setNewCourse({...newCourse, title: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Strategic Description</Label>
                <Textarea 
                  className="bg-white/5 border-white/10 rounded-xl min-h-[100px]"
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
        <div className="flex flex-col items-center justify-center py-32 space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Scanning Academy Signal...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {courses?.map((course) => (
            <Card key={course.id} className="group overflow-hidden border-none shadow-2xl bg-[#0b0e14] text-white rounded-[3.5rem] flex flex-col transition-all hover:scale-[1.02]">
              <div className="aspect-video relative overflow-hidden">
                <img src={course.thumbnailUrl} className="object-cover w-full h-full opacity-60 group-hover:scale-110 transition-transform duration-700" alt={course.title} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-transparent to-transparent" />
                <div className="absolute top-6 right-6">
                  <Badge className="bg-primary text-white uppercase font-black text-[9px] px-3 py-1">{course.level}</Badge>
                </div>
              </div>
              <CardHeader className="p-10 pb-4">
                <CardTitle className="text-2xl font-black uppercase italic">{course.title}</CardTitle>
                <CardDescription className="text-slate-400 font-medium line-clamp-2 mt-2">{course.description}</CardDescription>
              </CardHeader>
              <CardContent className="px-10 pb-10 space-y-6 mt-auto">
                <div className="flex gap-4">
                  <Button 
                    variant="ghost" 
                    className="flex-1 bg-white/5 text-white hover:bg-white/10 rounded-2xl h-12 font-bold uppercase text-[10px] tracking-widest"
                    onClick={() => { setSelectedCourse(course); setIsEditingCourse(true); }}
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="flex-1 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-2xl h-12 font-bold uppercase text-[10px] tracking-widest"
                    onClick={() => handleDeleteCourse(course.id)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Remove
                  </Button>
                </div>
                <Button 
                  className="w-full h-14 bg-white text-black font-black uppercase rounded-full text-xs shadow-lg"
                  onClick={() => { setSelectedCourse(course); setIsManagingLessons(true); }}
                >
                  <Layers className="h-4 w-4 mr-2" />
                  Manage Lessons
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Course Dialog */}
      <Dialog open={isEditingCourse} onOpenChange={setIsEditingCourse}>
        <DialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-none p-10">
          <DialogHeader>
            <DialogTitle className="text-3xl font-black uppercase italic">Edit Module Intel</DialogTitle>
          </DialogHeader>
          {selectedCourse && (
            <form onSubmit={handleUpdateCourse} className="space-y-6 pt-4">
              <div className="space-y-2">
                <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Module Title</Label>
                <Input 
                  className="bg-white/5 border-white/10 h-12 rounded-xl"
                  value={selectedCourse.title}
                  onChange={(e) => setSelectedCourse({...selectedCourse, title: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Strategic Description</Label>
                <Textarea 
                  className="bg-white/5 border-white/10 rounded-xl min-h-[100px]"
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
        <DialogContent className="rounded-[3.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-4xl font-black uppercase italic">Lesson Protocol</DialogTitle>
            <DialogDescription className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Module: {selectedCourse?.title}</DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-8 flex-1 overflow-hidden">
            <div className="space-y-6 flex flex-col">
              <h4 className="text-xs font-black uppercase tracking-widest text-primary">Establish New Lesson</h4>
              <form onSubmit={handleAddLesson} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase text-slate-500">Lesson Title</Label>
                  <Input 
                    className="bg-white/5 border-white/10 h-11 rounded-xl"
                    value={newLesson.title}
                    onChange={(e) => setNewLesson({...newLesson, title: e.target.value})}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase text-slate-500">Duration</Label>
                    <Input 
                      className="bg-white/5 border-white/10 h-11 rounded-xl"
                      value={newLesson.duration}
                      onChange={(e) => setNewLesson({...newLesson, duration: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase text-slate-500">Order</Label>
                    <Input 
                      type="number"
                      className="bg-white/5 border-white/10 h-11 rounded-xl"
                      value={newLesson.order}
                      onChange={(e) => setNewLesson({...newLesson, order: parseInt(e.target.value)})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase text-slate-500">Content / Intelligence</Label>
                  <Textarea 
                    className="bg-white/5 border-white/10 min-h-[120px] rounded-xl text-sm"
                    value={newLesson.content}
                    onChange={(e) => setNewLesson({...newLesson, content: e.target.value})}
                    required
                  />
                </div>
                <Button type="submit" className="w-full h-12 bg-white text-black font-black uppercase text-[10px]">Add Lesson</Button>
              </form>
            </div>

            <div className="flex flex-col overflow-hidden">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-6">Current Intel Feed</h4>
              <ScrollArea className="flex-1 pr-4">
                {lessonsLoading ? (
                  <p className="text-center py-10 text-[10px] font-black uppercase text-slate-600">Syncing...</p>
                ) : lessons?.length === 0 ? (
                  <div className="text-center py-20 opacity-20"><BookOpen className="h-12 w-12 mx-auto mb-4" /><p className="text-[10px] font-black uppercase">No lessons found</p></div>
                ) : (
                  <div className="space-y-4">
                    {lessons?.map((lesson) => (
                      <div key={lesson.id} className="p-5 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between group">
                        <div className="flex items-center gap-4">
                          <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center font-black text-xs text-primary">{lesson.order}</div>
                          <div className="flex flex-col">
                            <span className="text-sm font-bold uppercase italic leading-none">{lesson.title}</span>
                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">{lesson.duration}</span>
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 rounded-xl text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => handleDeleteLesson(lesson.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}