
"use client";

import React, { useState, useEffect } from "react";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { createLiveSession, endLiveSession } from "@/lib/live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Play, 
  Loader2, 
  MonitorPlay, 
  Signal, 
  Mic, 
  MicOff, 
  Video as VideoIcon, 
  VideoOff, 
  PhoneOff,
  ShieldCheck
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { collection, doc, serverTimestamp } from "firebase/firestore";
import { cn } from "@/lib/utils";

/**
 * Institutional Live Studio Terminal
 * Authorized environment for high-fidelity broadcasts.
 */
export default function LiveStudioTerminal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isLive, setIsLive] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [title, setTitle] = useState("Corporate Briefing");
  const [starting, setStarting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const isAdmin = profile?.roleId === "Admin" || profile?.roleId === "High Command";

  const handleGoLive = async () => {
    if (!user || !title.trim() || !firestore) return;
    setStarting(true);
    try {
      const id = doc(collection(firestore, "liveSessions")).id;
      await createLiveSession(firestore, id, {
        hostId: user.uid,
        hostName: profile?.fullName || user.displayName || "Admin",
        title: title,
        status: "LIVE",
        targetNetwork: "GLOBAL"
      });
      setSessionId(id);
      setIsLive(true);
      toast({ title: "Broadcast Active" });
    } catch (e) {
      toast({ variant: "destructive", title: "Launch Failed" });
    } finally {
      setStarting(false);
    }
  };

  const handleEnd = async () => {
    if (sessionId && firestore) {
      await endLiveSession(firestore, sessionId);
      setIsLive(false);
      setSessionId(null);
      toast({ title: "Signal Terminated" });
    }
  };

  if (!isAdmin) return <div className="p-20 text-center uppercase font-black opacity-20">Unauthorized Access</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-24">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <MonitorPlay className="h-4 w-4" />
          Broadcast Studio
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-4xl md:text-6xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Live Command</h2>
            <p className="text-muted-foreground text-sm font-medium italic max-w-xl">"Initialize high-fidelity signals to the global hub network."</p>
          </div>
          {!isLive && (
             <Button onClick={handleGoLive} disabled={starting} className="h-16 px-12 bg-primary text-white rounded-2xl font-black uppercase italic text-xs shadow-xl transition-all hover:scale-105">
                {starting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Play className="h-5 w-5 mr-3" />}
                Dispatch Signal
             </Button>
          )}
        </div>
      </header>

      <section className="px-2">
        <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-8 md:p-12 shadow-2xl relative overflow-hidden group border-t-8 border-primary">
          <div className="absolute top-0 right-0 p-12 opacity-5"><Signal className="h-48 w-48 text-primary animate-pulse" /></div>
          <CardContent className="p-0 space-y-10 relative z-10">
            {!isLive ? (
              <div className="space-y-8 py-10">
                <div className="space-y-4">
                   <Label className="text-[10px] font-black uppercase text-slate-500 tracking-[0.4em]">Briefing Title</Label>
                   <Input 
                    value={title} 
                    onChange={e => setTitle(e.target.value)}
                    className="h-20 bg-white/5 border-none text-3xl md:text-5xl font-black uppercase italic text-white placeholder:text-white/10"
                    placeholder="Enter Title..."
                   />
                </div>
                <div className="flex items-center gap-6 p-6 bg-white/5 rounded-3xl border border-white/10">
                   <ShieldCheck className="h-6 w-6 text-emerald-500" />
                   <span className="text-xs font-medium italic text-slate-400">"Your identity as a verified Admin is required to initiate this broadcast."</span>
                </div>
              </div>
            ) : (
              <div className="space-y-10 text-center py-20 animate-in zoom-in duration-500">
                <div className="relative inline-block">
                   <div className="absolute inset-0 bg-red-600 rounded-full blur-3xl opacity-20 animate-pulse" />
                   <div className="h-32 w-32 rounded-full border-4 border-red-600 flex items-center justify-center relative z-10">
                      <div className="h-4 w-4 bg-red-600 rounded-full animate-ping" />
                   </div>
                </div>
                <div className="space-y-2">
                   <h3 className="text-4xl md:text-7xl font-black uppercase italic leading-none">{title}</h3>
                   <Badge className="bg-red-600 text-white font-black px-6 py-2 rounded-full shadow-xl">ON AIR: LIVE SIGNAL ACTIVE</Badge>
                </div>
                <div className="pt-10">
                   <Button onClick={handleEnd} className="h-16 px-16 bg-white text-black hover:bg-red-600 hover:text-white rounded-full font-black uppercase italic text-xs shadow-2xl transition-all active:scale-95">
                      <PhoneOff className="h-5 w-5 mr-3" /> Terminate Signal
                   </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <footer className="px-4 text-center">
         <div className="inline-flex flex-col items-center gap-4 px-10 py-6 bg-slate-100 rounded-[2.5rem] border border-slate-200">
            <div className="flex items-center gap-4">
              <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
              <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">Authorized Admin Terminal</span>
            </div>
          </div>
      </footer>
    </div>
  );
}
