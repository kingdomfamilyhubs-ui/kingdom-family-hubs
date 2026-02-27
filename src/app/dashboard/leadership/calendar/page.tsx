
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  Users, 
  Video, 
  Plus, 
  Shield, 
  Globe,
  Loader2,
  ChevronRight,
  Flame,
  Music,
  Star
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const YEARLY_PROGRAMS = [
  {
    title: "Global Mandate Conference",
    date: "July 12 - 15",
    type: "GLOBAL",
    description: "Annual gathering for territorial alignment and mantle impartation.",
    icon: Flame
  },
  {
    title: "Prophetic Rehearsals",
    date: "Every Tuesday",
    type: "MINISTRY",
    description: "Equipping the Identify team for spiritual precision.",
    icon: Music
  },
  {
    title: "Leadership Deployment",
    date: "December 05",
    type: "DEPLOY",
    description: "Official commissioning of new Hub Sector commanders.",
    icon: Star
  }
];

export default function GlobalCalendar() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const { toast } = useToast();

  const handleRegister = (title: string) => {
    toast({ title: "Registration Synchronized", description: `You are aligned for ${title}.` });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-24">
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <CalendarIcon className="h-4 w-4" />
          Command Calendar
        </div>
        <h2 className="text-5xl md:text-7xl font-black italic uppercase leading-none text-slate-900">Yearly Programs</h2>
        <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-2xl">
          Coordinate with the global GIFGC schedule. Align your local Hub with church-wide initiatives and mandate cycles.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* CALENDAR SECTOR */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="rounded-[3rem] border-none bg-white shadow-2xl p-8 overflow-hidden">
            <div className="space-y-6">
              <h3 className="text-2xl font-black uppercase italic text-primary leading-none">Global Schedule</h3>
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

          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-8 relative overflow-hidden shadow-2xl group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <Shield className="h-32 w-32" />
            </div>
            <div className="relative z-10 space-y-6">
              <h4 className="text-2xl font-black uppercase italic italic leading-none">Schedule Signal</h4>
              <p className="text-slate-400 text-sm font-medium leading-relaxed italic">
                Need to add a regional briefing to the global grid?
              </p>
              <Button className="w-full h-14 bg-white text-black font-black uppercase text-[10px] rounded-2xl shadow-xl">
                Request Slot
              </Button>
            </div>
          </Card>
        </div>

        {/* PROGRAMS SECTOR */}
        <div className="lg:col-span-8 space-y-8">
          <h3 className="text-2xl font-black uppercase italic flex items-center gap-3">
            <Globe className="h-6 w-6 text-primary" />
            Church-Wide Initiatives
          </h3>
          
          <div className="grid gap-6">
            {YEARLY_PROGRAMS.map((program) => (
              <Card key={program.title} className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden group hover:scale-[1.01] transition-all">
                <CardContent className="p-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
                  <div className="flex items-start gap-6">
                    <div className="h-16 w-16 rounded-[1.5rem] bg-slate-900 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors shrink-0">
                      <program.icon className="h-8 w-8" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <Badge className="bg-primary/10 text-primary border-none text-[8px] font-black uppercase tracking-widest px-2 py-0.5">{program.type}</Badge>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{program.date}</span>
                      </div>
                      <h4 className="text-2xl font-black uppercase italic text-slate-900 leading-none">{program.title}</h4>
                      <p className="text-slate-500 text-sm font-medium leading-relaxed italic line-clamp-2">"{program.description}"</p>
                    </div>
                  </div>
                  <Button 
                    className="h-14 px-8 bg-slate-900 text-white rounded-2xl font-black uppercase text-[10px] hover:bg-primary transition-colors whitespace-nowrap"
                    onClick={() => handleRegister(program.title)}
                  >
                    Align Now
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
