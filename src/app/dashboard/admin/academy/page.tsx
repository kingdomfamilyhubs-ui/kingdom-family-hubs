
"use client";

import React, { useState } from "react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, doc, setDoc, serverTimestamp, query, orderBy } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, BookOpen, Trash2, Edit2, Save, GraduationCap, Clock, Layers } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useMemoFirebase } from "@/firebase/provider";

const ADMIN_EMAIL = "kingdomfamilyhubs@gmail.com";

export default function AdminAcademyManager() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isAddingCourse, setIsAddingCourse] = useState(false);
  const [newCourse, setNewCourse] = useState({ title: "", description: "", level: "FOUNDATIONAL" });

  const coursesQuery = useMemoFirebase(() => query(collection(firestore, "courses"), orderBy("createdAt", "desc")), [firestore]);
  const { data: courses, isLoading } = useCollection(coursesQuery);

  if (user?.email !== ADMIN_EMAIL) return <div className="p-20 text-center font-black uppercase">Unauthorized Access</div>;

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
    toast({ title: "Course Established", description: "The strategic module has been deployed to the Academy." });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in">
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
              <DialogTitle className="text-3xl font-black uppercase italic italic">New Course Dispatch</DialogTitle>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {courses?.map((course) => (
          <Card key={course.id} className="group overflow-hidden border-none shadow-2xl bg-[#0b0e14] text-white rounded-[3.5rem] flex flex-col">
            <div className="aspect-video relative overflow-hidden">
              <img src={course.thumbnailUrl} className="object-cover w-full h-full opacity-60 group-hover:scale-110 transition-transform duration-700" />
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
                <Button variant="ghost" className="flex-1 bg-white/5 text-white hover:bg-white/10 rounded-2xl h-12 font-bold uppercase text-[10px] tracking-widest">
                  <Edit2 className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                <Button variant="ghost" className="flex-1 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-2xl h-12 font-bold uppercase text-[10px] tracking-widest">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Remove
                </Button>
              </div>
              <Button className="w-full h-14 bg-white text-black font-black uppercase rounded-full text-xs">Manage Lessons</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
