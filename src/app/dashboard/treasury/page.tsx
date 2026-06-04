"use client";

import React, { useState, useEffect } from "react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, where, addDoc, serverTimestamp, doc, updateDoc, deleteDoc } from "firebase/firestore";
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
  Trash2
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";
import { useToast } from "@/hooks/use-toast";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

const INCOME_TYPES = [
  { value: "MEMBERSHIP", label: "MONTHLY MEMBERSHIP" },
  { value: "OFFERING", label: "OFFERING" },
  { value: "CHURCH_TITHE", label: "CHURCH TITHE" },
  { value: "PASTOR_TITHE", label: "PASTOR'S TITHE" },
  { value: "SEED", label: "SEED" },
  { value: "MISSIONS", label: "MISSIONS" },
  { value: "OTHER_CONTRIBUTION", label: "OTHER CONTRIBUTION" }
];

export default function TreasuryTransparency() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [isLoggingExpense, setIsLoggingExpense] = useState(false);
  const [isLoggingIncome, setIsLoggingIncome] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [recordToDelete, setRecordToDelete] = useState<any>(null);

  const [expenseForm, setExpenseForm] = useState({ amount: "", category: "OPERATIONAL", description: "", project: "General Church" });
  const [incomeForm, setIncomeForm] = useState({ amount: "", type: "OFFERING", userName: "Church Service", date: new Date().toISOString().split('T')[0], note: "" });

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);
  const isAdmin = ["Admin", "Treasurer", "High Command", "Coordinator"].includes(profile?.roleId || "");

  const transactionsQuery = useMemoFirebase(() => query(collection(firestore, "transactions"), orderBy("createdAt", "desc")), [firestore]);
  const { data: incomeLogs, isLoading: incomeLoading } = useCollection(transactionsQuery);

  const expensesQuery = useMemoFirebase(() => query(collection(firestore, "expenditures"), orderBy("createdAt", "desc")), [firestore]);
  const { data: expenditureLogs, isLoading: expensesLoading } = useCollection(expensesQuery);

  const totalChurchIncome = (incomeLogs || []).filter(l => l.type !== "PASTOR_TITHE").reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const totalExpenses = (expenditureLogs || []).reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const churchBalance = totalChurchIncome - totalExpenses;

  const handleLogIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSubmitting(true);
    try {
      const payload = { 
        amount: parseFloat(incomeForm.amount), 
        type: incomeForm.type, 
        userName: incomeForm.userName, 
        note: incomeForm.note, 
        status: "VERIFIED", 
        currency: "ZMW", 
        createdAt: new Date(incomeForm.date), 
        updatedAt: serverTimestamp(),
        recordedBy: user?.uid 
      };
      if (editingRecord) await updateDoc(doc(firestore, "transactions", editingRecord.id), payload);
      else await addDoc(collection(firestore, "transactions"), payload);
      toast({ title: editingRecord ? "Record Corrected" : "Inflow Logged" });
      setIsLoggingIncome(false);
      setEditingRecord(null);
    } catch (e) { toast({ variant: "destructive", title: "Operation Failed" }); } finally { setSubmitting(false); }
  };

  const handleLogExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSubmitting(true);
    try {
      const payload = { amount: parseFloat(expenseForm.amount), category: expenseForm.category, description: expenseForm.description, project: expenseForm.project, recordedBy: profile?.fullName || "Admin", updatedAt: serverTimestamp() };
      if (editingRecord) await updateDoc(doc(firestore, "expenditures", editingRecord.id), payload);
      else await addDoc(collection(firestore, "expenditures"), { ...payload, createdAt: serverTimestamp() });
      toast({ title: editingRecord ? "Expenditure Corrected" : "Expense Logged" });
      setIsLoggingExpense(false);
      setEditingRecord(null);
    } catch (e) { toast({ variant: "destructive", title: "Operation Failed" }); } finally { setSubmitting(false); }
  };

  const handleDeleteRecord = async () => {
    if (!recordToDelete) return;
    try {
      const col = recordToDelete.source === "EXPENSE" ? "expenditures" : "transactions";
      await deleteDoc(doc(firestore, col, recordToDelete.id));
      toast({ title: "Record Terminated" });
      setRecordToDelete(null);
    } catch (e) { toast({ variant: "destructive", title: "Deletion Failed" }); }
  };

  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Treasury Access</div>;

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]"><Wallet className="h-3.5 w-3.5" /> Church Treasury</div>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Financial Command</h2>
            <p className="text-muted-foreground text-xs font-medium max-w-2xl italic">"Stewardship transparency for the global grid mobilization."</p>
          </div>
          <div className="flex gap-3">
             <Button onClick={() => setIsLoggingIncome(true)} className="h-11 px-6 rounded-xl bg-primary text-white font-black uppercase text-[10px] shadow-lg">Log Inflow</Button>
             <Button variant="outline" onClick={() => setIsLoggingExpense(true)} className="h-11 px-6 rounded-xl border-2 font-black uppercase text-[10px]">Record Expense</Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-1">
        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border-t-4 border-emerald-500"><div className="space-y-1"><span className="text-[9px] font-black uppercase text-slate-400">Church Income</span><h3 className="text-3xl font-black text-emerald-600 italic">K{totalChurchIncome.toLocaleString()}</h3></div></Card>
        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border-t-4 border-red-500"><div className="space-y-1"><span className="text-[9px] font-black uppercase text-slate-400">Expenditure</span><h3 className="text-3xl font-black text-red-600 italic">K{totalExpenses.toLocaleString()}</h3></div></Card>
        <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-xl p-8 border-t-4 border-accent"><div className="space-y-1"><span className="text-[9px] font-black uppercase text-slate-500">Balance</span><h3 className="text-3xl font-black text-white italic">K{churchBalance.toLocaleString()}</h3></div></Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10 px-1">
        <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-14 w-full flex">
          <TabsTrigger value="overview" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Analytics</TabsTrigger>
          <TabsTrigger value="income" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Inflow Logs</TabsTrigger>
          <TabsTrigger value="expenses" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Expenditure</TabsTrigger>
        </TabsList>

        <TabsContent value="income" className="space-y-4 animate-fade-in">
          {incomeLogs?.map(log => (
            <Card key={log.id} className="rounded-2xl border-none shadow-sm bg-white p-5 hover:bg-slate-50 border border-slate-50 group">
              <div className="flex items-center justify-between gap-6">
                <div className="flex items-center gap-5 flex-1 min-w-0">
                  <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center shrink-0", log.type === 'PASTOR_TITHE' ? 'bg-purple-50 text-purple-600' : 'bg-emerald-50 text-emerald-600')}><Banknote className="h-6 w-6" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1"><h4 className="font-black uppercase italic text-sm truncate">{log.userName}</h4><Badge className="text-[7px] bg-slate-100 text-slate-500">{log.type}</Badge></div>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{log.createdAt?.toDate?.()?.toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                   <p className="text-xl font-black text-emerald-600 italic">K{Number(log.amount).toLocaleString()}</p>
                   <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 rounded-full"><MoreVertical className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-[#0b0e14] text-white border-white/10 rounded-xl">
                        <DropdownMenuItem onClick={() => { setEditingRecord(log); setIsLoggingIncome(true); }} className="text-[10px] font-black uppercase gap-2 cursor-pointer py-3"><Edit3 className="h-3.5 w-3.5" /> Edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setRecordToDelete({...log, source: "INCOME"})} className="text-[10px] font-black uppercase gap-2 text-red-500 cursor-pointer py-3"><Trash2 className="h-3.5 w-3.5" /> Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                   </DropdownMenu>
                </div>
              </div>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4 animate-fade-in">
           {expenditureLogs?.map(log => (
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
                         <Button variant="ghost" onClick={() => { setEditingRecord(log); setIsLoggingExpense(true); }} className="text-slate-400 hover:text-primary"><Edit3 className="h-4 w-4" /></Button>
                         <Button variant="ghost" onClick={() => setRecordToDelete({...log, source: "EXPENSE"})} className="text-slate-400 hover:text-red-500"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                   </div>
                </div>
             </Card>
           ))}
        </TabsContent>
      </Tabs>

      <Dialog open={isLoggingIncome} onOpenChange={setIsLoggingIncome}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
          <DialogHeader><DialogTitle className="text-3xl font-black uppercase italic">{editingRecord ? 'Correct' : 'Log'} Inflow</DialogTitle></DialogHeader>
          <form onSubmit={handleLogIncome} className="space-y-8 pt-6">
            <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Amount (ZMW)</Label><Input type="number" step="0.01" required value={incomeForm.amount} onChange={e => setIncomeForm({...incomeForm, amount: e.target.value})} className="h-14 bg-white/5 border-white/10 text-xl font-black" /></div>
            <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Source Name</Label><Input required value={incomeForm.userName} onChange={e => setIncomeForm({...incomeForm, userName: e.target.value})} className="bg-white/5 border-white/10 h-11" /></div>
            <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Type</Label>
               <Select onValueChange={v => setIncomeForm({...incomeForm, type: v})} value={incomeForm.type}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-11 uppercase font-bold text-[10px]"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-slate-900 text-white">{INCOME_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
               </Select>
            </div>
            <Button type="submit" disabled={submitting} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">{submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2 text-accent" />} Authorize Signal</Button>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!recordToDelete} onOpenChange={() => setRecordToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10"><AlertDialogHeader><AlertDialogTitle className="text-xl font-black uppercase italic text-center">Terminate Financial Record?</AlertDialogTitle><AlertDialogDescription className="text-slate-400 text-center pt-4 italic">This action is irreversible and will permanently remove this financial coordinate.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter className="pt-8 flex gap-4"><AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1 h-12 text-[10px] font-black uppercase">Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDeleteRecord} className="bg-red-600 rounded-full flex-1 h-12 text-[10px] font-black uppercase shadow-lg shadow-red-600/20">Confirm</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
