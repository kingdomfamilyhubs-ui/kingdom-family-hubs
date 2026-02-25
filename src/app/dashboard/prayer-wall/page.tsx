
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, Plus, Users, Clock, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

const INITIAL_REQUESTS = [
  {
    id: 1,
    type: "Prayer Request",
    title: "Healing for my grandmother",
    content: "Please pray for my grandmother who is undergoing surgery tomorrow morning. We are believing for a full and speedy recovery.",
    author: "James Wilson",
    prayingCount: 24,
    hasPrayed: false,
    timestamp: "1 day ago",
  },
  {
    id: 2,
    type: "Praise Report",
    title: "Job breakthrough!",
    content: "I want to share that after 4 months of searching, I've finally landed a new role that aligns perfectly with my skills. Thank you all for the prayers!",
    author: "Maria Garcia",
    prayingCount: 45,
    hasPrayed: true,
    timestamp: "3 days ago",
  }
];

export default function PrayerWall() {
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ title: "", content: "", type: "Prayer Request" });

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
      author: "Admin User",
      prayingCount: 0,
      hasPrayed: false,
      timestamp: "Just now"
    };
    setRequests([newReq, ...requests]);
    setIsDialogOpen(false);
    setFormData({ title: "", content: "", type: "Prayer Request" });
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8 animate-fade-in">
      <header className="flex justify-between items-end">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold font-headline text-primary">Prayer Wall</h2>
          <p className="text-muted-foreground">Share your burdens and celebrate your victories together.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full h-12 px-6">
              <Plus className="h-5 w-5 mr-2" />
              Share Request
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>New Submission</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <RadioGroup 
                  defaultValue="Prayer Request" 
                  className="flex gap-4"
                  onValueChange={(val) => setFormData({...formData, type: val})}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Prayer Request" id="prayer" />
                    <Label htmlFor="prayer">Prayer Request</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Praise Report" id="praise" />
                    <Label htmlFor="praise">Praise Report</Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input 
                  id="title" 
                  placeholder="Summarize your request" 
                  required 
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Details</Label>
                <Textarea 
                  id="content" 
                  placeholder="Share as much detail as you're comfortable with..." 
                  className="min-h-[120px]" 
                  required 
                  value={formData.content}
                  onChange={(e) => setFormData({...formData, content: e.target.value})}
                />
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full bg-primary">Post to Wall</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {requests.map((req) => (
          <Card key={req.id} className="border-none ring-1 ring-border shadow-sm flex flex-col hover:ring-primary/20 transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Badge variant={req.type === "Praise Report" ? "default" : "secondary"} className={req.type === "Praise Report" ? "bg-accent text-accent-foreground hover:bg-accent/80" : ""}>
                {req.type}
              </Badge>
              <div className="flex items-center text-xs text-muted-foreground">
                <Clock className="h-3 w-3 mr-1" />
                {req.timestamp}
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-3">
              <h3 className="text-xl font-bold font-headline">{req.title}</h3>
              <p className="text-muted-foreground leading-relaxed line-clamp-4 italic">"{req.content}"</p>
              <div className="flex items-center gap-2 pt-2">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-[10px]">{req.author[0]}</AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{req.author}</span>
              </div>
            </CardContent>
            <CardFooter className="pt-4 border-t flex justify-between items-center bg-muted/50 rounded-b-lg">
              <div className="flex items-center gap-2 text-primary font-medium text-sm">
                <Users className="h-4 w-4" />
                {req.prayingCount} people praying
              </div>
              <Button 
                variant={req.hasPrayed ? "secondary" : "default"} 
                size="sm"
                className={`h-9 ${req.hasPrayed ? 'bg-primary/10 text-primary hover:bg-primary/20' : 'bg-primary'}`}
                onClick={() => handlePray(req.id)}
              >
                {req.hasPrayed ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Prayed
                  </>
                ) : (
                  <>
                    <Heart className="h-4 w-4 mr-2" />
                    Pray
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
