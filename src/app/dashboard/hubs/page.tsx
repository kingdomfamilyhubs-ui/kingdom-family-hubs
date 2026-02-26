"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MapPin, Users, Globe, Plus, Mail, Phone, ExternalLink, Shield, Search, Loader2 } from "lucide-react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc } from "firebase/firestore";
import { useMemoFirebase } from "@/firebase/provider";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

const ADMIN_EMAIL = "kingdomfamilyhubs@gmail.com";

export default function HubDirectory() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddingHub, setIsAddingHub] = useState(false);
  const [newHub, setNewHub] = useState({
    name: "",
    city: "",
    country: "",
    leaderName: "",
    email: "",
    phone: "",
    meetingInfo: ""
  });

  const hubsQuery = useMemoFirebase(() => 
    user ? query(collection(firestore, "hubs"), orderBy("createdAt", "desc")) : null, 
    [firestore, user]
  );
  const { data: hubs, isLoading } = useCollection(hubsQuery);

  const filteredHubs = (hubs || []).filter(hub => 
    hub.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hub.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hub.country?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isAdmin = user?.email === ADMIN_EMAIL;

  const handleEstablishHub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;

    addDocumentNonBlocking(collection(firestore, "hubs"), {
      ...newHub,
      membersCount: 1,
      status: "ESTABLISHING",
      createdAt: serverTimestamp(),
      creatorId: user.uid
    });

    toast({
      title: "Establishment Signal Sent",
      description: "Your Hub coordinates have been added to the global grid."
    });
    setIsAddingHub(false);
    setNewHub({
      name: "",
      city: "",
      country: "",
      leaderName: "",
      email: "",
      phone: "",
      meetingInfo: ""
    });
  };

  const handleSignal = (email?: string) => {
    if (email) {
      window.location.href = `mailto:${email}`;
    } else {
      toast({ title: "No Signal Found", description: "This hub has not provided a contact email." });
    }
  };

  const handleCommLink = (phone?: string) => {
    if (phone) {
      window.location.href = `tel:${phone}`;
    } else {
      toast({ title: "No Comm Link", description: "This hub has not provided a contact number." });
    }
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-20">
      <header className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
            <Globe className="h-4 w-4" />
            Global Grid
          </div>
          <h2 className="text-5xl font-black italic uppercase leading-tight">Hub Network</h2>
          <p className="text-muted-foreground text-sm font-medium leading-relaxed">Strategic neighborhood gatherings established for local spiritual oversight.</p>
        </div>
        
        <div className="flex flex-col gap-4">
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search by city or country..." 
              className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white/50 backdrop-blur-md pl-12 text-sm focus-visible:ring-primary shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {isAdmin && (
            <Dialog open={isAddingHub} onOpenChange={setIsAddingHub}>
              <DialogTrigger asChild>
                <Button className="w-full h-14 bg-primary text-white font-black uppercase rounded-2xl tracking-widest text-[10px] shadow-xl shadow-primary/20">
                  <Plus className="h-4 w-4 mr-2" /> Establish Hub Sector
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[3rem] bg-[#0b0e14] text-white border-none p-10 max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black uppercase italic">Establish Hub Coordinates</DialogTitle>
                  <DialogDescription className="text-slate-400">Dispatch coordinates for a new Kingdom Hub gathering.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleEstablishHub} className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                  <div className="space-y-2 md:col-span-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Hub Name</Label>
                    <Input 
                      className="bg-white/5 border-white/10 h-12 rounded-xl text-white"
                      value={newHub.name}
                      onChange={(e) => setNewHub({...newHub, name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">City</Label>
                    <Input 
                      className="bg-white/5 border-white/10 h-12 rounded-xl text-white"
                      value={newHub.city}
                      onChange={(e) => setNewHub({...newHub, city: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Country</Label>
                    <Input 
                      className="bg-white/5 border-white/10 h-12 rounded-xl text-white"
                      value={newHub.country}
                      onChange={(e) => setNewHub({...newHub, country: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Leader Name</Label>
                    <Input 
                      className="bg-white/5 border-white/10 h-12 rounded-xl text-white"
                      value={newHub.leaderName}
                      onChange={(e) => setNewHub({...newHub, leaderName: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Contact Signal (Email)</Label>
                    <Input 
                      type="email"
                      className="bg-white/5 border-white/10 h-12 rounded-xl text-white"
                      value={newHub.email}
                      onChange={(e) => setNewHub({...newHub, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Meeting Intelligence</Label>
                    <Input 
                      placeholder="e.g. Sundays at 10 AM, Hybrid"
                      className="bg-white/5 border-white/10 h-12 rounded-xl text-white"
                      value={newHub.meetingInfo}
                      onChange={(e) => setNewHub({...newHub, meetingInfo: e.target.value})}
                    />
                  </div>
                  <DialogFooter className="md:col-span-2 pt-4">
                    <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full tracking-widest text-xs">Deploy Coordinates</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">Scanning Hub Signal...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8">
          {filteredHubs.map((hub) => (
            <Card key={hub.id} className="border-none bg-[#0b0e14] text-white shadow-2xl hover:scale-[1.01] transition-all duration-500 rounded-[3rem] group overflow-hidden relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                <Shield className="h-64 w-64" />
              </div>

              <CardHeader className="flex flex-row items-start justify-between p-10 relative z-10">
                <div className="space-y-3">
                  <CardTitle className="text-3xl font-black uppercase italic group-hover:text-primary transition-colors leading-none tracking-tight">{hub.name}</CardTitle>
                  <div className="flex items-center text-slate-400 font-black text-[9px] tracking-[0.2em] uppercase">
                    <MapPin className="h-3 w-3 mr-2 text-primary" />
                    {hub.city}, {hub.country}
                  </div>
                </div>
                <Badge className={hub.status === "ACTIVE" ? "bg-primary text-white border-none px-4 py-1.5 font-black text-[8px] tracking-widest uppercase rounded-full" : "bg-white/10 text-slate-400 border-none px-4 py-1.5 font-black text-[8px] tracking-widest uppercase rounded-full"}>
                  {hub.status || "ESTABLISHING"}
                </Badge>
              </CardHeader>

              <CardContent className="px-10 pb-10 space-y-8 relative z-10">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <span className="text-[8px] text-slate-500 block uppercase font-black tracking-[0.2em]">Commander</span>
                    <span className="text-lg font-bold text-white uppercase italic truncate block">{hub.leaderName}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[8px] text-slate-500 block uppercase font-black tracking-[0.2em]">Active Force</span>
                    <span className="text-lg font-bold text-white uppercase italic">{hub.membersCount || 1} Citizens</span>
                  </div>
                </div>
                
                <div className="space-y-3 p-6 rounded-[2rem] bg-white/5 border border-white/5 italic font-medium text-slate-300 text-sm leading-relaxed">
                  <span className="text-[8px] text-primary block uppercase font-black tracking-[0.3em] not-italic mb-1">Briefing Intel</span>
                  "{hub.meetingInfo || "Coordinates pending dispatch."}"
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Button 
                    variant="ghost" 
                    className="flex-1 h-12 rounded-2xl font-black uppercase tracking-widest text-[9px] bg-white/5 text-white hover:bg-white/10 border-none"
                    onClick={() => handleSignal(hub.email)}
                  >
                    <Mail className="h-4 w-4 mr-2 text-primary" /> Signal
                  </Button>
                  <Button 
                    onClick={() => router.push(`/dashboard/hubs/${hub.id}`)}
                    className="flex-[1.5] h-12 bg-white text-black hover:bg-slate-100 rounded-2xl font-black uppercase tracking-widest text-[9px] shadow-xl"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" /> Hub Access
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && filteredHubs.length === 0 && (
        <div className="text-center py-24 bg-white/50 backdrop-blur-md rounded-[3rem] border-2 border-dashed border-slate-200">
          <Globe className="h-16 w-16 mx-auto text-slate-200 mb-4" />
          <h3 className="text-2xl font-black uppercase italic text-slate-300">No Signal Found</h3>
          <p className="text-slate-400 text-[10px] mt-2 font-bold uppercase tracking-widest">Broaden scanning parameters.</p>
        </div>
      )}
    </div>
  );
}