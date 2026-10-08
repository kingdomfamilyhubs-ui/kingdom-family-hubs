"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  Zap, 
  MessageSquare, 
  Clock, 
  CheckCircle2, 
  Loader2, 
  History, 
  ShieldCheck, 
  Activity,
  Heart,
  Calendar
} from "lucide-react";
import { useTranslation } from "@/context/LanguageContext";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";

/**
 * Outreach Journal for Visitors
 * Displays a historical log of pastoral care contacts and scheduled check-ins.
 */
export default function VisitorFollowUpJournal() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { t } = useTranslation();

  // 1. Fetch the Visitor Record to get the VC-ID
  const visitorQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "visitors"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: visitors } = useCollection(visitorQuery);
  const visitor = visitors?.[0];

  // 2. Fetch Care Logs for this visitor
  const logsQuery = useMemoFirebase(() => 
    visitor ? query(
      collection(firestore, "followup_logs"), 
      where("visitorId", "==", visitor.id),
      orderBy("createdAt", "desc")
    ) : null,
    [firestore, visitor]
  );
  const { data: logs, isLoading: logsLoading } = useCollection(logsQuery);

  const formatDate = (date: any) => {
    if (!date) return "...";
    try {
      const d = date?.toDate ? date.toDate() : new Date(date);
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    } catch (e) { return "..."; }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 border border-slate-100" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Badge className="bg-amber-500 text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Care Signal Active</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-amber-500 font-black uppercase tracking-[0.3em] text-[10px]">
            <Zap className="h-4 w-4" />
            Outreach Journal
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Follow-Up</h2>
          <p className="text-muted-foreground text-sm font-medium italic max-w-2xl leading-relaxed">
            "Your history of spiritual care and connection within the grid. We are committed to walking with you through every stage."
          </p>
        </div>
      </header>

      <section className="px-2">
        <div className="flex items-center justify-between px-4 mb-8">
           <div className="flex items-center gap-3">
             <History className="h-6 w-6 text-primary" />
             <h3 className="text-xl font-black uppercase italic text-slate-900">Signal Log</h3>
           </div>
           <Badge variant="ghost" className="text-[9px] font-black uppercase text-slate-400">{logs?.length || 0} Points Mastered</Badge>
        </div>

        {logsLoading ? (
          <div className="py-20 text-center opacity-20"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>
        ) : (!logs || logs.length === 0) ? (
          <Card className="rounded-[3rem] border-none bg-slate-50 p-24 text-center space-y-4 border-2 border-dashed border-slate-200">
             <Activity className="h-12 w-12 mx-auto text-slate-200" />
             <p className="text-[10px] font-black uppercase text-slate-400">Awaiting Care Signal Initialization</p>
          </Card>
        ) : (
          <div className="space-y-6 relative">
            <div className="absolute left-8 top-10 bottom-10 w-0.5 bg-slate-100 hidden md:block" />
            {logs.map((log, idx) => (
              <div key={log.id} className="relative md:pl-24 animate-in fade-in slide-in-from-bottom-3">
                 <div className="absolute left-0 top-1/2 -translate-y-1/2 h-16 w-16 rounded-[1.8rem] bg-white border border-slate-100 hidden md:flex items-center justify-center shadow-md z-10">
                    <CheckCircle2 className="h-7 w-7 text-emerald-500" />
                 </div>
                 <Card className="rounded-[2.5rem] border-none shadow-md bg-white p-8 border border-slate-50 hover:shadow-lg transition-all group">
                    <CardContent className="p-0 space-y-6">
                       <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                          <div className="space-y-1">
                             <div className="flex items-center gap-3">
                                <Badge className="bg-primary/5 text-primary border-none font-black text-[7px] uppercase tracking-widest px-3 py-1 rounded-full">{log.type || 'CARE DISPATCH'}</Badge>
                                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{formatDate(log.createdAt)}</span>
                             </div>
                             <h4 className="text-xl font-black uppercase italic text-slate-900 leading-none mt-2">Briefing Synchronization</h4>
                          </div>
                          <div className="flex items-center gap-3 px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100">
                             <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center text-white font-black text-[8px] shrink-0">{log.callerName[0]}</div>
                             <span className="text-[9px] font-black uppercase text-slate-500 truncate max-w-[100px]">Lead: {log.callerName}</span>
                          </div>
                       </div>
                       <p className="text-sm text-slate-600 font-medium italic leading-relaxed border-l-4 border-amber-500/20 pl-6">
                         <AutoTranslate>{log.note}</AutoTranslate>
                       </p>
                    </CardContent>
                 </Card>
              </div>
            ))}
          </div>
        )}
      </section>

      <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-12 md:p-20 relative overflow-hidden shadow-2xl group mx-2">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
          <Zap className="h-[500px] w-[500px] text-primary" />
        </div>
        <div className="max-w-2xl space-y-10 relative z-10 text-center md:text-left">
          <div className="space-y-6">
            <Badge className="bg-primary text-white border-none px-6 py-2 font-black text-[10px] uppercase tracking-[0.4em] rounded-full">Care Mandate</Badge>
            <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Unbroken <br /> Connection</h3>
            <p className="text-slate-400 text-sm md:text-lg font-medium italic leading-relaxed">
              "We believe in one-on-one synchronization. Every follow-up record confirms that your spiritual frequency is being monitored and supported by High Command."
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
             <div className="flex items-center gap-3 bg-white/5 px-6 py-3 rounded-2xl border border-white/10">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Authorized Care Verified</span>
             </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
