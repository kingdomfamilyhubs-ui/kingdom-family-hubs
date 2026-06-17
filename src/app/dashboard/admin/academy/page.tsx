
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, doc, setDoc, serverTimestamp, query, orderBy, deleteDoc, updateDoc, where, getDocs, getDoc } from "firebase/firestore";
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
  X, 
  Edit3, 
  Loader2, 
  Layers, 
  Users, 
  CheckCircle2, 
  Zap, 
  UserCheck, 
  ImageIcon, 
  Camera, 
  Upload, 
  Check, 
  Banknote, 
  BookOpen,
  Activity
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { sendNotification } from "@/lib/notifications";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useMemoFirebase } from "@/firebase/provider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null, roleId?: string) => {
  if (roleId === "High Command" || roleId === "Admin") return true;
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

type QuestionType = "MULTIPLE_CHOICE" | "SHORT_ANSWER" | "LONG_ANSWER";

interface QuizQuestion {
  type: QuestionType;
  question: string;
  options: string[];
  correctAnswer: number;
}

const formatSignalDate = (date: any) => {
  if (!date) return "N/A";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Recently";
    return d.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  } catch (e) {
    return "Recently";
  }
};

function StudentCountBadge({ courseId, firestore }: { courseId: string, firestore: any }) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (!courseId) return;
    const fetchCount = async () => {
      try {
        const q = query(collection(firestore, "progress"), where("courseId", "==", courseId));
        const snap = await getDocs(q);
        setCount(snap.size);
      } catch (e) {
        setCount(0);
      }
    };
    fetchCount();
  }, [courseId, firestore]);

  if (count === null) return <div className="h-4 w-12 bg-white/5 animate-pulse rounded-full" />;
  return (
    <Badge className="bg-primary/20 text-primary border-none text-[7px] font-black uppercase flex items-center gap-1 shrink-0">
      <Users className="h-2 w-2 shrink-0" />
      {count} Enrolled
    </Badge>
  );
}

function CourseLessonsPreview({ courseId, firestore }: { courseId: string, firestore: any }) {
  const lessonsQuery = useMemoFirebase(() => {
    if (!courseId) return null;
    return query(collection(firestore, "courses", courseId, "lessons"));
  }, [firestore, courseId]);
  const { data: rawLessons, isLoading } = useCollection(lessonsQuery);

  if (isLoading) return <div className="h-48 flex items-center justify-center opacity-20"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div>;
  
  if (!rawLessons || rawLessons.length === 0) return (
    <div className="h-48 flex items-center justify-center text-[8px] font-black uppercase text-slate-600 italic border border-dashed border-white/5 rounded-[1.5rem] mt-4 px-4 text-center">
      No lessons published
    </div>
  );

  const lessons = [...rawLessons].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

  return (
    <div className="space-y-3 mt-6">
      <div className="flex items-center justify-between px-1">
        <span className="text-[8px] font-black uppercase tracking-widest text-slate-500">Lesson List</span>
        <span className="text-[8px] font-black text-primary px-2 py-0.5 bg-primary/10 rounded-full shrink-0">{lessons.length} Lessons</span>
      </div>
      <ScrollArea className="h-48 pr-2 border-t border-white/5 pt-4">
        <div className="space-y-2 pb-4">
          {lessons.map((l, idx) => (
            <div key={l.id} className="p-4 rounded-[1.2rem] bg-white/[0.03] border border-white/5 flex items-center justify-between group/item hover:bg-white/10 transition-colors gap-3">
              <div className="flex flex-col min-w-0 flex-1 pr-1">
                <span className="text-[10px] font-black uppercase italic truncate text-white/80">{l.title}</span>
                <span className="text-[7px] font-bold uppercase text-slate-500 mt-0.5 truncate">Order {l.order || idx + 1} {l.hasQuiz && "• QUIZ"}</span>
              </div>
              <Badge className="bg-primary/20 text-primary border-none text-[6px] font-black h-4 shrink-0 px-1.5">{l.duration}</Badge>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

function CourseBannerPreview({ src }: { src?: string }) {
  const resolvedUrl = useResolvedMedia(src);
  if (!resolvedUrl) return null;
  return <img src={resolvedUrl} className="w-full h-full object-cover" alt="Course Banner" />;
}

export default function AdminAcademyManager() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isAddingCourse, setIsAddingCourse] = useState(false);
  const [isManagingLessons, setIsManagingLessons] = useState(false);
  const [isEditingLesson, setIsEditingLesson] = useState(false);
  const [isManagingSections, setIsManagingSections] = useState(false);
  const [isViewingStudents, setIsViewingStudents] = useState(false);
  const [isViewingPerformance, setIsViewingPerformance] = useState(false);
  const [isEditingCourse, setIsEditingCourse] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isFinalizingGrading, setIsFinalizingGrading] = useState<string | null>(null);
  
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  const [selectedPerformance, setSelectedPerformance] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [gradedSubmissions, setGradedSubmissions] = useState<any[]>([]);
  
  const [newCourse, setNewCourse] = useState({ 
    title: "", 
    description: "", 
    level: "FOUNDATIONAL",
    mentorId: "",
    mentorName: "Unassigned",
    thumbnailUrl: "",
    price: 0
  });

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

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  const coursesQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "courses"), orderBy("createdAt", "desc")) : null, 
    [firestore, user]
  );
  const { data: courses } = useCollection(coursesQuery);

  const profilesQuery = useMemoFirebase(() => 
    query(collection(firestore, "profiles"), where("roleId", "in", ["High Command", "Coordinator", "Secretary", "Treasurer"])),
    [firestore]
  );
  const { data: authorizedLeaders } = useCollection(profilesQuery);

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

  useEffect(() => {
    const fetchNames = async () => {
      if (!pendingSubmissions || pendingSubmissions.length === 0) {
        setGradedSubmissions([]);
        return;
      }
      
      const enriched = await Promise.all(pendingSubmissions.map(async (sub) => {
        try {
          const pRef = doc(firestore, "profiles", sub.userId);
          const pSnap = await getDoc(pRef);
          return {
            ...sub,
            userName: pSnap.exists() ? pSnap.data().fullName : `Member ${sub.userId.substring(0,5)}`
          };
        } catch (e) {
          return { ...sub, userName: "Unknown Member" };
        }
      }));
      setGradedSubmissions(enriched);
    };
    fetchNames();
  }, [pendingSubmissions, firestore]);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber, profile?.roleId);
  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const currentLessons = (rawCurrentLessons || []).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  const sections = (rawSections || []).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const signalId = `academy_thumb_${Date.now()}`;
      await storeMedia(signalId, file);
      setNewCourse({ ...newCourse, thumbnailUrl: signalId });
      toast({ title: "Image Uploaded" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const courseId = selectedCourse ? selectedCourse.id : doc(collection(firestore, "courses")).id;
      const courseData = {
        ...newCourse,
        id: courseId,
        creatorId: user.uid,
        createdAt: selectedCourse ? selectedCourse.createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
        thumbnailUrl: newCourse.thumbnailUrl || (selectedCourse ? selectedCourse.thumbnailUrl : `https://picsum.photos/seed/${courseId}/1200/800`)
      };
      await setDoc(doc(firestore, "courses", courseId), courseData, { merge: true });
      setIsAddingCourse(false);
      setIsEditingCourse(false);
      setSelectedCourse(null);
      setNewCourse({ title: "", description: "", level: "FOUNDATIONAL", mentorId: "", mentorName: "Unassigned", thumbnailUrl: "", price: 0 });
      toast({ title: selectedCourse ? "Course Updated" : "Course Created" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Creation Error" });
    }
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    try {
      const actualSectionId = doc(collection(firestore, "courses", selectedCourse.id, "sections")).id;
      await setDoc(doc(firestore, "courses", selectedCourse.id, "sections", actualSectionId), {
        ...sectionForm,
        id: actualSectionId,
        createdAt: serverTimestamp()
      });
      setSectionForm({ title: "", order: (sections?.length || 0) + 2 });
      toast({ title: "Section Created" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Save Failed" });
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
      toast({ title: "Lesson Saved" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Save Failed" });
    }
  };

  const loadStudents = async (courseId: string) => {
    if (!courseId) return;
    setStudentsLoading(true);
    setStudents([]);
    try {
      const q = query(collection(firestore, "progress"), where("courseId", "==", courseId));
      const snap = await getDocs(q);
      const studentData = await Promise.all(snap.docs.map(async (d) => {
        try {
          const data = d.data();
          const userId = data.userId;
          if (!userId) return null;
          const pRef = doc(firestore, "profiles", userId);
          const pSnap = await getDoc(pRef);
          const profileData = pSnap.exists() ? pSnap.data() : { fullName: `Member ${userId.substring(0,5)}`, id: userId };
          const sQuery = query(collection(firestore, "submissions"), where("userId", "==", userId), where("courseId", "==", courseId));
          const sSnap = await getDocs(sQuery);
          const submissions = sSnap.docs.map(sd => sd.data()).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
          return { ...data, profile: profileData, submissions, progressId: d.id };
        } catch (inner) { return null; }
      }));
      setStudents(studentData.filter(s => s !== null));
    } catch (e: any) { toast({ variant: "destructive", title: "Load Failed" }); } 
    finally { setStudentsLoading(false); }
  };

  const toggleStudentAccess = async (student: any) => {
    try {
      const newStatus = student.status === "BLOCKED" ? "ACTIVE" : "BLOCKED";
      await updateDoc(doc(firestore, "progress", `${student.userId}_${student.courseId}`), { status: newStatus, updatedAt: serverTimestamp() });
      toast({ title: newStatus === "BLOCKED" ? "Access Blocked" : "Access Restored" });
      loadStudents(student.courseId);
    } catch (e) { toast({ variant: "destructive", title: "Update Failed" }); }
  };

  const handleAddQuizQuestion = () => {
    setLessonForm({ ...lessonForm, quizQuestions: [...lessonForm.quizQuestions, { type: "MULTIPLE_CHOICE", question: "", options: ["", ""], correctAnswer: 0 }] });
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

  const openEditCourse = (course: any) => {
    setSelectedCourse(course);
    setNewCourse({ title: course.title, description: course.description, level: course.level || "FOUNDATIONAL", mentorId: course.mentorId || "", mentorName: course.mentorName || "Unassigned", thumbnailUrl: course.thumbnailUrl || "", price: course.price || 0 });
    setIsEditingCourse(true);
  };

  const finalizeGrading = async (sub: any) => {
    setIsFinalizingGrading(sub.id);
    try {
      const finalScore = sub.quizResults.filter((r: any) => r.isCorrect).length;
      await updateDoc(doc(firestore, "submissions", sub.id), { quizResults: sub.quizResults, score: finalScore, status: "VERIFIED", updatedAt: serverTimestamp(), verifiedBy: user.uid });
      toast({ title: "Grading Verified", description: `Score: ${finalScore}/${sub.total}` });
    } catch (e) { toast({ variant: "destructive", title: "Verification Failed" }); } 
    finally { setIsFinalizingGrading(null); }
  };

  return (
    <div className="max-w-full space-y-8 pb-20 animate-fade-in overflow-x-hidden">
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs"><GraduationCap className="h-5 w-5 shrink-0" /> Academy Management</div>
        <h2 className="text-3xl md:text-4xl font-black italic uppercase leading-none text-slate-900 break-words">Course Administration</h2>
        
        <Tabs defaultValue="courses" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-slate-100 rounded-2xl h-14 p-1">
            <TabsTrigger value="courses" className="rounded-xl font-black uppercase italic text-[10px]">Courses</TabsTrigger>
            <TabsTrigger value="grading" className="rounded-xl font-black uppercase italic text-[10px] relative">
              Grading {pendingSubmissions && pendingSubmissions.length > 0 && <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[8px] font-black">{pendingSubmissions.length}</span>}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="courses" className="mt-8 space-y-8">
            <Dialog open={isAddingCourse || isEditingCourse} onOpenChange={(v) => { if(!v) { setIsAddingCourse(false); setIsEditingCourse(false); setSelectedCourse(null); } else { setIsAddingCourse(true); } }}>
              <DialogTrigger asChild>
                <Button className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-2xl px-6 py-2">
                  <Plus className="h-4 w-4 mr-2 shrink-0" /> <span className="truncate">Create New Course</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 max-w-[90vw] max-h-[90vh] overflow-y-auto">
                <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">{isEditingCourse ? 'Update Course' : 'New Course Module'}</DialogTitle></DialogHeader>
                <form onSubmit={handleCreateCourse} className="space-y-6 pt-4">
                  <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Course Title</Label><Input required value={newCourse.title} onChange={e => setNewCourse({...newCourse, title: e.target.value})} className="bg-white/5 border-white/10 h-12 rounded-xl text-white" /></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Level</Label>
                      <Select onValueChange={v => setNewCourse({...newCourse, level: v})} defaultValue={newCourse.level}><SelectTrigger className="bg-white/5 border-white/10 h-12 text-white"><SelectValue /></SelectTrigger><SelectContent className="bg-[#0b0e14] text-white"><SelectItem value="FOUNDATIONAL">FOUNDATIONAL</SelectItem><SelectItem value="INTERMEDIATE">INTERMEDIATE</SelectItem><SelectItem value="ADVANCED">ADVANCED</SelectItem></SelectContent></Select>
                    </div>
                    <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Price (ZMW)</Label><Input type="number" step="0.01" value={newCourse.price} onChange={e => setNewCourse({...newCourse, price: parseFloat(e.target.value)})} className="bg-white/5 border-white/10 h-12 text-white" /></div>
                  </div>
                  <div className="space-y-2"><Label className="text-[10px] font-black text-slate-500 uppercase">Description</Label><Textarea required value={newCourse.description} onChange={e => setNewCourse({...newCourse, description: e.target.value})} className="bg-white/5 border-white/10 min-h-[100px] text-white" /></div>
                  <Button type="submit" disabled={isUploading} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                    {isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-2 shrink-0" /> : null} <span className="truncate">{isEditingCourse ? 'Update Course' : 'Create Course'}</span>
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <div className="grid grid-cols-1 gap-8">
              {courses?.map((course) => (
                <Card key={course.id} className="group overflow-hidden border-none shadow-xl bg-[#0b0e14] text-white rounded-[2.5rem] flex flex-col transition-all border-t-2 border-white/5">
                  <CardHeader className="p-8 pb-4">
                    <div className="flex justify-between items-start mb-4 gap-4">
                      <div className="flex flex-wrap gap-2 min-w-0">
                        <Badge className="bg-primary text-white uppercase font-black text-[8px] px-2 py-0.5 shrink-0">{course.level}</Badge>
                        <StudentCountBadge courseId={course.id} firestore={firestore} />
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button variant="ghost" size="icon" className="text-white/40 hover:text-white h-8 w-8 rounded-full" onClick={() => openEditCourse(course)}><Edit3 className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-500/10 h-8 w-8 rounded-full" onClick={() => deleteDoc(doc(firestore, "courses", course.id))}><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                    <CardTitle className="text-xl font-black uppercase italic leading-tight truncate w-full">{course.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="px-8 pb-8 flex flex-col gap-6">
                    <CourseLessonsPreview courseId={course.id} firestore={firestore} />
                    <div className="grid grid-cols-3 gap-2 pt-6 border-t border-white/5">
                      <Button variant="outline" className="bg-white/5 text-white border-white/10 rounded-xl h-11 px-2 font-bold uppercase text-[7px] md:text-[8px] min-w-0" onClick={() => { setSelectedCourse(course); setIsManagingSections(true); }}>
                        <Layers className="h-3 w-3 mr-1 shrink-0 text-primary" /> <span className="truncate">Sections</span>
                      </Button>
                      <Button variant="outline" className="bg-white/5 text-white border-white/10 rounded-xl h-11 px-2 font-bold uppercase text-[7px] md:text-[8px] min-w-0" onClick={() => { setSelectedCourse(course); setIsManagingLessons(true); }}>
                        <BookOpen className="h-3 w-3 mr-1 shrink-0 text-primary" /> <span className="truncate">Lessons</span>
                      </Button>
                      <Button className="bg-white text-black rounded-xl h-11 px-2 font-black uppercase text-[7px] md:text-[8px] min-w-0" onClick={() => { setSelectedCourse(course); setIsViewingStudents(true); loadStudents(course.id); }}>
                        <Users className="h-3 w-3 mr-1 shrink-0 text-primary" /> <span className="truncate">Students</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="grading" className="mt-8 space-y-6">
            {gradedSubmissions.length === 0 ? (
              <div className="text-center py-20 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200"><p className="text-[10px] font-black uppercase text-slate-400">All signals clear.</p></div>
            ) : gradedSubmissions.map((sub) => (
              <Card key={sub.id} className="rounded-[2.5rem] border-none shadow-xl p-6 md:p-8 bg-white space-y-6">
                <div className="flex justify-between items-start border-b border-slate-100 pb-6 flex-wrap gap-4">
                  <div className="space-y-1 min-w-0 flex-1">
                    <h4 className="font-black uppercase italic text-base md:text-lg text-primary truncate w-full">{sub.lessonTitle || "Assessment"}</h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase truncate">Student: {sub.userName}</p>
                  </div>
                  <Button onClick={() => finalizeGrading(sub)} disabled={isFinalizingGrading === sub.id} className="h-12 px-6 rounded-xl bg-[#0b0e14] text-white text-[9px] font-black uppercase italic shrink-0">
                    {isFinalizingGrading === sub.id ? <Loader2 className="h-4 w-4 animate-spin shrink-0" /> : <Zap className="h-4 w-4 mr-2 text-primary shrink-0" />} <span className="truncate">Verify Grading</span>
                  </Button>
                </div>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </header>
    </div>
  );
}
