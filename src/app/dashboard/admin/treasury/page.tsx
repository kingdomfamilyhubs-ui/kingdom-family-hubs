
"use client";

import React, { useState, useRef } from "react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, where, serverTimestamp, doc } from "firebase/firestore";
import { setDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useMemoFirebase } from "@/firebase/provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  Wallet, 
  PieChart, 
  ArrowDownRight, 
  Loader2, 
  Zap, 
  Globe, 
  MoreVertical, 
  Banknote,
  Users,
  Target,
  CheckCircle2,
  ShieldCheck,
  Star,
  Crown,
  Heart,
  User,
  AlertCircle,
  FileText,
  Edit3,
  Trash2,
  ChevronDown,
  Lock,
  ShieldAlert,
  ImageIcon,
  Camera,
  Building
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useRouter } from "next/navigation";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";
import { SmartAvatar } from "@/components/smart-avatar";
import { AutoTranslate } from "@/components/auto-translate";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];
const checkIsAdmin = (email?: string | null) => email && ADMIN_EMAILS.includes(email.toLowerCase());

const INCOME_TYPES = [
  { value: "CHURCH_TITHE", label: "CHURCH TITHE" },
  { value: "PASTOR_TITHE", label: "PASTOR'S TITHE" },
  { value: "OFFERING", label: "OFFERING" },
  { value: "SEED", label: "SEED" },
  { value: "PARTNERSHIP", label: "PARTNERSHIP" },
  { value: "MEMBERSHIP", label: "MONTHLY MEMBERSHIP" },
  { value: "MISSIONS", label: "MISSIONS / PROJECTS" },
  { value: "OTHER_CONTRIBUTION", label: "OTHER CONTRIBUTION" }
];

function ContributorPhotoPreview({ src }: { src?: string }) {
  const resolved = useResolvedMedia(src);
  if (!src) return <div className="w-full h-full bg-slate-900 flex items-center justify-center"><Camera className="h-6 w-6 text-white/20" /></div>;
  return <img src={resolved || src} className="w-full h-full object-cover" alt="Contributor" />;
}

export default function TreasuryTransparency() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const photoInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState("overview");
  const [isLoggingExpense, setIsLoggingExpense] = useState(false);
  const [isLoggingIncome, setIsLoggingIncome] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [recordToDelete, setRecordToDelete] = useState<any>(null);

  const [expenseForm, setExpenseForm] = useState({ amount: "", category: "OPERATIONAL", description: "", project: "General Church" });
  const [incomeForm, setIncomeForm] = useState({ 
    amount: "", 
    type: "OFFERING", 
    userId: "UNIVERSAL", 
    userName: "Church Service", 
    contributorPosition: "Member",
    contributorChurch: "Global Network",
    contributorPhotoURL: "",
    projectId: "NONE",
    projectTitle: "None",
    date: new Date().toISOString().split('T')[0], 
    note: "" 
  });

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);
  
  const settingsRef = useMemoFirebase(() => doc(firestore, "settings", "system"), [firestore]);
  const { data: settings } = useDoc(settingsRef);

  const isFullAdmin = checkIsAdmin(user?.email) || profile?.roleId === "High Command";
  const isTreasurer = profile?.roleId === "Treasurer" || profile?.roleId === "Admin";
  const canAccess = isFullAdmin || isTreasurer;

  const transactionsQuery = useMemoFirebase(() => query(collection(firestore, "transactions"), orderBy("createdAt", "desc")), [firestore]);
  const { data: incomeLogs, isLoading: incomeLoading } = useCollection(transactionsQuery);

  const expensesQuery = useMemoFirebase(() => query(collection(firestore, "expenditures"), orderBy("createdAt", "desc")), [firestore]);
  const { data: expenditureLogs, isLoading: expensesLoading } = useCollection(expensesQuery);

  const profilesQuery = useMemoFirebase(() => query(collection(firestore, "profiles"), orderBy("fullName", "asc")), [firestore]);
  const { data: allMembers } = useCollection(profilesQuery);

  const programsQuery = useMemoFirebase(() => query(collection(firestore, "church_programs"), orderBy("title", "asc")), [firestore]);
  const { data: programs } = useCollection(programsQuery);

  const isLocked = settings?.treasuryLocked && !isFullAdmin;

  if (!user || !canAccess) return <div className="p-20 text-center font-black uppercase text-slate-400 tracking-[0.4em]">Unauthorized Treasury Access</div>;

  if (isLocked) {
    return (
      <div className="max-w-5xl mx-auto p-4 md:p-8 flex flex-col items-center justify-center min-h-[60vh] space-y-8 animate-fade-in text-center">
        <div className="h-24 w-24 rounded-[2rem] bg-amber-600/10 border border-amber-600/20 flex items-center justify-center">
          <ShieldAlert className="h-12 w-12 text-amber-600" />
        </div>
        <div className="space-y-4 max-w-md">
          <h2 className="text-3xl font-black uppercase italic text-amber-600 leading-none">Vault Lockdown Active</h2>
          <p className="text-slate-500 font-medium italic">
            "Financial intelligence coordinates are currently under institutional lockdown. Consult High Command for authorization."
          </p>
        </div>
        <Button variant="outline" className="rounded-full h-12 px-10 border-2 uppercase font-black text-[10px]" onClick={() => router.push('/dashboard')}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  const totalChurchIncome = (incomeLogs || []).filter(l => l.type !== "PASTOR_TITHE").reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const totalExpenses = (expenditureLogs || []).reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const churchBalance = totalChurchIncome - totalExpenses;

  const handleLogIncome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;
    setSubmitting(true);

    const docId = editingRecord ? editingRecord.id : doc(collection(firestore, "transactions")).id;
    const docRef = doc(firestore, "transactions", docId);
    
    const payload = { 
      id: docId,
      amount: parseFloat(incomeForm.amount), 
      type: incomeForm.type, 
      userId: incomeForm.userId === "UNIVERSAL" ? null : incomeForm.userId,
      userName: incomeForm.userName, 
      contributorPosition: incomeForm.contributorPosition,
      contributorChurch: incomeForm.contributorChurch,
      contributorPhotoURL: incomeForm.contributorPhotoURL,
      projectId: incomeForm.projectId === "NONE" ? null : incomeForm.projectId,
      projectTitle: incomeForm.projectTitle,
      note: incomeForm.note, 
      status: "VERIFIED", 
      currency: "ZMW", 
      createdAt: new Date(incomeForm.date), 
      updatedAt: serverTimestamp(),
      recordedBy: user?.uid 
    };

    setDocumentNonBlocking(docRef, payload, { merge: true });
    
    toast({ title: editingRecord ? "Record Corrected" : "Inflow Logged" });
    setIsLoggingIncome(false);
    setEditingRecord(null);
    setIncomeForm({ 
      amount: "", 
      type: "OFFERING", 
      userId: "UNIVERSAL", 
      userName: "Church Service", 
      contributorPosition: "Member",
      contributorChurch: "Global Network",
      contributorPhotoURL: "",
      projectId: "NONE",
      projectTitle: "None",
      date: new Date().toISOString().split('T')[0], 
      note: "" 
    });
    setSubmitting(false);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingPhoto(true);
    try {
      const signalId = `contributor_photo_${Date.now()}`;
      await storeMedia(signalId, file);
      setIncomeForm(prev => ({ ...prev, contributorPhotoURL: signalId }));
      toast({ title: "Visual Signal Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Photo Upload Failed" });
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleLogExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;
    setSubmitting(true);

    const docId = editingRecord ? editingRecord.id : doc(collection(firestore, "expenditures")).id;
    const docRef = doc(firestore, "expenditures", docId);
    
    const payload = { 
      id: docId,
      amount: parseFloat(expenseForm.amount), 
      category: expenseForm.category, 
      description: expenseForm.description, 
      project: expenseForm.project, 
      recordedBy: profile?.fullName || "Admin", 
      updatedAt: serverTimestamp(),
      createdAt: editingRecord ? editingRecord.createdAt : serverTimestamp()
    };

    setDocumentNonBlocking(docRef, payload, { merge: true });

    toast({ title: editingRecord ? "Expenditure Corrected" : "Expense Logged" });
    setIsLoggingExpense(false);
    setEditingRecord(null);
    setExpenseForm({ amount: "", category: "OPERATIONAL", description: "", project: "General Church" });
    setSubmitting(false);
  };

  const handleDeleteRecord = () => {
    if (!recordToDelete || !firestore) return;
    const col = recordToDelete.source === "EXPENSE" ? "expenditures" : "transactions";
    deleteDocumentNonBlocking(doc(firestore, col, recordToDelete.id));
    toast({ title: "Record Terminated" });
    setRecordToDelete(null);
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]"><Wallet className="h-3.5 w-3.5" /> Church Treasury</div>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Financial Command</h2>
            <p className="text-muted-foreground text-xs font-medium max-w-2xl italic">"Stewardship transparency for the global grid mobilization."</p>
          </div>
          <div className="flex gap-3">
             <Button onClick={() => { setEditingRecord(null); setIsLoggingIncome(true); }} className="h-11 px-6 rounded-xl bg-primary text-white font-black uppercase text-[10px] shadow-lg">Log Inflow</Button>
             <Button variant="outline" onClick={() => { setEditingRecord(null); setIsLoggingExpense(true); }} className="h-11 px-6 rounded-xl border-2 font-black uppercase text-[10px]">Record Expense</Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-1">
        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border-t-4 border-emerald-500"><div className="space-y-1"><span className="text-[9px] font-black uppercase text-slate-400">Church Income</span><h3 className="text-3xl font-black text-emerald-600 italic">K{totalChurchIncome.toLocaleString()}</h3></div></Card>
        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border-t-4 border-red-500"><div className="space-y-1"><span className="text-[9px] font-black uppercase text-slate-400">Expenditure</span><h3 className="text-3xl font-black text-red-600 italic">K{totalExpenses.toLocaleString()}</h3></div></Card>
        <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-xl p-8 border-t-4 border-accent"><div className="space-y-1"><span className="text-[9px] font-black uppercase text-slate-500">Balance</span><h3 className="text-3xl font-black text-white italic">K{churchBalance.toLocaleString()}</h3></div></Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10 px-1">
        <TabsList className="bg-slate-100 p-1 rounded-[1.5rem] h-14 w-full flex">
          <TabsTrigger value="overview" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Analytics</TabsTrigger>
          <TabsTrigger value="income" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Inflow Logs</TabsTrigger>
          <TabsTrigger value="expenses" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Expenditure</TabsTrigger>
        </TabsList>

        <TabsContent value="income" className="space-y-4 animate-fade-in">
          {incomeLoading ? <div className="text-center py-10 opacity-30"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div> : incomeLogs?.map(log => (
            <Card key={log.id} className="rounded-2xl border-none shadow-sm bg-white p-5 hover:bg-slate-50 border border-slate-50 group">
              <div className="flex items-center justify-between gap-6">
                <div className="flex items-center gap-5 flex-1 min-w-0">
                  <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center shrink-0", log.type === 'PASTOR_TITHE' ? 'bg-purple-50 text-purple-600' : 'bg-emerald-50 text-emerald-600')}>
                    {log.contributorPhotoURL ? <SmartAvatar src={log.contributorPhotoURL} fallback={log.userName[0]} className="h-full w-full" /> : <Banknote className="h-6 w-6" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1"><h4 className="font-black uppercase italic text-sm truncate">Saint {log.userName}</h4><Badge className="text-[7px] bg-slate-100 text-slate-500 uppercase">{log.type.replace('_', ' ')}</Badge></div>
                    <div className="flex items-center gap-3 text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                       <span className="truncate">{log.contributorChurch || 'Global Network'}</span>
                       <span>•</span>
                       <span>{log.createdAt?.toDate?.()?.toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                   <p className="text-xl font-black text-emerald-600 italic">K{Number(log.amount).toLocaleString()}</p>
                   <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 rounded-full"><MoreVertical className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-[#0b0e14] text-white border-white/10 rounded-xl">
                        <DropdownMenuItem onClick={() => { 
                          setEditingRecord(log); 
                          setIncomeForm({ 
                            amount: log.amount.toString(), 
                            type: log.type, 
                            userId: log.userId || "UNIVERSAL", 
                            userName: log.userName, 
                            contributorPosition: log.contributorPosition || "Member",
                            contributorChurch: log.contributorChurch || "Global Network",
                            contributorPhotoURL: log.contributorPhotoURL || "",
                            projectId: log.projectId || "NONE",
                            projectTitle: log.projectTitle || "None",
                            date: log.createdAt?.toDate?.()?.toISOString().split('T')[0] || "", 
                            note: log.note || "" 
                          }); 
                          setIsLoggingIncome(true); 
                        }} className="text-[10px] font-black uppercase gap-2 cursor-pointer py-3"><Edit3 className="h-3.5 w-3.5 text-primary" /> Edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setRecordToDelete({...log, source: "INCOME"})} className="text-[10px] font-black uppercase gap-2 text-red-500 cursor-pointer py-3"><Trash2 className="h-3.5 w-3.5" /> Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                   </DropdownMenu>
                </div>
              </div>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4 animate-fade-in">
           {expensesLoading ? <div className="text-center py-10 opacity-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div> : expenditureLogs?.map(log => (
             <Card key={log.id} className="rounded-2xl border-none shadow-sm bg-white p-6 hover:bg-slate-50 transition-all border border-slate-50">
                <div className="flex items-start justify-between gap-6">
                   <div className="space-y-4 flex-1">
                      <div className="flex items-center gap-4">
                         <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0"><ArrowDownRight className="h-5 w-5" /></div>
                         <h4 className="font-black uppercase italic text-sm truncate">{log.category}</h4>
                      </div>
                      <p className="text-xs text-slate-500 italic leading-relaxed">"{log.description}"</p>
                   </div>
                   <div className="text-right shrink-0">
                      <p className="text-2xl font-black text-red-600 italic">K{Number(log.amount).toLocaleString()}</p>
                      <div className="flex items-center justify-end gap-2 mt-4">
                         <Button variant="ghost" onClick={() => { setEditingRecord(log); setExpenseForm({ amount: log.amount.toString(), category: log.category, description: log.description, project: log.project }); setIsLoggingExpense(true); }} className="text-slate-400 hover:text-primary"><Edit3 className="h-4 w-4" /></Button>
                         <Button variant="ghost" onClick={() => setRecordToDelete({...log, source: "EXPENSE"})} className="text-slate-400 hover:text-red-500"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                   </div>
                </div>
             </Card>
           ))}
        </TabsContent>
      </Tabs>

      <Dialog open={isLoggingIncome} onOpenChange={setIsLoggingIncome}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-3xl font-black uppercase italic">{editingRecord ? 'Correct' : 'Log'} Contribution</DialogTitle>
            <DialogDescription className="text-slate-400">Dispatch stewardship coordinates for projects and missions.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleLogIncome} className="space-y-10 pt-6">
            
            {/* 1. FINANCIAL SECTOR */}
            <section className="space-y-6">
               <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <Banknote className="h-5 w-5 text-primary" />
                  <h4 className="text-sm font-black uppercase italic">Financial Sector</h4>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase text-slate-500">Amount (ZMW)</Label>
                    <Input type="number" step="0.01" required value={incomeForm.amount} onChange={e => setIncomeForm({...incomeForm, amount: e.target.value})} className="h-14 bg-white/5 border-white/10 text-2xl font-black text-emerald-500" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase text-slate-500">Dispatch Type</Label>
                    <Select onValueChange={v => setIncomeForm({...incomeForm, type: v})} value={incomeForm.type}>
                        <SelectTrigger className="bg-white/5 border-white/10 h-14 font-black uppercase text-[10px]"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-[#0b0e14] border-white/10 text-white">{INCOME_TYPES.map(t => <SelectItem key={t.value} value={t.value} className="font-bold text-[10px] uppercase">{t.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
               </div>
               
               {/* PROJECT SELECTOR (Conditional) */}
               <div className="space-y-2">
                  <Label className="text-[9px] font-black uppercase text-slate-500">Target Project / Mission</Label>
                  <Select 
                    value={incomeForm.projectId} 
                    onValueChange={v => {
                      const proj = programs?.find(p => p.id === v);
                      setIncomeForm({...incomeForm, projectId: v, projectTitle: proj?.title || "None"});
                    }}
                  >
                     <SelectTrigger className="bg-white/5 border-white/10 h-12 text-[10px] font-black uppercase"><SelectValue /></SelectTrigger>
                     <SelectContent className="bg-[#0b0e14] text-white">
                        <SelectItem value="NONE" className="text-[10px] font-black uppercase">GENERAL FUND</SelectItem>
                        {programs?.map(p => <SelectItem key={p.id} value={p.id} className="text-[10px] font-black uppercase">{p.title}</SelectItem>)}
                     </SelectContent>
                  </Select>
               </div>
            </section>

            {/* 2. CONTRIBUTOR IDENTITY SECTOR */}
            <section className="space-y-6">
               <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <User className="h-5 w-5 text-primary" />
                  <h4 className="text-sm font-black uppercase italic">Contributor Identity</h4>
               </div>
               
               <div className="space-y-4">
                  <Label className="text-[9px] font-black uppercase text-slate-500">Identify Personnel (Grid Profile)</Label>
                  <Select value={incomeForm.userId} onValueChange={v => {
                    if (v === "UNIVERSAL") {
                      setIncomeForm({...incomeForm, userId: "UNIVERSAL", userName: "Church Service", contributorPosition: "Member", contributorChurch: "Global Network", contributorPhotoURL: ""});
                    } else {
                      const member = allMembers?.find(m => m.id === v);
                      setIncomeForm({
                        ...incomeForm, 
                        userId: v, 
                        userName: member?.fullName || "Church Service",
                        contributorPosition: member?.roleId || "Member",
                        contributorChurch: member?.hubId || "Global Network",
                        contributorPhotoURL: member?.photoURL || ""
                      });
                    }
                  }}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-12 text-white text-[10px] uppercase font-bold"><SelectValue placeholder="Identify Personnel..." /></SelectTrigger>
                    <SelectContent className="bg-[#0b0e14] border-white/10 text-white max-h-[300px]">
                      <SelectItem value="UNIVERSAL" className="font-bold text-[10px]">EXTERNAL / ANONYMOUS DONOR</SelectItem>
                      {allMembers?.map(m => <SelectItem key={m.id} value={m.id} className="font-bold text-[10px] uppercase">SAINT {m.fullName}</SelectItem>)}
                    </SelectContent>
                  </Select>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-6">
                     <div className="space-y-2">
                        <Label className="text-[9px] font-black uppercase text-slate-500">Contributor Name</Label>
                        <Input value={incomeForm.userName} onChange={e => setIncomeForm({...incomeForm, userName: e.target.value})} className="bg-white/5 border-white/10 h-11" />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[9px] font-black uppercase text-slate-500">Position / Mantle</Label>
                        <Input value={incomeForm.contributorPosition} onChange={e => setIncomeForm({...incomeForm, contributorPosition: e.target.value})} className="bg-white/5 border-white/10 h-11" placeholder="e.g. Coordinator, Partner" />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[9px] font-black uppercase text-slate-500">Hub / Church Branch</Label>
                        <Input value={incomeForm.contributorChurch} onChange={e => setIncomeForm({...incomeForm, contributorChurch: e.target.value})} className="bg-white/5 border-white/10 h-11" />
                     </div>
                  </div>
                  
                  <div className="space-y-3">
                     <Label className="text-[9px] font-black uppercase text-slate-500">Contributor Image</Label>
                     <div 
                      className="aspect-square rounded-[2rem] bg-white/5 border-2 border-dashed border-white/10 overflow-hidden relative group cursor-pointer flex items-center justify-center"
                      onClick={() => photoInputRef.current?.click()}
                     >
                        <ContributorPhotoPreview src={incomeForm.contributorPhotoURL} />
                        {isUploadingPhoto && <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                           <Camera className="h-6 w-6 text-white" />
                        </div>
                     </div>
                     <input type="file" ref={photoInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                  </div>
               </div>
            </section>

            <section className="space-y-6">
               <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <FileText className="h-5 w-5 text-primary" />
                  <h4 className="text-sm font-black uppercase italic">Administrative Metadata</h4>
               </div>
               <div className="space-y-4">
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Sync Date</Label><Input type="date" value={incomeForm.date} onChange={e => setIncomeForm({...incomeForm, date: e.target.value})} className="bg-white/5 border-white/10 h-12" /></div>
                  <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Intelligence Note (Internal)</Label><Textarea value={incomeForm.note} onChange={e => setIncomeForm({...incomeForm, note: e.target.value})} className="bg-white/5 border-white/10 min-h-[100px] text-xs" /></div>
               </div>
            </section>

            <Button type="submit" disabled={submitting || isUploadingPhoto} className="w-full h-20 bg-white text-black font-black uppercase italic text-sm rounded-full shadow-[0_0_50px_rgba(255,255,255,0.1)] transition-all active:scale-95">
              {submitting ? <Loader2 className="h-6 w-6 animate-spin mr-3" /> : <ShieldCheck className="h-6 w-6 text-primary mr-3" />}
              Authorize Record Synchronization
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isLoggingExpense} onOpenChange={setIsLoggingExpense}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
          <DialogHeader><DialogTitle className="text-3xl font-black uppercase italic">{editingRecord ? 'Correct' : 'Record'} Expense</DialogTitle></DialogHeader>
          <form onSubmit={handleLogExpense} className="space-y-6 pt-6">
            <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Amount (ZMW)</Label><Input type="number" step="0.01" required value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm, amount: e.target.value})} className="h-14 bg-white/5 border-white/10 text-xl font-black text-red-500" /></div>
            <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Category</Label>
               <Select onValueChange={v => setExpenseForm({...expenseForm, category: v})} value={expenseForm.category}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-11 uppercase font-bold text-[10px] text-white"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white border-white/10">
                    <SelectItem value="OPERATIONAL">OPERATIONAL</SelectItem>
                    <SelectItem value="MISSIONS">MISSIONS / OUTREACH</SelectItem>
                    <SelectItem value="EQUIPMENT">EQUIPMENT / HARDWARE</SelectItem>
                    <SelectItem value="WELFARE">CITIZEN WELFARE</SelectItem>
                    <SelectItem value="ADMIN">ADMINISTRATION</SelectItem>
                  </SelectContent>
               </Select>
            </div>
            <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Intelligence Brief (Description)</Label><Textarea required value={expenseForm.description} onChange={e => setExpenseForm({...expenseForm, description: e.target.value})} className="bg-white/5 border-white/10 min-h-[100px]" /></div>
            <Button type="submit" disabled={submitting} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">{submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "Deploy Funds"}</Button>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!recordToDelete} onOpenChange={() => setRecordToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6"><Trash2 className="h-8 w-8 text-red-500" /></div>
            <AlertDialogTitle className="text-xl font-black uppercase italic text-center">Terminate Financial Record?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-center pt-4 italic">
              "This action is irreversible and will permanently remove this financial coordinate from the grid."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-8 flex gap-4">
            <AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1 h-12 text-[10px] font-black uppercase text-slate-400">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteRecord} className="bg-red-600 rounded-full flex-1 h-12 text-[10px] font-black uppercase shadow-lg shadow-red-600/20">Confirm Termination</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
