
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Plus, Users, Clock, CheckCircle2, Shield, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";

export default function PrayerWall() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ title: "", content: "", type: "STRATEGIC" });

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "users", user.uid, "profile", "UserProfile") : null,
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
    const hasPrayed = currentIntercessors?.includes(user.uid);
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
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-24">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-primary font-black tracking-[0.2em] text-xs uppercase">
            <Shield className="h-4 w-4" />
            Intercession Engine
          </div>
          <h2 className="text-5xl md:text-8xl font-black italic uppercase leading-none text-[#1a202c]">The War Room</h2>
          <p className="text-muted-foreground text-lg md:text-xl font-medium max-w-2xl">Coordinate global intercession and record community victories.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-white hover:bg-primary/90 rounded-full h-14 px-12 font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/30">
              <Plus className="h-5 w-5 mr-2" />
              Mobilize Request
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] rounded-[3rem] bg-[#0b0e14] text-white border-none p-10">
            <DialogHeader>
              <DialogTitle className="text-3xl font-black uppercase italic">Dispatch Request</DialogTitle>
              <DialogDescription className="text-slate-400">Submit a strategic prayer objective or victory report to the network.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-6">
              <div className="space-y-3">
                <Label className="font-bold uppercase tracking-widest text-[10px] text-slate-500">Intelligence Type</Label>
                <RadioGroup 
                  defaultValue="STRATEGIC" 
                  className="flex gap-6"
                  onValueChange={(val) => setFormData({...formData, type: val})}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="STRATEGIC" id="prayer" className="border-white" />
                    <Label htmlFor="prayer" className="font-bold text-sm">STRATEGIC</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="VICTORY" id="praise" className="border-white" />
                    <Label htmlFor="praise" className="font-bold text-sm">VICTORY</Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="space-y-3">
                <Label htmlFor="title" className="font-bold uppercase tracking-widest text-[10px] text-slate-500">Objective Title</Label>
                <Input 
                  id="title" 
                  placeholder="e.g. Regional Spiritual Shield" 
                  className="bg-white/5 border-white/10 h-12 rounded-xl text-white"
                  required 
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="content" className="font-bold uppercase tracking-widest text-[10px] text-slate-500">Intelligence Details</Label>
                <Textarea 
                  id="content" 
                  placeholder="Provide precise details for the network..." 
                  className="bg-white/5 border-white/10 min-h-[150px] rounded-xl text-white" 
                  required 
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                />
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full h-14 rounded-full bg-white text-black font-black uppercase tracking-widest">Post to War Room</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">Scanning War Room Grid...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {requests?.map((req) => {
            const hasPrayed = req.intercessors?.includes(user?.uid);
            return (
              <Card key={req.id} className="rounded-[3.5rem] border-none bg-[#0b0e14] text-white overflow-hidden shadow-2xl transition-all hover:scale-[1.01] flex flex-col relative group">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                  <Shield className="h-64 w-64" />
                </div>
                
                <CardHeader className="flex flex-row items-center justify-between p-10 pb-6 relative z-10">
                  <Badge className={req.type === "VICTORY" ? "bg-emerald-500 text-white border-none font-black text-[10px] px-4 py-1.5 tracking-[0.2em] uppercase rounded-full" : "bg-primary text-white border-none font-black text-[10px] px-4 py-1.5 tracking-[0.2em] uppercase rounded-full"}>
                    {req.type}
                  </Badge>
                  <div className="flex items-center text-[10px] font-black text-slate-500 uppercase tracking-widest">
                    <Clock className="h-4 w-4 mr-2" />
                    {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : 'Active'}
                  </div>
                </CardHeader>

                <CardContent className="flex-1 space-y-6 px-10 relative z-10">
                  <h3 className="text-4xl font-black italic uppercase leading-none group-hover:text-primary transition-colors">{req.title}</h3>
                  <p className="text-slate-400 font-medium leading-relaxed italic text-lg max-w-lg">"{req.content}"</p>
                  <div className="flex items-center gap-3 pt-6">
                    <Avatar className="h-10 w-10 ring-2 ring-white/10">
                      <AvatarFallback className="text-[10px] font-black bg-white/5">{req.author?.[0]}</AvatarFallback>
                    </Avatar>
                    <span className="text-xs font-black uppercase tracking-widest text-slate-300">{req.author}</span>
                  </div>
                </CardContent>

                <CardFooter className="p-10 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-6 relative z-10 mt-6 bg-white/5">
                  <div className="flex items-center gap-3 text-slate-400 font-black text-[11px] uppercase tracking-widest">
                    <Users className="h-5 w-5 text-primary" />
                    {req.intercessors?.length || 0} Active Intercessors
                  </div>
                  <Button 
                    variant="default" 
                    className={`w-full sm:w-auto h-14 rounded-full px-12 font-black uppercase tracking-widest text-xs shadow-xl transition-all ${hasPrayed ? 'bg-primary/20 text-primary hover:bg-primary/30' : 'bg-white text-black hover:bg-slate-100'}`}
                    onClick={() => handlePray(req.id, req.intercessors)}
                  >
                    {hasPrayed ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Covered
                      </>
                    ) : (
                      <>
                        <Heart className="h-4 w-4 mr-2" />
                        Cover
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {!isLoading && requests?.length === 0 && (
        <div className="text-center py-32 bg-[#0b0e14] rounded-[4rem] border-2 border-dashed border-white/5">
          <Shield className="h-20 w-20 mx-auto text-white/10 mb-6" />
          <h3 className="text-4xl font-black uppercase italic text-white/40">War Room Clear</h3>
          <p className="text-slate-500 text-lg mt-2 font-medium">No active strategic objectives at this time.</p>
        </div>
      )}
    </div>
  );
}
