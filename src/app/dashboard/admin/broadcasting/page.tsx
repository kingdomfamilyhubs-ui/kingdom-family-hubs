"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { 
  Tv, 
  ChevronLeft, 
  ExternalLink, 
  ShieldCheck, 
  MonitorPlay, 
  Zap, 
  Wifi, 
  Signal, 
  Activity,
  Lock,
  Globe
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUser, useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { cn } from "@/lib/utils";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null) => email && ADMIN_EMAILS.includes(email.toLowerCase());

/**
 * Broadcasting Studio Suite
 * Secure Administrative Terminal for High-Fidelity Global Broadcasts.
 */
export default function BroadcastingSuite() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const isAdmin = checkIsAdmin(user?.email) || profile?.roleId === "High Command";

  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400 tracking-[0.4em]">Unauthorized Access</div>;

  const handleOpenStudio = () => {
    window.open("https://studio.restream.io/ebw-tobw-ncf", "_blank");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fade-in pb-24">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Badge className="bg-red-600 text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg animate-pulse">
            Studio Terminal Active
          </Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Tv className="h-4 w-4" />
            Global Broadcasting Suite
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Admin Studio</h2>
          <p className="text-muted-foreground text-sm md:text-lg font-medium leading-relaxed max-w-2xl italic">
            "Professional administrative interface for multi-stream synchronization and high-fidelity global impartation."
          </p>
        </div>
      </header>

      <section className="px-2">
        <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-10 md:p-20 relative overflow-hidden shadow-2xl group border-t-4 border-primary">
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity duration-1000">
            <Globe className="h-64 w-64 text-primary" />
          </div>
          
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-black uppercase text-emerald-500 tracking-[0.4em]">Primary Signal Ready</span>
                </div>
                <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Restream <br /> <span className="text-primary">Command</span></h3>
                <p className="text-slate-400 text-sm md:text-lg font-medium italic leading-relaxed">
                  "Authorize the establishment of the global broadcast coordinate. This studio is isolated for High Command oversight."
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={handleOpenStudio}
                  className="h-20 px-12 bg-white text-black hover:bg-primary hover:text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105 active:scale-95 border-none group/btn"
                >
                  <MonitorPlay className="h-6 w-6 mr-3 text-primary group-hover/btn:text-white" />
                  Enter Global Studio
                  <ExternalLink className="ml-3 h-4 w-4 opacity-30" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 space-y-4 text-center">
                <Wifi className="h-8 w-8 text-primary mx-auto" />
                <div className="space-y-1">
                  <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Network Status</span>
                  <p className="text-xs font-bold uppercase text-emerald-500">OPTIMAL</p>
                </div>
              </div>
              <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 space-y-4 text-center">
                <Activity className="h-8 w-8 text-primary mx-auto" />
                <div className="space-y-1">
                  <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Latency Signal</span>
                  <p className="text-xs font-bold uppercase text-white">12ms</p>
                </div>
              </div>
              <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 space-y-4 text-center">
                <ShieldCheck className="h-8 w-8 text-primary mx-auto" />
                <div className="space-y-1">
                  <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Security Link</span>
                  <p className="text-xs font-bold uppercase text-white">ENCRYPTED</p>
                </div>
              </div>
              <div className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 space-y-4 text-center">
                <Lock className="h-8 w-8 text-primary mx-auto" />
                <div className="space-y-1">
                  <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Access Mode</span>
                  <p className="text-xs font-bold uppercase text-white">ADMIN ONLY</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </section>

      <section className="px-2">
        <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 border border-slate-50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-6">
              <h4 className="text-xl font-black uppercase italic text-slate-900 flex items-center gap-3">
                <Zap className="h-6 w-6 text-primary" />
                Studio Protocol
              </h4>
              <ul className="space-y-4">
                {[
                  "Ensure your hardware coordinates are verified before entry.",
                  "Coordinate with Sector Leads for invitation link dispatch.",
                  "Monitor the Global Grid Feed for signal interference.",
                  "Document all prophetic briefings in the Archive."
                ].map((item, i) => (
                  <li key={i} className="flex gap-4 items-start">
                    <div className="h-6 w-6 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 font-black text-[10px] shrink-0">{i+1}</div>
                    <p className="text-sm font-medium italic text-slate-500">{item}</p>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-[#0b0e14] p-10 rounded-[2.5rem] text-white space-y-6 flex flex-col justify-center">
              <div className="flex items-center gap-3">
                <Signal className="h-6 w-6 text-primary" />
                <h4 className="text-lg font-black uppercase italic">Leader Invitations</h4>
              </div>
              <p className="text-xs text-slate-500 italic leading-relaxed">
                "As the Administrator, you are responsible for dispatching invitation links to specific leaders. This ensures only authorized personnel enter the live briefing room."
              </p>
              <Button variant="outline" className="w-full h-11 border-white/10 text-white font-black uppercase text-[9px] rounded-xl hover:bg-white/5">
                Generate Invite Coordinate
              </Button>
            </div>
          </div>
        </Card>
      </section>

      <footer className="text-center pt-10">
        <div className="inline-flex flex-col items-center gap-4 px-10 py-6 bg-slate-100 rounded-[2.5rem] border border-slate-200">
          <div className="flex items-center gap-4">
            <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
            <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">Authorized Admin Terminal</span>
          </div>
          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Growing In Faith Global Church • High Command Studio</p>
        </div>
      </footer>
    </div>
  );
}
