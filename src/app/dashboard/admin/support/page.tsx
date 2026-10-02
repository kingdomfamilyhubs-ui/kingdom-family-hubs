"use client";

import React, { useState } from "react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, doc, updateDoc, serverTimestamp, deleteDoc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Radio, 
  Clock, 
  CheckCircle2, 
  Trash2, 
  Loader2, 
  MessageSquare, 
  ShieldAlert,
  ArrowRight,
  Mail,
  Zap,
  Filter
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";

/**
 * High Command Support Signal Terminal
 * Manage incoming technical and ministerial assistance dispatches.
 */
export default function SupportSignalManager() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [filter, setFilter] = useState("PENDING");

  const signalsQuery = useMemoFirebase(() => 
    query(collection(firestore, "support_signals"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: signals, isLoading } = useCollection(signalsQuery);

  const filteredSignals = (signals || []).filter(s => {
    if (filter === "ALL") return true;
    return s.status === filter;
  });

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await updateDoc(doc(firestore, "support_signals", id), {
        status: newStatus,
        updatedAt: serverTimestamp(),
        processedBy: user?.uid
      });
      toast({ title: "Signal Updated", description: `Status set to ${newStatus}.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Update Failed" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(firestore, "support_signals", id));
      toast({ title: "Signal Cleared" });
    } catch (e) {
      toast({ variant: "destructive", title: "Deletion Failed" });
    }
  };

  const formatDate = (date: any) => {
    if (!date) return "Syncing...";
    try {
      const d = date?.toDate ? date.toDate() : new Date(date);
      return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    } catch (e) { return "Recently"; }
  };

  if (isLoading) return <div className="p-40 text-center"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary opacity-20" /></div>;

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-1">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.4em] text-[10px]">
          <Radio className="h-4 w-4 animate-pulse" />
          Technical Command
        </div>
        <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Support Signals</h2>
        
        <Tabs value={filter} onValueChange={setFilter} className="w-full pt-4">
          <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full md:w-fit flex">
            <TabsTrigger value="PENDING" className="flex-1 md:w-32 rounded-xl font-black uppercase italic text-[10px]">Active</TabsTrigger>
            <TabsTrigger value="RESOLVED" className="flex-1 md:w-32 rounded-xl font-black uppercase italic text-[10px]">Resolved</TabsTrigger>
            <TabsTrigger value="ALL" className="flex-1 md:w-32 rounded-xl font-black uppercase italic text-[10px]">All Logs</TabsTrigger>
          </TabsList>
        </Tabs>
      </header>

      <div className="grid grid-cols-1 gap-6 px-1">
        {filteredSignals.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
            <ShieldAlert className="h-12 w-12 mx-auto text-slate-200 mb-4" />
            <h3 className="text-lg font-black uppercase italic text-slate-300">All channels clear.</h3>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSignals.map((signal) => (
              <Card key={signal.id} className={cn(
                "rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden transition-all border border-slate-50",
                signal.status === 'PENDING' ? 'border-l-8 border-amber-500' : 'border-l-8 border-emerald-500'
              )}>
                <CardContent className="p-8 space-y-6">
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <Badge className={cn("text-[7px] font-black uppercase px-2", signal.status === 'PENDING' ? 'bg-amber-500' : 'bg-emerald-500')}>
                          {signal.status}
                        </Badge>
                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{formatDate(signal.createdAt)}</span>
                      </div>
                      <h4 className="text-xl font-black uppercase italic text-slate-900 truncate"><AutoTranslate>{signal.subject}</AutoTranslate></h4>
                    </div>
                    <div className="flex gap-2">
                       {signal.status === 'PENDING' && (
                         <Button onClick={() => handleUpdateStatus(signal.id, "RESOLVED")} size="icon" variant="ghost" className="h-10 w-10 rounded-full bg-emerald-50 text-emerald-600">
                           <CheckCircle2 className="h-5 w-5" />
                         </Button>
                       )}
                       <Button onClick={() => handleDelete(signal.id)} size="icon" variant="ghost" className="h-10 w-10 rounded-full bg-red-50 text-red-600">
                         <Trash2 className="h-5 w-5" />
                       </Button>
                    </div>
                  </div>

                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 italic text-sm text-slate-600 leading-relaxed font-medium shadow-inner">
                    "<AutoTranslate>{signal.message}</AutoTranslate>"
                  </div>

                  <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <div className="h-9 w-9 rounded-lg bg-[#0b0e14] flex items-center justify-center text-primary shadow-lg"><Mail className="h-4 w-4" /></div>
                      <div className="flex flex-col min-w-0">
                         <span className="text-[7px] font-black text-slate-400 uppercase leading-none">Citizen Signal</span>
                         <p className="text-xs font-bold text-slate-900 truncate">{signal.email}</p>
                      </div>
                    </div>
                    <Button asChild variant="outline" className="h-10 px-6 rounded-xl border-2 font-black uppercase text-[9px] gap-2 w-full sm:w-auto">
                       <a href={`mailto:${signal.email}?subject=Re: ${signal.subject}`}><Zap className="h-3 w-3 text-primary" /> Respond to Signal</a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
