"use client";

import React, { useState, useEffect, useRef } from "react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, doc, setDoc, serverTimestamp, query, orderBy, deleteDoc, updateDoc, where, getDocs, getDoc } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, GraduationCap, X, Edit3, HelpCircle, AlertCircle, BookOpen, Loader2, Layers, Search, ChevronRight, Users, ShieldAlert, CheckCircle2, FileText, Activity, Zap, FileQuestion, UserCheck, ImageIcon, Camera, Upload, Check, XCircle, Banknote } from "lucide-react";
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

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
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
    <Badge className="bg-primary/20 text-primary border-none text-[7px] font-black uppercase flex items-center gap-1">
      <Users className="h-2 w-2" />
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
            userName: pSnap.exists() ? pSnap.data().fullName : `Citizen ${sub.userId.substring(0,5)}`
          };
        } catch (e) {
          return { ...sub, userName: "Unknown Citizen" };
        }
      }));
      setGradedSubmissions(enriched);
    };
    fetchNames();
  }, [pendingSubmissions, firestore]);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber);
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
      toast({ title: "Signal Captured", description: "Thumbnail archived in local vault and dispatched to grid." });
    } catch (err) {
      toast({ variant: "destructive", title: "Transmission Failed" });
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
      
      if (!selectedCourse) {
        const profilesSnap = await getDocs(collection(firestore, "profiles"));
        profilesSnap.forEach(profileDoc => {
          sendNotification(firestore, profileDoc.id, {
            title: "New Module Deployed",
            message: `The Academy has established a new protocol: ${newCourse.title}. Start your alignment now.`,
            type: "ANNOUNCEMENT"
          });
        });
      }

      setIsAddingCourse(false);
      setIsEditingCourse(false);
      setSelectedCourse(null);
      setNewCourse({ title: "", description: "", level: "FOUNDATIONAL", mentorId: "", mentorName: "Unassigned", thumbnailUrl: "", price: 0 });
      toast({ title: selectedCourse ? "Module Updated" : "Module Established" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Deployment Error" });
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

          const profileRef = doc(firestore, "profiles", userId);
          const pSnap = await getDoc(profileRef);
          const profile = pSnap.exists() ? pSnap.data() : { fullName: `Citizen ${userId.substring(0,5)}`, id: userId };
          
          const sQuery = query(
            collection(firestore, "submissions"), 
            where("userId", "==", userId),
            where("courseId", "==", courseId)
          );
          const sSnap = await getDocs(sQuery);
          const submissions = sSnap.docs.map(sd => sd.data()).sort((a, b) => {
            const tA = a.createdAt?.seconds || 0;
            const tB = b.createdAt?.seconds || 0;
            return tB - tA;
          });

          return {
            ...data,
            profile,
            submissions,
            progressId: d.id
          };
        } catch (inner) {
          return null;
        }
      }));

      setStudents(studentData.filter(s => s !== null));
    } catch (e: any) {
      console.error("GRID ROSTER ERROR:", e);
      toast({ 
        variant: "destructive", 
        title: "Intel Failed", 
        description: "Roster sync failure. Indexing required." 
      });
    } finally {
      setStudentsLoading(false);
    }
  };

  const toggleStudentAccess = async (student: any) => {
    try {
      const isBlocked = student.status === "BLOCKED";
      const newStatus = isBlocked ? "ACTIVE" : "BLOCKED";
      
      const progressRef = doc(firestore, "progress", `${student.userId}_${student.courseId}`);
      await updateDoc(progressRef, {
        status: newStatus,
        updatedAt: serverTimestamp()
      });

      toast({ title: isBlocked ? "Access Restored" : "Access Rescinded" });
      loadStudents(student.courseId);
    } catch (e) {
      toast({ variant: "destructive", title: "Command Error" });
    }
  };

  const handleAddQuizQuestion = () => {
    setLessonForm({
      ...lessonForm,
      quizQuestions: [...lessonForm.quizQuestions, { type: "MULTIPLE_CHOICE", question: "", options: ["", ""] , correctAnswer: 0 }]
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

  const openEditCourse = (course: any) => {
    setSelectedCourse(course);
    setNewCourse({
      title: course.title,
      description: course.description,
      level: course.level || "FOUNDATIONAL",
      mentorId: course.mentorId || "",
      mentorName: course.mentorName || "Unassigned",
      thumbnailUrl: course.thumbnailUrl || "",
      price: course.price || 0
    });
    setIsEditingCourse(true);
  };

  const updateQuestionMark = (subId: string, qIdx: number, isCorrect: boolean) => {
    setGradedSubmissions(prev => prev.map(sub => {
      if (sub.id !== subId) return sub;
      const updatedResults = sub.quizResults.map((res: any, idx: number) => {
        if (idx !== qIdx) return res;
        return { ...res, isCorrect };
      });
      return { ...sub, quizResults: updatedResults };
    }));
  };

  const finalizeGrading = async (sub: any) => {
    setIsFinalizingGrading(sub.id);
    try {
      const finalScore = sub.quizResults.filter((r: any) => r.isCorrect).length;
      
      await updateDoc(doc(firestore, "submissions", sub.id), {
        quizResults: sub.quizResults,
        score: finalScore,
        status: "VERIFIED",
        updatedAt: serverTimestamp(),
        verifiedBy: user.uid
      });

      sendNotification(firestore, sub.userId, {
        title: "Grading Complete",
        message: `Your assessment for ${sub.lessonTitle} has been verified. Final Score: ${finalScore}/${sub.total}.`,
        type: "SUCCESS"
      });

      toast({ title: "Mastery Verified", description: `Final Score: ${finalScore}/${sub.total}` });
    } catch (e) {
      toast({ variant: "destructive", title: "Verification Failed" });
    } finally {
      setIsFinalizingGrading(null);
    }
  };

  return (
    <div className="max-w-full space-y-8 pb-20 animate-fade-in overflow-x-hidden">
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
          <GraduationCap className="h-5 w-5" />
          Institute Command
        </div>
        <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Institute Terminal</h2>
        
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
            <Dialog open={isAddingCourse || isEditingCourse} onOpenChange={(v) => { if(!v) { setIsAddingCourse(false); setIsEditingCourse(false); setSelectedCourse(null); } else { setIsAddingCourse(true); } }}>
              <DialogTrigger asChild>
                <Button className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-2xl">
                  <Plus className="h-4 w-4 mr-2" />
                  Establish New Module
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 max-w-[90vw] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-black uppercase italic">{isEditingCourse ? 'Update Module Coordinates' : 'New Institute Module'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateCourse} className="space-y-6 pt-4">
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Module Title</Label>
                    <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={newCourse.title} onChange={(e) => setNewCourse({...newCourse, title: e.target.value})} required />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Mastery Level</Label>
                      <Select onValueChange={(v) => setNewCourse({...newCourse, level: v})} defaultValue={newCourse.level}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                          <SelectValue placeholder="Level" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                          <SelectItem value="FOUNDATIONAL">FOUNDATIONAL</SelectItem>
                          <SelectItem value="INTERMEDIATE">INTERMEDIATE</SelectItem>
                          <SelectItem value="ADVANCED">ADVANCED</SelectItem>
                          <SelectItem value="LEADERSHIP">LEADERSHIP</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Strategic Mentor</Label>
                      <Select 
                        onValueChange={(v) => {
                          const leader = authorizedLeaders?.find(l => l.id === v);
                          setNewCourse({...newCourse, mentorId: v, mentorName: leader?.fullName || "Unassigned"});
                        }} 
                        defaultValue={newCourse.mentorId}
                      >
                        <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                          <SelectValue placeholder="Select Mentor" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                          {authorizedLeaders?.map(leader => (
                            <SelectItem key={leader.id} value={leader.id} className="text-[10px] font-bold uppercase">{leader.fullName} ({leader.roleId})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest flex items-center gap-2">
                      <Banknote className="h-3 w-3" />
                      Module Price (ZMW)
                    </Label>
                    <Input type="number" step="0.01" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={newCourse.price} onChange={(e) => setNewCourse({...newCourse, price: parseFloat(e.target.value)})} placeholder="0.00 for free access" />
                  </div>

                  <div className="space-y-4">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest flex items-center gap-2">
                      <ImageIcon className="h-3 w-3" />
                      Module Banner
                    </Label>
                    <div className="flex flex-col items-center gap-6 p-8 rounded-3xl bg-white/5 border-2 border-dashed border-white/10">
                      {newCourse.thumbnailUrl ? (
                        <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/10 group">
                          <CourseBannerPreview src={newCourse.thumbnailUrl} />
                          <div 
                            className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <Camera className="h-8 w-8 text-white" />
                          </div>
                        </div>
                      ) : (
                        <Button 
                          type="button"
                          variant="ghost" 
                          className="flex flex-col items-center gap-4 h-auto py-8 w-full hover:bg-white/5"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload className="h-10 w-10 text-primary" />
                          <div className="text-center">
                            <p className="text-sm font-black uppercase italic">Upload Tactical Banner</p>
                            <p className="text-[8px] font-bold text-slate-500 mt-1 uppercase tracking-widest">Cloud Grid Sync Active</p>
                          </div>
                        </Button>
                      )}
                      <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Strategic Description</Label>
                    <Textarea className="bg-white/5 border-white/10 rounded-xl min-h-[100px] text-white" value={newCourse.description} onChange={(e) => setNewCourse({...newCourse, description: e.target.value})} required />
                  </div>
                  <Button type="submit" disabled={isUploading} className="w-full h-14 bg-white text-black font-black uppercase rounded-full">
                    {isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    {isEditingCourse ? 'Sync Coordinates' : 'Deploy Module'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <div className="grid grid-cols-1 gap-8">
              {courses?.map((course) => (
                <Card key={course.id} className="group overflow-hidden border-none shadow-xl bg-[#0b0e14] text-white rounded-[2.5rem] flex flex-col transition-all hover:scale-[1.01]">
                  <CardHeader className="p-8 pb-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex flex-wrap gap-2">
                        <Badge className="bg-primary text-white uppercase font-black text-[8px] px-2 py-0.5">{course.level}</Badge>
                        <StudentCountBadge courseId={course.id} firestore={firestore} />
                        {course.mentorName && <Badge className="bg-white/10 text-white border-white/10 text-[8px] font-black uppercase flex items-center gap-1"><UserCheck className="h-2.5 w-2.5" /> {course.mentorName}</Badge>}
                        {course.price > 0 && <Badge className="bg-amber-500/20 text-amber-500 border-none text-[8px] font-black uppercase">ZMW {course.price}</Badge>}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" className="text-white/40 hover:text-white h-8 w-8 rounded-full" onClick={() => openEditCourse(course)}>
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-500/10 h-8 w-8 rounded-full" onClick={() => deleteDoc(doc(firestore, "courses", course.id))}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <CardTitle className="text-xl font-black uppercase italic leading-tight truncate">{course.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="px-8 pb-8 flex flex-col gap-6">
                    <CourseLessonsPreview courseId={course.id} firestore={firestore} />

                    <div className="grid grid-cols-3 gap-2 pt-6 border-t border-white/5">
                      <Button 
                        variant="outline" 
                        className="bg-white/5 text-white border-white/10 rounded-xl h-11 font-bold uppercase text-[8px] hover:bg-white/10 transition-colors" 
                        onClick={() => { setSelectedCourse(course); setIsManagingSections(true); }}
                      >
                        <Layers className="h-3.5 w-3.5 mr-1.5 text-primary" />
                        Sections
                      </Button>
                      <Button 
                        variant="outline"
                        className="bg-white/5 text-white border-white/10 rounded-xl h-11 font-bold uppercase text-[8px] hover:bg-white/10 transition-colors" 
                        onClick={() => { setSelectedCourse(course); setIsManagingLessons(true); }}
                      >
                        <BookOpen className="h-3.5 w-3.5 mr-1.5" />
                        Lessons
                      </Button>
                      <Button 
                        className="bg-white text-black rounded-xl h-11 font-black uppercase text-[8px] hover:bg-slate-100 transition-colors" 
                        onClick={() => { setSelectedCourse(course); setIsViewingStudents(true); loadStudents(course.id); }}
                      >
                        <Users className="h-3.5 w-3.5 mr-1.5" />
                        Students
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="grading" className="mt-8 space-y-6">
            {gradedSubmissions.length === 0 ? (
              <div className="text-center py-20 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
                <p className="text-[10px] font-black uppercase text-slate-400">All submissions verified.</p>
              </div>
            ) : (
              gradedSubmissions.map((sub) => (
                <Card key={sub.id} className="rounded-[2.5rem] border-none shadow-xl p-8 bg-white space-y-8 group transition-all">
                  <div className="flex justify-between items-start border-b border-slate-100 pb-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <h4 className="font-black uppercase italic text-lg text-primary">{sub.lessonTitle || "Protocol Report"}</h4>
                        <Badge className="bg-yellow-500 text-white border-none font-black text-[8px] uppercase">Review Pending</Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="bg-slate-100 text-[8px] font-black">{sub.userName[0]}</AvatarFallback>
                        </Avatar>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Citizen: {sub.userName}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[8px] font-black text-slate-400 uppercase block mb-1">Current Score</span>
                      <p className="text-2xl font-black italic text-slate-900">{sub.quizResults.filter((r: any) => r.isCorrect).length} / {sub.total}</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {sub.quizResults.map((res: any, rIdx: number) => (
                      <div key={rIdx} className="space-y-4 p-6 rounded-3xl bg-slate-50 border border-slate-100">
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-2 flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-black text-[10px] uppercase text-slate-400">Question {rIdx + 1}</span>
                              <Badge variant="outline" className="text-[7px] font-black border-slate-200 text-slate-400">{res.type}</Badge>
                            </div>
                            <p className="text-sm font-black italic text-slate-900 leading-tight">
                              {res.question || "Strategic inquiry context missing."}
                            </p>
                          </div>
                          
                          {res.type === "MULTIPLE_CHOICE" ? (
                            <div className={cn(
                              "h-10 px-4 rounded-xl flex items-center gap-2 text-[9px] font-black uppercase shrink-0",
                              res.isCorrect ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-red-50 text-red-600 border border-red-100"
                            )}>
                              {res.isCorrect ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                              {res.isCorrect ? "Auto-Verified" : "Auto-Failed"}
                            </div>
                          ) : (
                            <div className="flex gap-1 shrink-0">
                              <Button 
                                size="sm" 
                                className={cn(
                                  "h-9 w-9 rounded-lg p-0 transition-all",
                                  res.isCorrect === true ? "bg-emerald-500 text-white" : "bg-white text-slate-300 border border-slate-200 hover:text-emerald-500"
                                )}
                                onClick={() => updateQuestionMark(sub.id, rIdx, true)}
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button 
                                size="sm" 
                                className={cn(
                                  "h-9 w-9 rounded-lg p-0 transition-all",
                                  res.isCorrect === false ? "bg-red-500 text-white" : "bg-white text-slate-300 border border-slate-200 hover:text-red-500"
                                )}
                                onClick={() => updateQuestionMark(sub.id, rIdx, false)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>

                        <div className="bg-white p-4 rounded-2xl border border-slate-100">
                          <span className="text-[8px] font-black text-primary uppercase block mb-2 tracking-widest">Citizen Response:</span>
                          <p className="text-xs font-medium text-slate-600 leading-relaxed italic">"{res.chosenAnswer ?? 'No signal received.'}"</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Button 
                    className="w-full h-16 rounded-[1.5rem] bg-[#0b0e14] text-white text-xs font-black uppercase italic tracking-widest shadow-2xl hover:bg-black transition-all" 
                    onClick={() => finalizeGrading(sub)}
                    disabled={isFinalizingGrading === sub.id}
                  >
                    {isFinalizingGrading === sub.id ? (
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    ) : (
                      <Zap className="h-5 w-5 mr-2 text-primary" />
                    )}
                    Finalize Assessment & Verify Mastery
                  </Button>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </header>

      {/* STUDENT ROSTER INTELLIGENCE */}
      <Dialog open={isViewingStudents} onOpenChange={setIsViewingStudents}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 max-w-[95vw] h-[85vh] flex flex-col">
          <DialogHeader className="shrink-0 mb-6">
            <div className="flex items-center justify-center gap-3 text-primary font-black uppercase tracking-[0.3em] text-[10px] mb-2">
              <Users className="h-4 w-4" />
              Student Intelligence
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic text-center tracking-tight">
              {selectedCourse?.title} Roster
            </DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="flex-1">
            {studentsLoading ? (
              <div className="h-64 flex flex-col items-center justify-center gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-[10px] font-black uppercase text-slate-500">Retrieving Dossiers...</p>
              </div>
            ) : students.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center border border-dashed border-white/5 rounded-3xl">
                <p className="text-[10px] font-black uppercase text-slate-600 italic">No citizens engaged with this protocol.</p>
              </div>
            ) : (
              <div className="space-y-4 pb-20">
                {students.map((student) => {
                  const isBlocked = student.status === "BLOCKED";
                  const lessonsCompleted = student.completedLessons?.length || 0;
                  const totalSubmissions = student.submissions?.length || 0;
                  
                  return (
                    <div key={student.userId} className={`p-6 rounded-[2rem] bg-white/[0.03] border border-white/5 flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-all ${isBlocked ? 'opacity-50 grayscale' : ''}`}>
                      <div className="flex items-center gap-4 min-w-0">
                        <Avatar className="h-14 w-14 ring-2 ring-primary/20 shrink-0">
                          <AvatarImage src={student.profile?.photoURL} />
                          <AvatarFallback className="bg-primary text-white font-black">{student.profile?.fullName?.[0] || '?'}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-black uppercase italic text-sm text-white truncate max-w-[150px]">{student.profile?.fullName || 'Anonymous Citizen'}</span>
                            {isBlocked && <Badge className="bg-red-600 text-white text-[7px] font-black uppercase border-none px-2">BLOCKED</Badge>}
                          </div>
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest truncate">{student.profile?.tribe || 'All'} Tribe • {student.profile?.roleId}</span>
                          <div className="mt-2 flex items-center gap-3">
                            <div className="h-1 w-24 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-primary" style={{ width: `${(lessonsCompleted / (currentLessons.length || 1)) * 100}%` }} />
                            </div>
                            <span className="text-[8px] font-black text-primary uppercase">{lessonsCompleted} Protocols Mastered</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 shrink-0">
                        <div className="bg-white/5 rounded-xl px-4 py-2 flex flex-col justify-center border border-white/5">
                          <span className="text-[7px] font-black text-slate-500 uppercase">Attempts</span>
                          <span className="text-xs font-black italic">{totalSubmissions} Quizzes</span>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => { setSelectedPerformance(student); setIsViewingPerformance(true); }}
                          className="h-10 px-4 rounded-xl bg-white/5 text-slate-400 hover:text-white font-bold uppercase text-[9px]"
                        >
                          Grading Dossier
                        </Button>
                        <Button 
                          onClick={() => toggleStudentAccess(student)}
                          className={`h-10 px-6 rounded-xl font-black uppercase text-[9px] shadow-lg ${isBlocked ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'} text-white`}
                        >
                          {isBlocked ? <CheckCircle2 className="h-3.5 w-3.5 mr-2" /> : <ShieldAlert className="h-3.5 w-3.5 mr-2" />}
                          {isBlocked ? 'Restore Signal' : 'Rescind Signal'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* PERFORMANCE INTELLIGENCE DIALOG */}
      <Dialog open={isViewingPerformance} onOpenChange={setIsViewingPerformance}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-2xl h-[70vh] flex flex-col">
          <DialogHeader className="shrink-0 mb-6">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-[9px] mb-2">
              <Activity className="h-4 w-4" />
              Performance Signal
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic">
              {selectedPerformance?.profile?.fullName}
            </DialogTitle>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Historical Grading Records</p>
          </DialogHeader>

          <ScrollArea className="flex-1">
            <div className="space-y-4 pr-4">
              {!selectedPerformance?.submissions || selectedPerformance.submissions.length === 0 ? (
                <div className="py-20 text-center bg-white/5 rounded-3xl border border-dashed border-white/10">
                  <p className="text-[10px] font-black uppercase text-slate-600 italic">No assessment signals detected for this citizen.</p>
                </div>
              ) : (
                selectedPerformance.submissions.map((sub: any, idx: number) => (
                  <div key={idx} className="p-6 rounded-[1.5rem] bg-white/[0.03] border border-white/5 space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <h4 className="text-sm font-black uppercase italic text-white">{sub.lessonTitle}</h4>
                        <p className="text-[8px] text-slate-500 font-bold uppercase">{formatSignalDate(sub.createdAt)}</p>
                      </div>
                      <Badge className="bg-primary text-white">
                        {sub.score} / {sub.total}
                      </Badge>
                    </div>
                    <div className="space-y-3">
                      {sub.quizResults?.map((res: any, rIdx: number) => (
                        <div key={rIdx} className="p-3 rounded-lg bg-black/40 border border-white/5 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[8px] font-black text-slate-500 uppercase">Q{rIdx+1} • {res.type}</span>
                            {res.type === "MULTIPLE_CHOICE" && (
                              <div className="flex items-center gap-1">
                                {res.isCorrect ? <CheckCircle2 className="h-3 w-3 text-emerald-500" /> : <XCircle className="h-3 w-3 text-red-500" />}
                                <span className={res.isCorrect ? "text-[7px] text-emerald-500 font-black uppercase" : "text-[7px] text-red-500 font-black uppercase"}>
                                  {res.isCorrect ? "Mastered" : "Failed"}
                                </span>
                              </div>
                            )}
                          </div>
                          <p className="text-[10px] font-medium text-slate-300 italic leading-relaxed">"{res.chosenAnswer ?? 'N/A'}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* SECTION MANAGEMENT */}
      <Dialog open={isManagingSections} onOpenChange={setIsManagingSections}>
        <DialogContent className="rounded-[2rem] bg-[#0b0e14] text-white border-none p-8 max-w-[90vw]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase italic">Institute Sections</DialogTitle>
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

      {/* LESSON PROTOCOL LIST */}
      <Dialog open={isManagingLessons} onOpenChange={setIsManagingLessons}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 max-w-[95vw] h-[85vh] flex flex-col">
          <DialogHeader className="shrink-0 mb-6">
            <DialogTitle className="text-3xl font-black uppercase italic text-center tracking-tight">Protocol Roster</DialogTitle>
          </DialogHeader>
          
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
            className="w-full h-16 bg-primary text-white font-black uppercase italic tracking-widest text-xs rounded-xl shadow-2xl shrink-0 mb-6"
          >
            Dispatch New Protocol
          </Button>
          
          <ScrollArea className="flex-1">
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
                    <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Order {lesson.order}</span>
                  </div>
                  <Button variant="ghost" size="icon" className="h-10 w-10 text-white/40 hover:text-white shrink-0 rounded-full">
                    <Edit3 className="h-5 w-5" />
                  </Button>
                </div>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* EDITING FORM */}
      <Dialog open={isEditingLesson} onOpenChange={setIsEditingLesson}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 max-w-[95vw] h-[90vh] flex flex-col">
          <DialogHeader className="shrink-0 mb-4">
            <DialogTitle className="text-2xl font-black uppercase italic">{selectedLesson ? 'Synchronize Intel' : 'New Intelligence Dispatch'}</DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="flex-1">
            <form onSubmit={handleSaveLesson} className="space-y-6 pb-20">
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
                <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Protocol Title</Label>
                <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={lessonForm.title} onChange={(e) => setLessonForm({...lessonForm, title: e.target.value})} required />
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
                  <Label className="uppercase text-[10px] font-black text-primary">Assessment Assessment</Label>
                  <Button type="button" size="sm" onClick={handleAddQuizQuestion} className="h-9 bg-primary text-white text-[9px] px-4 rounded-full">Add Question</Button>
                </div>
                
                <div className="space-y-6">
                  {lessonForm.quizQuestions.map((q, qIdx) => (
                    <div key={qIdx} className="space-y-4 p-6 bg-black/40 rounded-3xl relative border border-white/5">
                      <Button type="button" size="icon" variant="ghost" className="absolute top-4 right-4 h-8 w-8 text-red-500 rounded-full" onClick={() => setLessonForm({...lessonForm, quizQuestions: lessonForm.quizQuestions.filter((_, i) => i !== qIdx)})}><X className="h-4 w-4" /></Button>
                      
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black text-slate-500 uppercase">Question Type</Label>
                          <Select onValueChange={(v: QuestionType) => updateQuizQuestion(qIdx, "type", v)} value={q.type}>
                            <SelectTrigger className="bg-white/5 border-white/10 h-10 rounded-xl text-white text-[10px]">
                              <SelectValue placeholder="Select Type" />
                            </SelectTrigger>
                            <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                              <SelectItem value="MULTIPLE_CHOICE" className="text-[10px] font-bold">MULTIPLE CHOICE</SelectItem>
                              <SelectItem value="SHORT_ANSWER" className="text-[10px] font-bold">SHORT ANSWER</SelectItem>
                              <SelectItem value="LONG_ANSWER" className="text-[10px] font-bold">LONG ANSWER</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label className="text-[10px] font-black text-slate-500 uppercase">Question {qIdx + 1}</Label>
                          <Input className="bg-white/5 border-white/10 h-11 text-xs text-white rounded-xl" value={q.question} onChange={(e) => updateQuizQuestion(qIdx, "question", e.target.value)} placeholder="Enter question text..." />
                        </div>

                        {q.type === "MULTIPLE_CHOICE" && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                            {q.options.map((opt, oIdx) => (
                              <div key={oIdx} className="flex items-center gap-3 bg-white/5 p-3 rounded-xl">
                                <input type="radio" checked={q.correctAnswer === oIdx} onChange={() => updateQuizQuestion(qIdx, "correctAnswer", oIdx)} className="h-4 w-4 accent-primary" />
                                <Input className="bg-transparent border-none h-8 text-[10px] text-white p-0" value={opt} onChange={(e) => updateQuizOption(qIdx, oIdx, e.target.value)} placeholder={`Option ${oIdx + 1}`} />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                {selectedLesson ? 'Update Protocol' : 'Deploy Protocol'}
              </Button>
            </form>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
