"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { 
  Globe, 
  UserPlus, 
  ShieldCheck, 
  Award, 
  CheckCircle2, 
  QrCode, 
  ScanLine, 
  BookOpen, 
  Loader2, 
  Zap, 
  User, 
  MapPin, 
  Plane, 
  Home, 
  Sparkles, 
  Heart, 
  FileText, 
  AlertCircle, 
  Globe2, 
  Shield, 
  Trash2, 
  Printer, 
  ChevronLeft, 
  X, 
  Star,
  Users
} from "lucide-react";
import { useUser, useAuth, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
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
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";

/**
 * SCREEN 13 FALLBACK: VISITOR PORTAL / CERTIFICATE
 */
function InstitutionalCertificate({ visitor, onClose }: { visitor: any, onClose: () => void }) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = visitor.certifiedAt?.toDate 
    ? visitor.certifiedAt.toDate().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })
    : new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center p-4 md:p-10 animate-fade-in print:p-0 print:bg-white">
      <div className="absolute top-6 right-6 flex gap-4 print:hidden z-20">
        <Button onClick={handlePrint} className="bg-white text-black h-12 px-6 rounded-full font-black uppercase text-[10px] shadow-2xl">
          <Printer className="h-4 w-4 mr-2" /> Print Protocol
        </Button>
        <Button onClick={onClose} variant="ghost" className="text-white h-12 w-12 rounded-full bg-white/10 p-0 hover:bg-white/20 transition-all">
          <X className="h-6 w-6" />
        </Button>
      </div>

      <div 
        ref={printRef}
        className="w-full max-w-5xl aspect-[1.414/1] bg-[#1a1a1a] rounded-lg shadow-2xl relative overflow-hidden border-[12px] border-[#2a2a2a] print:rounded-none print:border-none print:shadow-none"
      >
        <div className="absolute -left-[10%] -top-[20%] w-[60%] h-[140%] bg-gradient-to-br from-[#d4af37] via-[#f9e27d] to-[#b8860b] rotate-[15deg] opacity-90 blur-[1px]" 
             style={{ clipPath: 'ellipse(50% 80% at 20% 50%)' }} />
        <div className="absolute -left-[8%] -top-[15%] w-[55%] h-[130%] bg-[#1a1a1a] rotate-[15deg]" 
             style={{ clipPath: 'ellipse(50% 80% at 20% 50%)' }} />
        <div className="absolute -left-[6%] -top-[10%] w-[50%] h-[120%] bg-gradient-to-br from-[#d4af37] via-[#f9e27d] to-[#b8860b] rotate-[15deg] opacity-40" 
             style={{ clipPath: 'ellipse(50% 80% at 20% 50%)' }} />

        <div className="absolute inset-8 border border-[#d4af37]/40 pointer-events-none" />

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-10 md:px-20 py-12 z-10">
          <div className="space-y-1 mb-8">
            <h1 className="text-4xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none italic">
              Certificate
            </h1>
            <h2 className="text-lg md:text-2xl font-bold text-[#d4af37] uppercase tracking-[0.4em] border-t border-[#d4af37]/30 pt-2">
              Of Certification
            </h2>
          </div>

          <div className="space-y-10 w-full">
            <p className="text-[#d4af37] font-black uppercase tracking-[0.3em] text-[8px] md:text-xs">
              Proudly Presented To
            </p>
            
            <h3 className="text-4xl md:text-7xl font-serif italic text-white drop-shadow-md py-4 border-b-2 border-[#d4af37]/20 max-w-2xl mx-auto truncate px-4">
              {visitor.fullName}
            </h3>

            <div className="max-w-xl mx-auto space-y-6">
              <p className="text-slate-400 text-[10px] md:text-sm leading-relaxed font-medium italic">
                In recognition of successful completion of the Institutional Orientation Protocol. 
                This citizen is now verified as a Certified Visitor for the 2026 Global Mandate cycle at 
                Growing In Faith Global Church, Lusaka Sector.
              </p>
            </div>
          </div>

          <div className="absolute bottom-8 md:bottom-16 left-8 md:left-16 right-8 md:right-16 flex items-end justify-between">
            <div className="text-right space-y-3 md:space-y-4">
              <div className="space-y-1">
                <div className="w-32 md:w-48 h-px bg-[#d4af37]/40 mb-2 ml-auto" />
                <p className="text-[#d4af37] font-black uppercase text-[6px] md:text-[8px] tracking-widest">Authorized Signature</p>
                <p className="text-white font-black italic text-[8px] md:text-[10px] uppercase">High Command • GIFGC</p>
              </div>
              <div className="space-y-1">
                <p className="text-slate-500 font-bold uppercase text-[6px] tracking-widest truncate max-w-[120px]">ID: {visitor.id}</p>
                <p className="text-slate-500 font-bold uppercase text-[6px] tracking-widest">Date: {formattedDate}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.02] pointer-events-none">
          <Shield className="h-[300px] md:h-[600px] w-[300px] md:w-[600px] text-white" />
        </div>
      </div>
    </div>
  );
}

export default function VisitorPortal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [showCertificate, setShowCertificate] = useState(false);
  
  const appQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "visitor_applications"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: apps, isLoading: appsLoading } = useCollection(appQuery);
  const activeApp = apps?.[0];

  if (appsLoading) return <div className="p-32 text-center opacity-20"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;

  return (
    <div className="max-w-xl mx-auto space-y-10 animate-fade-in pb-24 px-4">
      <header className="flex items-center justify-between">
        <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard')} className="rounded-full">
          <ChevronLeft className="h-6 w-6 text-slate-400" />
        </Button>
        <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center p-1">
               <Users className="h-full w-auto text-primary" />
            </div>
            <span className="font-headline text-sm font-black uppercase italic text-slate-900">Visitor Portal</span>
        </div>
        <div className="h-8 w-8 opacity-0" />
      </header>

      {!activeApp ? (
        <div className="flex flex-col items-center justify-center py-40 gap-8 text-center">
           <div className="h-24 w-24 rounded-[3rem] bg-slate-50 flex items-center justify-center border-2 border-dashed border-slate-200">
             <UserPlus className="h-10 w-10 text-slate-200" />
           </div>
           <div className="space-y-2">
             <h3 className="text-2xl font-black uppercase italic">Orientation Required</h3>
             <p className="text-slate-500 italic text-sm">"Register your visit to establish your citizenship coordinates."</p>
           </div>
           <Button onClick={() => router.push('/dashboard/visitor-centre/register')} className="h-16 px-12 bg-[#0047ab] text-white rounded-2xl font-black uppercase italic text-xs shadow-xl">
             Start Registration
           </Button>
        </div>
      ) : activeApp.status === 'CERTIFIED' ? (
        <div className="flex flex-col items-center gap-10 pt-10">
           <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 shadow-2xl text-center space-y-8 w-full">
              <Badge className="bg-emerald-500 text-white border-none font-black text-[8px] uppercase tracking-widest px-4 py-1.5 rounded-full animate-pulse">CERTIFIED CITIZEN</Badge>
              <div className="p-6 bg-white rounded-[2.5rem] shadow-xl inline-block mx-auto"><QrCode className="h-32 w-32 text-black" strokeWidth={1.5} /></div>
              <h3 className="text-3xl font-black uppercase italic">{activeApp.fullName}</h3>
              <Button onClick={() => setShowCertificate(true)} className="w-full h-14 bg-white text-black font-black uppercase italic text-[10px] rounded-2xl shadow-xl">
                <FileText className="h-4 w-4 mr-2" /> View Certificate
              </Button>
           </Card>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-40 gap-8 text-center">
           <div className="h-24 w-24 rounded-full bg-blue-50 flex items-center justify-center">
             <Zap className="h-10 w-10 text-blue-500 animate-pulse" />
           </div>
           <div className="space-y-2">
             <h3 className="text-2xl font-black uppercase italic">Vetting In Progress</h3>
             <p className="text-slate-500 italic text-sm">"Your visitor dossier is currently being vetted by High Command."</p>
           </div>
           <Badge variant="outline" className="border-blue-200 text-blue-600 font-black uppercase text-[10px] px-6 py-2 rounded-full">{activeApp.status}</Badge>
        </div>
      )}

      {activeApp && showCertificate && <InstitutionalCertificate visitor={activeApp} onClose={() => setShowCertificate(false)} />}
      
      <AlertDialog>
        <AlertDialogTrigger asChild>
           <div className="hidden">Trigger</div>
        </AlertDialogTrigger>
        <AlertDialogContent>
           <AlertDialogHeader>
              <AlertDialogTitle>Back to Dashboard</AlertDialogTitle>
              <AlertDialogDescription>Return to the main dashboard.</AlertDialogDescription>
           </AlertDialogHeader>
           <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => router.push('/dashboard')}>Back to Dashboard</AlertDialogAction>
           </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
