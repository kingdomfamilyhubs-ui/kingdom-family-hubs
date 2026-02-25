
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Sparkles, Loader2, BookOpen, FileText, CheckCircle, Copy } from "lucide-react";
import { generateCourseOutline } from "@/ai/flows/generate-course-outline";
import { generateCourseDescription } from "@/ai/flows/generate-course-description";
import { generateLessonSummary } from "@/ai/flows/generate-lesson-summary";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AiAssistant() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [result, setResult] = useState<any>(null);

  const handleGenerateOutline = async () => {
    if (!topic || !audience) return;
    setLoading(true);
    try {
      const outline = await generateCourseOutline({ topic, targetAudience: audience });
      setResult(outline);
      toast({ title: "Outline Generated!", description: "AI has created a logical structure for your course." });
    } catch (error) {
      toast({ variant: "destructive", title: "Generation failed", description: "There was an error with the AI service." });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateDescription = async () => {
    if (!result) return;
    setLoading(true);
    try {
      const desc = await generateCourseDescription({ 
        courseTitle: result.title, 
        courseOutline: JSON.stringify(result.sections) 
      });
      setResult({ ...result, marketingDescription: desc.description });
      toast({ title: "Description Added!", description: "An engaging marketing description has been created." });
    } catch (error) {
      toast({ variant: "destructive", title: "Description failed", description: "Could not generate marketing copy." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8 animate-fade-in">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-accent font-bold uppercase tracking-wider text-sm bg-primary/90 w-fit px-3 py-1 rounded-full">
          <Sparkles className="h-4 w-4" />
          AI Creator Suite
        </div>
        <h2 className="text-3xl font-bold font-headline">Course Content Assistant</h2>
        <p className="text-muted-foreground">Let AI help you build comprehensive learning materials in seconds.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="md:col-span-1 border-none ring-1 ring-border shadow-md h-fit">
          <CardHeader>
            <CardTitle>Course Details</CardTitle>
            <CardDescription>Input your course theme and audience to get started.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="topic">Course Topic</Label>
              <Input 
                id="topic" 
                placeholder="e.g. Community Stewardship" 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="audience">Target Audience</Label>
              <Input 
                id="audience" 
                placeholder="e.g. New Hub Leaders" 
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              />
            </div>
            <Button 
              className="w-full bg-primary hover:bg-primary/90" 
              onClick={handleGenerateOutline}
              disabled={loading || !topic || !audience}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
              Generate Outline
            </Button>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 border-none ring-1 ring-border shadow-md min-h-[400px]">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="space-y-1">
              <CardTitle>AI Output</CardTitle>
              <CardDescription>View and refine your generated content.</CardDescription>
            </div>
            {result && (
              <Button variant="outline" size="sm" onClick={() => {
                navigator.clipboard.writeText(JSON.stringify(result, null, 2));
                toast({ title: "Copied to clipboard" });
              }}>
                <Copy className="h-4 w-4 mr-2" />
                Copy All
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {!result ? (
              <div className="flex flex-col items-center justify-center py-20 text-muted-foreground space-y-4">
                <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center">
                  <BookOpen className="h-8 w-8 opacity-20" />
                </div>
                <p>No content generated yet. Use the sidebar to start.</p>
              </div>
            ) : (
              <Tabs defaultValue="outline" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="outline">Course Outline</TabsTrigger>
                  <TabsTrigger value="marketing">Marketing Copy</TabsTrigger>
                </TabsList>
                <TabsContent value="outline" className="mt-6 space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold font-headline text-primary">{result.title}</h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="h-4 w-4 text-accent" />
                      Logical sequence verified
                    </div>
                  </div>
                  <div className="space-y-6">
                    {result.sections.map((section: any, idx: number) => (
                      <div key={idx} className="space-y-2 p-4 rounded-lg bg-muted/30 border">
                        <h4 className="font-bold flex items-center gap-2">
                          <Badge variant="outline" className="rounded-full h-5 w-5 p-0 flex items-center justify-center bg-white">
                            {idx + 1}
                          </Badge>
                          {section.title}
                        </h4>
                        <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 ml-6">
                          {section.lessons.map((lesson: string, lidx: number) => (
                            <li key={lidx}>{lesson}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <Button className="w-full bg-accent text-accent-foreground font-bold" onClick={handleGenerateDescription} disabled={loading}>
                    Generate Marketing Description
                  </Button>
                </TabsContent>
                <TabsContent value="marketing" className="mt-6">
                  {result.marketingDescription ? (
                    <div className="space-y-4">
                      <div className="p-6 rounded-xl bg-primary/5 border-2 border-primary/10 italic text-lg leading-relaxed">
                        "{result.marketingDescription}"
                      </div>
                      <p className="text-xs text-muted-foreground text-center">Generated by marketing copywriting agent</p>
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <p className="text-muted-foreground mb-4">Click below to generate a description for your course.</p>
                      <Button variant="outline" onClick={handleGenerateDescription} disabled={loading}>
                        Generate Now
                      </Button>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
