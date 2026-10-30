"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, where, doc, setDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  MapPin, 
  ChevronLeft, 
  CheckCircle2, 
  Zap, 
  Globe, 
  Loader2, 
  ArrowRight,
  ShieldCheck,
  History,
  Calendar as CalendarIcon
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { useResolvedMedia } from "@/lib/media-vault";

function EventCover({ src, id }: { src?: string, id: string }) {
  const resolved = useResolvedMedia(src);
  return (
    <img 
      src={resolved || `https://picsum.photos/seed/event_${id}/800/400`} 
      className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" 
      alt="Event Banner" 
    />
  );
}

/**
 * Event Discovery & Registration Terminal (V2)
 * THEME: Professional White Background, Navy Command Cards, Gold Buttons.
 */
export default function EventDiscoveryPortal() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const [registering, setRegistering] = useState<string | null>(null);

  const eventsQuery = useMemoFirebase(() => 
    query(collection(firestore, "calendar_events"), orderBy("date", "asc")),
    [firestore]
  );
  const { data: events, isLoading } = useCollection(eventsQuery);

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
    <div className="max-w-5xl mx-auto space-y-12 animate-fade-in pb-24 px-4 pt-6 bg-white min-h-screen">
      <header className="space-y-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 border border-slate-100" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Badge className="bg-[#0b0e14] text-accent border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Global Events</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[#0b0e14] font-black uppercase tracking-[0.3em] text-[10px]">
            <Calendar className="h-4 w-4 text-accent" />
            Mission Calendar
          </div>
          <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">Conferences</h2>
        </div>
      </header>

      <section className="space-y-10">
        <div className="flex items-center justify-between px-2">
           <div className="flex items-center gap-3">
             <History className="h-6 w-6 text-accent" />
             <h3 className="text-xl font-black uppercase italic text-slate-900">Upcoming Roster</h3>
           </div>
           <Badge variant="ghost" className="text-[9px] font-black uppercase tracking-widest text-slate-400">{events?.length || 0} Signals Detected</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           {isLoading ? (
             <div className="col-span-full py-20 text-center opacity-20"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
           ) : (!events || events.length === 0) ? (
             <div className="col-span-full text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-100">
                <p className="text-[10px] font-black uppercase text-slate-400">No events found at these coordinates.</p>
             </div>
           ) : events.map((event) => {
             const registered = isUserRegistered(event.id);
             return (
               <Card key={event.id} className="rounded-[3rem] border-none shadow-2xl bg-[#0b0e14] text-white overflow-hidden group hover:shadow-2xl transition-all relative">
                  <div className="aspect-video relative overflow-hidden bg-slate-900 shrink-0">
                    <EventCover src={event.imageUrl} id={event.id} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute top-6 right-6">
                       <Badge className="bg-accent text-primary border-none font-black text-[7px] uppercase px-4 py-1.5 rounded-full shadow-lg">{event.type || 'CONFERENCE'}</Badge>
                    </div>
                    <div className="absolute bottom-6 left-8 right-8">
                       <h4 className="text-2xl font-black uppercase italic text-white leading-none truncate drop-shadow-xl"><AutoTranslate>{event.title}</AutoTranslate></h4>
                    </div>
                  </div>
                  <CardContent className="p-8 space-y-6">
                    <p className="text-sm text-slate-400 font-medium italic leading-relaxed line-clamp-2">"<AutoTranslate>{event.description}</AutoTranslate>"</p>
                    
                    <div className="pt-6 border-t border-white/5 grid grid-cols-2 gap-4">
                       <div className="space-y-1">
                          <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5"><Calendar className="h-3 w-3" /> Date</span>
                          <p className="text-xs font-bold text-white uppercase italic">{event.date}</p>
                       </div>
                       <div className="space-y-1 text-right">
                          <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5 justify-end"><MapPin className="h-3 w-3" /> Sector</span>
                          <p className="text-xs font-bold text-white uppercase italic truncate">{event.location}</p>
                       </div>
                    </div>

                    <Button 
                      onClick={() => handleRegister(event)}
                      disabled={registered || registering === event.id}
                      className={cn(
                        "w-full h-14 rounded-2xl font-black uppercase italic text-[10px] shadow-xl transition-all",
                        registered ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "bg-accent text-primary hover:brightness-110"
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
    </div>
  );
}
