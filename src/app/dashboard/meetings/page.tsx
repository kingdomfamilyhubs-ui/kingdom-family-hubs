"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon, Clock, Users, Video, Radio, MonitorPlay, ChevronRight, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useUser, useFirestore } from "@/firebase";
import { collection, serverTimestamp } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";

interface Meeting {
  id: string;
  title: string;
  type: string;
  date: Date;
  time: string;
  participants: number;
  host: string;
}

export default function MeetingsPage() {
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const now = new Date();
    setDate(now);
    
    // Initialize meetings data on client to avoid hydration mismatch
    setMeetings([
      {
        id: "briefing-001",
        title: "Global Mandate Briefing",
        type: "VIRTUAL",
        date: now,
        time: "09:00 AM - 10:30 AM",
        participants: 124,
        host: "Global Hub HQ",
      },
      {
        id: "strategy-002",
        title: "Regional Strategy Council",
        type: "VIRTUAL",
        date: new Date(new Date().setDate(now.getDate() + 1)),
        time: "02:00 PM - 03:30 PM",
        participants: 45,
        host: "European Sector",
      }
    ]);
  }, []);

  const handleEnterRoom = (meetingId: string, title: string) => {
    toast({
      title: "Establishing Secure Link",
      description: `Connecting to ${title}...`,
    });
    router.push(`/dashboard/meetings/${meetingId}?title=${encodeURIComponent(title)}`, { scroll: false });
  };

  const handleSignalSupport = () => {
    if (!user) return;
    addDocumentNonBlocking(collection(firestore, "support_signals"), {
      userId: user.uid,
      email: user.email || "anonymous@hub.net",
      subject: "Briefing Room Interference",
      message: "Citizen requested immediate technical support from the Briefing Room terminal.",
      status: "PENDING",
      createdAt: serverTimestamp()
    });
    toast({
      title: "Support Signal Dispatched",
      description: "Technical support has been notified and is synchronizing.",
    });
  };

  if (!date || meetings.length === 0) return (
    <div className="p-40 text-center flex flex-col items-center gap-4">
      <Loader2 className="animate-spin h-8 w-8 text-primary opacity-20" />
      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Synchronizing Time...</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-10 animate-fade-in">
      <div className="lg:col-span-8 space-y-12">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <Radio className="h-4 w-4 animate-pulse" />
              Live Briefings
            </div>
            <h2 className="text-5xl md:text-8xl font-black italic uppercase leading-none text-slate-900">Briefing Room</h2>
            <p className="text-muted-foreground text-lg md:text-xl font-medium">Coordinate with global leaders and receive institutional updates.</p>
          </div>
        </header>

        <Card className="rounded-[3rem] border-none bg-primary text-white p-10 shadow-2xl relative overflow-hidden group border-l-8 border-accent transition-all hover:scale-[1.01] cursor-pointer" onClick={() => router.push('/dashboard/meetings/global-briefing')}>
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-700">
            <MonitorPlay className="h-32 w-32 text-accent" />
          </div>
          <div className="relative z-10 space-y-8">
            <div className="space-y-4">
              <Badge className="bg-accent text-white border-none px-4 py-1.5 font-black text-[9px] uppercase tracking-widest rounded-full">Primary Signal</Badge>
              <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Global Meeting Room</h3>
              <p className="text-white/60 text-base md:text-lg font-medium italic max-w-xl leading-relaxed">
                "Enter the authorized global briefing for all members, leaders, and guests. Direct synchronization with High Command."
              </p>
            </div>
            <Button 
              className="h-16 px-12 bg-white text-primary hover:bg-accent hover:text-white rounded-2xl font-black uppercase text-xs shadow-2xl transition-all"
            >
              Enter Global Briefing <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </Card>

        <div className="space-y-8">
          <h3 className="font-black text-2xl flex items-center gap-3 uppercase tracking-tight">
            <CalendarIcon className="h-7 w-7 text-primary" />
            Upcoming Briefings
          </h3>
          <div className="space-y-8">
            {meetings.map((meeting) => (
              <Card key={meeting.id} className="border-none bg-white text-slate-900 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden group rounded-[3.5rem] relative border border-slate-50">
                <div className="flex flex-col md:flex-row relative z-10">
                  <div className="bg-slate-50 p-12 flex flex-col items-center justify-center border-r border-slate-100 min-w-[180px] group-hover:bg-primary group-hover:text-white transition-colors">
                    <span className="text-[11px] uppercase font-black text-slate-400 group-hover:text-white/70 transition-colors tracking-[0.3em]">
                      {meeting.date.toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                    <span className="text-6xl font-black text-primary group-hover:text-white transition-colors mt-2">
                      {meeting.date.getDate()}
                    </span>
                  </div>
                  <CardContent className="p-12 flex-1 flex flex-col md:flex-row md:items-center justify-between gap-10">
                    <div className="space-y-5">
                      <div className="flex items-center gap-4">
                        <Badge className="text-[10px] font-black tracking-[0.2em] px-4 py-1.5 bg-primary/10 text-primary uppercase border-none rounded-full">{meeting.type}</Badge>
                        <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Host: {meeting.host}</span>
                      </div>
                      <CardTitle className="text-3xl font-black uppercase italic group-hover:text-primary transition-colors leading-none">{meeting.title}</CardTitle>
                      <div className="flex wrap gap-8 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-primary" />
                          {meeting.time}
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-primary" />
                          {meeting.participants} Joined
                        </div>
                      </div>
                    </div>
                    <Button 
                      className="shrink-0 h-16 px-12 rounded-full bg-[#0b0e14] text-white font-black uppercase tracking-widest text-xs shadow-xl"
                      onClick={() => handleEnterRoom(meeting.id, meeting.title)}
                    >
                      <Video className="h-4 w-4 mr-2 text-primary" />
                      Enter Room
                    </Button>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 space-y-10">
        <Card className="border-none shadow-2xl rounded-[3rem] bg-white p-8 overflow-hidden border border-slate-50">
          <CardHeader className="p-4 mb-4">
            <CardTitle className="text-3xl font-black uppercase italic text-primary">Calendar</CardTitle>
          </CardHeader>
          <CardContent className="p-2">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="rounded-md border-none p-0 w-full"
              classNames={{
                day_selected: "bg-primary text-white font-black hover:bg-primary rounded-xl",
                day_today: "bg-slate-100 text-primary font-black rounded-xl",
                day: "h-14 w-14 text-base font-bold rounded-xl hover:bg-slate-50 transition-colors",
                head_cell: "text-slate-400 font-black uppercase tracking-widest text-[10px] p-2",
                caption_label: "text-xl font-black uppercase tracking-tight mb-4",
              }}
            />
          </CardContent>
        </Card>

        <Card className="border-none shadow-2xl rounded-[3.5rem] bg-[#0b0e14] text-white p-10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-48 h-48 bg-primary/20 rounded-full blur-3xl -mr-24 -mt-24 group-hover:scale-125 transition-transform duration-700" />
          <div className="absolute bottom-0 left-0 opacity-5 pointer-events-none p-4">
             <Shield className="h-32 w-32" />
          </div>
          
          <CardHeader className="p-0 mb-8 relative z-10">
            <CardTitle className="text-4xl font-black uppercase italic leading-none">Support</CardTitle>
          </CardHeader>
          <CardContent className="p-0 space-y-8 relative z-10">
            <p className="text-slate-400 text-xl font-medium leading-relaxed italic">
              "Experiencing technical interference during a briefing? Contact High Command for assistance."
            </p>
            <Button 
              onClick={handleSignalSupport}
              className="w-full h-16 rounded-full bg-white text-black font-black uppercase tracking-widest text-xs shadow-xl transition-all"
            >
              Signal Support
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
