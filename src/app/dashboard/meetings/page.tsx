
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon, Clock, Users, Video, Plus, Radio, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useUser, useFirestore } from "@/firebase";
import { collection, serverTimestamp } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";

const MEETINGS = [
  {
    id: "briefing-001",
    title: "Global Mandate Briefing",
    type: "VIRTUAL",
    date: new Date(),
    time: "09:00 AM - 10:30 AM",
    participants: 124,
    host: "Global Hub HQ",
  },
  {
    id: "strategy-002",
    title: "Regional Strategy Council",
    type: "VIRTUAL",
    date: new Date(new Date().setDate(new Date().getDate() + 1)),
    time: "02:00 PM - 03:30 PM",
    participants: 45,
    host: "European Sector",
  },
  {
    id: "orientation-003",
    title: "New Citizen Orientation",
    type: "HYBRID",
    date: new Date(new Date().setDate(new Date().getDate() + 3)),
    time: "11:00 AM - 12:00 PM",
    participants: 88,
    host: "Academy Dept",
  }
];

export default function MeetingsPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();

  const handleEnterRoom = (meetingId: string) => {
    toast({
      title: "Establishing Secure Link",
      description: "Connecting to the encrypted briefing room...",
    });
    router.push(`/dashboard/meetings/${meetingId}`);
  };

  const handleSignalSupport = async () => {
    if (!user) return;
    try {
      await addDocumentNonBlocking(collection(firestore, "support_signals"), {
        userId: user.uid,
        email: user.email || "anonymous@hub.net",
        subject: "Tactical Briefing Interference",
        message: "Citizen requested immediate tactical support from the Briefing Room terminal.",
        status: "PENDING",
        createdAt: serverTimestamp()
      });
      toast({
        title: "Support Signal Dispatched",
        description: "High Command has been notified. Tactical support is incoming.",
      });
    } catch (e) {
      toast({ variant: "destructive", title: "Signal Blocked", description: "Communication interference detected." });
    }
  };

  const handleScheduleBriefing = () => {
    toast({
      title: "Scheduling Protocol Initiated",
      description: "Requesting slot from High Command... Status: Pending.",
    });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-10 animate-fade-in">
      <div className="lg:col-span-8 space-y-12">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <Radio className="h-4 w-4 animate-pulse" />
              Live Briefings
            </div>
            <h2 className="text-5xl md:text-8xl font-black italic uppercase leading-none">The Briefing Room</h2>
            <p className="text-muted-foreground text-lg md:text-xl font-medium">Coordinate with global Hub leaders and receive strategic updates.</p>
          </div>
          <Button 
            onClick={handleScheduleBriefing}
            className="bg-primary text-white h-16 px-12 rounded-full font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/30 hidden md:flex"
          >
            <Plus className="h-5 w-5 mr-2" />
            Schedule Briefing
          </Button>
        </header>

        <div className="space-y-8">
          <h3 className="font-black text-2xl flex items-center gap-3 uppercase tracking-tight">
            <CalendarIcon className="h-7 w-7 text-primary" />
            Upcoming Engagements
          </h3>
          <div className="space-y-8">
            {MEETINGS.map((meeting) => (
              <Card key={meeting.id} className="border-none bg-[#0b0e14] text-white shadow-2xl hover:scale-[1.01] transition-all duration-500 overflow-hidden group rounded-[3.5rem] relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                  <Shield className="h-64 w-64" />
                </div>
                
                <div className="flex flex-col md:flex-row relative z-10">
                  <div className="bg-white/5 p-12 flex flex-col items-center justify-center border-r border-white/5 min-w-[180px] group-hover:bg-primary transition-colors">
                    <span className="text-[11px] uppercase font-black text-slate-500 tracking-[0.3em] group-hover:text-white/70 transition-colors">
                      {meeting.date.toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                    <span className="text-6xl font-black text-primary group-hover:text-white transition-colors mt-2">
                      {meeting.date.getDate()}
                    </span>
                  </div>
                  <CardContent className="p-12 flex-1 flex flex-col md:flex-row md:items-center justify-between gap-10">
                    <div className="space-y-5">
                      <div className="flex items-center gap-4">
                        <Badge className="text-[10px] font-black tracking-[0.2em] px-4 py-1.5 bg-primary text-white uppercase border-none rounded-full">{meeting.type}</Badge>
                        <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Commanded by {meeting.host}</span>
                      </div>
                      <CardTitle className="text-4xl font-black uppercase italic group-hover:text-primary transition-colors leading-none">{meeting.title}</CardTitle>
                      <div className="flex flex-wrap gap-8 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">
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
                      className="shrink-0 h-16 px-12 rounded-full bg-white text-black font-black uppercase tracking-widest text-xs shadow-xl shadow-white/5"
                      onClick={() => handleEnterRoom(meeting.id)}
                    >
                      <Video className="h-4 w-4 mr-2" />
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
        <Card className="border-none shadow-2xl rounded-[3rem] bg-white p-8 overflow-hidden">
          <CardHeader className="p-4 mb-4">
            <CardTitle className="text-3xl font-black uppercase italic text-primary">Command Calendar</CardTitle>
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
            <CardTitle className="text-4xl font-black uppercase italic leading-none">Signal HQ</CardTitle>
          </CardHeader>
          <CardContent className="p-0 space-y-8 relative z-10">
            <p className="text-slate-400 text-xl font-medium leading-relaxed italic">
              "Encountering interference or need to reschedule a briefing? Contact your Sector Lead immediately."
            </p>
            <Button 
              onClick={handleSignalSupport}
              className="w-full h-16 rounded-full bg-white text-black font-black uppercase tracking-widest text-xs shadow-xl shadow-white/5 transition-all"
            >
              Signal Support
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
