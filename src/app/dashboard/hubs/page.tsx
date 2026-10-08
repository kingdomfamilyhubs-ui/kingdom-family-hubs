"use client";

import React, { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Users, 
  Globe, 
  Plus, 
  Mail, 
  ExternalLink, 
  Shield, 
  Search, 
  Loader2, 
  Video, 
  Home, 
  LayoutGrid, 
  Map as MapIcon,
  Navigation,
  Phone,
  Clock,
  Navigation2,
  Signal,
  Wifi,
  Edit3,
  Trash2,
  X,
  ChevronRight,
  ShieldCheck
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, setDoc } from "firebase/firestore";
import { setDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useMemoFirebase } from "@/firebase/provider";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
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
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";
import { AutoTranslate } from "@/components/auto-translate";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

/**
 * Global Hub Map visualization for finding local church branches.
 */
function GlobalHubMap({ hubs }: { hubs: any[] }) {
  const [selectedHub, setSelectedHub] = useState<any>(null);
  const [showNav, setShowNav] = useState(false);

  const getMarkerPos = (id: string) => {
    const charCodeSum = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const hash = (charCodeSum * 13) % 100;
    
    const zones = [
      { x: [15, 30], y: [25, 45] }, // North America
      { x: [30, 40], y: [55, 80] }, // South America
      { x: [48, 55], y: [20, 35] }, // Europe
      { x: [48, 58], y: [45, 75] }, // Africa
      { x: [60, 85], y: [25, 55] }, // Asia
      { x: [75, 88], y: [65, 85] }, // Australia
    ];
    
    const zone = zones[charCodeSum % zones.length];
    return {
      x: zone.x[0] + (hash % (zone.x[1] - zone.x[0])),
      y: zone.y[0] + ((hash * 7) % (zone.y[1] - zone.y[0]))
    };
  };

  return (
    <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] overflow-hidden relative shadow-2xl h-[650px] animate-fade-in">
      <div className="absolute inset-0 opacity-20">
        <svg viewBox="0 0 1000 500" className="w-full h-full fill-slate-700">
          <path d="M150,150 L280,120 L320,180 L280,250 L200,220 Z" />
          <path d="M300,280 L350,270 L380,350 L340,450 L300,400 Z" />
          <path d="M480,120 L550,110 L580,160 L520,180 L470,150 Z" />
          <path d="M480,200 L550,190 L600,250 L580,350 L500,380 L460,300 Z" />
          <path d="M600,120 L850,130 L900,250 L800,350 L650,320 L600,200 Z" />
          <path d="M780,380 L880,370 L900,420 L850,460 L780,440 Z" />
          <path d="M0,0 L1000,0 L1000,500 L0,500 Z" fill="none" stroke="white" strokeWidth="0.1" strokeDasharray="5,5" />
        </svg>
      </div>
      
      <div className="absolute top-6 left-6 md:top-10 md:left-10 z-10 space-y-2 max-w-[200px] md:max-w-none">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
          <Globe className="h-4 w-4 animate-pulse" />
          Global Hub Network
        </div>
        <h3 className="text-white text-2xl md:text-3xl font-black uppercase italic leading-none">Hub Map</h3>
        <p className="text-slate-500 text-[8px] md:text-[10px] font-black uppercase tracking-widest">Select a Hub to view details</p>
      </div>

      <div className="relative w-full h-full">
        {hubs.map((hub) => {
          const pos = getMarkerPos(hub.id);
          const isSelected = selectedHub?.id === hub.id;
          return (
            <div 
              key={hub.id} 
              className="absolute group transition-transform hover:scale-125 duration-300 z-20"
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              onClick={() => setSelectedHub(hub)}
            >
              <div className="relative flex items-center justify-center cursor-pointer">
                <div className={`h-6 w-6 bg-primary rounded-full animate-ping absolute ${isSelected ? 'opacity-60 scale-150' : 'opacity-20'}`} />
                <div className={`h-4 w-4 rounded-full relative z-10 border-2 border-white shadow-[0_0_15px_rgba(30,108,49,0.8)] transition-all ${isSelected ? 'bg-white' : 'bg-primary'} ${hub.isLive ? 'shadow-[0_0_20px_#ef4444]' : ''}`} />
              </div>
            </div>
          );
        })}
      </div>

      {selectedHub && (
        <div className="absolute bottom-6 left-4 right-4 md:bottom-10 md:left-auto md:right-10 md:w-[400px] z-30 animate-in slide-in-from-bottom-10 duration-500">
          <Card className="rounded-[2.5rem] bg-white text-black shadow-2xl border-none overflow-hidden">
            <CardHeader className="p-6 pb-2 relative">
              <button onClick={() => setSelectedHub(null)} className="absolute top-4 right-4 p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors">
                <X className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <Badge className="bg-primary/10 text-primary border-none text-[8px] font-black uppercase">{selectedHub.status}</Badge>
                {selectedHub.isLive && (
                  <Badge className="bg-red-600 text-white border-none text-[8px] font-black uppercase animate-pulse">LIVE NOW</Badge>
                )}
              </div>
              <CardTitle className="text-2xl font-black uppercase italic leading-none truncate pr-8">{selectedHub.name}</CardTitle>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 truncate">{selectedHub.city}, {selectedHub.country}</p>
            </CardHeader>
            <CardContent className="p-6 pt-4 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl flex items-center gap-3 min-w-0">
                  <MapPin className="h-5 w-5 text-primary shrink-0" />
                  <div className="flex flex-col min-w-0">
                    <span className="text-[8px] font-black text-slate-400 uppercase">Region</span>
                    <span className="text-xs font-black italic truncate">{selectedHub.city}</span>
                  </div>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl flex items-center gap-3 min-w-0">
                  <Phone className="h-5 w-5 text-primary shrink-0" />
                  <div className="flex flex-col min-w-0">
                    <span className="text-[8px] font-black text-slate-400 uppercase">Contact</span>
                    <span className="text-xs font-black italic truncate">{selectedHub.phone || "Email Only"}</span>
                  </div>
                </div>
              </div>
              
              <Dialog open={showNav} onOpenChange={setShowNav}>
                <DialogTrigger asChild>
                  <Button className="w-full h-14 bg-black text-white rounded-2xl font-black uppercase text-[10px]">
                    View Hub Details <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg">
                  <DialogHeader>
                    <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] mb-2">
                      <Navigation className="h-4 w-4" />
                      Hub Information
                    </div>
                    <DialogTitle className="text-3xl font-black uppercase italic">Hub Location</DialogTitle>
                    <DialogDescription className="text-slate-400 font-medium pt-2">
                      Meeting details for {selectedHub.name}.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-8 pt-6">
                    <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center font-black text-[10px] shrink-0">1</div>
                        <span className="text-[10px] font-black uppercase text-slate-500">Address</span>
                      </div>
                      <p className="text-sm font-medium italic leading-relaxed pl-11 break-words">
                        "{selectedHub.offlineMeeting || `Located in ${selectedHub.city}.`}"
                      </p>
                    </div>
                    <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-slate-700 flex items-center justify-center font-black text-[10px] shrink-0">2</div>
                        <span className="text-[10px] font-black uppercase text-slate-500">Contact Leader</span>
                      </div>
                      <p className="text-sm font-medium italic leading-relaxed pl-11 break-words">
                        Leader: <span className="text-primary not-italic font-black">{selectedHub.leaderName}</span>
                      </p>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      )}
    </Card>
  );
}

export default function HubDirectory() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddingHub, setIsAddingHub] = useState(false);
  const [viewMode, setViewMode] = useState("map");
  const [hubToDelete, setHubToDelete] = useState<string | null>(null);
  const [selectedHub, setSelectedHub] = useState<any>(null);
  
  const [hubForm, setHubForm] = useState({
    name: "",
    city: "",
    country: "",
    leaderName: "",
    email: "",
    phone: "",
    offlineMeeting: "",
    onlineMeetingId: ""
  });

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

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

  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber) || profile?.roleId === "High Command";

  const handleSaveHub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;

    const hubId = selectedHub ? selectedHub.id : doc(collection(firestore, "hubs")).id;
    const hubRef = doc(firestore, "hubs", hubId);
    
    const payload = {
      ...hubForm,
      id: hubId,
      membersCount: selectedHub ? selectedHub.membersCount : 1,
      status: selectedHub ? selectedHub.status : "ACTIVE",
      isLive: selectedHub ? selectedHub.isLive : false,
      createdAt: selectedHub ? selectedHub.createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
      creatorId: selectedHub ? selectedHub.creatorId : user.uid
    };

    setDocumentNonBlocking(hubRef, payload, { merge: true });

    toast({
      title: selectedHub ? "Hub Updated" : "Hub Created",
      description: "Hub details have been saved to the network."
    });
    setIsAddingHub(false);
    setSelectedHub(null);
    setHubForm({
      name: "", city: "", country: "", leaderName: "",
      email: "", phone: "", offlineMeeting: "", onlineMeetingId: ""
    });
  };

  const handleDeleteHub = () => {
    if (!hubToDelete) return;
    deleteDocumentNonBlocking(doc(firestore, "hubs", hubToDelete));
    toast({ title: "Hub Removed" });
    setHubToDelete(null);
  };

  const handleContact = (email?: string) => {
    if (email) {
      window.location.href = `mailto:${email}`;
    } else {
      toast({ title: "No Email Provided", description: "This hub has not listed a contact email." });
    }
  };

  const openEdit = (hub: any) => {
    setSelectedHub(hub);
    setHubForm({
      name: hub.name || "",
      city: hub.city || "",
      country: hub.country || "",
      leaderName: hub.leaderName || "",
      email: hub.email || "",
      phone: hub.phone || "",
      offlineMeeting: hub.offlineMeeting || "",
      onlineMeetingId: hub.onlineMeetingId || ""
    });
    setIsAddingHub(true);
  };

  const openNew = () => {
    setSelectedHub(null);
    setHubForm({
      name: "", city: "", country: "", leaderName: "",
      email: "", phone: "", offlineMeeting: "", onlineMeetingId: ""
    });
    setIsAddingHub(true);
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-20 overflow-x-hidden">
      <header className="space-y-6 px-2">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.3em] text-[10px]">
              <Globe className="h-4 w-4" />
              Church Network
            </div>
            <h2 className="text-4xl md:text-5xl font-black italic uppercase leading-none text-slate-900 truncate">Family Hubs</h2>
            <p className="text-muted-foreground text-xs font-medium leading-relaxed max-xl">Find and join a local hub in your neighbourhood.</p>
          </div>
          
          <Tabs value={viewMode} onValueChange={setViewMode} className="w-full md:w-auto shrink-0">
            <TabsList className="bg-slate-100 p-1 rounded-2xl h-12 w-full grid grid-cols-2 md:w-auto md:flex">
              <TabsTrigger value="grid" className="rounded-xl font-black uppercase italic text-[9px] gap-2 px-4">
                <LayoutGrid className="h-3.5 w-3.5" /> List View
              </TabsTrigger>
              <TabsTrigger value="map" className="rounded-xl font-black uppercase italic text-[9px] gap-2 px-4">
                <MapIcon className="h-3.5 w-3.5" /> Map View
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        
        <div className="flex flex-col gap-4">
          <div className="relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
            <Input 
              placeholder="Search by city, town or country..." 
              className="h-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white/50 backdrop-blur-md pl-12 text-sm focus-visible:ring-primary shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {isAdmin && (
            <Dialog open={isAddingHub} onOpenChange={setIsAddingHub}>
              <DialogTrigger asChild>
                <Button onClick={openNew} className="w-full h-14 bg-primary text-white font-black uppercase rounded-2xl tracking-widest text-[10px] shadow-xl">
                  <Plus className="h-4 w-4 mr-2 text-accent" /> Create Hub
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black uppercase italic">{selectedHub ? 'Edit Hub Details' : 'Create New Hub'}</DialogTitle>
                  <DialogDescription className="text-slate-400">
                    {selectedHub ? "Update the information for this local hub." : "Establish a new hub location on the network."}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSaveHub} className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6">
                  <div className="space-y-2 md:col-span-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Hub Name</Label>
                    <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" value={hubForm.name} onChange={(e) => setHubForm({...hubForm, name: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">City</Label>
                    <Input className="bg-white/5 border-white/10 h-11 rounded-xl text-white" value={hubForm.city} onChange={(e) => setHubForm({...hubForm, city: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Country</Label>
                    <Input className="bg-white/5 border-white/10 h-11 rounded-xl text-white" value={hubForm.country} onChange={(e) => setHubForm({...hubForm, country: e.target.value})} required />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Hub Leader</Label>
                    <Input className="bg-white/5 border-white/10 h-11 rounded-xl text-white" value={hubForm.leaderName} onChange={(e) => setHubForm({...hubForm, leaderName: e.target.value})} required />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Meeting Address</Label>
                    <Textarea className="bg-white/5 border-white/10 rounded-xl text-white min-h-[80px]" placeholder="Street name and location..." value={hubForm.offlineMeeting} onChange={(e) => setHubForm({...hubForm, offlineMeeting: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Phone Number</Label>
                    <Input className="bg-white/5 border-white/10 h-11 rounded-xl text-white" placeholder="+260..." value={hubForm.phone} onChange={(e) => setHubForm({...hubForm, phone: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="uppercase text-[10px] font-black text-slate-500 tracking-widest">Meeting ID</Label>
                    <Input className="bg-white/5 border-white/10 h-11 rounded-xl text-white" placeholder="Online Room ID" value={hubForm.onlineMeetingId} onChange={(e) => setHubForm({...hubForm, onlineMeetingId: e.target.value})} />
                  </div>
                  <DialogFooter className="md:col-span-2 pt-4">
                    <Button type="submit" className="w-full h-12 bg-white text-black font-black uppercase rounded-full">
                      {selectedHub ? 'Save Changes' : 'Create Hub'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-accent" />
          <p className="text-[10px] font-black uppercase text-slate-400">Loading Map...</p>
        </div>
      ) : viewMode === "map" ? (
        <div className="px-2">
          <GlobalHubMap hubs={filteredHubs} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-2">
          {filteredHubs.map((hub) => (
            <Card key={hub.id} className="border-none bg-[#0b0e14] text-white shadow-2xl rounded-[2rem] group overflow-hidden relative transition-all hover:scale-[1.01]">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                <Shield className="h-64 w-64" />
              </div>

              {isAdmin && (
                <div className="absolute top-4 left-4 z-30 flex gap-2">
                  <Button size="icon" className="h-9 w-9 bg-white/10 backdrop-blur-md rounded-full hover:bg-primary transition-all" onClick={() => openEdit(hub)}>
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <Button size="icon" className="h-9 w-9 bg-red-500/20 backdrop-blur-md rounded-full hover:bg-red-50 transition-all" onClick={() => setHubToDelete(hub.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}

              <CardHeader className="flex flex-row items-start justify-between p-8 pb-4 relative z-10 gap-4">
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex items-center gap-2 min-w-0 flex-wrap">
                    <CardTitle className="text-2xl font-black uppercase italic group-hover:text-primary transition-colors leading-none truncate max-w-full">
                      {hub.name}
                    </CardTitle>
                    {hub.isLive && (
                      <Badge className="bg-red-600 text-white border-none text-[7px] font-black uppercase animate-pulse shrink-0">LIVE</Badge>
                    )}
                  </div>
                  <div className="flex items-center text-slate-400 font-black text-[8px] tracking-[0.2em] uppercase min-w-0">
                    <MapPin className="h-3 w-3 mr-2 text-primary shrink-0" />
                    <span className="truncate">{hub.city}, {hub.country}</span>
                  </div>
                </div>
                <Badge className={hub.status === "ACTIVE" ? "bg-primary text-white border-none px-3 py-1 font-black text-[8px] uppercase shrink-0" : "bg-white/10 text-slate-400 border-none px-3 py-1 font-black text-[8px] uppercase shrink-0"} >
                  {hub.status || "PENDING"}
                </Badge>
              </CardHeader>

              <CardContent className="px-8 pb-8 space-y-6 relative z-10">
                <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
                  <div className="space-y-1 min-w-0">
                    <span className="text-[8px] text-slate-500 block uppercase font-black">Leader</span>
                    <span className="text-sm font-bold text-white uppercase italic truncate block">{hub.leaderName}</span>
                  </div>
                  <div className="space-y-1 text-right min-w-0">
                    <span className="text-[8px] text-slate-500 block uppercase font-black">Members</span>
                    <span className="text-sm font-bold text-white uppercase italic truncate block">{hub.membersCount || 1} people</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <div className="flex items-center gap-3 text-[9px] font-bold text-slate-400 uppercase min-w-0">
                    <Home className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate">In-person meetings active</span>
                  </div>
                  <div className="flex items-center gap-3 text-[9px] font-bold text-slate-400 uppercase min-w-0">
                    <Video className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className={`truncate ${hub.isLive ? 'text-red-500 animate-pulse font-black' : ''}`}>{hub.isLive ? 'Live stream active' : 'Live stream ready'}</span>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Button variant="ghost" className="flex-1 h-11 rounded-xl bg-white/5 text-white hover:bg-white/10 font-black uppercase text-[9px]" onClick={() => handleContact(hub.email)}>
                    <Mail className="h-4 w-4 mr-2 text-primary shrink-0" /> Email Hub
                  </Button>
                  <Button className="flex-[1.5] h-11 bg-white text-black hover:bg-slate-100 rounded-xl font-black uppercase text-[9px] min-w-0" onClick={() => router.push(`/dashboard/hubs/${hub.id}`)}>
                    <ExternalLink className="h-4 w-4 mr-2 shrink-0" /> View Hub
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={!!hubToDelete} onOpenChange={() => setHubToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6">
              <Trash2 className="h-8 w-8 text-red-500" />
            </div>
            <AlertDialogTitle className="text-2xl font-black uppercase italic text-center">Delete Hub?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-center pt-4">
              "This action will permanently remove this hub from the church network. This cannot be undone."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-8 flex gap-4">
            <AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteHub} className="bg-red-600 rounded-full flex-1 font-black uppercase text-[10px]">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card className="rounded-[3rem] border-none bg-white shadow-xl p-12 overflow-hidden relative mx-1 border border-slate-50">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Globe className="h-40 w-40 text-primary" />
        </div>
        <div className="max-w-2xl space-y-8 relative z-10">
          <div className="space-y-4">
            <h3 className="text-3xl font-black uppercase italic text-slate-900 leading-none">Propose a Hub</h3>
            <p className="text-slate-500 text-base font-medium italic leading-relaxed">
              "Establish a new coordinate in the Global Hub Network. High Command will vet your proposal and dispatch alignment instructions."
            </p>
          </div>
          <Button 
            className="h-14 px-10 bg-primary text-white rounded-2xl font-black uppercase text-[10px] shadow-2xl"
            onClick={() => router.push('/support')}
          >
            Dispatch Proposal
          </Button>
        </div>
      </Card>
      
      <AlertDialog>
        <AlertDialogTrigger asChild>
           <div className="hidden">Trigger</div>
        </AlertDialogTrigger>
        <AlertDialogContent>
           <AlertDialogHeader>
              <AlertDialogTitle>Back to Dashboard</AlertDialogTitle>
              <AlertDialogDescription>Return to the main dashboard.</AlertDialogDescription>
           </AlertDialogHeader>
           <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => router.push('/dashboard')}>Back to Dashboard</AlertDialogAction>
           </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
