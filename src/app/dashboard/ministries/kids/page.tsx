
"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BabyIcon, LayoutGrid, Calendar, ShieldAlert, Zap, ChevronRight, UserPlus, ShieldCheck, Lock } from "lucide-react";
import { useTranslation } from "@/context/LanguageContext";
import { AutoTranslate } from "@/components/auto-translate";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function KidsMinistryDashboard() {
  const { t } = useTranslation();
  const router = useRouter();

  const stats = [
    { label: "Children Enrolled", value: "312", icon: BabyIcon, color: "text-emerald-500" },
    { label: "Guardians Active", value: "194", icon: ShieldCheck, color: "text-blue-500" },
    { label: "Security Status", value: "SECURE", icon: Lock, color: "text-emerald-600" }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fade-in">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-emerald-600 font-black uppercase tracking-widest text-[10px]">
          <ShieldCheck className="h-4 w-4" />
          Safeguarding Command
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Kids Ministry</h2>
            <p className="text-muted-foreground text-sm font-medium italic max-w-2xl">"Raising Kingdom Heroes in a secure and high-fidelity environment."</p>
          </div>
          <div className="flex gap-3">
             <Button onClick={() => router.push('/dashboard/ministries/kids/check-in')} className="h-14 px-8 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black uppercase text-[10px] shadow-xl gap-2">
                <ShieldCheck className="h-4 w-4" /> Secure Check-In
             </Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-2">
        {stats.map((s) => (
          <Card key={s.label} className="rounded-[2.5rem] border-none shadow-xl bg-white p-8 group hover:scale-[1.02] transition-all">
             <div className="flex items-center gap-6">
                <div className={cn("h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center shadow-inner", s.color)}>
                  <s.icon className="h-7 w-7" />
                </div>
                <div className="space-y-1">
                   <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{s.label}</span>
                   <h3 className="text-3xl font-black italic text-slate-900 leading-none">{s.value}</h3>
                </div>
             </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-2 pt-10">
        <Card className="lg:col-span-4 rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-8 border border-slate-50">
           <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
             <ShieldAlert className="h-6 w-6 text-red-600" />
             Safeguarding
           </h3>
           <div className="space-y-6">
              <p className="text-xs text-slate-500 font-medium italic leading-relaxed">"Authorized personnel only. Access safeguarding protocols and child dossiers."</p>
              <Button variant="outline" className="w-full h-12 rounded-xl border-2 text-[9px] font-black uppercase">Enter Secure Portal</Button>
           </div>
        </Card>

        <Card className="lg:col-span-8 rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 space-y-8 shadow-2xl relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-1000"><Zap className="h-48 w-48 text-emerald-500" /></div>
           <div className="relative z-10 space-y-8">
              <div className="space-y-4">
                 <Badge className="bg-emerald-600 text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full">Checkout System</Badge>
                 <h3 className="text-3xl font-black uppercase italic leading-none">Secure Collection</h3>
                 <p className="text-slate-400 text-sm italic font-medium max-w-xl">"Verify authorized pickup identity and close active attendance sessions using the institutional collect code."</p>
              </div>
              <Button onClick={() => router.push('/dashboard/ministries/kids/check-out')} className="h-16 px-10 bg-white text-emerald-900 hover:bg-slate-100 rounded-2xl font-black uppercase italic text-xs shadow-xl transition-all">
                 Authorize Child Collection <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
           </div>
        </Card>
      </div>
    </div>
  );
}
