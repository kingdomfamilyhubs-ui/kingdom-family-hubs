
"use client";

import React, { useState, useEffect } from "react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, doc, setDoc, serverTimestamp, query, orderBy, deleteDoc, updateDoc, where } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, GraduationCap, X, Edit3, HelpCircle, AlertCircle, BookOpen, Loader2, Layers, Search, ChevronRight } from "lucide-react";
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

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

/**
 * Tactical preview component for displaying lessons directly on course cards.
 * Uses a constrained scroll area to fit professional card layouts.
 */
function CourseLessonsPreview({ courseId, firestore }: { courseId: string, firestore: any }) {
  const lessonsQuery = useMemoFirebase(() => 
    query(collection(firestore, "courses", courseId, "lessons")),
    [firestore, courseId]
  );
  const { data: rawLessons, isLoading } = useCollection(lessonsQuery);

  if (isLoading) return <div className="h-48 flex items-center justify-center opacity-20"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div>;
  
  if (!rawLessons || rawLessons.length === 0) return (
    <div className="h-48 flex items-center justify-center text-[8px] font-black uppercase text-slate-600 italic border border-dashed border-white/5 rounded-[1.5rem] mt-4">
      No protocols dispatched
    </div>
  );

  const lessons = [...rawLessons].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

  return (
    <div className="space-y-3 mt-6">
      <div className="flex items-center justify-between px-1">
        <span className="text-[8px] font-black uppercase tracking-[0.3em] text-slate-500">Protocol Roster</span>
        <span className="text-[8px] font-black text-primary px-2 py-0.5 bg-primary/10 rounded-full">{lessons.length} Modules</span>
      </div>
      <ScrollArea className="h-48 pr-2 border-t border-white/5 pt-4">
        <div className="space-y-2 pb-4">
          {lessons.map((l, idx) => (
            <div key={l.id} className="p-4 rounded-[1.2rem] bg-white/[0.03] border border-white/5 flex items-center justify-between group/item hover:bg-white/10 transition-colors">
              <div className="flex flex-col min-w-0 pr-4">
                <span className="text-[10px] font-black uppercase italic truncate text-white/80">{l.title}</span>
                <span className="text-[7px] font-bold uppercase text-slate-500 mt-0.5">Order {l.order || idx + 1} {l.hasQuiz && "• QUIZ"}</span>
              </div>
              <Badge className="bg-primary/20 text-primary border-none text-[6px] font-black h-4 shrink-0 px-1.5">{l.duration}</Badge>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

export default function AdminAcademyManager() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [isAddingCourse, setIsAddingCourse] = useState(false);
  const [isManagingLessons, setIsManagingLessons] = useState(false);
  const [isEditingLesson, setIsEditingLesson] = useState(false);
  const [isManagingSections, setIsManagingSections] = useState(false);
  
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  
  const [newCourse, setNewCourse] = useState({ title: "", description: "", level: "FOUNDATIONAL" });
  const [lessonForm, setLessonForm] = useState({ 
    title: "", 
    content: "", 
    duration: "15 mins", 
    order: 1, 
    videoUrl: "", 
    sectionId: "", 
    hasQuiz: false, 
    quizQuestions: [] as QuizQuestion[]
  });
  const [sectionForm, setSectionForm] = useState({ title: "", order: 1 });

  const coursesQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "courses"), orderBy("createdAt", "desc")) : null, 
    [firestore, user]
  );
  const { data: courses } = useCollection(coursesQuery);

  const lessonsQuery = useMemoFirebase(() => {
    if (!selectedCourse) return null;
    return query(collection(firestore, "courses", selectedCourse.id, "lessons"));
  }, [firestore, selectedCourse]);
  const { data: rawCurrentLessons } = useCollection(lessonsQuery);

  const sectionsQuery = useMemoFirebase(() => {
    if (!selectedCourse) return null;
    return query(collection(firestore, "courses", selectedCourse.id, "sections"));
  }, [firestore, selectedCourse]);
  const { data: rawSections } = useCollection(sectionsQuery);

  const submissionsQuery = useMemoFirebase(() => {
    return query(collection(firestore, "submissions"), where("status", "==", "PENDING"));
  }, [firestore]);
  const { data: pendingSubmissions } = useCollection(submissionsQuery);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber);
  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const currentLessons = (rawCurrentLessons || []).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  const sections = (rawSections || []).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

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
      toast({ title: "Course Established" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Deployment Error" });
    }
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    try {
      const sectionId = doc(collection(firestore, "courses", selectedCourse.id, "sections")).id;
      await setDoc(doc(firestore, "courses", selectedCourse.id, "sections", sectionId), {
        ...sectionForm,
        id: sectionId,
        createdAt: serverTimestamp()
      });
      setSectionForm({ title: "", order: (sections?.length || 0) + 2 });
      toast({ title: "Section Established" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Protocol Breach" });
    }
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
        hasQuiz: lessonForm.quizQuestions.length > 0,
        updatedAt: serverTimestamp(),
        createdAt: selectedLesson ? selectedLesson.createdAt : serverTimestamp()
      }, { merge: true });

      setIsEditingLesson(false);
      toast({ title: "Intel Synchronized" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Protocol Breach" });
    }
  };

  const handleAddQuizQuestion = () => {
    setLessonForm({
      ...lessonForm,
      quizQuestions: [...lessonForm.quizQuestions, { question: "", options: ["", "", "", ""], correctAnswer: 0 }]
    });
  };

  const updateQuizQuestion = (idx: number, field: string, value: any) => {
    const updated = [...lessonForm.quizQuestions];
    (updated[idx] as any)[field] = value;
    setLessonForm({ ...lessonForm, quizQuestions: updated });
  };

  const updateQuizOption = (qIdx: number, oIdx: number, value: string) => {
    const updated = [...lessonForm.quizQuestions];
    updated[qIdx].options[oIdx] = value;
    setLessonForm({ ...lessonForm, quizQuestions: updated });
  };

  const handleMarkSubmission = async (subId: string, grade: string) => {
    try {
      await updateDoc(doc(firestore, "submissions", subId), {
        status: "GRADED",
        grade,
        markedBy: user.uid,
        markedAt: serverTimestamp()
      });
      toast({ title: "Submission Marked" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Marking Error" });
    }
  };

  return (
    <div className="max-w-full space-y-8 pb-20 animate-fade-in overflow-x-hidden">
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
          <GraduationCap className="h-5 w-5" />
          Academy Command
        </div>
        <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Command Terminal</h2>
        
        <Tabs defaultValue="courses" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-slate-100 rounded-2xl h-14 p-1">
            <TabsTrigger value="courses" className="rounded-xl font-black uppercase italic text-[10px]">Modules</TabsTrigger>
            <TabsTrigger value="grading" className="rounded-xl font-black uppercase italic text-[10px] relative">
              Grading
              {pendingSubmissions && pendingSubmissions.length > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[8px] font-black">{pendingSubmissions.length}</span>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="courses" className="mt-8 space-y-8">
            <Dialog open={isAddingCourse} onOpenChange={setIsAddingCourse}>
              <DialogTrigger asChild>
                <Button className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-2xl">
                  <Plus className="h-4 w-4 mr-2" />
                  Establish New Module
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 max-w-[90vw]">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-black uppercase italic">New Course Dispatch</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateCourse} className="space-y-6 pt-4">
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Module Title</Label>
                    <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={newCourse.title} onChange={(e) => setNewCourse({...newCourse, title: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Strategic Description</Label>
                    <Textarea className="bg-white/5 border-white/10 rounded-xl min-h-[100px] text-white" value={newCourse.description} onChange={(e) => setNewCourse({...newCourse, description: e.target.value})} required />
                  </div>
                  <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Deploy Course</Button>
                </form>
              </DialogContent>
            </Dialog>

            <div className="grid grid-cols-1 gap-8">
              {courses?.map((course) => (
                <Card key={course.id} className="group overflow-hidden border-none shadow-xl bg-[#0b0e14] text-white rounded-[2.5rem] flex flex-col transition-all hover:scale-[1.01]">
                  <CardHeader className="p-8 pb-4">
                    <div className="flex justify-between items-start mb-2">
                      <Badge className="bg-primary text-white uppercase font-black text-[8px] px-2 py-0.5">{course.level}</Badge>
                      <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-500/10 h-8 w-8 rounded-full" onClick={() => deleteDoc(doc(firestore, "courses", course.id))}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <CardTitle className="text-xl font-black uppercase italic leading-tight truncate">{course.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="px-8 pb-8 flex flex-col gap-6">
                    <CourseLessonsPreview courseId={course.id} firestore={firestore} />

                    <div className="grid grid-cols-2 gap-3 pt-6 border-t border-white/5">
                      <Button 
                        variant="outline" 
                        className="bg-white/5 text-white border-white/10 rounded-2xl h-12 font-bold uppercase text-[9px] hover:bg-white/10 transition-colors" 
                        onClick={() => { setSelectedCourse(course); setIsManagingSections(true); }}
                      >
                        <Layers className="h-3.5 w-3.5 mr-2 text-primary" />
                        Sections
                      </Button>
                      <Button 
                        className="bg-white text-black rounded-2xl h-12 font-black uppercase text-[9px] hover:bg-slate-100 transition-colors" 
                        onClick={() => { setSelectedCourse(course); setIsManagingLessons(true); }}
                      >
                        <BookOpen className="h-3.5 w-3.5 mr-2" />
                        Lessons
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="grading" className="mt-8 space-y-6">
            {pendingSubmissions?.length === 0 ? (
              <div className="text-center py-20 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                <p className="text-[10px] font-black uppercase text-slate-400">All submissions verified.</p>
              </div>
            ) : (
              pendingSubmissions?.map((sub) => (
                <Card key={sub.id} className="rounded-[2rem] border-none shadow-md p-6 bg-white space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <h4 className="font-black uppercase italic text-sm text-primary">{sub.lessonTitle || "Assignment Report"}</h4>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Citizen: {sub.userId.substring(0,8)}</p>
                    </div>
                    <Badge className="bg-yellow-500 text-white border-none text-[8px] font-black uppercase">Pending</Badge>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl italic text-xs leading-relaxed break-words">
                    <p className="font-black uppercase text-[8px] text-slate-400 mb-2">Quiz Results:</p>
                    {sub.quizResults ? (
                      <div className="space-y-1">
                        {sub.quizResults.map((res: any, rIdx: number) => (
                          <div key={rIdx} className="flex gap-2">
                            <span className="font-bold">Q{rIdx+1}:</span>
                            <span className={res.isCorrect ? "text-emerald-600" : "text-red-600"}>{res.isCorrect ? "Correct" : "Incorrect"}</span>
                          </div>
                        ))}
                      </div>
                    ) : `"${sub.content}"`}
                  </div>
                  <div className="flex gap-2">
                    <Button className="flex-1 bg-emerald-500 text-white h-10 rounded-xl text-[9px]" onClick={() => handleMarkSubmission(sub.id, "MASTERED")}>Verify Mastery</Button>
                    <Button variant="outline" className="flex-1 h-10 rounded-xl text-[9px]" onClick={() => handleMarkSubmission(sub.id, "REVISE")}>Request Revision</Button>
                  </div>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </header>

      {/* SECTION MANAGEMENT */}
      <Dialog open={isManagingSections} onOpenChange={setIsManagingSections}>
        <DialogContent className="rounded-[2rem] bg-[#0b0e14] text-white border-none p-8 max-w-[90vw]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase italic">Module Sections</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveSection} className="flex gap-2 pt-4">
            <Input className="bg-white/5 border-white/10 h-11 rounded-xl text-white" placeholder="Section Title" value={sectionForm.title} onChange={(e) => setSectionForm({...sectionForm, title: e.target.value})} required />
            <Button type="submit" className="bg-primary text-white px-6 rounded-xl"><Plus className="h-4 w-4" /></Button>
          </form>
          <div className="mt-6 space-y-2">
            {sections?.map((sec) => (
              <div key={sec.id} className="p-4 rounded-xl bg-white/5 border border-white/5 flex justify-between items-center">
                <span className="text-xs font-bold uppercase italic truncate pr-4">{sec.title}</span>
                <Button variant="ghost" size="icon" className="text-red-500 h-8 w-8 shrink-0" onClick={() => deleteDoc(doc(firestore, "courses", selectedCourse.id, "sections", sec.id))}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* LESSON PROTOCOL LIST - HIGH-FIDELITY MOBILE SCROLLING OPTIMIZATION */}
      <Dialog open={isManagingLessons} onOpenChange={setIsManagingLessons}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 max-w-[95vw] h-[85vh] max-h-[85vh] flex flex-col overflow-hidden">
          <DialogHeader className="shrink-0 mb-6">
            <DialogTitle className="text-3xl font-black uppercase italic text-center tracking-tight">Lesson Protocol</DialogTitle>
          </DialogHeader>
          
          <div className="flex flex-col gap-8 flex-1 min-h-0 overflow-hidden">
            <Button 
              onClick={() => { 
                setSelectedLesson(null); 
                setLessonForm({ 
                  title: "", 
                  content: "", 
                  duration: "15 mins", 
                  order: (currentLessons?.length || 0) + 1, 
                  videoUrl: "", 
                  sectionId: sections?.[0]?.id || "", 
                  hasQuiz: false, 
                  quizQuestions: [] 
                }); 
                setIsEditingLesson(true); 
              }} 
              className="w-full h-16 bg-primary hover:bg-primary/90 text-white font-black uppercase italic tracking-widest text-xs rounded-[1.2rem] shadow-2xl shrink-0 transition-transform active:scale-95"
            >
              Dispatch New Lesson
            </Button>
            
            {/* CONSTRAINED SCROLL AREA FOR PROTOCOL ROSTER */}
            <ScrollArea className="flex-1 pr-4 -mr-4">
              <div className="space-y-4 pb-20">
                {currentLessons?.map((lesson) => (
                  <div 
                    key={lesson.id} 
                    className="p-6 rounded-[1.5rem] bg-white/[0.03] border border-white/5 flex items-center justify-between group hover:bg-white/10 transition-all cursor-pointer"
                    onClick={() => { 
                      setSelectedLesson(lesson); 
                      setLessonForm({
                        ...lesson, 
                        quizQuestions: lesson.quizQuestions || [],
                        sectionId: lesson.sectionId || sections?.[0]?.id || ""
                      }); 
                      setIsEditingLesson(true); 
                    }}
                  >
                    <div className="flex flex-col min-w-0 pr-4">
                      <h4 className="text-sm font-black uppercase italic leading-tight text-white mb-2 break-words">
                        {lesson.title}
                      </h4>
                      <div className="flex items-center gap-3">
                        <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Order {lesson.order}</span>
                        {lesson.hasQuiz && (
                          <Badge className="bg-emerald-500/20 text-emerald-500 border-none text-[7px] font-black h-4 px-2 tracking-tighter">QUIZ</Badge>
                        )}
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="h-10 w-10 text-white/40 hover:text-white shrink-0 rounded-full">
                      <Edit3 className="h-5 w-5" />
                    </Button>
                  </div>
                ))}
                {(!currentLessons || currentLessons.length === 0) && (
                  <div className="text-center py-20 opacity-20 flex flex-col items-center gap-4">
                    <BookOpen className="h-12 w-12" />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Grid Clear</span>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>

      {/* EDITING/NEW LESSON FORM - SCROLLABLE OPTIMIZATION */}
      <Dialog open={isEditingLesson} onOpenChange={setIsEditingLesson}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 max-w-[95vw] h-[90vh] max-h-[90vh] flex flex-col overflow-hidden">
          <DialogHeader className="shrink-0 mb-4">
            <DialogTitle className="text-2xl font-black uppercase italic">{selectedLesson ? 'Synchronize Intel' : 'New Intelligence Dispatch'}</DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="flex-1 pr-4 -mr-4">
            <div className="pb-20 space-y-8">
              {(!sections || sections.length === 0) && (
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl flex items-start gap-3 my-4">
                  <AlertCircle className="h-5 w-5 text-yellow-500 shrink-0" />
                  <p className="text-[10px] font-bold text-yellow-500 uppercase leading-relaxed">
                    Warning: No sections defined for this module.
                  </p>
                </div>
              )}

              <form onSubmit={handleSaveLesson} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Section Alignment</Label>
                    <Select onValueChange={(v) => setLessonForm({...lessonForm, sectionId: v})} value={lessonForm.sectionId}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white"><SelectValue placeholder="Select Section" /></SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                        {sections?.map(s => <SelectItem key={s.id} value={s.id} className="uppercase font-bold text-[10px]">{s.title}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Lesson Title</Label>
                    <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={lessonForm.title} onChange={(e) => setLessonForm({...lessonForm, title: e.target.value})} required />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Duration</Label>
                    <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={lessonForm.duration} onChange={(e) => setLessonForm({...lessonForm, duration: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Sequence Order</Label>
                    <Input type="number" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={lessonForm.order} onChange={(e) => setLessonForm({...lessonForm, order: parseInt(e.target.value)})} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Intel Content</Label>
                  <Textarea className="bg-white/5 border-white/10 min-h-[250px] rounded-2xl text-white p-6" value={lessonForm.content} onChange={(e) => setLessonForm({...lessonForm, content: e.target.value})} required />
                </div>

                <div className="space-y-4 bg-primary/5 p-8 rounded-[2.5rem] border border-primary/10">
                  <div className="flex items-center justify-between">
                    <Label className="uppercase text-[10px] font-black text-primary flex items-center gap-2">
                      <HelpCircle className="h-4 w-4" />
                      Tactical Quiz
                    </Label>
                    <Button type="button" size="sm" onClick={handleAddQuizQuestion} className="h-9 bg-primary text-white text-[9px] px-4 rounded-full">Add Question</Button>
                  </div>
                  
                  <div className="space-y-6">
                    {lessonForm.quizQuestions.map((q, qIdx) => (
                      <div key={qIdx} className="space-y-4 p-6 bg-black/40 rounded-3xl relative border border-white/5">
                        <Button type="button" size="icon" variant="ghost" className="absolute top-4 right-4 h-8 w-8 text-red-500 rounded-full" onClick={() => setLessonForm({...lessonForm, quizQuestions: lessonForm.quizQuestions.filter((_, i) => i !== qIdx)})}><X className="h-4 w-4" /></Button>
                        <div className="space-y-2">
                          <Label className="text-[9px] font-black text-slate-500 uppercase">Question {qIdx + 1}</Label>
                          <Input className="bg-white/5 border-white/10 h-11 text-xs text-white rounded-xl" value={q.question} onChange={(e) => updateQuizQuestion(qIdx, "question", e.target.value)} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {q.options.map((opt, oIdx) => (
                            <div key={oIdx} className="flex items-center gap-3 bg-white/5 p-3 rounded-xl">
                              <input type="radio" checked={q.correctAnswer === oIdx} onChange={() => updateQuizQuestion(qIdx, "correctAnswer", oIdx)} className="h-4 w-4 accent-primary" />
                              <Input className="bg-transparent border-none h-8 text-[10px] text-white p-0" value={opt} onChange={(e) => updateQuizOption(qIdx, oIdx, e.target.value)} placeholder={`Option ${oIdx + 1}`} />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Button type="submit" className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                  {selectedLesson ? 'Update Protocol' : 'Deploy Protocol'}
                </Button>
              </form>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
