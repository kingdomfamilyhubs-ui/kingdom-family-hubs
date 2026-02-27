"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Loader2, FileText, CheckCircle, Copy, AlertTriangle } from "lucide-react";
import { generateCourseOutline } from "@/ai/flows/generate-course-outline";
import { generateCourseDescription } from "@/ai/flows/generate-course-description";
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
    } catch (error: any) {
      console.error("AI Generation Error Signal:", error);
      // Surface the actual error message for better diagnostics
      const errorMessage = error?.message || "The AI service encountered an internal conflict.";
      toast({ 
        variant: "destructive", 
        title: "Generation failed", 
        description: `Signal Error: ${errorMessage}. Ensure GOOGLE_GENAI_API_KEY is active in your deployment.` 
      });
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
    } catch (error: any) {
      console.error("AI Description Error Signal:", error);
      const errorMessage = error?.message || "Failed to reach description agent.";
      toast({ 
        variant: "destructive", 
        title: "Description failed", 
        description: errorMessage 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAll = async () => {
    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard access blocked");
      }
      await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      toast({ title: "Copied to clipboard" });
    } catch (err) {
      toast({ variant: "destructive", title: "Clipboard Error", description: "Browser blocked clipboard. Please manually select and copy." });
    }
  };

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-white font-black uppercase tracking-widest text-[10px] bg-primary px-4 py-1.5 rounded-full w-fit">
          <Sparkles className="h-3 w-3" />
          AI Creator Suite
        </div>
        <h2 className="text-4xl font-black uppercase italic leading-tight">Intel Assistant</h2>
        <p className="text-muted-foreground text-xs font-medium">Let AI help you build comprehensive Academy materials in seconds.</p>
      </header>

      <div className="grid grid-cols-1 gap-8">
        <Card className="rounded-[2.5rem] border-none shadow-xl bg-white p-8">
          <CardHeader className="p-0 mb-6">
            <CardTitle className="text-xl font-black uppercase italic">Module Target</CardTitle>
            <CardDescription className="text-[10px] font-bold uppercase tracking-widest">Input theme and audience to dispatch agent.</CardDescription>
          </CardHeader>
          <CardContent className="p-0 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="topic" className="text-[10px] font-black uppercase tracking-widest text-slate-500">Course Topic</Label>
              <Input 
                id="topic" 
                placeholder="e.g. Community Stewardship" 
                className="h-12 rounded-xl bg-slate-50 border-none ring-1 ring-slate-100"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="audience" className="text-[10px] font-black uppercase tracking-widest text-slate-500">Target Audience</Label>
              <Input 
                id="audience" 
                placeholder="e.g. New Hub Leaders" 
                className="h-12 rounded-xl bg-slate-50 border-none ring-1 ring-slate-100"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              />
            </div>
            <Button 
              className="w-full h-14 bg-primary text-white font-black uppercase rounded-full shadow-xl" 
              onClick={handleGenerateOutline}
              disabled={loading || !topic || !audience}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
              Generate Outline
            </Button>
          </CardContent>
        </Card>

        {result && (
          <Card className="rounded-[2.5rem] border-none shadow-xl bg-[#0b0e14] text-white p-8 min-h-[400px]">
            <CardHeader className="p-0 mb-8 flex flex-row items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="text-xl font-black uppercase italic">AI Tactical Output</CardTitle>
                <CardDescription className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Review generated module structure.</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={handleCopyAll} className="h-10 w-10 p-0 rounded-xl hover:bg-white/5">
                <Copy className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs defaultValue="outline" className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-white/5 rounded-2xl p-1 h-12 mb-8">
                  <TabsTrigger value="outline" className="rounded-xl font-black uppercase text-[10px]">Outline</TabsTrigger>
                  <TabsTrigger value="marketing" className="rounded-xl font-black uppercase text-[10px]">Description</TabsTrigger>
                </TabsList>
                
                <TabsContent value="outline" className="mt-0 space-y-8 animate-fade-in">
                  <div className="space-y-2 border-l-4 border-primary pl-6">
                    <h3 className="text-2xl font-black uppercase italic leading-tight">{result.title}</h3>
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-500">
                      <CheckCircle className="h-3 w-3" />
                      Sequence Verified
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    {result.sections.map((section: any, idx: number) => (
                      <div key={idx} className="space-y-4 p-6 rounded-3xl bg-white/5 border border-white/5 group hover:border-primary/20 transition-all">
                        <h4 className="font-black flex items-center gap-3 text-sm uppercase italic">
                          <span className="h-6 w-6 rounded-lg bg-primary flex items-center justify-center text-[10px] not-italic">{idx + 1}</span>
                          {section.title}
                        </h4>
                        <ul className="space-y-2 ml-9">
                          {section.lessons.map((lesson: string, lidx: number) => (
                            <li key={lidx} className="text-xs font-medium text-slate-400 flex items-start gap-2 italic">
                              <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-700 shrink-0" />
                              {lesson}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  
                  {!result.marketingDescription && (
                    <Button className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-xl mt-4" onClick={handleGenerateDescription} disabled={loading}>
                      {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <FileText className="h-4 w-4 mr-2" />}
                      Generate Marketing Intel
                    </Button>
                  )}
                </TabsContent>

                <TabsContent value="marketing" className="mt-0 animate-fade-in">
                  {result.marketingDescription ? (
                    <div className="space-y-6">
                      <div className="p-8 rounded-[2.5rem] bg-white text-black italic text-lg leading-relaxed font-medium relative">
                        <div className="absolute top-4 left-4 opacity-10"><Sparkles className="h-12 w-12" /></div>
                        "{result.marketingDescription}"
                      </div>
                      <p className="text-[9px] font-black text-slate-500 text-center uppercase tracking-widest">Dispatched by Marketing Copywriting Agent</p>
                    </div>
                  ) : (
                    <div className="text-center py-20 space-y-6 bg-white/5 rounded-[2.5rem] border border-dashed border-white/10">
                      <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Marketing Intel Missing</p>
                      <Button variant="outline" className="rounded-full px-10 h-12 text-[10px] border-white/10 text-white hover:bg-white/5" onClick={handleGenerateDescription} disabled={loading}>
                        Establish Description Now
                      </Button>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
