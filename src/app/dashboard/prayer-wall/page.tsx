
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Heart, 
  Plus, 
  Users, 
  Clock, 
  CheckCircle2, 
  Shield, 
  Loader2, 
  Radio, 
  Video, 
  ChevronRight, 
  Flame, 
  Swords, 
  Gavel,
  Zap,
  MoreHorizontal,
  Trash2,
  Edit3,
  Filter
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, serverTimestamp, doc, updateDoc, arrayUnion, arrayRemove, where } from "firebase/firestore";
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

const formatDate = (date: any) => {
  if (!date) return "Just now";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Just now";
    return d.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  } catch (e) {
    return "Recently";
  }
};

function DailyPrayerMeeting({ tribe }: { tribe?: string }) {
  const router = useRouter();
  const MEETING_ID = "PRAYER-WALL-DAILY";

  const handleJoin = (type: 'PRAYER' | 'COURTS') => {
    const title = type === 'PRAYER' ? 'Strategic Prayer' : 'Courts of Heaven';
    router.push(`/dashboard/meetings/${MEETING_ID}?title=${encodeURIComponent(title)}`, { scroll: false });
  };

  return (
    <Card className="rounded-[2.5rem] border-none bg-red-950 text-white shadow-2xl overflow-hidden relative group mb-10 border-2 border-red-900/50 mx-2">
      <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
        <Flame className="h-48 w-48 animate-pulse" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-br from-red-950 via-[#0b0e14] to-black opacity-90" />
      
      <CardContent className="p-6 md:p-12 relative z-10 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 min-w-0 flex-1">
            <div className="flex items-center gap-3">
              <div className="h-3 w-3 bg-red-500 rounded-full animate-ping shrink-0" />
              <Badge className="bg-red-600 text-white border-none font-black text-[10px] uppercase tracking-[0.3em] px-4 py-1.5 rounded-full shrink-0">
                Daily Prayer Meeting
              </Badge>
            </div>
            <h2 className="text-4xl md:text-6xl font-black uppercase italic leading-[0.85] break-words">Join Our <br /> Prayer Line</h2>
            <p className="text-red-200/60 text-sm md:text-base font-medium max-w-xl leading-relaxed italic break-words">
              "Connect with the community daily for prayer and worship. Join the call to pray together."
            </p>
          </div>

          <div className="flex flex-col items-center lg:items-end gap-4 bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-[2rem] min-w-[240px] w-full lg:w-auto">
            <div className="text-center lg:text-right space-y-1 min-w-0 w-full">
              <span className="text-[10px] font-black uppercase text-red-500 tracking-widest">Active Tribe</span>
              <p className="text-2xl font-black uppercase italic truncate">{tribe || "GLOBAL"}</p>
            </div>
            <div className="h-px w-full bg-white/10" />
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-red-500" />
              <span className="text-[10px] font-black uppercase tracking-widest">Meeting in Session</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Button 
            onClick={() => handleJoin('PRAYER')}
            className="h-16 md:h-20 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black uppercase italic text-xs md:text-sm shadow-2xl flex items-center justify-center gap-4 transition-all hover:scale-[1.02] w-full"
          >
            <Swords className="h-5 w-5 md:h-6 md:w-6 shrink-0" />
            <span className="truncate">Join Prayer Meeting</span>
          </Button>
          <Button 
            onClick={() => handleJoin('COURTS')}
            className="h-16 md:h-20 bg-white text-red-950 hover:bg-slate-100 rounded-2xl font-black uppercase italic text-xs md:text-sm shadow-2xl flex items-center justify-center gap-4 transition-all hover:scale-[1.02] w-full"
          >
            <Gavel className="h-5 w-5 md:h-6 md:w-6 shrink-0" />
            <span className="truncate">Enter Prayer Court</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function PrayerWall() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [filter, setFilter] = useState("ALL");
  const [formData, setFormData] = useState({ title: "", content: "", type: "PRAYER" });
  
  const [editingRequest, setEditingRequest] = useState<any>(null);
  const [requestToDelete, setRequestToDelete] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState({ title: "", content: "", type: "PRAYER" });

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

  const filteredRequests = (requests || []).filter(req => {
    if (filter === "ALL") return true;
    return req.type === filter;
  });

  const handlePray = async (requestId: string, currentIntercessors: string[]) => {
    if (!user) return;
    const hasPrayed = (currentIntercessors || []).includes(user.uid);
    const requestRef = doc(firestore, "prayer_requests", requestId);

    try {
      await updateDoc(requestRef, {
        intercessors: hasPrayed ? arrayRemove(user.uid) : arrayUnion(user.uid)
      });
      toast({ 
        title: hasPrayed ? "Prayer Removed" : "Prayer Active", 
        description: hasPrayed ? "You are no longer marked as praying for this." : "You have joined in prayer for this request." 
      });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Update Error" });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const authorName = profile?.fullName || user?.displayName || user?.email?.split('@')[0] || "Member";
    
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
    setFormData({ title: "", content: "", type: "PRAYER" });
    toast({ title: "Prayer Shared", description: "Your request has been posted on the wall." });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRequest) return;
    updateDocumentNonBlocking(doc(firestore, "prayer_requests", editingRequest.id), {
      ...editFormData,
      updatedAt: serverTimestamp()
    });
    setEditingRequest(null);
    toast({ title: "Request Updated" });
  };

  const handleDelete = () => {
    if (!requestToDelete) return;
    deleteDocumentNonBlocking(doc(firestore, "prayer_requests", requestToDelete));
    setRequestToDelete(null);
    toast({ title: "Request Deleted" });
  };

  const isAdmin = profile?.roleId === "High Command";

  return (
    <div className="max-w-full space-y-12 animate-fade-in pb-24 overflow-x-hidden">
      <header className="flex flex-col gap-6 px-2">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 min-w-0 flex-1">
            <div className="flex items-center gap-2 text-primary font-black tracking-[0.2em] text-[10px] uppercase">
              <Shield className="h-4 w-4" />
              Prayer Support
            </div>
            <h2 className="text-4xl md:text-7xl font-black italic uppercase leading-none text-[#1a202c] truncate">Prayer Wall</h2>
            <p className="text-muted-foreground text-sm font-medium leading-relaxed max-xl">Share prayer requests, victories, and pray for one another.</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-white rounded-2xl h-14 px-10 font-black uppercase text-[11px] shadow-2xl tracking-widest shrink-0 w-full md:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Share Prayer
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 overflow-y-auto max-h-[90vh] w-[95vw]">
              <DialogHeader>
                <DialogTitle className="text-3xl font-black uppercase italic">Share Prayer</DialogTitle>
                <DialogDescription className="text-slate-500 font-medium pt-2">
                  Post a prayer request or a testimony of victory.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-8 pt-6">
                <div className="space-y-4">
                   <Label className="font-bold uppercase text-[10px] text-slate-500 tracking-widest">Post Type</Label>
                   <Tabs value={formData.type} onValueChange={(val) => setFormData({...formData, type: val})} className="w-full">
                     <TabsList className="grid w-full grid-cols-2 bg-white/5 p-1 rounded-xl h-12">
                       <TabsTrigger value="PRAYER" className="rounded-lg font-black uppercase text-[10px] italic">PRAYER REQUEST</TabsTrigger>
                       <TabsTrigger value="VICTORY" className="rounded-lg font-black uppercase text-[10px] italic">VICTORY REPORT</TabsTrigger>
                     </TabsList>
                   </Tabs>
                </div>
                <div className="space-y-2">
                  <Label className="font-bold uppercase text-[10px] text-slate-500">Subject</Label>
                  <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold uppercase text-[10px] text-slate-500">Description</Label>
                  <Textarea className="bg-white/5 border-white/10 min-h-[120px] rounded-xl text-white p-4" required value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} />
                </div>
                <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">Share with Church</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <DailyPrayerMeeting tribe={profile?.tribe} />

      <div className="space-y-8 px-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-primary" />
            <h3 className="text-xl font-black uppercase italic">Current Requests</h3>
          </div>
          
          <Tabs value={filter} onValueChange={setFilter} className="w-full md:w-auto">
            <TabsList className="bg-slate-100 p-1 rounded-2xl h-12 w-full md:w-auto grid grid-cols-3 md:flex">
              <TabsTrigger value="ALL" className="rounded-xl font-black uppercase italic text-[9px] px-6">ALL</TabsTrigger>
              <TabsTrigger value="PRAYER" className="rounded-xl font-black uppercase italic text-[9px] px-6">PRAYERS</TabsTrigger>
              <TabsTrigger value="VICTORY" className="rounded-xl font-black uppercase italic text-[9px] px-6">VICTORIES</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-[10px] font-black uppercase text-slate-400 mt-4">Loading...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 mx-2">
            <Filter className="h-12 w-12 mx-auto text-slate-200 mb-4" />
            <h3 className="text-lg font-black uppercase italic text-slate-300">No prayer requests yet.</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8">
            {filteredRequests.map((req) => {
              const hasPrayed = (req.intercessors || []).includes(user?.uid);
              const isAuthor = user?.uid === req.userId;
              
              return (
                <Card key={req.id} className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white overflow-hidden shadow-2xl flex flex-col relative group mx-2">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                    <Shield className="h-64 w-64" />
                  </div>
                  
                  <CardHeader className="flex flex-row items-center justify-between p-6 md:p-8 pb-4 relative z-10 gap-4">
                    <div className="flex items-center gap-3">
                      <Badge className={req.type === "VICTORY" ? "bg-emerald-500 text-white border-none text-[8px] uppercase px-4 py-1.5 rounded-full shrink-0" : "bg-primary text-white border-none text-[8px] uppercase px-4 py-1.5 rounded-full shrink-0"}>
                        {req.type}
                      </Badge>
                      {(isAuthor || isAdmin) && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-white/20 hover:text-white rounded-full h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 bg-[#0b0e14] text-white border-white/10 rounded-2xl p-2 shadow-2xl">
                            <DropdownMenuItem 
                              onClick={() => {
                                setEditingRequest(req);
                                setEditFormData({ title: req.title, content: req.content, type: req.type });
                              }}
                              className="rounded-xl h-10 font-bold text-xs gap-3 focus:bg-white/5 cursor-pointer"
                            >
                              <Edit3 className="h-4 w-4 text-primary" /> Edit Request
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => setRequestToDelete(req.id)}
                              className="text-red-500 focus:bg-red-500/10 cursor-pointer rounded-xl h-10 font-bold text-xs gap-3"
                            >
                              <Trash2 className="h-4 w-4" /> Delete Request
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                    <div className="flex items-center text-[10px] font-black text-slate-500 uppercase truncate max-w-[150px]">
                      <Clock className="h-3 w-3 mr-2 shrink-0" />
                      {formatDate(req.createdAt)}
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1 space-y-6 px-6 md:px-10 relative z-10 min-w-0">
                    <h3 className="text-xl md:text-3xl font-black italic uppercase leading-tight group-hover:text-primary transition-colors truncate max-w-full">{req.title}</h3>
                    <p className="text-slate-400 font-medium leading-relaxed italic text-sm md:text-base whitespace-pre-wrap break-words">"{req.content}"</p>
                    <div className="flex items-center gap-3 pt-6 border-t border-white/5 min-w-0">
                      <Avatar className="h-10 w-10 ring-2 ring-white/5 shrink-0">
                        <AvatarFallback className="text-xs font-black bg-white/5">{req.author?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white leading-none truncate">{req.author}</span>
                        <span className="text-[8px] font-bold text-slate-500 uppercase mt-1 truncate">Member</span>
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="p-6 md:p-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-6 relative z-10 bg-white/[0.02] mt-6">
                    <div className="flex items-center gap-3 text-slate-400 font-black text-[10px] uppercase w-full sm:w-auto">
                      <div className="flex -space-x-2 shrink-0">
                        {[...Array(Math.min(3, req.intercessors?.length || 0))].map((_, i) => (
                          <div key={i} className="h-6 w-6 rounded-full border-2 border-[#0b0e14] bg-primary flex items-center justify-center text-[8px]">
                            <Users className="h-3 w-3 text-white" />
                          </div>
                        ))}
                      </div>
                      <span className="truncate">{req.intercessors?.length || 0} praying</span>
                    </div>
                    <Button 
                      className={cn(
                        "w-full sm:w-auto h-12 px-10 rounded-full font-black uppercase text-[10px] transition-all shadow-xl shrink-0",
                        hasPrayed ? 'bg-primary text-white hover:bg-primary/90' : 'bg-white text-black hover:bg-slate-100'
                      )}
                      onClick={() => handlePray(req.id, req.intercessors)}
                    >
                      {hasPrayed ? <><CheckCircle2 className="h-4 w-4 mr-2" /> I've Prayed</> : <><Zap className="h-4 w-4 mr-2" /> I am Praying</>}
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={!!editingRequest} onOpenChange={(v) => !v && setEditingRequest(null)}>
        <DialogContent className="sm:max-w-[500px] rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-8 md:p-10 w-[95vw]">
          <DialogHeader>
            <DialogTitle className="text-3xl font-black uppercase italic text-primary">Edit Request</DialogTitle>
            <DialogDescription className="text-slate-500">Update your prayer request details.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-8 pt-6">
            <div className="space-y-4">
               <Label className="font-bold uppercase text-[10px] text-slate-500 tracking-widest">Type</Label>
               <Tabs value={editFormData.type} onValueChange={(val) => setEditFormData({...editFormData, type: val})} className="w-full">
                 <TabsList className="grid w-full grid-cols-2 bg-white/5 p-1 rounded-xl h-12">
                   <TabsTrigger value="PRAYER" className="rounded-lg font-black uppercase text-[10px] italic">PRAYER</TabsTrigger>
                   <TabsTrigger value="VICTORY" className="rounded-lg font-black uppercase text-[10px] italic">VICTORY</TabsTrigger>
                 </TabsList>
               </Tabs>
            </div>
            <div className="space-y-2">
              <Label className="font-bold uppercase text-[10px] text-slate-500">Subject</Label>
              <Input className="bg-white/5 border-white/10 h-12 rounded-xl text-white" required value={editFormData.title} onChange={(e) => setEditFormData({...editFormData, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label className="font-bold uppercase text-[10px] text-slate-500">Description</Label>
              <Textarea className="bg-white/5 border-white/10 min-h-[120px] rounded-xl text-white p-4" required value={editFormData.content} onChange={(e) => setEditFormData({...editFormData, content: e.target.value})} />
            </div>
            <Button type="submit" className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">Update Post</Button>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!requestToDelete} onOpenChange={(v) => !v && setRequestToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6">
              <Trash2 className="h-8 w-8 text-red-500" />
            </div>
            <AlertDialogTitle className="text-2xl font-black uppercase italic text-center">Delete Request?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-center pt-4">
              "This action will permanently remove this prayer request from the wall. This cannot be undone."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-8 flex gap-4">
            <AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white rounded-full flex-1 font-black uppercase text-[10px]">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
