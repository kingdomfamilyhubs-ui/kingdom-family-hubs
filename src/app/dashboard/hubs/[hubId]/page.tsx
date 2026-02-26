
"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useDoc, useFirestore, useCollection, useUser } from "@/firebase";
import { doc, query, collection, where, updateDoc, collectionGroup } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Shield, 
  MapPin, 
  Users, 
  ChevronLeft, 
  Radio, 
  CheckCircle2, 
  ArrowRight,
  Info,
  Globe,
  Loader2,
  Video,
  Home,
  Map
} from "lucide-react";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";

export default function HubSectorDashboard() {
  const { hubId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const hubRef = useMemoFirebase(() => 
    hubId ? doc(firestore, "hubs", hubId as string) : null, 
    [firestore, hubId]
  );
  const { data: hub, isLoading: hubLoading } = useDoc(hubRef);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "users", user.uid, "profile", "UserProfile") : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const hubMembersQuery = useMemoFirebase(() => {
    if (!hub?.name) return null;
    return query(collectionGroup(firestore, "profile"), where("hubId", "==", hub.name));
  }, [firestore, hub?.name]);
  
  const { data: members, isLoading: membersLoading } = useCollection(hubMembersQuery);

  if (hubLoading) return (
    <div className="flex flex-col items-center justify-center py-32">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase text-slate-400 mt-4">Scanning Grid...</p>
    </div>
  );

  if (!hub) return (
    <div className="text-center py-32">
      <Globe className="h-10 w-10 mx-auto text-slate-200 mb-4" />
      <h3 className="text-lg font-black uppercase italic text-slate-300">Sector Not Found</h3>
      <Button variant="ghost" onClick={() => router.push('/dashboard/hubs')} className="mt-6 uppercase text-[10px] font-black">Return</Button>
    </div>
  );

  const isMember = profile?.hubId === hub.name;

  const handleJoinHub = async () => {
    if (!user || !profileRef) return;
    try {
      await updateDoc(profileRef, {
        hubId: hub.name,
        updatedAt: new Date().toISOString()
      });
      toast({ title: "Sector Synchronized" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Assignment Failure" });
    }
  };

  const handleJoinLive = () => {
    if (hub.onlineMeetingId) {
      router.push(`/dashboard/meetings/${hub.onlineMeetingId}`);
    } else {
      toast({ title: "Signal Offline", description: "This sector has not deployed a live signal ID." });
    }
  };

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden">
      <header className="flex items-center justify-between">
        <Button variant="ghost" size="sm" className="rounded-full h-10 px-4" onClick={() => router.push('/dashboard/hubs')}>
          <ChevronLeft className="h-4 w-4 mr-2" /> Hubs
        </Button>
        <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full">
          Sector Active
        </Badge>
      </header>

      <div className="relative rounded-[2rem] overflow-hidden bg-slate-900 text-white p-8 shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Shield className="h-40 w-40" />
        </div>
        <div className="relative z-10 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-primary font-black uppercase text-[8px]">
              <Globe className="h-3.5 w-3.5" /> Sector Briefing
            </div>
            <h1 className="text-3xl md:text-4xl font-black italic uppercase leading-none break-words">{hub.name}</h1>
            <div className="flex flex-wrap gap-2 text-slate-400 font-bold uppercase text-[8px]">
              <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-full"><MapPin className="h-3 w-3 text-primary" /> {hub.city}</span>
              <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-full"><Users className="h-3 w-3 text-primary" /> {members?.length || hub.membersCount || 1} Citizens</span>
            </div>
          </div>
          
          {isMember ? (
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <p className="text-emerald-500 font-black uppercase text-[9px] tracking-widest">Active Force Member</p>
            </div>
          ) : (
            <Button onClick={handleJoinHub} className="w-full h-14 rounded-full bg-primary text-white font-black uppercase text-[10px]">
              Join This Hub Sector <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* OFFLINE MEETING CARD */}
        <Card className="rounded-[2rem] border-none bg-white shadow-xl p-8 space-y-6 overflow-hidden relative">
          <div className="absolute -right-4 -top-4 opacity-5 pointer-events-none">
            <Home className="h-24 w-24" />
          </div>
          <div className="space-y-2 relative z-10">
            <h3 className="text-xl font-black uppercase italic flex items-center gap-2 text-slate-900">
              <MapPin className="h-5 w-5 text-primary" />
              Neighborhood Gathering
            </h3>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Offline Personal Presence</p>
          </div>
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 italic text-sm text-slate-600 leading-relaxed font-medium break-words">
            "{hub.offlineMeeting || "Local coordinates will be dispatched upon member verification."}"
          </div>
          <div className="pt-2 border-t border-slate-100">
            <p className="text-[10px] font-black uppercase text-slate-400">Lead: {hub.leaderName}</p>
          </div>
        </Card>

        {/* ONLINE MEETING CARD */}
        <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white shadow-xl p-8 space-y-6 overflow-hidden relative">
          <div className="absolute -right-4 -top-4 opacity-10 pointer-events-none">
            <Video className="h-24 w-24" />
          </div>
          <div className="space-y-2 relative z-10">
            <h3 className="text-xl font-black uppercase italic flex items-center gap-2 text-white">
              <Radio className="h-5 w-5 text-primary animate-pulse" />
              Live Visual Signal
            </h3>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Global Coordination Channel</p>
          </div>
          <div className="bg-white/5 p-6 rounded-2xl border border-white/5 text-sm text-slate-300 leading-relaxed font-medium">
            <div className="flex items-center gap-3 mb-2">
              <Badge className="bg-primary text-white text-[8px] font-black uppercase">Encrypted Feed</Badge>
              <span className="text-[9px] font-bold text-slate-500 uppercase">Signal Stability: 100%</span>
            </div>
            Access real-time visual briefing and coordination with sector citizens.
          </div>
          <Button 
            onClick={handleJoinLive}
            className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl transition-transform active:scale-95"
          >
            <Video className="h-4 w-4 mr-2" />
            Join Live Signal
          </Button>
        </Card>
      </div>

      <div className="space-y-4 pt-4">
        <h3 className="text-lg font-black uppercase italic flex items-center gap-2 px-2">
          <Users className="h-4 w-4 text-primary" /> Roster
        </h3>
        <Card className="rounded-[2rem] border-none bg-white shadow-sm border border-slate-100 p-4">
          {membersLoading ? (
            <div className="text-center py-8 opacity-30">
              <Loader2 className="h-5 w-5 animate-spin mx-auto" />
            </div>
          ) : (members && members.length > 0) ? (
            <div className="space-y-3">
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 group hover:bg-slate-100 transition-colors">
                  <div className="flex items-center gap-4 min-w-0">
                    <Avatar className="h-12 w-12 shadow-sm shrink-0 border-2 border-white ring-1 ring-slate-200">
                      <AvatarImage src={member.photoURL} className="object-cover" />
                      <AvatarFallback className="bg-primary text-white font-bold text-xs">{member.fullName?.[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-black uppercase italic leading-none truncate">{member.fullName}</span>
                      <span className="text-[9px] font-black text-slate-400 uppercase mt-1.5">{member.tribe} Tribe</span>
                    </div>
                  </div>
                  {member.fullName === hub.leaderName && (
                    <Badge className="bg-primary text-white text-[7px] uppercase font-black ml-2 px-2 py-0.5">Commander</Badge>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <Users className="h-8 w-8 mx-auto text-slate-200 mb-3" />
              <p className="text-[9px] font-black uppercase text-slate-400 tracking-[0.2em]">Scanning local grid...</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
