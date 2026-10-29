
"use client";

import React, { useState, useEffect, useRef } from "react";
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
  CalendarCheck, 
  RotateCcw,
  ImageIcon,
  Camera,
  ShieldCheck
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, doc, serverTimestamp, deleteDoc, setDoc } from "firebase/firestore";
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
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";
import { AutoTranslate } from "@/components/auto-translate";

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

function EventImage({ src, alt }: { src?: string, alt: string }) {
  const resolved = useResolvedMedia(src);
  if (!resolved && !src) return <div className="w-full h-full bg-[#0b0e14] flex items-center justify-center"><CalendarIcon className="h-8 w-8 text-white/5" /></div>;
  return <img src={resolved || src} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={alt} />;
}

export default function GlobalCalendar() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [isManaging, setIsManaging] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    date: "",
    type: "GLOBAL",
    description: "",
    location: "Online",
    imageUrl: ""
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

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber) || profile?.roleId === "High Command" || profile?.roleId === "Coordinator";

  const handleHeaderUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const signalId = `event_header_${Date.now()}`;
      await storeMedia(signalId, file);
      setForm(prev => ({ ...prev, imageUrl: signalId }));
      toast({ title: "Visual Signal Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setIsUploading(false);
    }
  };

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

      toast({ title: selectedEvent ? "Event Updated" : "Event Added" });
      setIsEditing(false);
      setSelectedEvent(null);
      setForm({
        title: "",
        date: new Date().toISOString().split('T')[0],
        type: "GLOBAL",
        description: "",
        location: "Online",
        imageUrl: ""
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Save Failed" });
    }
  };

  const handleDeleteEvent = async () => {
    if (!eventToDelete) return;
    try {
      await deleteDoc(doc(firestore, "calendar_events", eventToDelete));
      toast({ title: "Event Deleted" });
      setEventToDelete(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Failed to delete" });
    }
  };

  const handleClearPastEvents = async () => {
    if (!isAdmin || !events) return;
    const today = new Date().toISOString().split('T')[0];
    const pastEvents = events.filter(e => e.date < today);
    
    if (pastEvents.length === 0) {
      toast({ title: "Calendar Up to Date", description: "No past events found to remove." });
      return;
    }

    setLoading(true);
    try {
      const promises = pastEvents.map(e => deleteDoc(doc(firestore, "calendar_events", e.id)));
      await Promise.all(promises);
      toast({ title: "Clean Up Complete", description: `Removed ${pastEvents.length} past events.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Clean Up Failed" });
    } finally {
      setLoading(false);
    }
  };

  const openEdit = (event: any) => {
    setSelectedEvent(event);
    setForm({
      title: event.title,
      date: event.date,
      type: event.type,
      description: event.description,
      location: event.location,
      imageUrl: event.imageUrl || ""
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
      location: "Online",
      imageUrl: ""
    });
    setIsEditing(true);
  };

  const selectedDateString = date?.toISOString().split('T')[0];
  const filteredEvents = events?.filter(e => e.date === selectedDateString) || [];
  const upcomingEvents = events?.filter(e => e.date >= new Date().toISOString().split('T')[0]) || [];

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-accent font-black uppercase tracking-widest text-[9px]">
              <CalendarIcon className="h-3.5 w-3.5" />
              Church Calendar
            </div>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">Events Schedule</h2>
          </div>
          
          {isAdmin && (
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className={cn(
                  "h-11 px-6 rounded-xl font-black uppercase text-[10px] gap-2 border-2",
                  isManaging ? 'bg-primary text-white border-primary' : 'text-slate-400 border-slate-200'
                )}
                onClick={() => setIsManaging(!isManaging)}
              >
                <CalendarCheck className="h-4 w-4" />
                {isManaging ? "Close Manager" : "Manage Events"}
              </Button>
            </div>
          )}
        </div>
        <p className="text-muted-foreground text-xs font-medium max-w-2xl italic">
          Keep track of church gatherings, conferences, and program schedules.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-1">
        <div className="lg:col-span-5 space-y-8">
          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 border border-slate-50">
            <div className="space-y-6">
              <h3 className="text-xl font-black uppercase italic text-primary leading-none">Select Date</h3>
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-md border-none p-0 w-full"
                classNames={{
                  day_selected: "bg-accent text-white font-black hover:bg-accent rounded-xl",
                  day_today: "bg-slate-100 text-primary font-black rounded-xl",
                  day: "h-11 w-11 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors",
                  head_cell: "text-slate-400 font-black uppercase tracking-widest text-[8px] p-2",
                  caption_label: "text-base font-black uppercase tracking-tight mb-4",
                }}
              />
            </div>
          </Card>

          {isManaging && isAdmin && (
            <div className="flex flex-col gap-3 animate-in fade-in slide-in-from-top-4 duration-500">
              <Dialog open={isEditing} onOpenChange={setIsEditing}>
                <DialogTrigger asChild>
                  <Button onClick={openNew} className="w-full h-14 bg-primary text-white font-black uppercase rounded-2xl shadow-xl text-[10px]">
                    <Plus className="h-4 w-4 mr-2 text-accent" />
                    Add New Event
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-black uppercase italic text-white">
                      {selectedEvent ? 'Edit Event' : 'Add Event'}
                    </DialogTitle>
                    <DialogDescription className="text-slate-400">
                      Enter the details for the church event.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSaveEvent} className="space-y-6 pt-6">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Event Title</Label>
                      <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} required />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Strategic Banner</Label>
                      <div 
                        className="aspect-video bg-white/5 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-3 cursor-pointer overflow-hidden relative group"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {form.imageUrl ? (
                          <EventImage src={form.imageUrl} alt="Form Preview" />
                        ) : (
                          <>
                            <ImageIcon className="h-8 w-8 text-slate-600 group-hover:text-primary transition-colors" />
                            <span className="text-[9px] font-black uppercase text-slate-500">Authorized Image Sync</span>
                          </>
                        )}
                        {isUploading && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                          </div>
                        )}
                      </div>
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleHeaderUpload} />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Date</Label>
                        <Input type="date" className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} required />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Category</Label>
                        <Select onValueChange={(v) => setForm({...form, type: v})} value={form.type}>
                          <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                            <SelectItem value="GLOBAL">GLOBAL</SelectItem>
                            <SelectItem value="MINISTRY">MINISTRY</SelectItem>
                            <SelectItem value="DEPLOY">DEPLOYMENT</SelectItem>
                            <SelectItem value="LOCAL">LOCAL HUB</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Location</Label>
                      <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={form.location} onChange={(e) => setForm({...form, location: e.target.value})} />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Event Description</Label>
                      <Textarea className="bg-white/5 border-white/10 min-h-[120px] rounded-xl text-white text-xs p-4" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} required />
                    </div>

                    <Button type="submit" disabled={isUploading} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl text-[10px]">
                      {isUploading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ShieldCheck className="h-5 w-5 mr-2 text-primary" />}
                      {selectedEvent ? 'Update Event' : 'Dispatch Event'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>

              <Button 
                variant="outline" 
                onClick={handleClearPastEvents}
                disabled={loading}
                className="w-full h-14 border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl font-black uppercase text-[10px] border-2"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RotateCcw className="h-4 w-4 mr-2" />}
                Delete All Past Events
              </Button>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-8">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
              <Globe className="h-5 w-5 text-accent" />
              {date ? date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) : 'Upcoming Events'}
            </h3>
            <Badge className="bg-accent/10 text-accent border-none font-black text-[9px] uppercase px-3 py-1">
              {filteredEvents.length} Active
            </Badge>
          </div>
          
          <div className="grid gap-6">
            {isLoading ? (
              <div className="py-20 text-center opacity-30"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>
            ) : filteredEvents.length === 0 ? (
              <div className="text-center py-24 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100">
                <p className="text-[10px] font-black uppercase text-slate-400">No events scheduled for this day.</p>
              </div>
            ) : (
              filteredEvents.map((event) => {
                const Icon = EVENT_ICONS[event.type] || Globe;
                return (
                  <Card key={event.id} className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden group transition-all relative border border-slate-50 flex flex-col">
                    <div className="aspect-video relative overflow-hidden bg-slate-900 shrink-0">
                      <EventImage src={event.imageUrl} alt={event.title} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      
                      {isManaging && isAdmin && (
                        <div className="absolute top-4 left-4 z-30 flex gap-2">
                          <Button size="icon" variant="ghost" className="h-9 w-9 bg-white/10 backdrop-blur-md rounded-full hover:bg-accent hover:text-white transition-colors" onClick={(e) => { e.stopPropagation(); openEdit(event); }}>
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-9 w-9 bg-red-500/20 backdrop-blur-md rounded-full hover:bg-red-500 hover:text-white transition-colors" onClick={(e) => { e.stopPropagation(); setEventToDelete(event.id); }}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      )}

                      <div className="absolute top-4 right-4">
                        <Badge className="bg-accent text-white border-none font-black text-[7px] uppercase tracking-widest px-3 py-1 rounded-full shadow-lg">{event.type}</Badge>
                      </div>

                      <div className="absolute bottom-6 left-8 right-8">
                         <h4 className="text-2xl font-black uppercase italic text-white leading-none truncate drop-shadow-xl">
                            <AutoTranslate>{event.title}</AutoTranslate>
                         </h4>
                      </div>
                    </div>

                    <CardContent className="p-8 flex flex-col gap-6 flex-1">
                      <p className="text-slate-500 text-xs font-medium leading-relaxed italic line-clamp-2">"{event.description}"</p>
                      
                      <div className="pt-6 border-t border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-6 mt-auto">
                        <div className="flex flex-wrap gap-4 text-[9px] font-black uppercase text-slate-400">
                          <span className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-primary" /> {event.location || 'Online'}</span>
                          <span className="flex items-center gap-2"><CalendarIcon className="h-3.5 w-3.5 text-primary" /> {event.date}</span>
                        </div>
                        <Button 
                          className="h-11 px-8 bg-[#0b0e14] text-white rounded-xl font-black uppercase text-[10px] hover:bg-black transition-all whitespace-nowrap shadow-xl"
                          onClick={() => toast({ title: "Registration Synchronized", description: "Your signal is confirmed for this event." })}
                        >
                          Attend Signal
                          <ChevronRight className="ml-2 h-3.5 w-3.5 text-primary" />
                        </Button>
                      </div>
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
                <AlertDialogTitle className="text-xl font-black uppercase italic text-center">Terminate Signal?</AlertDialogTitle>
                <AlertDialogDescription className="text-slate-400 text-center pt-4 italic">
                  "This action will permanently remove this event coordinate from the church grid."
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="pt-8 flex gap-4">
                <AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1 h-12 text-[10px] font-black uppercase">Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteEvent} className="bg-red-600 rounded-full flex-1 h-12 text-[10px] font-black uppercase">Terminate</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {filteredEvents.length === 0 && upcomingEvents.length > 0 && (
            <div className="space-y-6 pt-10 border-t border-slate-100">
              <h3 className="text-sm font-black uppercase italic text-slate-400 px-2 tracking-widest">Upcoming Signals</h3>
              <div className="grid gap-4">
                {upcomingEvents.slice(0, 3).map((event) => (
                  <div key={event.id} className="flex items-center justify-between p-6 rounded-[1.8rem] bg-white shadow-sm border border-slate-50 group hover:border-accent/20 transition-all cursor-pointer" onClick={() => setDate(new Date(event.date))}>
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-accent/10 group-hover:text-accent transition-colors">
                        <CalendarIcon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-black uppercase italic text-xs text-slate-900"><AutoTranslate>{event.title}</AutoTranslate></p>
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{format(new Date(event.date), "EEE, MMM do")}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-accent" />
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

