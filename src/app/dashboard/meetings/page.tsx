
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon, Clock, Users, Video, MapPin, Plus, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Separator } from "@/components/ui/separator";

const MEETINGS = [
  {
    id: 1,
    title: "Monthly Global Hub Briefing",
    type: "Virtual",
    date: new Date(),
    time: "09:00 AM - 10:30 AM",
    participants: 124,
    host: "Kingdom Leadership Team",
    link: "https://zoom.us/example"
  },
  {
    id: 2,
    title: "Leadership Workshop: Effective Communication",
    type: "Virtual",
    date: new Date(new Date().setDate(new Date().getDate() + 1)),
    time: "02:00 PM - 03:30 PM",
    participants: 45,
    host: "Sarah Johnson",
    link: "https://zoom.us/example"
  },
  {
    id: 3,
    title: "Academy New Student Orientation",
    type: "Virtual",
    date: new Date(new Date().setDate(new Date().getDate() + 3)),
    time: "11:00 AM - 12:00 PM",
    participants: 88,
    host: "Registrar Office",
    link: "https://zoom.us/example"
  }
];

export default function MeetingsPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
      <div className="lg:col-span-8 space-y-8">
        <header className="flex justify-between items-end">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold font-headline text-primary">Meetings & Events</h2>
            <p className="text-muted-foreground">Stay updated with upcoming hub gatherings and global events.</p>
          </div>
          <Button className="bg-primary text-primary-foreground hidden md:flex">
            <Plus className="h-4 w-4 mr-2" />
            Schedule Meeting
          </Button>
        </header>

        <div className="space-y-4">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-primary" />
            Upcoming Meetings
          </h3>
          <div className="space-y-4">
            {MEETINGS.map((meeting) => (
              <Card key={meeting.id} className="border-none ring-1 ring-border shadow-sm hover:ring-primary/20 transition-all overflow-hidden group">
                <div className="flex flex-col md:flex-row">
                  <div className="bg-primary/5 p-6 flex flex-col items-center justify-center border-r min-w-[120px]">
                    <span className="text-xs uppercase font-bold text-primary/60">
                      {meeting.date.toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                    <span className="text-3xl font-bold text-primary">
                      {meeting.date.getDate()}
                    </span>
                  </div>
                  <CardContent className="p-6 flex-1 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[10px] h-5">{meeting.type}</Badge>
                        <span className="text-xs text-muted-foreground">Hosted by {meeting.host}</span>
                      </div>
                      <CardTitle className="text-xl group-hover:text-primary transition-colors">{meeting.title}</CardTitle>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-4 w-4" />
                          {meeting.time}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="h-4 w-4" />
                          {meeting.participants} Joined
                        </div>
                      </div>
                    </div>
                    <Button className="shrink-0 bg-accent text-accent-foreground hover:bg-accent/80 font-bold border-none">
                      <Video className="h-4 w-4 mr-2" />
                      Join Meeting
                    </Button>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 space-y-8">
        <Card className="border-none ring-1 ring-border shadow-md">
          <CardHeader>
            <CardTitle>Calendar</CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="rounded-md border-none p-0"
            />
          </CardContent>
        </Card>

        <Card className="border-none ring-1 ring-border shadow-md bg-accent/10">
          <CardHeader>
            <CardTitle className="text-lg">Need help?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              If you are having trouble joining a virtual meeting or need to reschedule, please contact your hub administrator.
            </p>
            <Button variant="outline" className="w-full bg-white">
              Contact Support
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
