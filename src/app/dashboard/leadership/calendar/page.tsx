"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  Users, 
  Plus, 
  Shield, 
  Globe,
  Loader2,
  ChevronRight,
  Flame,
  Music,
  Star,
  Trash2,
  Edit3,
  X,
  CalendarCheck
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, doc, serverTimestamp, deleteDoc, setDoc } from "firebase/firestore";
import { setDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com"];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

const EVENT_ICONS: any = {
  GLOBAL: Flame,
  MINISTRY: Music,
  DEPLOY: Star,
  LOCAL: Globe
};

export default function GlobalCalendar() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isManaging, setIsManaging] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [form, setForm] = useState({
    title: "",
    date: "",
    type: "GLOBAL",
    description: "",
    location: "Global Grid"
  });

  // Hydration protection
  useEffect(() => {
    const now = new Date();
    setDate(now);
    setForm(prev => ({ ...prev, date: now.toISOString().split('T')[0] }));
  }, []);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const eventsQuery = useMemoFirebase(() => 
    query(collection(firestore, "calendar_events"), orderBy("date", "asc")),
    [firestore]
  );
  const { data: events, isLoading } = useCollection(eventsQuery);

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber) || profile?.roleId === "High Command";

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;

    try {
      const eventId = selectedEvent ? selectedEvent.id : doc(collection(firestore, "calendar_events")).id;
      const eventRef = doc(firestore, "calendar_events", eventId);
      
      await setDoc(eventRef, {
        ...form,
        id: eventId,
        createdAt: selectedEvent ? selectedEvent.createdAt : serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });

      toast({ title: selectedEvent ? "Event Corrected" : "Event Dispatched" });
      setIsEditing(false);
      setSelectedEvent(null);
      setForm({
        title: "",
        date: new Date().toISOString().split('T')[0],
        type: "GLOBAL",
        description: "",
        location: "Global Grid"
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Failed" });
    }
  };

  const handleDeleteEvent = async () => {
    if (!eventToDelete) return;
    try {
      await deleteDoc(doc(firestore, "calendar_events", eventToDelete));
      toast({ title: "Signal Terminated" });
      setEventToDelete(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Termination Failed" });
    }
  };

  const openEdit = (event: any) => {
    setSelectedEvent(event);
    setForm({
      title: event.title,
      date: event.date,
      type: event.type,
      description: event.description,
      location: event.location
    });
    setIsEditing(true);
  };

  const openNew = () => {
    setSelectedEvent(null);
    setForm({
      title: "",
      date: new Date().toISOString().split('T')[0],
      type: "GLOBAL",
      description: "",
      location: "Global Grid"
    });
    setIsEditing(true);
  };

  const selectedDateString = date?.toISOString().split('T')[0];
  const filteredEvents = events?.filter(e => e.date === selectedDateString) || [];
  const upcomingEvents = events?.filter(e => e.date >= new Date().toISOString().split('T')[0]) || [];

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      <header className="space-y-4 px-2">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <CalendarIcon className="h-4 w-4" />
              Command Calendar
            </div>
            <h2 className="text-5xl md:text-7xl font-black italic uppercase leading-none text-slate-900">Global Schedule</h2>
          </div>
          
          {isAdmin && (
            <Button 
              variant="outline" 
              className={`h-12 rounded-xl font-black uppercase text-[10px] gap-2 border-2 ${isManaging ? 'bg-primary text-white border-primary' : 'text-slate-400 border-slate-200'}`}
              onClick={() => setIsManaging(!isManaging)}
            >
              <CalendarCheck className="h-4 w-4" />
              {isManaging ? "Close Terminal" : "Event Command"}
            </Button>
          )}
        </div>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">
          Coordinate with the global GIFGC schedule. Align your local Hub with church-wide initiatives and mandate cycles.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-8">
          <Card className="rounded-[3rem] border-none bg-white shadow-2xl p-8 overflow-hidden">
            <div className="space-y-6">
              <h3 className="text-2xl font-black uppercase italic text-primary leading-none">Grid Interface</h3>
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-md border-none p-0 w-full"
                classNames={{
                  day_selected: "bg-primary text-white font-black hover:bg-primary rounded-xl",
                  day_today: "bg-slate-100 text-primary font-black rounded-xl",
                  day: "h-12 w-12 text-sm font-bold rounded-xl hover:bg-slate-50 transition-colors",
                  head_cell: "text-slate-400 font-black uppercase tracking-widest text-[9px] p-2",
                  caption_label: "text-lg font-black uppercase tracking-tight mb-4",
                }}
              />
            </div>
          </Card>

          {isManaging && isAdmin && (
            <div className="animate-in fade-in slide-in-from-top-4 duration-500">
              <Dialog open={isEditing} onOpenChange={setIsEditing}>
                <DialogTrigger asChild>
                  <Button onClick={openNew} className="w-full h-16 bg-primary text-white font-black uppercase rounded-[1.5rem] shadow-2xl tracking-widest text-xs">
                    <Plus className="h-5 w-5 mr-2" />
                    Dispatch New Event
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
                  <DialogHeader>
                    <DialogTitle className="text-3xl font-black uppercase italic">
                      {selectedEvent ? 'Correct Signal' : 'Schedule Dispatch'}
                    </DialogTitle>
                    <DialogDescription className="text-slate-400">
                      Coordinate tactical events for the global body.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSaveEvent} className="space-y-6 pt-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Event Title</Label>
                      <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} required />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Date</Label>
                        <Input type="date" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Type</Label>
                        <Select onValueChange={(v) => setForm({...form, type: v})} value={form.type}>
                          <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                            <SelectValue placeholder="Type" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#0b0e14] text-white border-white/10">
                            <SelectItem value="GLOBAL">GLOBAL</SelectItem>
                            <SelectItem value="MINISTRY">MINISTRY</SelectItem>
                            <SelectItem value="DEPLOY">DEPLOY</SelectItem>
                            <SelectItem value="LOCAL">LOCAL</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Intelligence Details</Label>
                      <Textarea className="bg-white/5 border-white/10 min-h-[100px] rounded-xl text-white text-xs p-4" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} required />
                    </div>

                    <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">
                      {selectedEvent ? 'Update Signal' : 'Dispatch Event'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-8">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-2xl font-black uppercase italic flex items-center gap-3">
              <Globe className="h-6 w-6 text-primary" />
              {date ? date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) : 'Upcoming Signals'}
            </h3>
            <Badge className="bg-slate-100 text-slate-500 border-none font-black text-[10px] uppercase px-3 py-1">
              {filteredEvents.length} Active
            </Badge>
          </div>
          
          <div className="grid gap-6">
            {isLoading ? (
              <div className="py-20 text-center opacity-30"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>
            ) : filteredEvents.length === 0 ? (
              <div className="text-center py-20 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                <p className="text-[10px] font-black uppercase text-slate-400">No events scheduled for this coordinate.</p>
              </div>
            ) : (
              filteredEvents.map((event) => {
                const Icon = EVENT_ICONS[event.type] || Globe;
                return (
                  <Card key={event.id} className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden group hover:scale-[1.01] transition-all relative">
                    {isManaging && isAdmin && (
                      <div className="absolute top-4 right-4 z-30 flex gap-2">
                        <Button size="icon" variant="ghost" className="h-9 w-9 bg-slate-100 rounded-full hover:bg-primary hover:text-white transition-colors" onClick={() => openEdit(event)}>
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-9 w-9 bg-slate-100 rounded-full hover:bg-red-500 hover:text-white transition-colors" onClick={() => setEventToDelete(event.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                    <CardContent className="p-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
                      <div className="flex items-start gap-6">
                        <div className="h-16 w-16 rounded-[1.5rem] bg-slate-900 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
                          <Icon className="h-8 w-8" />
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <Badge className="bg-primary/10 text-primary border-none text-[8px] font-black uppercase tracking-widest px-2 py-0.5">{event.type}</Badge>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{event.location || 'Global Grid'}</span>
                          </div>
                          <h4 className="text-2xl font-black uppercase italic text-slate-900 leading-none">{event.title}</h4>
                          <p className="text-slate-500 text-sm font-medium leading-relaxed italic line-clamp-2">"{event.description}"</p>
                        </div>
                      </div>
                      <Button 
                        className="h-14 px-8 bg-slate-900 text-white rounded-2xl font-black uppercase text-[10px] hover:bg-primary transition-colors whitespace-nowrap"
                        onClick={() => toast({ title: "Aligned", description: "Event coordinates saved." })}
                      >
                        Align Now
                        <ChevronRight className="ml-2 h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>

          <AlertDialog open={!!eventToDelete} onOpenChange={() => setEventToDelete(null)}>
            <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10">
              <AlertDialogHeader>
                <div className="h-16 w-16 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6">
                  <Trash2 className="h-8 w-8 text-red-500" />
                </div>
                <AlertDialogTitle className="text-2xl font-black uppercase italic text-center">Terminate Event?</AlertDialogTitle>
                <AlertDialogDescription className="text-slate-400 text-center pt-4">
                  "This action will remove the scheduled coordinate from the global calendar."
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="pt-8 flex gap-4">
                <AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1">Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteEvent} className="bg-red-600 rounded-full flex-1">Terminate</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {filteredEvents.length === 0 && upcomingEvents.length > 0 && (
            <div className="space-y-6 pt-10 border-t border-slate-100">
              <h3 className="text-lg font-black uppercase italic text-slate-400 px-2">Upcoming Global Signals</h3>
              <div className="grid gap-4">
                {upcomingEvents.slice(0, 3).map((event) => (
                  <div key={event.id} className="flex items-center justify-between p-6 rounded-2xl bg-white shadow-sm border border-slate-50">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                        <CalendarIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-black uppercase italic text-sm text-slate-900">{event.title}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase">{new Date(event.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <Button variant="ghost" className="text-primary font-black uppercase text-[10px]" onClick={() => setDate(new Date(event.date))}>
                      View
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}