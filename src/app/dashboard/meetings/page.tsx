"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon, Clock, Users, Video, MapPin, Plus, ExternalLink, Radio } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Separator } from "@/components/ui/separator";

const MEETINGS = [
  {
    id: 1,
    title: "Global Mandate Briefing",
    type: "VIRTUAL",
    date: new Date(),
    time: "09:00 AM - 10:30 AM",
    participants: 124,
    host: "Global Hub HQ",
    link: "https://zoom.us/example"
  },
  {
    id: 2,
    title: "Regional Strategy Council",
    type: "VIRTUAL",
    date: new Date(new Date().setDate(new Date().getDate() + 1)),
    time: "02:00 PM - 03:30 PM",
    participants: 45,
    host: "European Sector",
    link: "https://zoom.us/example"
  },
  {
    id: 3,
    title: "New Citizen Orientation",
    type: "HYBRID",
    date: new Date(new Date().setDate(new Date().getDate() + 3)),
    time: "11:00 AM - 12:00 PM",
    participants: 88,
    host: "Academy Dept",
    link: "https://zoom.us/example"
  }
];

export default function MeetingsPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-10 animate-fade-in">
      <div className="lg:col-span-8 space-y-12">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <Radio className="h-4 w-4 animate-pulse" />
              Live Briefings
            </div>
            <h2 className="text-5xl md:text-7xl font-black italic uppercase leading-none">The Briefing Room</h2>
            <p className="text-muted-foreground text-lg font-medium">Coordinate with global Hub leaders and receive strategic updates.</p>
          </div>
          <Button className="bg-primary text-white h-14 px-10 rounded-full font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/30 hidden md:flex">
            <Plus className="h-5 w-5 mr-2" />
            Schedule Briefing
          </Button>
        </header>

        <div className="space-y-6">
          <h3 className="font-black text-xl flex items-center gap-3 uppercase tracking-tighter">
            <CalendarIcon className="h-6 w-6 text-primary" />
            Upcoming Engagements
          </h3>
          <div className="space-y-6">
            {MEETINGS.map((meeting) => (
              <Card key={meeting.id} className="border-none ring-1 ring-slate-200 shadow-xl hover:ring-primary/40 transition-all duration-500 overflow-hidden group bg-white rounded-[2rem]">
                <div className="flex flex-col md:flex-row">
                  <div className="bg-slate-50 p-10 flex flex-col items-center justify-center border-r border-slate-100 min-w-[160px] group-hover:bg-primary transition-colors">
                    <span className="text-[10px] uppercase font-black text-muted-foreground tracking-[0.2em] group-hover:text-white/70 transition-colors">
                      {meeting.date.toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                    <span className="text-5xl font-black text-primary group-hover:text-white transition-colors">
                      {meeting.date.getDate()}
                    </span>
                  </div>
                  <CardContent className="p-10 flex-1 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="text-[9px] font-black tracking-widest px-3 py-1 border-primary/20 text-primary uppercase">{meeting.type}</Badge>
                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Commanded by {meeting.host}</span>
                      </div>
                      <CardTitle className="text-3xl font-black uppercase italic group-hover:text-primary transition-colors leading-none">{meeting.title}</CardTitle>
                      <div className="flex flex-wrap gap-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground">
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
                    <Button className="shrink-0 h-14 px-10 rounded-full bg-primary text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20">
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
        <Card className="border-none shadow-2xl rounded-[2.5rem] bg-white p-6 overflow-hidden">
          <CardHeader className="p-4">
            <CardTitle className="text-2xl font-black uppercase">Command Calendar</CardTitle>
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
                day: "h-12 w-12 text-base font-bold rounded-xl hover:bg-slate-50 transition-colors",
              }}
            />
          </CardContent>
        </Card>

        <Card className="border-none shadow-2xl rounded-[2.5rem] bg-primary text-white p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16" />
          <CardHeader className="p-0 mb-6">
            <CardTitle className="text-2xl font-black uppercase">Signal HQ</CardTitle>
          </CardHeader>
          <CardContent className="p-0 space-y-6">
            <p className="text-slate-100 text-lg font-medium leading-relaxed italic opacity-90">
              "Encountering interference or need to reschedule a briefing? Contact your Sector Lead immediately."
            </p>
            <Button variant="secondary" className="w-full h-14 rounded-2xl bg-white text-primary font-black uppercase tracking-widest text-xs shadow-xl">
              Signal Support
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}