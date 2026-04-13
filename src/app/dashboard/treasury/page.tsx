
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
  "Sunday Gathering",
  "Wednesday Impartation",
  "Friday Warfare",
  "Special Conference",
  "Hub Meeting",
  "Global Broadcast"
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

  const [expenseForm, setExpenseForm] = useState({
    amount: "",
    category: "OPERATIONAL",
    description: "",
    project: "General Church"
  });

  const [incomeForm, setIncomeForm] = useState({
    amount: "",
    type: "OFFERING",
    serviceName: "Sunday Gathering",
    isServiceTotal: true,
    userName: "Church Service",
    date: new Date(),
    note: ""
  });

  useEffect(() => {
    setIncomeForm(prev => ({ ...prev, date: new Date() }));
  }, []);

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);
  
  const isAdmin = ["Admin", "Treasurer", "High Command", "Coordinator"].includes(profile?.roleId || "");

  const transactionsQuery = useMemoFirebase(() => 
    query(collection(firestore, "transactions"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: incomeLogs, isLoading: incomeLoading } = useCollection(transactionsQuery);

  const expensesQuery = useMemoFirebase(() => 
    query(collection(firestore, "expenditures"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: expenditureLogs, isLoading: expensesLoading } = useCollection(expensesQuery);

  // Financial Separation Logic
  // 1. Church Inflow (Everything EXCEPT Pastor's Tithe)
  const churchIncomeLogs = (incomeLogs || []).filter(l => l.type !== "PASTOR_TITHE");
  const totalChurchIncome = churchIncomeLogs.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  
  // 2. Pastor's Tithe (Isolated Fund)
  const pastorTitheTotal = (incomeLogs || []).filter(l => l.type === "PASTOR_TITHE").reduce((acc, curr) => acc + Number(curr.amount), 0);
  
  // 3. Operational Expenses
  const totalExpenses = (expenditureLogs || []).reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  
  // 4. Final Church Balance (Church Inflow - Expenses)
  const churchBalance = totalChurchIncome - totalExpenses;

  // Granular Fund Totals
  const churchTitheTotal = (incomeLogs || []).filter(l => l.type === "CHURCH_TITHE").reduce((acc, curr) => acc + Number(curr.amount), 0);
  const offeringTotal = (incomeLogs || []).filter(l => l.type === "OFFERING").reduce((acc, curr) => acc + Number(curr.amount), 0);
  const seedTotal = (incomeLogs || []).filter(l => l.type === "SEED").reduce((acc, curr) => acc + Number(curr.amount), 0);
  const membershipTotal = (incomeLogs || []).filter(l => l.type === "MEMBERSHIP").reduce((acc, curr) => acc + Number(curr.amount), 0);
  const missionsTotal = (incomeLogs || []).filter(l => l.type === "MISSIONS" || l.type === "OTHER_CONTRIBUTION").reduce((acc, curr) => acc + Number(curr.amount), 0);

  const handleLogExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSubmitting(true);
    try {
      if (editingRecord) {
        await updateDoc(doc(firestore, "expenditures", editingRecord.id), {
          amount: parseFloat(expenseForm.amount),
          category: expenseForm.category,
          description: expenseForm.description,
          project: expenseForm.project,
          updatedAt: serverTimestamp()
        });
        toast({ title: "Expense Updated" });
      } else {
        await addDoc(collection(firestore, "expenditures"), {
          amount: parseFloat(expenseForm.amount),
          category: expenseForm.category,
          description: expenseForm.description,
          project: expenseForm.project,
          recordedBy: profile?.fullName || user?.displayName || "Admin",
          createdAt: serverTimestamp()
        });
        toast({ title: "Expense Recorded" });
      }
      setIsLoggingExpense(false);
      setEditingRecord(null);
      setExpenseForm({ amount: "", category: "OPERATIONAL", description: "", project: "General Church" });
    } catch (e) {
      toast({ variant: "destructive", title: "Operation Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSubmitting(true);
    try {
      const selectedDate = new Date(incomeForm.date);
      selectedDate.setHours(12, 0, 0, 0);

      const payload = {
        amount: parseFloat(incomeForm.amount),
        type: incomeForm.type,
        userName: incomeForm.isServiceTotal ? incomeForm.serviceName : (incomeForm.userName || "Individual"),
        isServiceTotal: incomeForm.isServiceTotal,
        note: incomeForm.note,
        status: "VERIFIED",
        currency: "ZMW",
        currencySymbol: "K",
        createdAt: selectedDate,
        updatedAt: serverTimestamp()
      };

      if (editingRecord) {
        await updateDoc(doc(firestore, "transactions", editingRecord.id), payload);
        toast({ title: "Record Synchronized" });
      } else {
        await addDoc(collection(firestore, "transactions"), {
          ...payload,
          recordedAt: serverTimestamp(),
          recordedBy: user?.uid
        });
        toast({ title: "Contribution Recorded" });
      }
      
      setIsLoggingIncome(false);
      setEditingRecord(null);
      setIncomeForm({ ...incomeForm, amount: "", note: "", date: new Date() });
    } catch (e) {
      toast({ variant: "destructive", title: "Operation Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRecord = async () => {
    if (!recordToDelete) return;
    setSubmitting(true);
    try {
      const col = recordToDelete.type === "EXPENSE" ? "expenditures" : "transactions";
      await deleteDoc(doc(firestore, col, recordToDelete.id));
      toast({ title: "Record Terminated" });
      setRecordToDelete(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Deletion Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const openEditIncome = (log: any) => {
    setEditingRecord({ ...log, source: "INCOME" });
    setIncomeForm({
      amount: log.amount.toString(),
      type: log.type,
      serviceName: log.isServiceTotal ? log.userName : "Sunday Gathering",
      isServiceTotal: !!log.isServiceTotal,
      userName: !log.isServiceTotal ? log.userName : "",
      date: log.createdAt?.toDate ? log.createdAt.toDate() : new Date(log.createdAt),
      note: log.note || ""
    });
    setIsLoggingIncome(true);
  };

  const openEditExpense = (log: any) => {
    setEditingRecord({ ...log, source: "EXPENSE" });
    setExpenseForm({
      amount: log.amount.toString(),
      category: log.category,
      description: log.description,
      project: log.project || "General Church"
    });
    setIsLoggingExpense(true);
  };

  const chartData = (incomeLogs || []).slice(0, 10).reverse().map(log => ({
    name: formatDate(log.createdAt).split(',')[0],
    amount: log.amount
  }));

  const expenseCategories = (expenditureLogs || []).reduce((acc: any, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {});

  const barData = Object.entries(expenseCategories).map(([name, value]) => ({ name, value }));

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <Wallet className="h-4 w-4" />
              Church Treasury
            </div>
            <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900">Financial Portal</h2>
            <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">
              Audited accountability for church contributions and strategic expenditure deployment.
            </p>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => { setEditingRecord(null); setIsLoggingIncome(true); }} className="h-12 px-6 rounded-xl bg-primary text-white font-black uppercase text-[10px] shadow-lg">
                <Plus className="h-4 w-4 mr-2" /> Log Income
              </Button>
              <Button variant="outline" onClick={() => { setEditingRecord(null); setIsLoggingExpense(true); }} className="h-12 px-6 rounded-xl border-2 font-black uppercase text-[10px] border-slate-200">
                <TrendingDown className="h-4 w-4 mr-2" /> Record Expense
              </Button>
            </div>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-2">
        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><TrendingUp className="h-20 w-20 text-emerald-500" /></div>
          <div className="space-y-2 relative z-10">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Church Income</span>
            <h3 className="text-3xl font-black text-emerald-600">{formatCurrency(totalChurchIncome)}</h3>
            <div className="flex items-center gap-1 text-[9px] font-bold text-emerald-500">
              <ArrowUpRight className="h-3 w-3" /> Operational Inflow
            </div>
          </div>
        </Card>

        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><TrendingDown className="h-20 w-20 text-red-500" /></div>
          <div className="space-y-2 relative z-10">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Total Expenses</span>
            <h3 className="text-3xl font-black text-red-600">{formatCurrency(totalExpenses)}</h3>
            <div className="flex items-center gap-1 text-[9px] font-bold text-red-500">
              <ArrowDownRight className="h-3 w-3" /> Used Funds
            </div>
          </div>
        </Card>

        <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-xl p-8 relative overflow-hidden group">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 group-hover:scale-110 transition-transform"><ShieldCheck className="h-20 w-20 text-primary" /></div>
          <div className="space-y-2 relative z-10">
            <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Available Balance</span>
            <h3 className="text-3xl font-black text-white">{formatCurrency(churchBalance)}</h3>
            <div className="flex items-center gap-1 text-[9px] font-bold text-primary">
              <CheckCircle2 className="h-3 w-3" /> Church Shield Active
            </div>
          </div>
        </Card>
      </div>

      {/* FUND SEPARATION GRID */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 px-2">
        {[
          { label: "Membership", value: membershipTotal, color: "text-blue-600", icon: Star },
          { label: "Church Tithes", value: churchTitheTotal, color: "text-amber-500", icon: Crown },
          { label: "Pastor's Tithe", value: pastorTitheTotal, color: "text-purple-500", icon: User },
          { label: "Offerings", value: offeringTotal, color: "text-blue-500", icon: Banknote },
          { label: "Seeds", value: seedTotal, color: "text-emerald-500", icon: Zap },
          { label: "Missions", value: missionsTotal, color: "text-primary", icon: Globe }
        ].map((fund) => (
          <Card key={fund.label} className="rounded-[1.8rem] border-none bg-white shadow-md p-5 flex flex-col gap-2 group hover:scale-[1.05] transition-all">
            <div className="flex items-center justify-between">
              <fund.icon className={cn("h-4 w-4", fund.color)} />
              <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">{fund.label}</span>
            </div>
            <p className="text-lg font-black italic">{formatCurrency(fund.value)}</p>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8 px-2">
        <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-16 w-full flex">
          <TabsTrigger value="overview" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Analytics</TabsTrigger>
          <TabsTrigger value="income" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Contributions</TabsTrigger>
          <TabsTrigger value="expenses" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Expenditures</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-10 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <Card className="rounded-[3rem] border-none bg-white shadow-xl p-8 md:p-12">
              <CardHeader className="p-0 mb-10">
                <CardTitle className="text-2xl font-black uppercase italic flex items-center gap-3">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  Inflow Trends
                </CardTitle>
              </CardHeader>
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                      labelStyle={{ fontWeight: 900, textTransform: 'uppercase', marginBottom: '0.5rem' }}
                    />
                    <Area type="monotone" dataKey="amount" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorAmt)" strokeWidth={4} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="rounded-[3rem] border-none bg-white shadow-xl p-8 md:p-12">
              <CardHeader className="p-0 mb-10">
                <CardTitle className="text-2xl font-black uppercase italic flex items-center gap-3">
                  <PieChart className="h-6 w-6 text-primary" />
                  Expense Allocation
                </CardTitle>
              </CardHeader>
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                      {barData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? 'hsl(var(--primary))' : '#0b0e14'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="income" className="space-y-6 animate-fade-in">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
              <Banknote className="h-5 w-5 text-primary" />
              Contribution Archive
            </h3>
            <Badge className="bg-emerald-500 text-white border-none font-black text-[10px] uppercase px-4 py-1 rounded-full">Audited</Badge>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            {incomeLoading ? (
              <div className="text-center py-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
            ) : (!incomeLogs || incomeLogs.length === 0) ? (
              <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                <p className="text-[10px] font-black uppercase text-slate-400">Contribution Archive Clear</p>
              </div>
            ) : incomeLogs.map((log) => (
              <Card key={log.id} className="rounded-2xl border-none shadow-sm bg-white p-6 hover:shadow-md transition-all">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div className={cn(
                      "h-12 w-12 rounded-xl flex items-center justify-center shrink-0",
                      log.type === 'PASTOR_TITHE' ? 'bg-purple-50 text-purple-600' : 
                      log.type === 'MEMBERSHIP' ? 'bg-blue-50 text-blue-600' :
                      log.isServiceTotal ? "bg-primary/10 text-primary" : "bg-emerald-50 text-emerald-600"
                    )}>
                      {log.type === 'PASTOR_TITHE' ? <User className="h-6 w-6" /> : log.type === 'MEMBERSHIP' ? <Star className="h-6 w-6" /> : log.isServiceTotal ? <Globe className="h-6 w-6" /> : <ArrowUpRight className="h-6 w-6" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-black uppercase italic text-sm truncate">{log.userName || 'Anonymous'}</h4>
                        <Badge variant="ghost" className="text-[8px] font-black uppercase bg-slate-100 shrink-0">
                          {log.type?.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                        {log.isServiceTotal ? 'Service Total' : 'Individual'} {log.note && `• ${log.note}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 shrink-0">
                    <div className="text-right">
                      <p className="text-xl font-black text-emerald-600">{formatCurrency(log.amount)}</p>
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-end gap-1 mt-1">
                        <Clock className="h-2.5 w-2.5" /> {formatDate(log.createdAt)}
                      </p>
                    </div>
                    {isAdmin && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-slate-100"><MoreVertical className="h-4 w-4 text-slate-400" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40 rounded-xl">
                          <DropdownMenuItem onClick={() => openEditIncome(log)} className="gap-2 font-bold text-xs"><Edit3 className="h-3.5 w-3.5" /> Edit</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setRecordToDelete({ id: log.id, type: "INCOME" })} className="gap-2 font-bold text-xs text-red-500"><Trash2 className="h-3.5 w-3.5" /> Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-6 animate-fade-in">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
              <Target className="h-5 w-5 text-primary" />
              Expenditure Reports
            </h3>
            <Badge className="bg-red-500 text-white border-none font-black text-[10px] uppercase px-4 py-1 rounded-full">Used Funds</Badge>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {expensesLoading ? (
              <div className="text-center py-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
            ) : (!expenditureLogs || expenditureLogs.length === 0) ? (
              <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                <p className="text-[10px] font-black uppercase text-slate-400">No Expenditure Reports Filed</p>
              </div>
            ) : expenditureLogs.map((log) => (
              <Card key={log.id} className="rounded-2xl border-none shadow-sm bg-white p-8 group hover:shadow-md transition-all border border-slate-50">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
                  <div className="space-y-4 flex-1">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
                          <ArrowDownRight className="h-5 w-5" />
                        </div>
                        <div className="space-y-0.5">
                          <h4 className="font-black uppercase italic text-base leading-none">{log.category}</h4>
                          <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Project: {log.project || 'General'}</span>
                        </div>
                      </div>
                      {isAdmin && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-slate-100"><MoreVertical className="h-4 w-4 text-slate-400" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40 rounded-xl">
                            <DropdownMenuItem onClick={() => openEditExpense(log)} className="gap-2 font-bold text-xs"><Edit3 className="h-3.5 w-3.5" /> Edit</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setRecordToDelete({ id: log.id, type: "EXPENSE" })} className="gap-2 font-bold text-xs text-red-500"><Trash2 className="h-3.5 w-3.5" /> Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 italic text-sm text-slate-600 leading-relaxed font-medium">
                      "{log.description}"
                    </div>
                  </div>
                  <div className="text-right space-y-2 shrink-0">
                    <p className="text-2xl font-black text-red-600 leading-none">{formatCurrency(log.amount)}</p>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                        <Users className="h-2.5 w-2.5" /> {log.recordedBy}
                      </span>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                        <Clock className="h-2.5 w-2.5" /> {formatDate(log.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* LOG INCOME DIALOG (REUSED FOR EDIT) */}
      <Dialog open={isLoggingIncome} onOpenChange={(v) => { setIsLoggingIncome(v); if(!v) setEditingRecord(null); }}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg shadow-2xl overflow-y-auto max-h-[90vh]">
          <DialogHeader>
            <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] mb-2">
              <Banknote className="h-4 w-4" /> Stewardship Log
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic">{editingRecord ? 'Edit' : 'Record'} Contribution</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleLogIncome} className="space-y-6 pt-6">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
              <Label htmlFor="service-toggle" className="text-xs font-bold uppercase italic">Service Total Entry</Label>
              <Switch id="service-toggle" checked={incomeForm.isServiceTotal} onCheckedChange={v => setIncomeForm({...incomeForm, isServiceTotal: v})} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Amount (ZMW)</Label>
              <Input type="number" step="0.01" required value={incomeForm.amount} onChange={e => setIncomeForm({...incomeForm, amount: e.target.value})} className="h-14 bg-white/5 border-white/10 text-xl font-black" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest block">Date</Label>
                <Popover open={isIncomeCalendarOpen} onOpenChange={setIsIncomeCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button variant={"outline"} className={cn("w-full justify-start text-left font-normal bg-white/5 border-white/10 h-12 rounded-xl text-white hover:bg-white/10 hover:text-white", !incomeForm.date && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {incomeForm.date ? format(incomeForm.date, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 rounded-2xl bg-white border-slate-200" align="start">
                    <Calendar mode="single" selected={incomeForm.date} onSelect={(date) => { if (date) { setIncomeForm({ ...incomeForm, date }); setIsIncomeCalendarOpen(false); } }} initialFocus className="rounded-2xl" />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Fund Category</Label>
                <Select onValueChange={v => setIncomeForm({...incomeForm, type: v})} value={incomeForm.type}>
                  <SelectTrigger className="h-12 bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white border-white/10">
                    {INCOME_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {incomeForm.isServiceTotal ? (
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Service Identification</Label>
                <Select onValueChange={v => setIncomeForm({...incomeForm, serviceName: v})} value={incomeForm.serviceName}>
                  <SelectTrigger className="h-12 bg-white/5 border-white/10"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0b0e14] text-white border-white/10">
                    {SERVICES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Member Name</Label>
                <Input value={incomeForm.userName} onChange={e => setIncomeForm({...incomeForm, userName: e.target.value})} className="h-12 bg-white/5 border-white/10" placeholder="e.g. John Doe" />
              </div>
            )}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Treasurer Notes</Label>
              <Textarea value={incomeForm.note} onChange={e => setIncomeForm({...incomeForm, note: e.target.value})} className="bg-white/5 border-white/10 min-h-[80px]" placeholder="Additional context..." />
            </div>
            <Button type="submit" disabled={submitting} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2 text-primary" />}
              {editingRecord ? 'Update Record' : 'Finalize Entry'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* LOG EXPENSE DIALOG (REUSED FOR EDIT) */}
      <Dialog open={isLoggingExpense} onOpenChange={(v) => { setIsLoggingExpense(v); if(!v) setEditingRecord(null); }}>
        <DialogContent className="rounded-[2.5rem] bg-white p-10 max-w-lg border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase italic">{editingRecord ? 'Correct' : 'Record'} Expenditure</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleLogExpense} className="space-y-6 pt-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500">Amount Spent (ZMW)</Label>
              <Input type="number" step="0.01" required value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm, amount: e.target.value})} className="h-12 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500">Category</Label>
              <Select onValueChange={(v: any) => setExpenseForm({...expenseForm, category: v})} value={expenseForm.category}>
                <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="OPERATIONAL">OPERATIONAL</SelectItem>
                  <SelectItem value="MISSION">MISSIONS</SelectItem>
                  <SelectItem value="CHARITY">CHARITY</SelectItem>
                  <SelectItem value="MEDIA">MEDIA & TECH</SelectItem>
                  <SelectItem value="ADMIN">ADMIN</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-500">Details</Label>
              <Textarea required value={expenseForm.description} onChange={e => setExpenseForm({...expenseForm, description: e.target.value})} className="rounded-xl min-h-[100px]" />
            </div>
            <Button type="submit" disabled={submitting} className="w-full h-14 bg-slate-900 text-white font-black uppercase rounded-full">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : editingRecord ? 'Sync Changes' : 'Record Expenditure'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* DELETE ALERT */}
      <AlertDialog open={!!recordToDelete} onOpenChange={(v) => !v && setRecordToDelete(null)}>
        <AlertDialogContent className="rounded-[2rem] bg-[#0b0e14] text-white border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-black uppercase italic">Terminate Record?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">Permanently remove this financial signal from the audited log. This action cannot be reversed.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-white/5 border-none rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteRecord} className="bg-red-600 rounded-full">Confirm Deletion</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card className="rounded-[3rem] border-none bg-primary text-white p-12 overflow-hidden relative mx-2 shadow-2xl group">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <ShieldCheck className="h-96 w-96" />
        </div>
        <div className="max-w-3xl space-y-8 relative z-10">
          <div className="space-y-4">
            <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full">Financial Integrity</Badge>
            <h3 className="text-4xl font-black uppercase italic leading-[0.9] tracking-tighter">Transparency Protocol</h3>
            <p className="text-white/70 text-lg font-medium leading-relaxed italic">
              "True stewardship requires radical transparency. This portal serves as our public accountability report, ensuring every kwacha is used strategically for the expansion of the Kingdom."
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
