
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, BookOpen, Clock, ChevronRight, GraduationCap } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const COURSES = [
  {
    id: 1,
    title: "Foundations of Kingdom Stewardship",
    description: "Learn the core principles of managing resources with a kingdom-focused perspective.",
    instructor: "Dr. Thomas Reed",
    duration: "6 weeks",
    level: "Beginner",
    lessons: 12,
    progress: 0,
    thumbnail: "https://picsum.photos/seed/course1/600/400"
  },
  {
    id: 2,
    title: "Community Building & Hub Leadership",
    description: "A comprehensive guide to starting and leading a successful Family Hub in your local city.",
    instructor: "Sarah Johnson",
    duration: "4 weeks",
    level: "Intermediate",
    lessons: 8,
    progress: 0,
    thumbnail: "https://picsum.photos/seed/course2/600/400"
  },
  {
    id: 3,
    title: "Advanced Theological Studies",
    description: "Deep dive into ancient scriptures and their application in modern-day community life.",
    instructor: "Prof. Michael Chen",
    duration: "10 weeks",
    level: "Advanced",
    lessons: 20,
    progress: 0,
    thumbnail: "https://picsum.photos/seed/course3/600/400"
  }
];

export default function AcademyBrowser() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCourses = COURSES.filter(course => 
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-bold uppercase tracking-wider text-sm">
            <GraduationCap className="h-5 w-5" />
            Academy
          </div>
          <h2 className="text-3xl font-bold font-headline">Course Library</h2>
          <p className="text-muted-foreground">Expand your knowledge and develop your leadership skills.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search courses..." 
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredCourses.map((course) => (
          <Card key={course.id} className="group overflow-hidden border-none ring-1 ring-border shadow-md hover:shadow-xl transition-all duration-300">
            <div className="aspect-video relative overflow-hidden">
              <img 
                src={course.thumbnail} 
                alt={course.title}
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-3 right-3">
                <Badge className="bg-primary/90 text-primary-foreground backdrop-blur-sm border-none">
                  {course.level}
                </Badge>
              </div>
            </div>
            <CardHeader className="p-6">
              <CardTitle className="line-clamp-1 group-hover:text-primary transition-colors">{course.title}</CardTitle>
              <CardDescription className="line-clamp-2 mt-2 leading-relaxed">
                {course.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-6 pb-6 pt-0 space-y-4">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  {course.duration}
                </div>
                <div className="flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4" />
                  {course.lessons} Lessons
                </div>
              </div>
              {course.progress > 0 && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span>Progress</span>
                    <span>{course.progress}%</span>
                  </div>
                  <Progress value={course.progress} className="h-1.5" />
                </div>
              )}
            </CardContent>
            <CardFooter className="p-6 pt-0 mt-auto">
              <Button className="w-full bg-primary text-primary-foreground group-hover:bg-primary/90">
                View Course
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {filteredCourses.length === 0 && (
        <div className="text-center py-20 bg-muted/30 rounded-xl border-2 border-dashed">
          <GraduationCap className="h-12 w-12 mx-auto text-muted mb-4" />
          <h3 className="text-xl font-semibold">No courses found</h3>
          <p className="text-muted-foreground mt-1">Try adjusting your search terms.</p>
        </div>
      )}
    </div>
  );
}
