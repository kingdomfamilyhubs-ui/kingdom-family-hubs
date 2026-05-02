"use client";

import React, { useState, useEffect } from "react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, where, addDoc, serverTimestamp, doc, updateDoc, deleteDoc, setDoc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  PieChart, 
  ArrowUpRight, 
  ArrowDownRight, 
  Clock, 
  Calendar as CalendarIcon,
  Loader2, 
  Plus,
  ShieldCheck,
  FileText,
  Banknote,
  Users,
  Target,
  CheckCircle2,
  Zap,
  Globe,
  ChevronDown,
  MoreVertical,
  Edit3,
  Trash2,
  Activity,
  Crown,
  Heart,
  User,
  AlertCircle,
  Star
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from "recharts";
import { useToast } from "@/hooks/use-toast";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger, 
  DialogDescription 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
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

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-ZM', { style: 'currency', currency: 'ZMW' }).format(amount);
};

const formatDate = (date: any) => {
  if (!date) return "N/A";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Recently";
    return d.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit', 
      minute: '2-digit' 
    });
  } catch (e) {
    return "Recently";
  }
};

const SERVICES = [
  "Sunday Gathering", "Wednesday Impartation", "Friday Warfare", 
  "Special Conference", "Hub Meeting", "Global Broadcast"
];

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
  const [isIncomeCalendarOpen, setIsIncomeCalendarOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [recordToDelete, setRecordToDelete] = useState<any>(null);

  const [expenseForm, setExpenseForm] = useState({ amount: "", category: "OPERATIONAL", description: "", project: "General Church" });
  const [incomeForm, setIncomeForm] = useState({ amount: "", type: "OFFERING", serviceName: "Sunday Gathering", isServiceTotal: true, userName: "Church Service", date: new Date(), note: "" });

  useEffect(() => {
    setIncomeForm(prev => ({ ...prev, date: new Date() }));
  }, []);

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);
  const isAdmin = ["Admin", "Treasurer", "High Command", "Coordinator"].includes(profile?.roleId || "");

  const transactionsQuery = useMemoFirebase(() => query(collection(firestore, "transactions"), orderBy("createdAt", "desc")), [firestore]);
  const { data: incomeLogs, isLoading: incomeLoading } = useCollection(transactionsQuery);

  const expensesQuery = useMemoFirebase(() => query(collection(firestore, "expenditures"), orderBy("createdAt", "desc")), [firestore]);
  const { data: expenditureLogs, isLoading: expensesLoading } = useCollection(expensesQuery);

  const churchIncomeLogs = (incomeLogs || []).filter(l => l.type !== "PASTOR_TITHE");
  const totalChurchIncome = churchIncomeLogs.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const pastorTitheTotal = (incomeLogs || []).filter(l => l.type === "PASTOR_TITHE").reduce((acc, curr) => acc + Number(curr.amount), 0);
  const totalExpenses = (expenditureLogs || []).reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const churchBalance = totalChurchIncome - totalExpenses;

  const churchTitheTotal = (incomeLogs || []).filter(l => l.type === "CHURCH_TITHE").reduce((acc, curr) => acc + Number(curr.amount), 0);
  const offeringTotal = (incomeLogs || []).filter(l => l.type === "OFFERING").reduce((acc, curr) => acc + Number(curr.amount), 0);
  const seedTotal = (incomeLogs || []).filter(l => l.type === "SEED").reduce((acc, curr) => acc + Number(curr.amount), 0);
  const membershipTotal = (incomeLogs || []).filter(l => l.type === "MEMBERSHIP").reduce((acc, curr) => acc + Number(curr.amount), 0);
  const missionsTotal = (incomeLogs || []).filter(l => l.type === "MISSIONS" || l.type === "OTHER_CONTRIBUTION").reduce((acc, curr) => acc + Number(curr.amount), 0);

  const handleLogIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSubmitting(true);
    try {
      const selectedDate = new Date(incomeForm.date);
      selectedDate.setHours(12, 0, 0, 0);
      const payload = { amount: parseFloat(incomeForm.amount), type: incomeForm.type, userName: incomeForm.isServiceTotal ? incomeForm.serviceName : (incomeForm.userName || "Individual"), isServiceTotal: incomeForm.isServiceTotal, note: incomeForm.note, status: "VERIFIED", currency: "ZMW", currencySymbol: "K", createdAt: selectedDate, updatedAt: serverTimestamp() };
      if (editingRecord) await updateDoc(doc(firestore, "transactions", editingRecord.id), payload);
      else await addDoc(collection(firestore, "transactions"), { ...payload, recordedAt: serverTimestamp(), recordedBy: user?.uid });
      toast({ title: editingRecord ? "Record Updated" : "Contribution Recorded" });
      setIsLoggingIncome(false);
      setEditingRecord(null);
    } catch (e) { toast({ variant: "destructive", title: "Operation Failed" }); } finally { setSubmitting(false); }
  };

  const handleLogExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSubmitting(true);
    try {
      const payload = { amount: parseFloat(expenseForm.amount), category: expenseForm.category, description: expenseForm.description, project: expenseForm.project, updatedAt: serverTimestamp() };
      if (editingRecord) await updateDoc(doc(firestore, "expenditures", editingRecord.id), payload);
      else await addDoc(collection(firestore, "expenditures"), { ...payload, recordedBy: profile?.fullName || user?.displayName || "Admin", createdAt: serverTimestamp() });
      toast({ title: editingRecord ? "Expense Updated" : "Expense Recorded" });
      setIsLoggingExpense(false);
      setEditingRecord(null);
    } catch (e) { toast({ variant: "destructive", title: "Operation Failed" }); } finally { setSubmitting(false); }
  };

  const handleDeleteRecord = async () => {
    if (!recordToDelete) return;
    try {
      const col = recordToDelete.type === "EXPENSE" ? "expenditures" : "transactions";
      await deleteDoc(doc(firestore, col, recordToDelete.id));
      toast({ title: "Record Terminated" });
      setRecordToDelete(null);
    } catch (e) { toast({ variant: "destructive", title: "Deletion Failed" }); }
  };

  const openEditIncome = (log: any) => {
    setEditingRecord({ ...log, source: "INCOME" });
    setIncomeForm({ amount: log.amount.toString(), type: log.type, serviceName: log.isServiceTotal ? log.userName : "Sunday Gathering", isServiceTotal: !!log.isServiceTotal, userName: !log.isServiceTotal ? log.userName : "", date: log.createdAt?.toDate ? log.createdAt.toDate() : new Date(log.createdAt), note: log.note || "" });
    setIsLoggingIncome(true);
  };

  const openEditExpense = (log: any) => {
    setEditingRecord({ ...log, source: "EXPENSE" });
    setExpenseForm({ amount: log.amount.toString(), category: log.category, description: log.description, project: log.project || "General Church" });
    setIsLoggingExpense(true);
  };

  const chartData = (incomeLogs || []).slice(0, 10).reverse().map(log => ({ name: formatDate(log.createdAt).split(',')[0], amount: log.amount }));
  const expenseCategories = (expenditureLogs || []).reduce((acc: any, curr) => { acc[curr.category] = (acc[curr.category] || 0) + curr.amount; return acc; }, {});
  const barData = Object.entries(expenseCategories).map(([name, value]) => ({ name, value }));

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]"><Wallet className="h-3.5 w-3.5" /> Church Treasury</div>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Financial Portal</h2>
            <p className="text-muted-foreground text-xs font-medium max-w-2xl italic">Audited transparency for Kingdom resource deployment.</p>
          </div>
          {isAdmin && (
            <div className="flex gap-3">
              <Button onClick={() => { setEditingRecord(null); setIsLoggingIncome(true); }} className="h-11 px-6 rounded-xl bg-primary text-white font-black uppercase text-[10px] shadow-lg">Log Income</Button>
              <Button variant="outline" onClick={() => { setEditingRecord(null); setIsLoggingExpense(true); }} className="h-11 px-6 rounded-xl border-2 font-black uppercase text-[10px]">Record Expense</Button>
            </div>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-1">
        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 relative overflow-hidden border-t-4 border-emerald-500">
          <div className="space-y-1">
            <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Church Income</span>
            <h3 className="text-3xl font-black text-emerald-600 italic">{formatCurrency(totalChurchIncome)}</h3>
          </div>
        </Card>
        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 relative overflow-hidden border-t-4 border-red-500">
          <div className="space-y-1">
            <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Total Expenses</span>
            <h3 className="text-3xl font-black text-red-600 italic">{formatCurrency(totalExpenses)}</h3>
          </div>
        </Card>
        <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-xl p-8 relative overflow-hidden border-t-4 border-accent">
          <div className="space-y-1">
            <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Available Balance</span>
            <h3 className="text-3xl font-black text-white italic">{formatCurrency(churchBalance)}</h3>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 px-1">
        {[
          { label: "Membership", value: membershipTotal, color: "text-blue-600", icon: Star },
          { label: "Church Tithes", value: churchTitheTotal, color: "text-accent", icon: Crown },
          { label: "Pastor's Tithe", value: pastorTitheTotal, color: "text-purple-500", icon: User },
          { label: "Offerings", value: offeringTotal, color: "text-blue-500", icon: Banknote },
          { label: "Seeds", value: seedTotal, color: "text-emerald-500", icon: Zap },
          { label: "Missions", value: missionsTotal, color: "text-primary", icon: Globe }
        ].map((fund) => (
          <Card key={fund.label} className="rounded-[1.5rem] border-none bg-white shadow-md p-5 flex flex-col gap-2 group hover:scale-[1.02] transition-all border border-slate-50">
            <div className="flex items-center justify-between">
              <fund.icon className={cn("h-4 w-4", fund.color)} />
              <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">{fund.label.split(' ')[0]}</span>
            </div>
            <p className="text-base font-black italic">{formatCurrency(fund.value)}</p>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10 px-1">
        <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-14 w-full flex">
          <TabsTrigger value="overview" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Analytics</TabsTrigger>
          <TabsTrigger value="income" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Inflow</TabsTrigger>
          <TabsTrigger value="expenses" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Expenditure</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border border-slate-50">
              <h3 className="text-lg font-black uppercase italic mb-8 flex items-center gap-3"><TrendingUp className="h-5 w-5 text-accent" /> Inflow Trends</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 9, fontWeight: 700, fill: '#94a3b8'}} />
                    <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                    <Area type="monotone" dataKey="amount" stroke="hsl(var(--accent))" fill="hsl(var(--accent))" fillOpacity={0.1} strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border border-slate-50">
              <h3 className="text-lg font-black uppercase italic mb-8 flex items-center gap-3"><PieChart className="h-5 w-5 text-accent" /> Allocation</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 9, fontWeight: 700, fill: '#94a3b8'}} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="hsl(var(--primary))" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="income" className="space-y-6">
          {incomeLogs?.map((log) => (
            <Card key={log.id} className="rounded-2xl border-none shadow-sm bg-white p-5 hover:shadow-md transition-all border border-slate-50">
              <div className="flex items-center justify-between gap-6">
                <div className="flex items-center gap-4 flex-1 truncate">
                  <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center shrink-0", log.type === 'PASTOR_TITHE' ? 'bg-purple-50 text-purple-600' : 'bg-emerald-50 text-emerald-600')}><Banknote className="h-5 w-5" /></div>
                  <div className="truncate flex-1">
                    <div className="flex items-center gap-2 mb-1 truncate"><h4 className="font-black uppercase italic text-xs truncate">{log.userName}</h4><Badge className="text-[7px] bg-slate-100 text-slate-500 border-none px-2">{log.type?.replace('_', ' ')}</Badge></div>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{formatDate(log.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <p className="text-lg font-black text-emerald-600 italic">K{Number(log.amount).toLocaleString()}</p>
                  {isAdmin && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 rounded-full"><MoreVertical className="h-4 w-4 text-slate-300" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-32 rounded-xl"><DropdownMenuItem onClick={() => openEditIncome(log)} className="text-[10px] font-black uppercase py-2">Edit</DropdownMenuItem><DropdownMenuItem onClick={() => setRecordToDelete({ id: log.id, type: "INCOME" })} className="text-[10px] font-black uppercase text-red-500 py-2">Delete</DropdownMenuItem></DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="expenses" className="space-y-6">
          {expenditureLogs?.map((log) => (
            <Card key={log.id} className="rounded-2xl border-none shadow-sm bg-white p-6 hover:shadow-md transition-all border border-slate-50">
              <div className="flex items-start justify-between gap-6">
                <div className="space-y-4 flex-1">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0"><ArrowDownRight className="h-5 w-5" /></div>
                    <div className="space-y-0.5"><h4 className="font-black uppercase italic text-sm leading-none">{log.category}</h4><span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">Project: {log.project}</span></div>
                  </div>
                  <p className="text-xs text-slate-500 italic leading-relaxed">"{log.description}"</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xl font-black text-red-600 italic">K{Number(log.amount).toLocaleString()}</p>
                  <p className="text-[8px] font-bold text-slate-400 uppercase mt-2">{formatDate(log.createdAt)}</p>
                  {isAdmin && <Button variant="ghost" onClick={() => openEditExpense(log)} className="text-accent font-black uppercase text-[8px] h-6 px-2 mt-2">Edit Signal</Button>}
                </div>
              </div>
            </Card>
          ))}
        </TabsContent>
      </Tabs>

      {/* LOG INCOME DIALOG */}
      <Dialog open={isLoggingIncome} onOpenChange={(v) => { setIsLoggingIncome(v); if(!v) setEditingRecord(null); }}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 max-w-lg shadow-2xl">
          <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic">{editingRecord ? 'Correct' : 'Record'} Contribution</DialogTitle></DialogHeader>
          <form onSubmit={handleLogIncome} className="space-y-6 pt-6">
            <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Amount (ZMW)</Label><Input type="number" step="0.01" required value={incomeForm.amount} onChange={e => setIncomeForm({...incomeForm, amount: e.target.value})} className="h-12 bg-white/5 border-white/10 text-lg font-black" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Date</Label><Input type="date" required className="bg-white/5 border-white/10 h-11 text-xs" value={incomeForm.date instanceof Date ? incomeForm.date.toISOString().split('T')[0] : ''} onChange={e => setIncomeForm({...incomeForm, date: new Date(e.target.value)})} /></div>
              <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Type</Label>
                <Select onValueChange={v => setIncomeForm({...incomeForm, type: v})} value={incomeForm.type}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-11 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white border-white/10">{INCOME_TYPES.map(t => <SelectItem key={t.value} value={t.value} className="text-[9px] font-black uppercase">{t.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl text-[10px]">{submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2 text-accent" />} Finalize Entry</Button>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!recordToDelete} onOpenChange={() => setRecordToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10"><AlertDialogHeader><AlertDialogTitle className="text-xl font-black uppercase italic text-center">Terminate Record?</AlertDialogTitle><AlertDialogDescription className="text-slate-400 text-center pt-4">This action cannot be reversed.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter className="pt-8 flex gap-4"><AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1">Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDeleteRecord} className="bg-red-600 rounded-full flex-1">Confirm</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </div>
  );
}