
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MapPin, Users, Globe, Plus, Mail, Phone, ExternalLink } from "lucide-react";

const HUBS = [
  {
    id: 1,
    name: "London Central Hub",
    city: "London",
    country: "United Kingdom",
    members: 145,
    leader: "Samuel O'Neill",
    meetingInfo: "Sundays at 10:00 AM, Hybrid",
    status: "Active"
  },
  {
    id: 2,
    name: "Singapore East Family Hub",
    city: "Singapore",
    country: "Singapore",
    members: 82,
    leader: "Evelyn Tan",
    meetingInfo: "Thursdays at 7:30 PM, In-person",
    status: "Active"
  },
  {
    id: 3,
    name: "New York Uptown Hub",
    city: "New York",
    country: "USA",
    members: 210,
    leader: "David Miller",
    meetingInfo: "Saturdays at 6:00 PM, Virtual",
    status: "Active"
  },
  {
    id: 4,
    name: "Nairobi Community Hub",
    city: "Nairobi",
    country: "Kenya",
    members: 65,
    leader: "Fatuma Aden",
    meetingInfo: "Wednesdays at 5:00 PM, In-person",
    status: "Pending"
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
    <div className="max-w-7xl mx-auto p-6 space-y-8 animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-primary text-primary-foreground p-8 rounded-2xl shadow-lg">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold font-headline">Family Hub Directory</h2>
          <p className="opacity-80">Find and connect with local hubs in your area or across the globe.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="secondary" className="bg-white text-primary hover:bg-white/90">
            <Plus className="h-4 w-4 mr-2" />
            Register New Hub
          </Button>
          <div className="relative">
            <Input 
              placeholder="Search hubs by location..." 
              className="bg-white/10 border-white/20 text-white placeholder:text-white/60 pl-10 h-10 w-full md:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {filteredHubs.map((hub) => (
          <Card key={hub.id} className="border-none ring-1 ring-border shadow-sm hover:ring-primary/30 transition-all group">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="text-xl group-hover:text-primary transition-colors">{hub.name}</CardTitle>
                <div className="flex items-center text-muted-foreground text-sm">
                  <MapPin className="h-3 w-3 mr-1" />
                  {hub.city}, {hub.country}
                </div>
              </div>
              <Badge variant={hub.status === "Active" ? "default" : "secondary"} className={hub.status === "Active" ? "bg-accent text-accent-foreground hover:bg-accent/80" : ""}>
                {hub.status}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg border">
                <div>
                  <span className="text-xs text-muted-foreground block uppercase font-bold tracking-tighter">Leader</span>
                  <span className="text-sm font-medium">{hub.leader}</span>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block uppercase font-bold tracking-tighter">Members</span>
                  <span className="text-sm font-medium">{hub.members} active</span>
                </div>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground block uppercase font-bold tracking-tighter">Meeting Info</span>
                <p className="text-sm italic">"{hub.meetingInfo}"</p>
              </div>
              <div className="flex gap-2 pt-2">
                <Button size="sm" variant="outline" className="flex-1">
                  <Mail className="h-3 w-3 mr-2" />
                  Message
                </Button>
                <Button size="sm" variant="outline" className="flex-1">
                  <Phone className="h-3 w-3 mr-2" />
                  Call
                </Button>
                <Button size="sm" variant="default" className="bg-primary text-primary-foreground">
                  <ExternalLink className="h-3 w-3 mr-2" />
                  View Hub
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
