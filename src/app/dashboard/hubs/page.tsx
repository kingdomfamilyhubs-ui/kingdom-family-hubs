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

  // Hubs query guarded with user to prevent early permission errors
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
          {isAdmin && (
            <Dialog open={isAddingHub} onOpenChange={setIsAddingHub}>
              <DialogTrigger asChild>
                <Button className="bg-white text-black hover:bg-slate-100 h-16 px-12 rounded-full font-black uppercase tracking-widest text-xs shadow-xl">
                  <Plus className="h-5 w-5 mr-2" />
                  Establish Hub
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

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">Scanning Hub Signal...</p>
        </div>
      ) : (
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
                  {hub.status || "ESTABLISHING"}
                </Badge>
              </CardHeader>

              <CardContent className="px-12 pb-12 space-y-10 relative z-10">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <span className="text-[10px] text-slate-500 block uppercase font-black tracking-[0.2em]">Hub Commander</span>
                    <span className="text-xl font-bold text-white uppercase italic">{hub.leaderName}</span>
                  </div>
                  <div className="space-y-2">
                    <span className="text-[10px] text-slate-500 block uppercase font-black tracking-[0.2em]">Active Force</span>
                    <span className="text-xl font-bold text-white uppercase italic">{hub.membersCount || 1} Citizens</span>
                  </div>
                </div>
                
                <div className="space-y-3 p-8 rounded-[2rem] bg-white/5 border border-white/5 italic font-medium text-slate-300 leading-relaxed relative overflow-hidden">
                  <span className="text-[10px] text-primary block uppercase font-black tracking-[0.3em] not-italic mb-2">Briefing Intel</span>
                  "{hub.meetingInfo || "Coordinates pending dispatch."}"
                </div>

                <div className="flex flex-wrap gap-4 pt-4">
                  <Button 
                    variant="ghost" 
                    className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] bg-white/5 text-white hover:bg-white/10 border-none"
                    onClick={() => handleSignal(hub.email)}
                  >
                    <Mail className="h-4 w-4 mr-2 text-primary" />
                    Signal
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] bg-white/5 text-white hover:bg-white/10 border-none"
                    onClick={() => handleCommLink(hub.phone)}
                  >
                    <Phone className="h-4 w-4 mr-2 text-primary" />
                    Comm Link
                  </Button>
                  <Button 
                    onClick={() => router.push(`/dashboard/hubs/${hub.id}`)}
                    className="flex-[1.5] h-14 bg-white text-black hover:bg-slate-100 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-white/5"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Hub Access
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && filteredHubs.length === 0 && (
        <div className="text-center py-32 bg-[#0b0e14] rounded-[4rem] border-2 border-dashed border-white/5">
          <Globe className="h-20 w-20 mx-auto text-white/10 mb-6" />
          <h3 className="text-4xl font-black uppercase italic text-white/40">No Coordinates Found</h3>
          <p className="text-slate-500 text-lg mt-2 font-medium">Try broadening your scanning parameters or establish a new Hub.</p>
        </div>
      )}
    </div>
  );
}
