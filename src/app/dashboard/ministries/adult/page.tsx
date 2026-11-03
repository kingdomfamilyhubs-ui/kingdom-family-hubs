"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, LayoutGrid, Calendar, Zap, ChevronRight, UserPlus, ShieldCheck, Loader2 } from "lucide-react";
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

export default function AdultMinistryDashboard() {
  const { t } = useTranslation();
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null, 
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const membersQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "churches/global-grid/ministries/adult/members")) : null,
    [firestore]
  );
  const { data: members, isLoading } = useCollection(membersQuery);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber) || 
                  ["High Command", "Admin", "Coordinator"].includes(profile?.roleId || "");

  const stats = [
    { label: "Active Members", value: isLoading ? "..." : (members?.length || 0).toString(), icon: Users, color: "text-blue-500" },
    { label: "Growth Groups", value: "84", icon: LayoutGrid, color: "text-emerald-500" },
    { label: "Attendance (Avg)", value: "88%", icon: Zap, color: "text-amber-500" }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fade-in pb-20">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-[10px]">
          <ShieldCheck className="h-4 w-4" />
          Mantle Management
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Adult Ministry</h2>
            <p className="text-muted-foreground text-sm font-medium italic max-w-2xl italic leading-relaxed">
              "Discipling, equipping and deploying mature Kingdom representatives into their territories."
            </p>
          </div>
          {isAdmin && (
            <Button onClick={() => router.push('/dashboard/ministries/adult/members')} className="h-14 px-8 bg-[#0b0e14] text-white rounded-2xl font-black uppercase text-[10px] shadow-xl gap-2 hover:bg-black transition-all">
              <UserPlus className="h-4 w-4 text-primary" />
              Manage Members
            </Button>
          )}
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
                     {isLoading && s.label === "Active Members" ? <Loader2 className="h-6 w-6 animate-spin text-slate-200" /> : s.value}
                   </h3>
                </div>
             </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 px-2 pt-10">
        <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-8 border border-slate-50">
           <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
             <Calendar className="h-6 w-6 text-primary" />
             Upcoming Events
           </h3>
           <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between group cursor-pointer hover:bg-primary/5 transition-all">
                 <div className="space-y-1">
                    <p className="text-sm font-black uppercase italic">Leadership Intensive</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">SAT, OCT 25 • 09:00 AM</p>
                 </div>
                 <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-primary transition-all" />
              </div>
           </div>
        </Card>

        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 space-y-8 shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-8 opacity-5"><Zap className="h-48 w-48 text-primary" /></div>
           <div className="relative z-10 space-y-6">
              <h3 className="text-xl font-black uppercase italic">Administrative Actions</h3>
              <div className="grid grid-cols-2 gap-4">
                 <Button 
                   onClick={() => router.push('/dashboard/ministries/adult/groups')}
                   variant="ghost" 
                   className="h-16 rounded-2xl bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest hover:bg-white/10 text-primary"
                 >
                   Manage Groups
                 </Button>
                 <Button 
                   onClick={() => router.push('/dashboard/ministries/adult/attendance')}
                   variant="ghost" 
                   className="h-16 rounded-2xl bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest hover:bg-white/10"
                 >
                   Log Attendance
                 </Button>
                 <Button 
                   onClick={() => router.push('/dashboard/ministries/adult/reports')}
                   variant="ghost" 
                   className="h-16 rounded-2xl bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest hover:bg-white/10"
                 >
                   Generate Reports
                 </Button>
                 <Button 
                   onClick={() => router.push('/dashboard/ministries/adult/settings')}
                   variant="ghost" 
                   className="h-16 rounded-2xl bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest hover:bg-white/10"
                 >
                   Ministry Settings
                 </Button>
              </div>
           </div>
        </Card>
      </div>
    </div>
  );
}