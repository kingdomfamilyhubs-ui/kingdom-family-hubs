
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MapPin, Users, Globe, Plus, Mail, Phone, ExternalLink, Shield, Search } from "lucide-react";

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
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 bg-[#0b0e14] text-white p-12 md:p-16 rounded-[4rem] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[120px] -z-1" />
        
        <div className="space-y-4 relative z-10">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
            <Globe className="h-5 w-5" />
            Global Grid
          </div>
          <h2 className="text-6xl md:text-8xl font-black italic uppercase leading-none">Hub Network</h2>
          <p className="text-slate-400 text-lg md:text-xl font-medium max-w-xl">Strategic neighborhood gatherings established for local spiritual oversight.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 relative z-10">
          <Button className="bg-white text-black hover:bg-slate-100 h-16 px-12 rounded-full font-black uppercase tracking-widest text-xs shadow-xl">
            <Plus className="h-5 w-5 mr-2" />
            Establish Hub
          </Button>
          <div className="relative group">
            <Input 
              placeholder="Filter by city..." 
              className="bg-white/10 border-white/20 text-white placeholder:text-white/40 pl-14 h-16 w-full md:w-80 rounded-full focus-visible:ring-primary backdrop-blur-md"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 opacity-40 group-focus-within:opacity-100 transition-opacity" />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {filteredHubs.map((hub) => (
          <Card key={hub.id} className="border-none bg-[#0b0e14] text-white shadow-2xl hover:scale-[1.01] transition-all duration-500 rounded-[3.5rem] group overflow-hidden relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
              <Shield className="h-64 w-64" />
            </div>

            <CardHeader className="flex flex-row items-start justify-between p-12 relative z-10">
              <div className="space-y-4">
                <CardTitle className="text-4xl md:text-5xl font-black uppercase italic group-hover:text-primary transition-colors leading-none">{hub.name}</CardTitle>
                <div className="flex items-center text-slate-400 font-black text-xs tracking-[0.2em] uppercase">
                  <MapPin className="h-4 w-4 mr-2 text-primary" />
                  {hub.city}, {hub.country}
                </div>
              </div>
              <Badge className={hub.status === "ACTIVE" ? "bg-primary text-white border-none px-5 py-2 font-black text-[10px] tracking-widest uppercase rounded-full" : "bg-white/10 text-slate-400 border-none px-5 py-2 font-black text-[10px] tracking-widest uppercase rounded-full"}>
                {hub.status}
              </Badge>
            </CardHeader>

            <CardContent className="px-12 pb-12 space-y-10 relative z-10">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 block uppercase font-black tracking-[0.2em]">Hub Commander</span>
                  <span className="text-xl font-bold text-white uppercase italic">{hub.leader}</span>
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 block uppercase font-black tracking-[0.2em]">Active Force</span>
                  <span className="text-xl font-bold text-white uppercase italic">{hub.members} Citizens</span>
                </div>
              </div>
              
              <div className="space-y-3 p-8 rounded-[2rem] bg-white/5 border border-white/5 italic font-medium text-slate-300 leading-relaxed relative overflow-hidden">
                <span className="text-[10px] text-primary block uppercase font-black tracking-[0.3em] not-italic mb-2">Briefing Intel</span>
                "{hub.meetingInfo}"
              </div>

              <div className="flex flex-wrap gap-4 pt-4">
                <Button variant="ghost" className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] bg-white/5 text-white hover:bg-white/10 border-none">
                  <Mail className="h-4 w-4 mr-2 text-primary" />
                  Signal
                </Button>
                <Button variant="ghost" className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] bg-white/5 text-white hover:bg-white/10 border-none">
                  <Phone className="h-4 w-4 mr-2 text-primary" />
                  Comm Link
                </Button>
                <Button className="flex-[1.5] h-14 bg-white text-black hover:bg-slate-100 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-white/5">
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
