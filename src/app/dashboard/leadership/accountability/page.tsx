
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ShieldCheck, 
  MessageSquare, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  Users,
  User,
  Plus,
  Send,
  Shield,
  Loader2
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, addDoc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";

export default function AccountabilitySector() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [isReporting, setIsReporting] = useState(false);
  const [report, setReport] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const reportsQuery = useMemoFirebase(() => 
    query(collection(firestore, "accountability_logs"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: logs, isLoading } = useCollection(reportsQuery);

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !report.trim()) return;

    setSubmitting(true);
    try {
      const authorName = profile?.fullName || user.displayName || "AdminHQ";
      const authorRole = profile?.roleId || "Member";
      
      await addDoc(collection(firestore, "accountability_logs"), {
        userId: user.uid,
        userName: authorName,
        role: authorRole,
        content: report,
        createdAt: serverTimestamp()
      });

      toast({ title: "Report Logged", description: "Oversight data synchronized with Admin HQ." });
      setIsReporting(false);
      setReport("");
    } catch (err) {
      toast({ variant: "destructive", title: "Sync Failure" });
    } finally {
      setSubmitting(false);
    }
  };

  const formatLogDate = (date: any) => {
    if (!date) return "Syncing...";
    try {
      const d = date?.toDate ? date.toDate() : new Date(date);
      if (isNaN(d.getTime())) return "Active Signal";
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch (e) {
      return "Active Signal";
    }
  };

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <ShieldCheck className="h-4 w-4" />
          Mantle Oversight
        </div>
        <h2 className="text-5xl md:text-7xl font-black italic uppercase leading-none text-slate-900">{t('accountability')}</h2>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">
          Maintaining the integrity of the grid. Peer-to-peer tracking and strategic mastery reporting for all mandate holders.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
              <Clock className="h-5 w-5 text-primary" />
              Recent Syncs
            </h3>
            <Dialog open={isReporting} onOpenChange={setIsReporting}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-white h-12 px-6 rounded-xl font-black uppercase text-[10px] shadow-lg">
                  <Plus className="h-4 w-4 mr-2" /> New Report
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black uppercase italic">Oversight Dispatch</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmitReport} className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Report Content</Label>
                    <Textarea 
                      required 
                      placeholder="Detail your mandate progress and accountability status..."
                      className="bg-white/5 border-white/10 min-h-[150px] rounded-2xl text-white text-sm p-6"
                      value={report}
                      onChange={(e) => setReport(e.target.value)}
                    />
                  </div>
                  <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : "Dispatch to Admin"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {isLoading ? (
              <div className="text-center py-20 opacity-30"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>
            ) : (!logs || logs.length === 0) ? (
              <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                <Shield className="h-10 w-10 mx-auto text-slate-200 mb-4" />
                <h3 className="text-lg font-black uppercase italic text-slate-300">No active oversight logs.</h3>
              </div>
            ) : (
              logs.map((log) => (
                <Card key={log.id} className="rounded-[2rem] border-none shadow-md bg-white p-6 group hover:shadow-xl transition-all">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex gap-4">
                      <Avatar className="h-12 w-12 ring-2 ring-slate-100">
                        <AvatarFallback className="bg-primary text-white font-black">{log.userName?.[0] || '?'}</AvatarFallback>
                      </Avatar>
                      <div className="space-y-1">
                        <h4 className="font-black uppercase italic text-sm">{log.userName || "Citizen Steward"}</h4>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{log.role || "Mandate Holder"}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge className="bg-emerald-500/10 text-emerald-500 border-none font-black text-[8px] uppercase tracking-widest">VERIFIED</Badge>
                      <span className="text-[7px] text-slate-400 font-bold uppercase">{formatLogDate(log.createdAt)}</span>
                    </div>
                  </div>
                  <div className="mt-6 p-6 rounded-2xl bg-slate-50 italic text-sm text-slate-600 leading-relaxed border border-slate-100">
                    "<AutoTranslate>{log.content}</AutoTranslate>"
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-8 space-y-8">
            <div className="space-y-2">
              <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">Partners</h3>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Direct Admin Link</p>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10"><AvatarFallback className="bg-primary text-white font-black text-xs">JT</AvatarFallback></Avatar>
                  <div className="flex flex-col leading-none">
                    <span className="text-xs font-black uppercase italic">Joseph Tryson</span>
                    <span className="text-[8px] font-bold text-slate-400 uppercase">Hub Commander</span>
                  </div>
                </div>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              </div>
            </div>

            <Button variant="outline" className="w-full h-12 rounded-xl border-dashed border-2 text-[10px] font-black uppercase text-slate-400">
              Assign Mastery Partner
            </Button>
          </Card>

          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-8 space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <AlertCircle className="h-24 w-24" />
            </div>
            <div className="relative z-10 space-y-4">
              <h4 className="text-xl font-black uppercase italic">Mastery Status</h4>
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Protocols Sync</span>
                <span className="text-[10px] font-black text-primary">100%</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Hub Presence</span>
                <span className="text-[10px] font-black text-primary">High</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
