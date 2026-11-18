"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Users, 
  Layout, 
  MessageSquare, 
  Calendar, 
  Plus, 
  X, 
  ExternalLink, 
  Save, 
  Zap, 
  Crown,
  ChevronRight,
  ShieldCheck,
  Radio,
  Clock,
  MapPin,
  Flame,
  Music,
  Target,
  FileText,
  Loader2,
  Settings,
  Home,
  GraduationCap
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { doc, collection, serverTimestamp } from "firebase/firestore";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null, roleId?: string) => {
  if (roleId === "High Command" || roleId === "Admin") return true;
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  return false;
};

/**
 * ADMINISTRATIVE COMMAND CENTER
 * Central terminal for network oversight and grid management.
 */
export default function CommandCenterTerminal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState("briefings");
  const [briefingType, setBriefingType] = useState("LEADERSHIP");
  const [highlights, setHighlights] = useState([
    "Reports from each family hub",
    "Vision casting from the founders",
    "Planning for upcoming services and outreach",
    "Prayer over leaders and their hubs"
  ]);
  const [newHighlight, setNewHighlight] = useState("");

  const [form, setForm] = useState({
    time: "6:00 PM",
    location: "Main Sanctuary Boardroom",
    summary: "Hub leaders and church officers align on vision, strategy and care for every family hub.",
    howToJoin: "Open to appointed leaders and hub leaders. Speak with your coordinator if you are new.",
    onlineLink: "https://youtube.com/@yourchurch/live"
  });

  const profileRef = useMemoFirebase(() => 
    user && firestore ? doc(firestore, "profiles", user.uid) : null, 
    [firestore, user]
  );
  const { data: profile, isLoading: profileLoading } = useDoc(profileRef);

  const isAdmin = checkIsAdmin(user?.email, profile?.roleId);

  if (profileLoading) return <div className="p-40 text-center opacity-20"><Loader2 className="animate-spin h-10 w-10 mx-auto text-primary" /></div>;
  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400 tracking-[0.4em]">Unauthorized Command Access</div>;

  const handleAddHighlight = () => {
    if (!newHighlight.trim()) return;
    setHighlights([...highlights, newHighlight.trim()]);
    setNewHighlight("");
  };

  const handleRemoveHighlight = (idx: number) => {
    setHighlights(highlights.filter((_, i) => i !== idx));
  };

  const handleSaveBriefing = () => {
    if (!user || !firestore) return;
    
    const briefingId = `briefing_${briefingType.toLowerCase()}`;
    const briefingsRef = doc(firestore, "settings", "briefings");

    setDocumentNonBlocking(briefingsRef, {
      [briefingId]: {
        ...form,
        type: briefingType,
        highlights,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid
      }
    }, { merge: true });

    toast({ title: "Signal Synchronized", description: "Briefing coordinates updated in the grid." });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-fade-in pb-24 px-1">
      {/* 1. IMMERSIVE COMMAND HEADER */}
      <header className="rounded-[2.5rem] bg-gradient-to-br from-[#0b0e14] to-[#020617] p-10 md:p-12 relative overflow-hidden shadow-2xl border-t-2 border-white/5">
        <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
          <Crown className="h-64 w-64 text-accent" />
        </div>
        <div className="relative z-10 space-y-6">
           <div className="space-y-1">
              <span className="text-[10px] md:text-xs font-black uppercase text-accent tracking-[0.6em]">Admin Command</span>
              <h1 className="text-4xl md:text-6xl font-black uppercase italic leading-none tracking-tighter text-white">
                Command <br /> Center
              </h1>
           </div>
           <p className="text-slate-400 text-xs md:text-sm font-medium italic max-w-sm leading-relaxed">
             "Lead the network, appoint leaders and keep the website current."
           </p>
        </div>
      </header>

      {/* 2. INSTITUTIONAL NAVIGATION */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10">
        <TabsList className="bg-[#0b0e14]/40 backdrop-blur-md p-1.5 rounded-[1.8rem] h-16 w-full flex shadow-xl border border-white/5 overflow-x-auto scrollbar-hide">
          {[
            { id: "members", label: "Members", icon: Users, href: "/dashboard/admin/users" },
            { id: "website", label: "Website", icon: Layout, href: "/dashboard/admin/pages" },
            { id: "academy", label: "Academy", icon: GraduationCap, href: "/dashboard/admin/academy" },
            { id: "briefings", label: "Briefings", icon: Radio },
            { id: "inbox", label: "Inbox", icon: MessageSquare, href: "/dashboard/admin/support" }
          ].map(tab => (
            <TabsTrigger 
              key={tab.id} 
              value={tab.id} 
              onClick={(e) => {
                if (tab.href) {
                  e.preventDefault();
                  router.push(tab.href);
                }
              }}
              className="flex-1 min-w-[100px] rounded-[1.2rem] font-black uppercase italic text-[10px] md:text-xs tracking-widest data-[state=active]:bg-white/10 data-[state=active]:text-white transition-all gap-2"
            >
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="briefings" className="animate-fade-in">
          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden p-8 md:p-12 border-t-2 border-white/5">
             <div className="space-y-10">
                <div className="flex items-center gap-4">
                   <div className="h-10 w-10 rounded-xl bg-accent flex items-center justify-center text-primary shadow-lg">
                      <Calendar className="h-5 w-5" />
                   </div>
                   <h3 className="text-2xl font-black uppercase italic tracking-tight text-white">Service Briefings</h3>
                </div>

                {/* BRIEFING TYPE SELECTION */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                   {[
                     { id: "LEADERSHIP", label: "Leadership Meeting", icon: Users, color: "bg-accent text-primary" },
                     { id: "MIDWEEK", label: "Mid-Week Service", icon: Target, color: "bg-white/5 text-slate-400" },
                     { id: "PRAYER", label: "Prayer Night", icon: Flame, color: "bg-white/5 text-slate-400" },
                     { id: "MAIN", label: "Main Service", icon: Home, color: "bg-white/5 text-slate-400" }
                   ].map(type => (
                     <Button 
                      key={type.id}
                      variant="ghost"
                      onClick={() => setBriefingType(type.id)}
                      className={cn(
                        "h-12 rounded-xl text-[9px] font-black uppercase italic gap-2 transition-all",
                        briefingType === type.id ? "bg-accent text-primary shadow-lg" : "bg-white/5 text-slate-400 hover:bg-white/10"
                      )}
                     >
                        <type.icon className="h-3.5 w-3.5" />
                        {type.label}
                     </Button>
                   ))}
                </div>

                <div className="space-y-8 max-w-2xl text-white">
                   {/* TIME & LOCATION */}
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Time</Label>
                        <Input 
                          value={form.time} 
                          onChange={e => setForm({...form, time: e.target.value})}
                          className="h-14 bg-white/5 border-white/10 rounded-2xl text-white text-base font-black italic" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Location</Label>
                        <Input 
                          value={form.location} 
                          onChange={e => setForm({...form, location: e.target.value})}
                          className="h-14 bg-white/5 border-white/10 rounded-2xl text-white text-base font-black italic" 
                        />
                      </div>
                   </div>

                   {/* SUMMARY */}
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Summary</Label>
                      <Textarea 
                        value={form.summary} 
                        onChange={e => setForm({...form, summary: e.target.value})}
                        className="min-h-[100px] bg-white/5 border-white/10 rounded-2xl text-slate-300 text-sm p-6 italic" 
                      />
                   </div>

                   {/* WHAT TO EXPECT */}
                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">What to expect</Label>
                      <div className="space-y-3">
                         {highlights.map((h, i) => (
                           <div key={i} className="flex items-center gap-3 group">
                              <div className="flex-1 h-12 bg-white/5 border border-white/5 rounded-xl px-4 flex items-center justify-between group-hover:border-white/10 transition-all">
                                 <span className="text-xs font-medium text-slate-300 italic truncate pr-4">{h}</span>
                                 <button onClick={() => handleRemoveHighlight(i)} className="text-slate-600 hover:text-red-500 transition-colors">
                                    <X className="h-4 w-4" />
                                 </button>
                              </div>
                           </div>
                         ))}
                         <div className="flex items-center gap-3">
                            <Input 
                              placeholder="Type new highlight..." 
                              className="h-12 bg-white/5 border-white/10 rounded-xl text-white text-xs italic"
                              value={newHighlight}
                              onChange={e => setNewHighlight(e.target.value)}
                              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddHighlight())}
                            />
                            <Button onClick={handleAddHighlight} className="h-12 px-6 rounded-xl bg-white/5 hover:bg-white/10 text-white font-black uppercase text-[10px]">
                               <Plus className="h-4 w-4 mr-2 text-primary" /> Add highlight
                            </Button>
                         </div>
                      </div>
                   </div>

                   {/* HOW TO JOIN */}
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">How to join</Label>
                      <Textarea 
                        value={form.howToJoin} 
                        onChange={e => setForm({...form, howToJoin: e.target.value})}
                        className="min-h-[100px] bg-white/5 border-white/10 rounded-2xl text-slate-300 text-sm p-6 italic" 
                      />
                   </div>

                   {/* ONLINE LINK */}
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Online link (optional)</Label>
                      <Input 
                        value={form.onlineLink} 
                        onChange={e => setForm({...form, onlineLink: e.target.value})}
                        className="h-14 bg-white/5 border-white/10 rounded-2xl text-slate-400 text-xs font-medium" 
                      />
                   </div>

                   {/* ACTIONS */}
                   <div className="flex flex-col sm:flex-row items-center justify-end gap-6 pt-10">
                      <button className="text-[10px] font-black uppercase text-slate-500 hover:text-white transition-all flex items-center gap-2">
                         Preview <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                      <Button 
                        onClick={handleSaveBriefing}
                        className="h-16 px-12 rounded-full bg-accent hover:brightness-110 text-primary font-black uppercase italic text-sm shadow-[0_0_50px_rgba(250,204,21,0.2)] min-w-[240px]"
                      >
                         Save Briefing
                      </Button>
                   </div>
                </div>
             </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
