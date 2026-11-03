"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, serverTimestamp } from "firebase/firestore";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  ChevronLeft, 
  Settings, 
  ShieldCheck, 
  Zap, 
  Loader2, 
  Save,
  Clock,
  Target
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

const CHURCH_ID = "global-grid";

export default function AdultMinistrySettings() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  // CORRECTED: Even number of segments (6)
  const settingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, `churches/${CHURCH_ID}/ministries/adult/settings`, "config") : null,
    [firestore]
  );
  const { data: settings, isLoading } = useDoc(settingsRef);

  const [form, setForm] = useState({
    missionStatement: "Discipling, equipping and deploying mature Kingdom representatives into their territories.",
    leadName: "Apostle Joseph Tryson",
    isActive: true,
    recruitmentOpen: true
  });

  React.useEffect(() => {
    if (settings) setForm({ ...form, ...settings });
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsRef) return;
    setLoading(true);
    try {
      setDocumentNonBlocking(settingsRef, {
        ...form,
        updatedAt: serverTimestamp(),
        updatedBy: user?.uid
      }, { merge: true });
      toast({ title: "Grid Re-calibrated", description: "Adult sector settings successfully synchronized." });
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) return <div className="p-40 text-center"><Loader2 className="animate-spin h-10 w-10 text-primary opacity-20" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 mb-4" onClick={() => router.push('/dashboard/ministries/adult')}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Badge className="bg-[#0b0e14] text-primary border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Sector Command</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
            <Settings className="h-5 w-5" />
            Ministry Control
          </div>
          <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Adult Sector Config</h2>
        </div>
      </header>

      <Card className="rounded-[3rem] border-none shadow-2xl bg-white overflow-hidden border border-slate-50">
        <CardHeader className="p-10 bg-slate-50/50 border-b border-slate-100">
           <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm"><Target className="h-6 w-6" /></div>
              <h3 className="text-2xl font-black uppercase italic">Primary Coordinates</h3>
           </div>
        </CardHeader>
        <CardContent className="p-10">
          <form onSubmit={handleSave} className="space-y-10">
            <div className="space-y-8">
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Lead Mantle Name</Label>
                  <Input value={form.leadName} onChange={e => setForm({...form, leadName: e.target.value})} className="h-12 bg-slate-50 border-none rounded-xl font-bold uppercase italic" />
               </div>
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Sector Mission Statement</Label>
                  <Textarea value={form.missionStatement} onChange={e => setForm({...form, missionStatement: e.target.value})} className="min-h-[120px] bg-slate-50 border-none rounded-2xl p-6 italic font-medium" />
               </div>
            </div>

            <div className="pt-10 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div className="space-y-1">
                     <span className="text-[8px] font-black text-slate-400 uppercase">Signal Status</span>
                     <p className="text-sm font-black uppercase italic">Ministry Active</p>
                  </div>
                  <Switch 
                    checked={form.isActive} 
                    onCheckedChange={v => setForm({...form, isActive: v})}
                    className="data-[state=checked]:bg-emerald-500"
                  />
               </div>
               <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div className="space-y-1">
                     <span className="text-[8px] font-black text-slate-400 uppercase">Recruitment</span>
                     <p className="text-sm font-black uppercase italic">Open Enrollment</p>
                  </div>
                  <Switch 
                    checked={form.recruitmentOpen} 
                    onCheckedChange={v => setForm({...form, recruitmentOpen: v})}
                    className="data-[state=checked]:bg-primary"
                  />
               </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full h-16 bg-[#0b0e14] text-white rounded-full font-black uppercase italic text-xs shadow-2xl hover:bg-black transition-all">
               {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Save className="h-5 w-5 mr-2 text-primary" />}
               Synchronize Sector Signal
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}