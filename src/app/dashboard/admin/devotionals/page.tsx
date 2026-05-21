"use client";

import React, { useState, useEffect } from "react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, doc, setDoc, serverTimestamp, query, orderBy } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Zap, 
  Loader2, 
  CheckCircle2, 
  Sun, 
  CloudSun, 
  Moon, 
  Save,
  ShieldCheck,
  History
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMemoFirebase } from "@/firebase/provider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null) => {
  return email && ADMIN_EMAILS.includes(email.toLowerCase());
};

const DEFAULT_SLOTS = [
  { id: "morning", label: "Morning Manna", icon: Sun },
  { id: "afternoon", label: "Afternoon Alignment", icon: CloudSun },
  { id: "evening", label: "Evening Encounter", icon: Moon }
];

export default function AdminDevotionalManager() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState("morning");
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    verse: "",
    reference: "",
    message: "",
    focus: ""
  });

  const devotionalsQuery = useMemoFirebase(() => 
    query(collection(firestore, "devotionals")),
    [firestore]
  );
  const { data: allDevotionals, isLoading } = useCollection(devotionalsQuery);

  useEffect(() => {
    if (allDevotionals) {
      const current = allDevotionals.find(d => d.id === activeTab);
      if (current) {
        setFormData({
          title: current.title || "",
          subtitle: current.subtitle || "",
          verse: current.verse || "",
          reference: current.reference || "",
          message: current.message || "",
          focus: current.focus || ""
        });
      }
    }
  }, [activeTab, allDevotionals]);

  const isAdmin = checkIsAdmin(user?.email);
  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400">Unauthorized Access</div>;

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await setDoc(doc(firestore, "devotionals", activeTab), {
        ...formData,
        id: activeTab,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid
      }, { merge: true });

      toast({ title: "Signal Synchronized", description: `${activeTab.toUpperCase()} devotional has been updated across the grid.` });
    } catch (err) {
      toast({ variant: "destructive", title: "Transmission Failed" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-fade-in pb-24">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
          <Zap className="h-5 w-5 text-accent" />
          Devotional Command
        </div>
        <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Manage Daily Signals</h2>
        <p className="text-muted-foreground text-sm font-medium italic">"Establish the spiritual coordinates for all citizens from sunrise to sunset."</p>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10 px-2">
        <TabsList className="bg-slate-100 p-1.5 rounded-[2.5rem] h-20 w-full flex shadow-inner">
          {DEFAULT_SLOTS.map((slot) => (
            <TabsTrigger 
              key={slot.id} 
              value={slot.id} 
              className="flex-1 rounded-[1.8rem] font-black uppercase italic text-[10px] gap-2 data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white transition-all"
            >
              <slot.icon className="h-4 w-4" /> {slot.id}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeTab} className="m-0 animate-fade-in">
          <Card className="rounded-[3rem] border-none bg-white shadow-2xl overflow-hidden border border-slate-50">
            <CardHeader className="p-10 pb-6 bg-[#0b0e14] text-white">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <Badge className="bg-primary text-accent border-none font-black text-[9px] uppercase tracking-widest px-4 py-1">Mission Control</Badge>
                  <CardTitle className="text-2xl font-black uppercase italic">Edit {activeTab} Signal</CardTitle>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-primary">
                  {activeTab === 'morning' ? <Sun className="h-6 w-6" /> : activeTab === 'afternoon' ? <CloudSun className="h-6 w-6" /> : <Moon className="h-6 w-6" />}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-10">
              <form onSubmit={handleUpdate} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Display Title</Label>
                    <Input 
                      className="h-12 rounded-xl bg-slate-50 border-none ring-1 ring-slate-100" 
                      value={formData.title} 
                      onChange={e => setFormData({...formData, title: e.target.value})} 
                      placeholder="e.g. Morning Manna"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Subtitle / Call to Action</Label>
                    <Input 
                      className="h-12 rounded-xl bg-slate-50 border-none ring-1 ring-slate-100" 
                      value={formData.subtitle} 
                      onChange={e => setFormData({...formData, subtitle: e.target.value})} 
                      placeholder="e.g. Initializing Daily Mandate"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Canonical Verse</Label>
                  <Textarea 
                    className="min-h-[80px] rounded-2xl bg-slate-50 border-none ring-1 ring-slate-100 text-sm italic p-4" 
                    value={formData.verse} 
                    onChange={e => setFormData({...formData, verse: e.target.value})} 
                    placeholder="Type the full scripture text..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Scripture Reference</Label>
                    <Input 
                      className="h-12 rounded-xl bg-slate-50 border-none ring-1 ring-slate-100" 
                      value={formData.reference} 
                      onChange={e => setFormData({...formData, reference: e.target.value})} 
                      placeholder="e.g. Lamentations 3:22-23"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Focus Area</Label>
                    <Input 
                      className="h-12 rounded-xl bg-slate-50 border-none ring-1 ring-slate-100 font-bold text-accent" 
                      value={formData.focus} 
                      onChange={e => setFormData({...formData, focus: e.target.value})} 
                      placeholder="e.g. Mantle Activation"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Prophetic Message</Label>
                  <Textarea 
                    className="min-h-[150px] rounded-2xl bg-slate-50 border-none ring-1 ring-slate-100 text-sm leading-relaxed p-6" 
                    value={formData.message} 
                    onChange={e => setFormData({...formData, message: e.target.value})} 
                    placeholder="Enter the leadership briefing for this time slot..."
                  />
                </div>

                <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-6">
                   <div className="flex items-center gap-3">
                      <ShieldCheck className="h-5 w-5 text-emerald-500" />
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">High Command Authorization Required</span>
                   </div>
                   <Button type="submit" disabled={submitting} className="w-full sm:w-auto h-16 px-12 bg-[#0b0e14] text-white hover:bg-black rounded-full shadow-2xl font-black uppercase italic text-xs transition-all active:scale-95">
                      {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Save className="h-5 w-5 mr-2 text-primary" />}
                      Sync Global Signal
                   </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
