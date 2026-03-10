
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ChevronLeft, Radio, Send, Loader2, Mail, MessageSquare, LifeBuoy, CheckCircle2 } from "lucide-react";
import { useFirestore } from "@/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export default function SupportSignal() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [dispatched, setDispatched] = useState(false);
  const [form, setForm] = useState({
    email: "",
    subject: "Technical Signal",
    message: ""
  });

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(firestore, "support_signals"), {
        ...form,
        status: "PENDING",
        createdAt: serverTimestamp()
      });
      setDispatched(true);
      toast({ title: "Signal Received", description: "High Command has been notified of your request." });
    } catch (err) {
      toast({ variant: "destructive", title: "Transmission Failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0e14] text-white font-body selection:bg-primary/20 pb-20">
      <nav className="flex items-center justify-between px-6 py-10 max-w-5xl mx-auto w-full">
        <Link href="/" className="flex items-center gap-3 group">
          <ChevronLeft className="h-5 w-5 text-primary group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em]">Home Grid</span>
        </Link>
        <div className="flex flex-col items-end leading-none">
          <span className="font-headline text-xl italic text-white uppercase">Support Signal</span>
          <span className="text-[8px] font-black tracking-[0.4em] text-primary uppercase mt-1">GIFGC Grid</span>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 space-y-16 py-10">
        <header className="space-y-6">
          <div className="h-20 w-20 bg-primary/10 rounded-3xl flex items-center justify-center border border-primary/20">
            <Radio className="h-10 w-10 text-primary animate-pulse" />
          </div>
          <h1 className="text-5xl md:text-7xl font-black uppercase italic leading-[0.8] tracking-tighter">
            Establish <br /> <span className="text-primary">Contact</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl font-medium italic leading-relaxed max-w-2xl">
            "Experiencing interference? Dispatch a support signal to our technical coordination team."
          </p>
        </header>

        {dispatched ? (
          <div className="bg-white/5 border border-white/10 rounded-[3rem] p-12 text-center space-y-8 animate-fade-in">
            <div className="inline-flex items-center justify-center p-6 bg-emerald-500 rounded-full shadow-2xl">
              <CheckCircle2 className="h-12 w-12 text-white" />
            </div>
            <div className="space-y-3">
              <h2 className="text-3xl font-black uppercase italic leading-none">Signal Logged</h2>
              <p className="text-slate-400 font-medium italic">Tactical support team will synchronize with you shortly via email.</p>
            </div>
            <Button variant="outline" className="rounded-full h-14 px-10 border-white/10" onClick={() => setDispatched(false)}>Dispatch New Signal</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-7">
              <form onSubmit={handleDispatch} className="space-y-8 bg-white/5 p-8 md:p-12 rounded-[3rem] border border-white/10 shadow-2xl">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Contact Email</Label>
                    <Input 
                      type="email" 
                      required 
                      className="bg-white/5 border-white/10 h-14 rounded-2xl text-white" 
                      placeholder="citizen@grid.net" 
                      value={form.email}
                      onChange={(e) => setForm({...form, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Signal Subject</Label>
                    <Input 
                      required 
                      className="bg-white/5 border-white/10 h-14 rounded-2xl text-white" 
                      placeholder="e.g. Institute Access Issue" 
                      value={form.subject}
                      onChange={(e) => setForm({...form, subject: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Intelligence Details</Label>
                    <Textarea 
                      required 
                      className="bg-white/5 border-white/10 min-h-[150px] rounded-2xl text-white text-sm" 
                      placeholder="Describe the interference or request..." 
                      value={form.message}
                      onChange={(e) => setForm({...form, message: e.target.value})}
                    />
                  </div>
                </div>
                <Button type="submit" disabled={loading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl transition-transform active:scale-95">
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Send className="h-5 w-5 mr-3" /> Dispatch Signal</>}
                </Button>
              </form>
            </div>

            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-6">
                <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
                  <|mail className="h-5 w-5 text-primary" />
                  Direct Comms
                </h3>
                <p className="text-slate-400 text-sm font-medium leading-relaxed italic">
                  "For ministerial inquiries or high-level command decisions, contact our central hub directly."
                </p>
                <div className="space-y-4">
                  <div className="p-6 rounded-2xl bg-white/5 border border-white/5 group hover:border-primary/20 transition-all">
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-500 block mb-1">Global Office</span>
                    <span className="text-base font-black italic">kingdomfamilyhubs@gmail.com</span>
                  </div>
                </div>
              </div>

              <div className="p-8 rounded-[2.5rem] bg-primary/10 border border-primary/20 space-y-4">
                <LifeBuoy className="h-8 w-8 text-primary" />
                <h4 className="text-lg font-black uppercase italic leading-none">Emergency Signal?</h4>
                <p className="text-xs text-slate-400 leading-relaxed italic font-medium">
                  If your local Hub gathering is experiencing immediate territorial interference, please contact your Sector Lead via the Signal Hub.
                </p>
              </div>
            </div>
          </div>
        )}

        <footer className="pt-10 border-t border-white/5 flex justify-center">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600">
            Secure Coordination Active
          </p>
        </footer>
      </main>
    </div>
  );
}
