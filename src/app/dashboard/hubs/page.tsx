"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MapPin, Users, Globe, Plus, Mail, Phone, ExternalLink, ShieldCheck, Search } from "lucide-react";

const HUBS = [
  {
    id: 1,
    name: "London Central Hub",
    city: "London",
    country: "United Kingdom",
    members: 145,
    leader: "Samuel O'Neill",
    meetingInfo: "Sundays at 10:00 AM, Hybrid",
    status: "ACTIVE"
  },
  {
    id: 2,
    name: "Singapore East Hub",
    city: "Singapore",
    country: "Singapore",
    members: 82,
    leader: "Evelyn Tan",
    meetingInfo: "Thursdays at 7:30 PM, In-person",
    status: "ACTIVE"
  },
  {
    id: 3,
    name: "New York Uptown Hub",
    city: "New York",
    country: "USA",
    members: 210,
    leader: "David Miller",
    meetingInfo: "Saturdays at 6:00 PM, Virtual",
    status: "ACTIVE"
  },
  {
    id: 4,
    name: "Nairobi Community Hub",
    city: "Nairobi",
    country: "Kenya",
    members: 65,
    leader: "Fatuma Aden",
    meetingInfo: "Wednesdays at 5:00 PM, In-person",
    status: "ESTABLISHING"
  }
];

export default function HubDirectory() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredHubs = HUBS.filter(hub => 
    hub.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hub.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hub.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 bg-[#0b0e14] text-white p-10 md:p-14 rounded-[3rem] shadow-2xl relative overflow-hidden">
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[120px] -z-1" />
        
        <div className="space-y-4 relative z-10">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
            <Globe className="h-5 w-5" />
            Global Grid
          </div>
          <h2 className="text-5xl md:text-7xl font-black italic uppercase leading-none">Hub Network</h2>
          <p className="text-slate-400 text-lg md:text-xl font-medium max-w-xl">Strategic neighborhood gatherings established for local spiritual oversight.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 relative z-10">
          <Button className="bg-white text-black hover:bg-slate-100 h-14 px-10 rounded-full font-black uppercase tracking-widest text-xs shadow-xl">
            <Plus className="h-5 w-5 mr-2" />
            Establish Hub
          </Button>
          <div className="relative group">
            <Input 
              placeholder="Filter by city..." 
              className="bg-white/10 border-white/20 text-white placeholder:text-white/40 pl-12 h-14 w-full md:w-80 rounded-full focus-visible:ring-primary backdrop-blur-md"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 opacity-40 group-focus-within:opacity-100 transition-opacity" />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {filteredHubs.map((hub) => (
          <Card key={hub.id} className="border-none ring-1 ring-slate-200 shadow-xl hover:ring-primary/40 transition-all duration-500 rounded-[2.5rem] bg-white group overflow-hidden">
            <div className="h-2 bg-slate-50 group-hover:bg-primary transition-colors" />
            <CardHeader className="flex flex-row items-start justify-between p-8">
              <div className="space-y-3">
                <CardTitle className="text-4xl font-black uppercase italic group-hover:text-primary transition-colors leading-none">{hub.name}</CardTitle>
                <div className="flex items-center text-muted-foreground font-bold text-sm tracking-widest uppercase">
                  <MapPin className="h-4 w-4 mr-2 text-primary" />
                  {hub.city}, {hub.country}
                </div>
              </div>
              <Badge variant={hub.status === "ACTIVE" ? "default" : "secondary"} className={hub.status === "ACTIVE" ? "bg-indigo-50 text-primary hover:bg-indigo-100 border-none px-4 py-1.5 font-black text-[10px] tracking-widest" : "bg-slate-100 text-slate-500 border-none px-4 py-1.5 font-black text-[10px] tracking-widest"}>
                {hub.status}
              </Badge>
            </CardHeader>
            <CardContent className="px-8 pb-8 space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground block uppercase font-black tracking-widest">Hub Commander</span>
                  <span className="text-lg font-bold text-slate-900">{hub.leader}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-muted-foreground block uppercase font-black tracking-widest">Active Force</span>
                  <span className="text-lg font-bold text-slate-900">{hub.members} Citizens</span>
                </div>
              </div>
              
              <div className="space-y-2 p-6 rounded-3xl bg-slate-50 border border-slate-100 italic font-medium text-slate-600 leading-relaxed relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-primary/20" />
                <span className="text-[10px] text-muted-foreground block uppercase font-black tracking-widest not-italic mb-1">Briefing Intel</span>
                "{hub.meetingInfo}"
              </div>

              <div className="flex flex-wrap gap-3">
                <Button size="lg" variant="outline" className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] border-slate-200 hover:bg-slate-50">
                  <Mail className="h-4 w-4 mr-2 text-primary" />
                  Signal
                </Button>
                <Button size="lg" variant="outline" className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] border-slate-200 hover:bg-slate-50">
                  <Phone className="h-4 w-4 mr-2 text-primary" />
                  Comm Link
                </Button>
                <Button size="lg" className="flex-[1.5] h-14 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Hub Access
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
