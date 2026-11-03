"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  BarChart3, 
  TrendingUp, 
  Users, 
  Zap, 
  Download,
  Calendar,
  Activity
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useTranslation } from "@/context/LanguageContext";

const MOCK_GROWTH = [
  { month: 'Jan', members: 45 },
  { month: 'Feb', members: 52 },
  { month: 'Mar', members: 61 },
  { month: 'Apr', members: 75 },
  { month: 'May', members: 89 },
  { month: 'Jun', members: 112 },
];

const MOCK_STATUS = [
  { name: 'Active', value: 85, color: '#ff7a00' },
  { name: 'New', value: 15, color: '#10b981' },
  { name: 'Inactive', value: 12, color: '#64748b' },
];

export default function AdultMinistryReports() {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 mb-4" onClick={() => router.push('/dashboard/ministries/adult')}>
              <ChevronLeft className="h-4 w-4 mr-2" /> Back
            </Button>
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <BarChart3 className="h-5 w-5" />
              Intelligence Briefing
            </div>
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Sector Analytics</h2>
          </div>
          <Button variant="outline" className="h-12 px-6 rounded-xl border-2 font-black uppercase text-[10px] gap-2">
            <Download className="h-4 w-4" /> Export Protocol
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-1">
        <Card className="lg:col-span-8 rounded-[3rem] border-none bg-white shadow-xl p-8 border border-slate-50">
          <div className="space-y-10">
             <div className="flex items-center justify-between">
                <div className="space-y-1">
                   <h3 className="text-xl font-black uppercase italic">Membership Momentum</h3>
                   <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Active Citizen Enrollment</p>
                </div>
                <TrendingUp className="h-6 w-6 text-primary" />
             </div>
             <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={MOCK_GROWTH}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold', fill: '#94a3b8'}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold', fill: '#94a3b8'}} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                        itemStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase' }}
                      />
                      <Bar dataKey="members" fill="#ff7a00" radius={[6, 6, 0, 0]} />
                   </BarChart>
                </ResponsiveContainer>
             </div>
          </div>
        </Card>

        <div className="lg:col-span-4 space-y-8">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-8 border border-slate-50">
             <div className="space-y-8">
                <div className="space-y-1">
                   <h3 className="text-lg font-black uppercase italic">Citizen Status</h3>
                   <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Distribution</p>
                </div>
                <div className="h-[200px] w-full">
                   <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                         <Pie data={MOCK_STATUS} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                            {MOCK_STATUS.map((entry, index) => (
                               <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                         </Pie>
                         <Tooltip />
                      </PieChart>
                   </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                   {MOCK_STATUS.map(s => (
                     <div key={s.name} className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                        <div className="flex items-center gap-2">
                           <div className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                           <span className="text-slate-500">{s.name}</span>
                        </div>
                        <span className="text-slate-900">{s.value}%</span>
                     </div>
                   ))}
                </div>
             </div>
          </Card>

          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-8 space-y-6 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-5"><Zap className="h-24 w-24 text-primary" /></div>
             <div className="space-y-2 relative z-10">
                <span className="text-[8px] font-black text-primary uppercase tracking-[0.4em]">Sector Health</span>
                <h4 className="text-xl font-black uppercase italic leading-none">Status: OPTIMAL</h4>
             </div>
             <div className="pt-6 border-t border-white/5 flex items-center gap-3">
                <Activity className="h-4 w-4 text-emerald-500" />
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Signal Integrity Secured</span>
             </div>
          </Card>
        </div>
      </div>
    </div>
  );
}