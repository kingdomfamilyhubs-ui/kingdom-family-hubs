
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Globe, 
  MapPin, 
  UserPlus, 
  ShieldCheck, 
  Award, 
  CheckCircle2, 
  ArrowRight,
  QrCode,
  ScanLine,
  Zap,
  BookOpen,
  Loader2,
  Calendar,
  Lock,
  FileText,
  Activity,
  AlertCircle,
  Clock,
  RefreshCw
} from "lucide-react";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { doc, collection, query, where, setDoc, serverTimestamp, updateDoc, orderBy, deleteDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";

export default function VisitorPortal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  
  const [appForm, setAppForm] = useState({
    type: "LOCAL",
    visitDate: "",
    visitDay: "Sunday",
    reason: ""
  });

  const appQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "visitor_applications"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: apps, isLoading: appsLoading } = useCollection(appQuery);
  const activeApp = apps?.[0];

  const curriculumQuery = useMemoFirebase(() => 
    query(collection(firestore, "visitor_curriculum"), orderBy("order", "asc")),
    [firestore]
  );
  const { data: curriculum, isLoading: curriculumLoading } = useCollection(curriculumQuery);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    try {
      const appId = `VA-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      await setDoc(doc(firestore, "visitor_applications", appId), {
        id: appId,
        userId: user.uid,
        fullName: profile?.fullName || user.displayName || "Visitor",
        email: user.email,
        type: appForm.type,
        visitDate: appForm.visitDate,
        visitDay: appForm.visitDay,
        status: "PENDING",
        trainingProgress: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      toast({ title: "Application Dispatched", description: "Signal is now under review by High Command." });
    } catch (e) {
      toast({ variant: "destructive", title: "Protocol Breach" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetApplication = async () => {
    if (!activeApp) return;
    setSubmitting(true);
    try {
      await deleteDoc(doc(firestore, "visitor_applications", activeApp.id));
      toast({ title: "Signal Reset", description: "You may now initiate a new reapplication protocol." });
    } catch (e) {
      toast({ variant: "destructive", title: "Reset Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdvanceTraining = async () => {
    if (!activeApp || !curriculum || curriculum.length === 0) return;
    setSubmitting(true);
    try {
      const totalModules = curriculum.length;
      const stepValue = 100 / totalModules;
      const currentProgress = activeApp.trainingProgress || 0;
      
      const newProgress = Math.min(currentProgress + stepValue, 100);
      const isFinished = Math.round(newProgress) >= 100;
      
      await updateDoc(doc(firestore, "visitor_applications", activeApp.id), {
        trainingProgress: Math.round(newProgress),
        status: isFinished ? "CERTIFIED" : "TRAINING",
        certifiedAt: isFinished ? serverTimestamp() : null,
        updatedAt: serverTimestamp()
      });
      
      toast({ 
        title: isFinished ? "Protocol Mastered" : "Signal Synchronized", 
        description: isFinished ? "Certification granted." : `Training progress advanced.` 
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadCertificate = () => {
    if (!activeApp || !profile) return;
    
    const content = `
GROWING IN FAITH GLOBAL CHURCH
CERTIFIED VISITOR DOSSIER

CITIZEN NAME: ${profile.fullName || "Visitor"}
VISITOR ID: ${activeApp.id}
VISIT CATEGORY: ${activeApp.type}
VISIT DAY: ${activeApp.visitDay}
VERIFIED DATE: ${activeApp.visitDate}

This certifies that the above individual has successfully 
completed the mandatory orientation protocol and is 
authorized to enter the GIFGC global grid coordinates.

Prophetic Mandate Synchronized | Cycle 2026
    `;
    
    const blob = new Blob([content.trim()], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GIFGC-CERTIFICATE-${activeApp.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({ 
      title: "Dossier Downloaded", 
      description: "Tactical verification certificate captured." 
    });
  };

  const visitorId = activeApp?.id || "PENDING";

  if (appsLoading || curriculumLoading) return (
    <div className="p-32 text-center flex flex-col items-center gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase text-slate-400">Syncing Visitor Signal...</p>
    </div>
  );

  // Reapplication Cooldown Logic
  const getReapplyDate = () => {
    if (!activeApp?.updatedAt) return null;
    const decisionDate = activeApp.updatedAt.toDate ? activeApp.updatedAt.toDate() : new Date(activeApp.updatedAt);
    const reapplyDate = new Date(decisionDate.getTime() + 14 * 24 * 60 * 60 * 1000);
    return reapplyDate;
  };

  const canReapply = () => {
    const reDate = getReapplyDate();
    if (!reDate) return true;
    return new Date() >= reDate;
  };

  return (
    <div className="max-w-full mx-auto space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <UserPlus className="h-4 w-4" />
          Visitor Command
        </div>
        <h2 className="text-5xl md:text-7xl font-black italic uppercase leading-none text-slate-900">Visitor Portal</h2>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">
          Apply, train, and certify for your visit to Growing In Faith Global Church.
        </p>
      </header>

      {!activeApp ? (
        <section className="px-2">
          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
              <UserPlus className="h-[500px] w-[500px]" />
            </div>
            <CardHeader className="p-10 pb-4 relative z-10">
              <CardTitle className="text-3xl font-black uppercase italic leading-none">Visit Application</CardTitle>
              <CardDescription className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-2">Initialize visitor entry protocol.</CardDescription>
            </CardHeader>
            <CardContent className="p-10 pt-6 relative z-10">
              <form onSubmit={handleApply} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Visit Category</Label>
                    <Select onValueChange={(v) => setAppForm({...appForm, type: v})} defaultValue={appForm.type}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                        <SelectItem value="LOCAL">LOCAL VISITOR</SelectItem>
                        <SelectItem value="INTERNATIONAL">INTERNATIONAL VISITOR</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Visit Cycle Day</Label>
                    <Select onValueChange={(v) => setAppForm({...appForm, visitDay: v})} defaultValue={appForm.visitDay}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                        <SelectValue placeholder="Day" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                        <SelectItem value="Sunday">SUNDAY GATHERING</SelectItem>
                        <SelectItem value="Wednesday">WEDNESDAY IMPARTATION</SelectItem>
                        <SelectItem value="Friday">FRIDAY WARFARE</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500">Proposed Visit Date</Label>
                    <Input type="date" required className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={appForm.visitDate} onChange={(e) => setAppForm({...appForm, visitDate: e.target.value})} />
                  </div>
                </div>
                <Button type="submit" disabled={submitting} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                  {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Zap className="h-5 w-5 mr-2" />}
                  Mobilize Application
                </Button>
              </form>
            </CardContent>
          </Card>
        </section>
      ) : activeApp.status === "PENDING" ? (
        <section className="px-2">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-12 text-center space-y-8 animate-pulse border-2 border-dashed border-primary/20">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <ShieldCheck className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-3">
              <h3 className="text-3xl font-black uppercase italic text-slate-900">Signal Under Review</h3>
              <p className="text-slate-500 text-sm font-medium leading-relaxed italic max-w-md mx-auto">
                "Your application has been received. High Command is currently vetting your coordinates. You will be notified once the training protocol is activated."
              </p>
            </div>
            <div className="pt-4">
              <Badge className="bg-primary text-white px-6 py-2 rounded-full font-black uppercase text-[10px] tracking-widest">
                Status: Vetting In Progress
              </Badge>
            </div>
          </Card>
        </section>
      ) : activeApp.status === "DENIED" ? (
        <section className="px-2">
          <Card className="rounded-[3rem] border-none bg-red-50 shadow-xl p-12 text-center space-y-8 border border-red-100">
            <div className="h-20 w-20 rounded-full bg-red-100 flex items-center justify-center mx-auto">
              <AlertCircle className="h-10 w-10 text-red-600" />
            </div>
            <div className="space-y-3">
              <h3 className="text-3xl font-black uppercase italic text-red-900">Application Rejected</h3>
              <p className="text-red-700/70 text-sm font-medium leading-relaxed italic max-w-md mx-auto">
                "Your application to visit the GIFGC grid has been denied at this time. Per institutional policy, you may reapply after a 14-day observation period."
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-2xl border border-red-100 max-w-sm mx-auto shadow-sm">
              <div className="flex items-center justify-center gap-3 text-red-600 mb-2">
                <Clock className="h-4 w-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">Reapplication Protocol</span>
              </div>
              <p className="text-xl font-black italic text-slate-900">
                {getReapplyDate()?.toLocaleDateString() || "Analyzing..."}
              </p>
            </div>

            <Button 
              onClick={handleResetApplication}
              disabled={!canReapply() || submitting}
              className={`w-full max-w-sm h-14 rounded-full font-black uppercase text-[10px] shadow-lg ${canReapply() ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-400'}`}
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
              {canReapply() ? "Reset Application Protocol" : "Reapplication Signal Locked"}
            </Button>
          </Card>
        </section>
      ) : activeApp.status === "TRAINING" ? (
        <section className="px-2 space-y-10">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 overflow-hidden relative group">
            <div className="absolute -right-4 -top-4 opacity-5 pointer-events-none">
              <BookOpen className="h-48 w-48" />
            </div>
            <div className="relative z-10 space-y-8">
              <div className="space-y-4">
                <Badge className="bg-primary/10 text-primary border-none px-4 py-1.5 font-black text-[10px] uppercase tracking-widest rounded-full">
                  Mandatory Protocol
                </Badge>
                <h3 className="text-4xl md:text-6xl font-black uppercase italic leading-[0.85] text-slate-900">Orientation <br /> Training</h3>
                <p className="text-slate-500 text-lg font-medium max-w-xl leading-relaxed italic">
                  "First-time visitors must undergo this briefing to align with the vision and culture of the GIFGC grid."
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                  <span>Training Synchronization</span>
                  <span className="text-primary">{activeApp.trainingProgress}%</span>
                </div>
                <Progress value={activeApp.trainingProgress} className="h-3 bg-slate-100" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(!curriculum || curriculum.length === 0) ? (
                  <div className="md:col-span-2 text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <p className="text-[10px] font-black uppercase text-slate-400">Curriculum establish pending sync...</p>
                  </div>
                ) : curriculum.map((module, mIdx) => {
                  const moduleWeight = 100 / curriculum.length;
                  const isCompleted = activeApp.trainingProgress >= (mIdx + 1) * moduleWeight;
                  return (
                    <div key={module.id} className={isCompleted ? "p-6 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center gap-4" : "p-6 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-4 opacity-50"}>
                      <div className={isCompleted ? "h-10 w-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white" : "h-10 w-10 rounded-xl bg-slate-300 flex items-center justify-center text-white"}>
                        {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : <BookOpen className="h-5 w-5" />}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-black uppercase italic block truncate">{module.title}</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Module {mIdx + 1} • {isCompleted ? 'Mastered' : 'Pending'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Button 
                onClick={handleAdvanceTraining} 
                disabled={submitting || !curriculum || curriculum.length === 0 || activeApp.trainingProgress >= 100} 
                className="w-full h-16 bg-primary text-white font-black uppercase rounded-2xl shadow-xl shadow-primary/20"
              >
                {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : (activeApp.trainingProgress >= 100 ? "Finalize Certification" : "Advance Training Protocol")}
              </Button>
            </div>
          </Card>
        </section>
      ) : (
        <section className="px-2 space-y-12">
          <div className="flex flex-col items-center gap-10">
            <Card className="relative border-none bg-[#0b0e14] text-white overflow-hidden rounded-[2.5rem] shadow-2xl w-full max-w-sm">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
                <Award className="h-[400px] w-[400px]" />
              </div>
              
              <CardHeader className="p-8 pb-4 border-b border-white/5 relative z-10 flex flex-row justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[8px] font-black tracking-[0.4em] text-primary uppercase">Visitor Pass</span>
                  <CardTitle className="text-lg font-black uppercase italic leading-none text-white">Kingdom Hub</CardTitle>
                </div>
                <div className="flex flex-col items-end">
                   <Badge className="bg-emerald-500/20 text-emerald-500 border-emerald-500/20 font-black text-[7px] px-2 py-0.5 uppercase tracking-widest mb-1 flex items-center gap-1">
                     <ShieldCheck className="h-2 w-2" /> CERTIFIED
                   </Badge>
                   <span className="text-[8px] font-black text-slate-500 font-mono tracking-tighter">{visitorId}</span>
                </div>
              </CardHeader>

              <CardContent className="p-8 space-y-8 relative z-10">
                <div className="flex flex-col items-center text-center space-y-6">
                  <Avatar className="h-32 w-32 rounded-3xl ring-4 ring-white/5 shadow-2xl overflow-hidden">
                    <AvatarImage src={profile?.photoURL} className="object-cover" />
                    <AvatarFallback className="bg-primary text-white text-3xl font-black">{currentDisplayName[0]}</AvatarFallback>
                  </Avatar>

                  <div className="space-y-2">
                    <h3 className="text-2xl font-black uppercase italic text-white leading-none truncate max-w-[250px]">{currentDisplayName}</h3>
                    <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">{activeApp.type} VISITOR</p>
                  </div>

                  <div className="w-full grid grid-cols-2 gap-4 border-t border-white/5 pt-6">
                    <div className="text-left space-y-1">
                      <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest block">Cycle Day</span>
                      <p className="text-[10px] font-bold text-white uppercase">{activeApp.visitDay}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest block">Access</span>
                      <p className="text-[10px] font-bold text-emerald-400 uppercase">GRANTED</p>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/5 w-full flex flex-col items-center gap-4">
                    <div className="p-4 bg-white rounded-3xl shadow-inner">
                      <QrCode className="h-20 w-20 text-black" strokeWidth={1.5} />
                    </div>
                    <div className="flex items-center gap-2 text-[8px] font-black text-slate-500 uppercase tracking-widest animate-pulse">
                      <ScanLine className="h-2.5 w-2.5 text-primary" />
                      Protocol Active: {activeApp.visitDate}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 max-w-sm w-full text-center space-y-6">
              <div className="h-16 w-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                <Award className="h-8 w-8 text-white" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-black uppercase italic">Certified Visitor</h4>
                <p className="text-xs text-slate-500 font-medium italic">"You have successfully cleared the Orientation Protocol and are certified to visit the GIFGC global grid."</p>
              </div>
              <Button 
                variant="outline" 
                className="w-full h-12 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 gap-2"
                onClick={handleDownloadCertificate}
              >
                <FileText className="h-4 w-4" />
                Download Certificate
              </Button>
            </Card>
          </div>
        </section>
      )}
    </div>
  );
}
