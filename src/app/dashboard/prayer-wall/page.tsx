
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Plus, Users, Clock, CheckCircle2, Shield, Loader2, Radio, Video, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, updateDoc, arrayUnion, arrayRemove, where } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

/** Robust date formatter for consistent grid intelligence */
const formatSignalDate = (date: any) => {
  if (!date) return "Dispatching...";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Active Signal";
    return d.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  } catch (e) {
    return "Active Signal";
  }
};

/**
 * Tactical component to display active Hub sessions as live intercession signals.
 */
function LiveIntercessionSignals() {
  const firestore = useFirestore();
  const router = useRouter();
  
  const liveHubsQuery = useMemoFirebase(() => 
    query(collection(firestore, "hubs"), where("isLive", "==", true)),
    [firestore]
  );
  const { data: liveHubs } = useCollection(liveHubsQuery);

  if (!liveHubs || liveHubs.length === 0) return null;

  return (
    <div className="space-y-4 mb-10">
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.2em] text-[10px]">
          <Radio className="h-3 w-3 animate-pulse" />
          Active Intercession Signals
        </div>
        <Badge className="bg-red-600 text-white text-[8px] font-black uppercase animate-pulse border-none">War Room Live</Badge>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        {liveHubs.map((hub) => (
          <Card key={hub.id} className="rounded-[2rem] border-none bg-primary text-white shadow-xl overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Radio className="h-20 w-20" />
            </div>
            <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
              <div className="flex items-center gap-5 min-w-0">
                <div className="h-16 w-16 rounded-[1.5rem] bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center relative shrink-0">
                  <Video className="h-8 w-8 text-white" />
                  <div className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full border-2 border-primary animate-ping" />
                </div>
                <div className="space-y-1 min-w-0">
                  <h4 className="text-xl font-black uppercase italic leading-none truncate">{hub.name}</h4>
                  <p className="text-[10px] font-bold text-white/60 uppercase truncate">Join the global prayer chain now.</p>
                </div>
              </div>
              <Button 
                onClick={() => router.push(`/dashboard/meetings/${hub.onlineMeetingId || hub.id}`)}
                className="w-full md:w-auto h-14 px-8 bg-white text-primary font-black uppercase text-[10px] rounded-2xl shadow-2xl hover:bg-slate-100"
              >
                Join Intercession
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function PrayerWall() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ title: "", content: "", type: "STRATEGIC" });

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const requestsQuery = useMemoFirebase(() => 
    query(collection(firestore, "prayer_requests"), orderBy("createdAt", "desc")),
    [firestore]
  );
  const { data: requests, isLoading } = useCollection(requestsQuery);

  const handlePray = async (requestId: string, currentIntercessors: string[]) => {
    if (!user) return;
    const hasPrayed = (currentIntercessors || []).includes(user.uid);
    const requestRef = doc(firestore, "prayer_requests", requestId);

    try {
      await updateDoc(requestRef, {
        intercessors: hasPrayed ? arrayRemove(user.uid) : arrayUnion(user.uid)
      });
      toast({ 
        title: hasPrayed ? "Coverage Released" : "Strategic Coverage Active", 
        description: hasPrayed ? "Your intercession signal has been reset." : "You are now covering this objective in prayer." 
      });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Error", description: e.message });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const authorName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Citizen Admin";
    
    const newReq = {
      userId: user.uid,
      type: formData.type,
      title: formData.title,
      content: formData.content,
      author: authorName,
      intercessors: [],
      createdAt: serverTimestamp()
    };

    addDocumentNonBlocking(collection(firestore, "prayer_requests"), newReq);
    
    setIsDialogOpen(false);
    setFormData({ title: "", content: "", type: "STRATEGIC" });
    toast({ title: "Intelligence Dispatched", description: "Strategic request mobilized to the network." });
  };

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24">
      <header className="flex flex-col gap-6 px-2">
        <div className="space-y-3 min-w-0">
          <div className="flex items-center gap-2 text-primary font-black tracking-[0.2em] text-[10px] uppercase">
            <Shield className="h-4 w-4" />
            Intercession Engine
          </div>
          <h2 className="text-5xl font-black italic uppercase leading-none text-[#1a202c] truncate">The War Room</h2>
          <p className="text-muted-foreground text-xs font-medium leading-relaxed">Coordinate global intercession and victories.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full h-14 bg-primary text-white rounded-full font-black uppercase text-[10px] shadow-xl">
              <Plus className="h-4 w-4 mr-2" />
              Mobilize Request
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10">
            <DialogHeader>
              <DialogTitle className="text-3xl font-black uppercase italic">Dispatch Request</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-6">
              <RadioGroup defaultValue="STRATEGIC" className="flex gap-6" onValueChange={(val) => setFormData({...formData, type: val})}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="STRATEGIC" id="prayer" className="border-white" />
                  <Label htmlFor="prayer" className="font-bold text-sm">STRATEGIC</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="VICTORY" id="praise" className="border-white" />
                  <Label htmlFor="praise" className="font-bold text-sm">VICTORY</Label>
                </div>
              </RadioGroup>
              <div className="space-y-2">
                <Label className="font-bold uppercase text-[10px] text-slate-500">Objective Title</Label>
                <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label className="font-bold uppercase text-[10px] text-slate-500">Intelligence Details</Label>
                <Textarea className="bg-white/5 border-white/10 min-h-[120px] rounded-xl text-white" required value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} />
              </div>
              <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full">Post to War Room</Button>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <LiveIntercessionSignals />

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-[10px] font-black uppercase text-slate-400 mt-4">Scanning Grid...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 px-2">
          {requests?.map((req) => {
            const hasPrayed = (req.intercessors || []).includes(user?.uid);
            return (
              <Card key={req.id} className="rounded-[2rem] border-none bg-[#0b0e14] text-white overflow-hidden shadow-2xl flex flex-col relative group">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                  <Shield className="h-64 w-64" />
                </div>
                
                <CardHeader className="flex flex-row items-center justify-between p-8 pb-4 relative z-10">
                  <Badge className={req.type === "VICTORY" ? "bg-emerald-500 text-white border-none text-[8px] uppercase px-3 py-1" : "bg-primary text-white border-none text-[8px] uppercase px-3 py-1"}>
                    {req.type}
                  </Badge>
                  <div className="flex items-center text-[10px] font-black text-slate-500 uppercase truncate max-w-[150px]">
                    <Clock className="h-3 w-3 mr-2 shrink-0" />
                    {formatSignalDate(req.createdAt)}
                  </div>
                </CardHeader>

                <CardContent className="flex-1 space-y-4 px-8 relative z-10">
                  <h3 className="text-3xl font-black italic uppercase leading-none group-hover:text-primary transition-colors pr-2 truncate">{req.title}</h3>
                  <p className="text-slate-400 font-medium leading-relaxed italic text-base break-words">"{req.content}"</p>
                  <div className="flex items-center gap-2 pt-4 border-t border-white/5">
                    <Avatar className="h-8 w-8 ring-2 ring-white/10 shrink-0">
                      <AvatarFallback className="text-[8px] font-black bg-white/5">{req.author?.[0]}</AvatarFallback>
                    </Avatar>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-300 truncate">{req.author}</span>
                  </div>
                </CardContent>

                <CardFooter className="p-8 border-t border-white/5 flex flex-col justify-between items-center gap-4 relative z-10 bg-white/5 mt-4">
                  <div className="flex items-center gap-2 text-slate-400 font-black text-[10px] uppercase">
                    <Users className="h-4 w-4 text-primary shrink-0" />
                    {req.intercessors?.length || 0} Intercessors
                  </div>
                  <Button 
                    className={`w-full h-12 rounded-full font-black uppercase text-[10px] transition-all ${hasPrayed ? 'bg-primary/20 text-primary hover:bg-primary/30' : 'bg-white text-black hover:bg-slate-100'}`}
                    onClick={() => handlePray(req.id, req.intercessors)}
                  >
                    {hasPrayed ? <><CheckCircle2 className="h-4 w-4 mr-2" /> Covered</> : <><Heart className="h-4 w-4 mr-2" /> Cover</>}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
