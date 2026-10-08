"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, where, doc, setDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  MapPin, 
  Users, 
  ChevronLeft, 
  CheckCircle2, 
  Zap, 
  MonitorPlay, 
  Globe, 
  Loader2, 
  Flame, 
  Star, 
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Trophy,
  History,
  Timer
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";

/**
 * Event Discovery & Registration Terminal
 * High-fidelity interface for Kingdom conferences and territorial events.
 */
export default function EventDiscoveryPortal() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const [registering, setRegistering] = useState<string | null>(null);

  // Fetch Public Events (from church_programs or a dedicated events collection)
  const eventsQuery = useMemoFirebase(() => 
    query(collection(firestore, "calendar_events"), orderBy("date", "asc")),
    [firestore]
  );
  const { data: events, isLoading } = useCollection(eventsQuery);

  // Fetch User Registrations
  const registrationsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "event_registrations"), where("userId", "==", user.uid)) : null,
    [firestore, user]
  );
  const { data: registrations } = useCollection(registrationsQuery);

  const handleRegister = async (event: any) => {
    if (!user) return;
    setRegistering(event.id);
    try {
      const regId = `${user.uid}_${event.id}`;
      await setDoc(doc(firestore, "event_registrations", regId), {
        id: regId,
        userId: user.uid,
        eventId: event.id,
        eventTitle: event.title,
        status: "REGISTERED",
        registeredAt: serverTimestamp()
      });
      toast({ title: "Registration Verified", description: `Your signal is set for: ${event.title}` });
    } catch (e) {
      toast({ variant: "destructive", title: "Registration Failed" });
    } finally {
      setRegistering(null);
    }
  };

  const isUserRegistered = (eventId: string) => {
    return registrations?.some(r => r.eventId === eventId);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 border border-slate-100" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Global Events</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Calendar className="h-4 w-4 text-accent" />
            Mission Calendar
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Conferences</h2>
          <p className="text-muted-foreground text-sm font-medium italic max-w-2xl leading-relaxed">
            "Discover upcoming conferences, seminars, and territorial outreaches. Join the corporate signal for global impact."
          </p>
        </div>
      </header>

      <section className="px-2">
        <Card className="rounded-[4rem] border-none bg-[#0b0e14] text-white p-8 md:p-16 relative overflow-hidden shadow-2xl group border-l-8 border-accent">
           <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
             <Globe className="h-64 w-64 text-primary" />
           </div>
           <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div className="space-y-6">
                 <div className="space-y-2">
                    <Badge className="bg-primary text-accent border-none px-5 py-2 font-black text-[10px] uppercase tracking-widest rounded-full">HQ Primary Signal</Badge>
                    <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Global Mission <br /> Outreach 2026</h3>
                 </div>
                 <p className="text-slate-400 text-sm md:text-lg font-medium italic leading-relaxed">
                   "A corporate gathering of all Family Hubs to align with the 2026 mandate. Territorial synchronization is mandatory."
                 </p>
                 <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-500">
                   <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" /> OCT 12-15</div>
                   <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> LUSAKA, ZAMBIA</div>
                 </div>
              </div>
              <div className="flex justify-center lg:justify-end">
                 <div className="p-8 rounded-[3rem] bg-white/5 border border-white/10 backdrop-blur-xl text-center space-y-6 shadow-2xl">
                    <div className="h-20 w-20 rounded-[2.2rem] bg-accent flex items-center justify-center text-primary shadow-[0_0_40px_rgba(212,175,55,0.3)] mx-auto">
                       <Zap className="h-10 w-10 fill-primary" />
                    </div>
                    <div className="space-y-1">
                       <p className="text-2xl font-black italic">REGISTERED</p>
                       <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Awaiting Verification</p>
                    </div>
                 </div>
              </div>
           </div>
        </Card>
      </section>

      <section className="px-2 space-y-10">
        <div className="flex items-center justify-between px-4">
           <div className="flex items-center gap-3">
             <History className="h-6 w-6 text-primary" />
             <h3 className="text-2xl font-black uppercase italic text-slate-900">Upcoming Roster</h3>
           </div>
           <Badge variant="ghost" className="text-[9px] font-black uppercase tracking-widest text-slate-400">{events?.length || 0} Signals Detected</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           {isLoading ? (
             <div className="col-span-full py-20 text-center opacity-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
           ) : (!events || events.length === 0) ? (
             <div className="col-span-full text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                <p className="text-[10px] font-black uppercase text-slate-400">No events found at these coordinates.</p>
             </div>
           ) : events.map((event) => {
             const registered = isUserRegistered(event.id);
             return (
               <Card key={event.id} className="rounded-[3rem] border-none shadow-xl bg-white overflow-hidden group hover:shadow-2xl transition-all border border-slate-50">
                  <div className="aspect-video relative overflow-hidden bg-slate-900 shrink-0">
                    <img src={`https://picsum.photos/seed/event_${event.id}/800/400`} className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" alt="" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute top-6 right-6">
                       <Badge className="bg-primary text-white border-none font-black text-[7px] uppercase px-4 py-1.5 rounded-full">{event.type || 'CONFERENCE'}</Badge>
                    </div>
                    <div className="absolute bottom-6 left-8 right-8">
                       <h4 className="text-2xl font-black uppercase italic text-white leading-none truncate drop-shadow-xl"><AutoTranslate>{event.title}</AutoTranslate></h4>
                    </div>
                  </div>
                  <CardContent className="p-8 space-y-6">
                    <p className="text-sm text-slate-500 font-medium italic leading-relaxed line-clamp-2">"<AutoTranslate>{event.description}</AutoTranslate>"</p>
                    
                    <div className="pt-6 border-t border-slate-50 grid grid-cols-2 gap-4">
                       <div className="space-y-1">
                          <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5"><Calendar className="h-3 w-3" /> Date</span>
                          <p className="text-xs font-bold text-slate-900 uppercase italic">{event.date}</p>
                       </div>
                       <div className="space-y-1 text-right">
                          <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 justify-end"><MapPin className="h-3 w-3" /> Sector</span>
                          <p className="text-xs font-bold text-slate-900 uppercase italic truncate">{event.location}</p>
                       </div>
                    </div>

                    <Button 
                      onClick={() => handleRegister(event)}
                      disabled={registered || registering === event.id}
                      className={cn(
                        "w-full h-14 rounded-2xl font-black uppercase italic text-[10px] shadow-xl transition-all",
                        registered ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-[#0b0e14] text-white hover:bg-black"
                      )}
                    >
                      {registering === event.id ? <Loader2 className="h-4 w-4 animate-spin" /> : registered ? <><CheckCircle2 className="h-4 w-4 mr-2" /> Registered</> : <>Register for Signal <ArrowRight className="h-4 w-4 ml-2" /></>}
                    </Button>
                  </CardContent>
               </Card>
             );
           })}
        </div>
      </section>

      <footer className="text-center pt-10">
        <div className="inline-flex flex-col items-center gap-4 px-10 py-6 bg-slate-100 rounded-[2.5rem] border border-slate-200">
          <div className="flex items-center gap-4">
            <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
            <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">Corporate Signal Registry</span>
          </div>
          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Growing In Faith Global Church • 2026</p>
        </div>
      </footer>
    </div>
  );
}
