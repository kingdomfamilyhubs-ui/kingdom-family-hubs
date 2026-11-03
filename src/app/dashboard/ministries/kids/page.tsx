"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BabyIcon, Calendar, ShieldAlert, Zap, ChevronRight, UserPlus, ShieldCheck, Lock, Loader2 } from "lucide-react";
import { useTranslation } from "@/context/LanguageContext";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from "@/firebase";
import { collection, query, doc } from "firebase/firestore";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

export default function KidsMinistryDashboard() {
  const { t } = useTranslation();
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null, 
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const childrenQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "churches/global-grid/ministries/kids/children")) : null,
    [firestore]
  );
  const { data: children, isLoading } = useCollection(childrenQuery);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber) || 
                  ["High Command", "Admin", "Coordinator"].includes(profile?.roleId || "");

  const stats = [
    { label: "Children Enrolled", value: isLoading ? "..." : (children?.length || 0).toString(), icon: BabyIcon, color: "text-emerald-500" },
    { label: "Guardians Active", value: "194", icon: ShieldCheck, color: "text-blue-500" },
    { label: "Security Status", value: "SECURE", icon: Lock, color: "text-emerald-600" }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fade-in pb-20">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-emerald-600 font-black uppercase tracking-widest text-[10px]">
          <ShieldCheck className="h-4 w-4" />
          Safeguarding Command
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Kids Ministry</h2>
            <p className="text-muted-foreground text-sm font-medium italic max-w-2xl leading-relaxed italic">
              "Raising Kingdom Heroes in a secure, high-fidelity environment built on the Word."
            </p>
          </div>
          <div className="flex gap-3">
             {isAdmin && (
               <Button onClick={() => router.push('/dashboard/ministries/kids/children')} className="h-14 px-8 bg-[#0b0e14] text-white rounded-2xl font-black uppercase text-[10px] shadow-xl gap-2 hover:bg-black transition-all">
                  <UserPlus className="h-4 w-4 text-primary" />
                  Manage Children
               </Button>
             )}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-2">
        {stats.map((s) => (
          <Card key={s.label} className="rounded-[2.5rem] border-none shadow-xl bg-white p-8 group hover:scale-[1.02] transition-all border border-slate-50">
             <div className="flex items-center gap-6">
                <div className={cn("h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center shadow-inner", s.color)}>
                  <s.icon className="h-7 w-7" />
                </div>
                <div className="space-y-1">
                   <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{s.label}</span>
                   <h3 className="text-3xl font-black italic text-slate-900 leading-none">
                     {isLoading && s.label === "Children Enrolled" ? <Loader2 className="h-6 w-6 animate-spin text-slate-200" /> : s.value}
                   </h3>
                </div>
             </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-2 pt-10">
        <Card className="lg:col-span-4 rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-8 border border-slate-50">
           <h3 className="text-xl font-black uppercase italic flex items-center gap-3 text-red-600">
             <ShieldAlert className="h-6 w-6" />
             Administrative Actions
           </h3>
           <div className="grid grid-cols-1 gap-3">
              <Button 
                onClick={() => router.push('/dashboard/ministries/kids/groups')}
                variant="ghost" 
                className="h-12 rounded-xl bg-slate-50 border border-slate-100 text-[9px] font-black uppercase tracking-widest hover:bg-slate-100 text-primary"
              >
                Manage Classes
              </Button>
              <Button 
                onClick={() => router.push('/dashboard/ministries/kids/attendance')}
                variant="ghost" 
                className="h-12 rounded-xl bg-slate-50 border border-slate-100 text-[9px] font-black uppercase tracking-widest hover:bg-slate-100"
              >
                Log Attendance
              </Button>
              <Button 
                onClick={() => router.push('/dashboard/ministries/kids/reports')}
                variant="ghost" 
                className="h-12 rounded-xl bg-slate-50 border border-slate-100 text-[9px] font-black uppercase tracking-widest hover:bg-slate-100"
              >
                Generate Reports
              </Button>
              <Button 
                onClick={() => router.push('/dashboard/ministries/kids/settings')}
                variant="ghost" 
                className="h-12 rounded-xl bg-slate-50 border border-slate-100 text-[9px] font-black uppercase tracking-widest hover:bg-slate-100"
              >
                Ministry Settings
              </Button>
           </div>
        </Card>

        <Card className="lg:col-span-8 rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 space-y-8 shadow-2xl relative overflow-hidden group border-t-4 border-emerald-500">
           <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-1000"><Zap className="h-48 w-48 text-emerald-500" /></div>
           <div className="relative z-10 space-y-8">
              <div className="space-y-4">
                 <Badge className="bg-emerald-600 text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg">Checkout System</Badge>
                 <h3 className="text-3xl font-black uppercase italic leading-none">Secure Collection</h3>
                 <p className="text-slate-400 text-sm italic font-medium max-xl:max-w-xl leading-relaxed">"Verify authorized pickup identity and close active attendance sessions using the institutional collect code protocol."</p>
              </div>
              <div className="flex gap-4">
                <Button onClick={() => router.push('/dashboard/ministries/kids/check-in')} className="h-16 px-10 bg-white text-emerald-900 hover:bg-slate-100 rounded-2xl font-black uppercase italic text-xs shadow-xl transition-all">
                  Check-In
                </Button>
                <Button onClick={() => router.push('/dashboard/ministries/kids/check-out')} className="h-16 px-10 bg-emerald-600 text-white hover:bg-emerald-700 rounded-2xl font-black uppercase italic text-xs shadow-xl transition-all">
                  Check-Out
                </Button>
              </div>
           </div>
        </Card>
      </div>
    </div>
  );
}