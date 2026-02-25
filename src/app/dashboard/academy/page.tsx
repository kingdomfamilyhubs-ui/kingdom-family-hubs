
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, BookOpen, Clock, ChevronRight, GraduationCap, Shield, Loader2 } from "lucide-react";
import { useFirestore, useCollection, useUser } from "@/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useRouter } from "next/navigation";

export default function AcademyBrowser() {
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  // Guard query with user to prevent permission errors before auth is ready
  const coursesQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "courses"), orderBy("createdAt", "desc")) : null, 
    [firestore, user]
  );
  
  const { data: courses, isLoading } = useCollection(coursesQuery);

  const filteredCourses = (courses || []).filter(course => 
    course.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
            <GraduationCap className="h-5 w-5" />
            Strategic Training
          </div>
          <h2 className="text-5xl md:text-8xl font-black italic uppercase leading-none">The Academy</h2>
          <div className="space-y-1">
            <p className="text-muted-foreground text-lg md:text-xl font-medium max-w-2xl">Equipping citizens with the tools for spiritual oversight and community transformation.</p>
            <p className="text-primary/60 text-xs font-black uppercase tracking-widest">Visionaries: Bondservant Joseph Tryson & Prophetess Norah Tryson</p>
          </div>
        </div>
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search Modules..." 
            className="pl-14 h-16 rounded-full border-none ring-1 ring-slate-200 focus-visible:ring-primary shadow-sm text-lg"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">Scanning Academy Signal...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {filteredCourses.map((course) => (
            <Card key={course.id} className="group overflow-hidden border-none shadow-2xl bg-[#0b0e14] text-white hover:translate-y-[-8px] transition-all duration-500 rounded-[3.5rem] flex flex-col relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity z-0">
                 <Shield className="h-64 w-64" />
              </div>
              
              <div className="aspect-[4/3] relative overflow-hidden z-10">
                <img 
                  src={course.thumbnailUrl || `https://picsum.photos/seed/${course.id}/800/600`} 
                  alt={course.title}
                  className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700 opacity-80 group-hover:opacity-100"
                />
                <div className="absolute top-6 right-6">
                  <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[10px] tracking-widest uppercase rounded-full">
                    {course.level || "TIER 1"}
                  </Badge>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/20 to-transparent" />
              </div>

              <CardHeader className="p-10 pb-4 relative z-10 flex-grow-0">
                <CardTitle className="text-3xl font-black leading-none group-hover:text-primary transition-colors uppercase italic">{course.title}</CardTitle>
                <CardDescription className="line-clamp-2 mt-4 text-slate-400 font-medium text-base leading-relaxed">
                  {course.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="px-10 pb-6 space-y-6 relative z-10">
                <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    {course.duration || "6 Weeks"}
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-primary" />
                    Active Intelligence
                  </div>
                </div>
              </CardContent>

              <CardFooter className="p-10 pt-0 mt-auto relative z-10">
                <Button 
                  className="w-full h-16 bg-white text-black hover:bg-slate-100 rounded-full font-black uppercase tracking-widest text-xs shadow-xl shadow-white/5 transition-all"
                  onClick={() => router.push(`/dashboard/academy/${course.id}`)}
                >
                  Deploy Module
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && filteredCourses.length === 0 && (
        <div className="text-center py-32 bg-[#0b0e14] rounded-[4rem] border-2 border-dashed border-white/5">
          <GraduationCap className="h-20 w-20 mx-auto text-white/10 mb-6" />
          <h3 className="text-4xl font-black uppercase italic text-white/40">No Intel Found</h3>
          <p className="text-slate-500 text-lg mt-2 font-medium">Try broadening your search parameters.</p>
        </div>
      )}
    </div>
  );
}
