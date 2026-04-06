
"use client";

import React, { useState, useEffect } from "react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, where, addDoc, serverTimestamp, doc } from "firebase/firestore";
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
  Calendar,
  Loader2,
  Plus,
  ShieldCheck,
  FileText,
  Banknote,
  Users,
  Target,
  CheckCircle2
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-ZM', { style: 'currency', currency: 'ZMW' }).format(amount);
};

const formatDate = (date: any) => {
  if (!date) return "N/A";
  const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
  return d.toLocaleString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric',
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

export default function TreasuryTransparency() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [isLoggingExpense, setIsLoggingExpense] = useState(false);
  const [isLoggingIncome, setIsLoggingIncome] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [expenseForm, setExpenseForm] = useState({
    amount: "",
    category: "OPERATIONAL",
    description: "",
    project: "General Church"
  });

  const [incomeForm, setIncomeForm] = useState({
    amount: "",
    type: "OFFERING",
    userName: "Anonymous",
    note: ""
  });

  const profileRef = useMemoFirebase(() => user ? doc(firestore, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);
  const isAdmin = profile?.roleId === "Admin" || profile?.roleId === "Treasurer";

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

  const totalIncome = (incomeLogs || []).reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const totalExpenses = (expenditureLogs || []).reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);
  const balance = totalIncome - totalExpenses;

  const handleLogExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "expenditures"), {
        amount: parseFloat(expenseForm.amount),
        category: expenseForm.category,
        description: expenseForm.description,
        project: expenseForm.project,
        recordedBy: profile?.fullName || user?.displayName || "Admin",
        createdAt: serverTimestamp()
      });
      toast({ title: "Expense Recorded", description: "Transparency log updated successfully." });
      setIsLoggingExpense(false);
      setExpenseForm({ amount: "", category: "OPERATIONAL", description: "", project: "General Church" });
    } catch (e) {
      toast({ variant: "destructive", title: "Logging Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "transactions"), {
        amount: parseFloat(incomeForm.amount),
        type: incomeForm.type,
        userName: incomeForm.userName,
        note: incomeForm.note,
        status: "VERIFIED",
        currency: "ZMW",
        currencySymbol: "K",
        createdAt: serverTimestamp()
      });
      toast({ title: "Income Recorded", description: "Contribution added to the treasury." });
      setIsLoggingIncome(false);
      setIncomeForm({ amount: "", type: "OFFERING", userName: "Anonymous", note: "" });
    } catch (e) {
      toast({ variant: "destructive", title: "Logging Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  // Chart Data Preparation
  const chartData = (incomeLogs || []).slice(0, 10).reverse().map(log => ({
    name: new Date(log.createdAt?.seconds * 1000).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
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
              Growing In Faith Global Church commitment to financial transparency and accountability. 
              Review contributions, spending, and mission-aligned deployments.
            </p>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap gap-3">
              <Dialog open={isLoggingIncome} onOpenChange={setIsLoggingIncome}>
                <DialogTrigger asChild>
                  <Button className="h-12 px-6 rounded-xl bg-primary text-white font-black uppercase text-[10px] shadow-lg">
                    <Plus className="h-4 w-4 mr-2" /> Log Offering
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2.5rem] bg-white p-10 max-w-lg border-none shadow-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-black uppercase italic">Log Contribution</DialogTitle>
                    <DialogDescription>Manually record a church contribution.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleLogIncome} className="space-y-6 pt-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Amount (ZMW)</Label>
                      <Input type="number" required value={incomeForm.amount} onChange={e => setIncomeForm({...incomeForm, amount: e.target.value})} className="h-12 rounded-xl" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Category</Label>
                      <Select onValueChange={v => setIncomeForm({...incomeForm, type: v})} value={incomeForm.type}>
                        <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="OFFERING">OFFERING</SelectItem>
                          <SelectItem value="TITHE">TITHE</SelectItem>
                          <SelectItem value="SEED">SEED</SelectItem>
                          <SelectItem value="MISSIONS">MISSIONS</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Member Name (Optional)</Label>
                      <Input value={incomeForm.userName} onChange={e => setIncomeForm({...incomeForm, userName: e.target.value})} className="h-12 rounded-xl" />
                    </div>
                    <Button type="submit" disabled={submitting} className="w-full h-14 bg-primary text-white font-black uppercase rounded-full">
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "Record Income"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>

              <Dialog open={isLoggingExpense} onOpenChange={setIsLoggingExpense}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="h-12 px-6 rounded-xl border-2 font-black uppercase text-[10px]">
                    <TrendingDown className="h-4 w-4 mr-2" /> Record Expense
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2.5rem] bg-white p-10 max-w-lg border-none shadow-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-black uppercase italic">Record Expenditure</DialogTitle>
                    <DialogDescription>Maintain transparency by logging how church funds are used.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleLogExpense} className="space-y-6 pt-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Amount Spent (ZMW)</Label>
                      <Input type="number" required value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm, amount: e.target.value})} className="h-12 rounded-xl" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Purpose / Category</Label>
                      <Select onValueChange={v => setExpenseForm({...expenseForm, category: v})} value={expenseForm.category}>
                        <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="OPERATIONAL">OPERATIONAL (Rent, Utilities)</SelectItem>
                          <SelectItem value="MISSION">MISSIONS (Outreach, Hub Support)</SelectItem>
                          <SelectItem value="CHARITY">COMMUNITY SUPPORT (Charity)</SelectItem>
                          <SelectItem value="MEDIA">MEDIA & TECH (Royal Life TV)</SelectItem>
                          <SelectItem value="ADMIN">ADMINISTRATIVE</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Expenditure Details</Label>
                      <Textarea required value={expenseForm.description} onChange={e => setExpenseForm({...expenseForm, description: e.target.value})} placeholder="What was this used for?" className="rounded-xl min-h-[100px]" />
                    </div>
                    <Button type="submit" disabled={submitting} className="w-full h-14 bg-slate-900 text-white font-black uppercase rounded-full">
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "Record Expenditure"}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </div>
      </header>

      {/* SUMMARY STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-2">
        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><TrendingUp className="h-20 w-20 text-emerald-500" /></div>
          <div className="space-y-2 relative z-10">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Total Contributions</span>
            <h3 className="text-3xl font-black text-emerald-600">{formatCurrency(totalIncome)}</h3>
            <div className="flex items-center gap-1 text-[9px] font-bold text-emerald-500">
              <ArrowUpRight className="h-3 w-3" /> All-Time Inflow
            </div>
          </div>
        </Card>

        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform"><TrendingDown className="h-20 w-20 text-red-500" /></div>
          <div className="space-y-2 relative z-10">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Total Expenditures</span>
            <h3 className="text-3xl font-black text-red-600">{formatCurrency(totalExpenses)}</h3>
            <div className="flex items-center gap-1 text-[9px] font-bold text-red-500">
              <ArrowDownRight className="h-3 w-3" /> Used Funds
            </div>
          </div>
        </Card>

        <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-xl p-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform"><ShieldCheck className="h-20 w-20 text-primary" /></div>
          <div className="space-y-2 relative z-10">
            <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Treasury Balance</span>
            <h3 className="text-3xl font-black text-white">{formatCurrency(balance)}</h3>
            <div className="flex items-center gap-1 text-[9px] font-bold text-primary">
              <CheckCircle2 className="h-3 w-3" /> Net Remaining
            </div>
          </div>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8 px-2">
        <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-16 w-full md:w-fit flex">
          <TabsTrigger value="overview" className="flex-1 md:w-48 rounded-xl font-black uppercase italic text-[10px]">Financial Charts</TabsTrigger>
          <TabsTrigger value="income" className="flex-1 md:w-48 rounded-xl font-black uppercase italic text-[10px]">Contributions</TabsTrigger>
          <TabsTrigger value="expenses" className="flex-1 md:w-48 rounded-xl font-black uppercase italic text-[10px]">Expenditures</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-10 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <Card className="rounded-[3rem] border-none bg-white shadow-xl p-8 md:p-12">
              <CardHeader className="p-0 mb-10">
                <CardTitle className="text-2xl font-black uppercase italic flex items-center gap-3">
                  <TrendingUp className="h-6 w-6 text-primary" />
                  Offering Trends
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
                  Expenditure Breakdown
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
              Recent Contributions
            </h3>
            <Badge className="bg-emerald-500 text-white border-none font-black text-[10px] uppercase px-4 py-1 rounded-full">Incoming Signals</Badge>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            {incomeLoading ? (
              <div className="text-center py-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
            ) : (!incomeLogs || incomeLogs.length === 0) ? (
              <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                <p className="text-[10px] font-black uppercase text-slate-400">Contribution Log Clear</p>
              </div>
            ) : incomeLogs.map((log) => (
              <Card key={log.id} className="rounded-2xl border-none shadow-sm bg-white p-6 hover:shadow-md transition-all">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                      <ArrowUpRight className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-black uppercase italic text-sm">{log.type}</h4>
                        <Badge variant="ghost" className="text-[8px] font-black uppercase bg-slate-100">{log.method || 'Direct'}</Badge>
                      </div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">From: {log.userName || 'Steward'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black text-emerald-600">{formatCurrency(log.amount)}</p>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-end gap-1 mt-1">
                      <Clock className="h-2 w-2" /> {formatDate(log.createdAt)}
                    </p>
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
            <Badge className="bg-red-500 text-white border-none font-black text-[10px] uppercase px-4 py-1 rounded-full">Used Resources</Badge>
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
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
                        <ArrowDownRight className="h-5 w-5" />
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="font-black uppercase italic text-base leading-none">{log.category}</h4>
                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Project: {log.project || 'General'}</span>
                      </div>
                    </div>
                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 italic text-sm text-slate-600 leading-relaxed font-medium">
                      "{log.description}"
                    </div>
                  </div>
                  <div className="text-right space-y-2 shrink-0">
                    <p className="text-2xl font-black text-red-600 leading-none">{formatCurrency(log.amount)}</p>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                        <Users className="h-2 w-2" /> Authorized by {log.recordedBy}
                      </span>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                        <Clock className="h-2 w-2" /> {formatDate(log.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* CALL TO ACCOUNTABILITY */}
      <Card className="rounded-[3rem] border-none bg-primary text-white p-12 overflow-hidden relative mx-2 shadow-2xl group">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <ShieldCheck className="h-96 w-96" />
        </div>
        <div className="max-w-3xl space-y-8 relative z-10">
          <div className="space-y-4">
            <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full">Institutional Integrity</Badge>
            <h3 className="text-4xl font-black uppercase italic leading-[0.9] tracking-tighter">Transparency & Stewardship</h3>
            <p className="text-white/70 text-lg font-medium leading-relaxed italic">
              "We believe that true stewardship requires radical transparency. This portal serves as our public accountability report, ensuring every kwacha is used strategically for the expansion of the Kingdom."
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button variant="ghost" className="bg-white/10 hover:bg-white/20 text-white h-14 px-8 rounded-2xl font-black uppercase text-[10px]">
              <FileText className="h-4 w-4 mr-2" /> Download Annual Report
            </Button>
            <Button className="bg-white text-primary hover:bg-slate-50 h-14 px-10 rounded-2xl font-black uppercase text-[10px] shadow-2xl">
              Financial Integrity Policy
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
