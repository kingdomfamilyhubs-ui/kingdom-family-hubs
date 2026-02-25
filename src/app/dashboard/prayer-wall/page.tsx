"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Plus, Users, Clock, CheckCircle2, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

const INITIAL_REQUESTS = [
  {
    id: 1,
    type: "STRATEGIC",
    title: "Neighborhood Spiritual Shield",
    content: "We are establishing a 24/7 prayer canopy over the New York Uptown district. Requesting cover for our Hub leaders as they engage local families.",
    author: "James Wilson",
    prayingCount: 156,
    hasPrayed: false,
    timestamp: "4h ago",
  },
  {
    id: 2,
    type: "VICTORY",
    title: "City Council Breakthrough",
    content: "The Hub in Nairobi successfully secured community space for our youth mentorship program. A major milestone in our city engagement strategy.",
    author: "Maria Garcia",
    prayingCount: 312,
    hasPrayed: true,
    timestamp: "1d ago",
  }
];

export default function PrayerWall() {
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ title: "", content: "", type: "STRATEGIC" });

  const handlePray = (id: number) => {
    setRequests(requests.map(req => {
      if (req.id === id) {
        return {
          ...req,
          prayingCount: req.hasPrayed ? req.prayingCount - 1 : req.prayingCount + 1,
          hasPrayed: !req.hasPrayed
        };
      }
      return req;
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newReq = {
      id: Date.now(),
      type: formData.type,
      title: formData.title,
      content: formData.content,
      author: "Citizen Admin",
      prayingCount: 0,
      hasPrayed: false,
      timestamp: "Just now"
    };
    setRequests([newReq, ...requests]);
    setIsDialogOpen(false);
    setFormData({ title: "", content: "", type: "STRATEGIC" });
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-bold tracking-widest text-xs uppercase">
            <Shield className="h-4 w-4" />
            Intercession Engine
          </div>
          <h2 className="text-5xl md:text-6xl font-black italic">The War Room</h2>
          <p className="text-muted-foreground text-lg font-medium">Coordinate global intercession and record community victories.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full h-14 px-10 font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/30">
              <Plus className="h-5 w-5 mr-2" />
              Mobilize Request
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black">Dispatch Request</DialogTitle>
              <DialogDescription>Submit a strategic prayer objective or victory report to the network.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-6">
              <div className="space-y-3">
                <Label className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Intelligence Type</Label>
                <RadioGroup 
                  defaultValue="STRATEGIC" 
                  className="flex gap-6"
                  onValueChange={(val) => setFormData({...formData, type: val})}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="STRATEGIC" id="prayer" />
                    <Label htmlFor="prayer" className="font-bold text-sm">STRATEGIC</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="VICTORY" id="praise" />
                    <Label htmlFor="praise" className="font-bold text-sm">VICTORY</Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="space-y-3">
                <Label htmlFor="title" className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Objective Title</Label>
                <Input 
                  id="title" 
                  placeholder="e.g. Regional Spiritual Shield" 
                  className="rounded-xl h-12"
                  required 
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="content" className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Intelligence Details</Label>
                <Textarea 
                  id="content" 
                  placeholder="Provide precise details for the network..." 
                  className="min-h-[150px] rounded-xl" 
                  required 
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                />
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full h-14 rounded-full bg-primary font-black uppercase tracking-widest">Post to War Room</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {requests.map((req) => (
          <Card key={req.id} className="border-none ring-1 ring-slate-200 shadow-xl flex flex-col hover:ring-primary/40 transition-all duration-300 bg-white group">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <Badge variant={req.type === "VICTORY" ? "default" : "secondary"} className={req.type === "VICTORY" ? "bg-green-500 text-white hover:bg-green-600 border-none font-black text-[9px] px-3 tracking-widest" : "bg-primary text-white hover:bg-primary/90 border-none font-black text-[9px] px-3 tracking-widest"}>
                {req.type}
              </Badge>
              <div className="flex items-center text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                <Clock className="h-3 w-3 mr-1" />
                {req.timestamp}
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <h3 className="text-3xl font-black group-hover:text-primary transition-colors leading-none uppercase">{req.title}</h3>
              <p className="text-slate-600 font-medium leading-relaxed italic text-lg">"{req.content}"</p>
              <div className="flex items-center gap-3 pt-4">
                <Avatar className="h-8 w-8 ring-1 ring-slate-100">
                  <AvatarFallback className="text-[10px] font-black">{req.author[0]}</AvatarFallback>
                </Avatar>
                <span className="text-sm font-bold uppercase tracking-widest text-slate-800">{req.author}</span>
              </div>
            </CardContent>
            <CardFooter className="pt-6 border-t border-slate-50 flex justify-between items-center bg-slate-50/50 rounded-b-[1.5rem] px-6 py-5">
              <div className="flex items-center gap-2 text-primary font-black text-[10px] uppercase tracking-widest">
                <Users className="h-4 w-4" />
                {req.prayingCount} Active Intercessors
              </div>
              <Button 
                variant={req.hasPrayed ? "secondary" : "default"} 
                size="sm"
                className={`h-11 rounded-full px-6 font-black uppercase tracking-widest text-[10px] ${req.hasPrayed ? 'bg-primary/10 text-primary hover:bg-primary/20 shadow-none' : 'bg-primary shadow-lg shadow-primary/20'}`}
                onClick={() => handlePray(req.id)}
              >
                {req.hasPrayed ? (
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
        ))}
      </div>
    </div>
  );
}