
"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDoc, useFirestore, useCollection, useUser } from "@/firebase";
import { doc, query, collection, where, updateDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent } from "@/components/ui/card";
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
  Globe,
  Loader2,
  Video,
  Home,
  Sparkles,
  CalendarCheck,
  XCircle,
  VideoOff,
  Signal
} from "lucide-react";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";

export default function HubSectorDashboard() {
  const { hubId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [togglingLive, setTogglingLive] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const hubRef = useMemoFirebase(() => 
    hubId ? doc(firestore, "hubs", hubId as string) : null, 
    [firestore, hubId]
  );
  const { data: hub, isLoading: hubLoading } = useDoc(hubRef);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  const hubMembersQuery = useMemoFirebase(() => {
    if (!hub?.name) return null;
    return query(collection(firestore, "profiles"), where("hubId", "==", hub.name));
  }, [firestore, hub?.name]);
  
  const { data: members, isLoading: membersLoading } = useCollection(hubMembersQuery);

  const attendanceRef = useMemoFirebase(() => 
    hubId ? doc(firestore, "hubs", hubId as string, "attendance", today) : null,
    [firestore, hubId, today]
  );
  const { data: attendance } = useDoc(attendanceRef);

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
  const isAdmin = user?.email === "kingdomfamilyhubs@gmail.com" || 
                  user?.email === "josephtryson@gmail.com" || 
                  profile?.fullName === hub.leaderName;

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

  const handleToggleLiveSignal = async () => {
    if (!isAdmin || !hubRef) return;
    setTogglingLive(true);
    try {
      const newStatus = !hub.isLive;
      await updateDoc(hubRef, {
        isLive: newStatus,
        lastLiveAt: newStatus ? serverTimestamp() : hub.lastLiveAt || null
      });
      toast({ 
        title: newStatus ? "Broadcast Active" : "Signal Terminated", 
        description: newStatus ? "Your Hub is now visible on the global feed." : "Broadcast signal has been cut." 
      });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Protocol Breach" });
    } finally {
      setTogglingLive(false);
    }
  };

  const toggleAttendance = async (memberId: string) => {
    if (!attendanceRef || !isAdmin) return;
    const currentPresent = attendance?.presentUserIds || [];
    const isPresent = currentPresent.includes(memberId);
    
    const newPresent = isPresent 
      ? currentPresent.filter((id: string) => id !== memberId)
      : [...currentPresent, memberId];

    try {
      await setDoc(attendanceRef, {
        hubId,
        date: today,
        presentUserIds: newPresent,
        updatedAt: serverTimestamp()
      }, { merge: true });
      toast({ title: isPresent ? "Signal Rescinded" : "Presence Logged" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Sync Failure" });
    }
  };

  const calculateAge = (dob?: string) => {
    if (!dob) return "N/A";
    const birth = new Date(dob);
    const age = new Date().getFullYear() - birth.getFullYear();
    return age;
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

      <div className="relative rounded-[2.5rem] overflow-hidden bg-slate-900 text-white p-8 shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Shield className="h-40 w-40" />
        </div>
        <div className="relative z-10 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-primary font-black uppercase text-[8px]">
              <Globe className="h-3.5 w-3.5" /> Sector Briefing
            </div>
            <h1 className="text-3xl md:text-4xl font-black italic uppercase leading-none break-words truncate">{hub.name}</h1>
            <div className="flex flex-wrap gap-2 text-slate-400 font-bold uppercase text-[8px]">
              <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-full truncate max-w-[150px]"><MapPin className="h-3 w-3 text-primary" /> {hub.city}</span>
              <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-full"><Users className="h-3 w-3 text-primary" /> {members?.length || 0} Citizens</span>
            </div>
          </div>
          
          <div className="flex flex-col gap-3">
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

            {isAdmin && (
              <Button 
                onClick={handleToggleLiveSignal}
                disabled={togglingLive}
                className={`w-full h-14 rounded-full font-black uppercase text-[10px] shadow-2xl transition-all ${hub.isLive ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'}`}
              >
                {togglingLive ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : hub.isLive ? <VideoOff className="h-4 w-4 mr-2" /> : <Video className="h-4 w-4 mr-2" />}
                {hub.isLive ? 'Terminate Global Signal' : 'Activate Live Broadcast'}
              </Button>
            )}
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8">
        <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full flex">
          <TabsTrigger value="overview" className="flex-1 rounded-xl font-black uppercase italic text-[9px]">Briefing</TabsTrigger>
          <TabsTrigger value="roster" className="flex-1 rounded-xl font-black uppercase italic text-[9px]">Family Roster</TabsTrigger>
          <TabsTrigger value="attendance" className="flex-1 rounded-xl font-black uppercase italic text-[9px]">Attendance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 animate-fade-in">
          {hub.isLive && (
            <Card className="rounded-[2rem] border-none bg-red-600 text-white p-6 animate-pulse flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Signal className="h-5 w-5 text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase tracking-widest">Global Broadcast Active</span>
                  <span className="text-[8px] font-bold uppercase opacity-60">Visible to all citizens</span>
                </div>
              </div>
              <Badge className="bg-white text-red-600 font-black text-[8px] uppercase px-3 py-1">Streaming</Badge>
            </Card>
          )}

          <Card className="rounded-[2rem] border-none bg-white shadow-xl p-8 space-y-6 overflow-hidden relative">
            <div className="absolute -right-4 -top-4 opacity-5 pointer-events-none">
              <Home className="h-24 w-24" />
            </div>
            <div className="space-y-2 relative z-10">
              <h3 className="text-xl font-black uppercase italic flex items-center gap-2 text-slate-900">
                <MapPin className="h-5 w-5 text-primary" />
                Gathering Point
              </h3>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Neighborhood Coordinates</p>
            </div>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 italic text-sm text-slate-600 leading-relaxed font-medium break-words">
              "{hub.offlineMeeting || "Coordinates will be dispatched upon membership sync."}"
            </div>
          </Card>

          <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white shadow-xl p-8 space-y-6 overflow-hidden relative">
            <div className="absolute -right-4 -top-4 opacity-10 pointer-events-none">
              <Video className="h-24 w-24" />
            </div>
            <div className="space-y-2 relative z-10">
              <h3 className="text-xl font-black uppercase italic flex items-center gap-2 text-white">
                <Radio className="h-5 w-5 text-primary animate-pulse" />
                Live Hub Signal
              </h3>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Virtual Coordination</p>
            </div>
            <Button 
              onClick={() => router.push(`/dashboard/meetings/${hub.onlineMeetingId || 'global'}`, { scroll: false })}
              className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl"
            >
              <Video className="h-4 w-4 mr-2" />
              Join Live Signal
            </Button>
          </Card>
        </TabsContent>

        <TabsContent value="roster" className="animate-fade-in space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-lg font-black uppercase italic flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" /> Hub Families
            </h3>
            <Badge className="bg-slate-100 text-slate-500 border-none px-3 py-1 font-black text-[8px] uppercase">{members?.length || 0} Citizens</Badge>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            {membersLoading ? (
              <div className="text-center py-20 opacity-30"><Loader2 className="h-8 w-8 animate-spin mx-auto" /></div>
            ) : (members || []).map((member) => (
              <Card key={member.id} className="rounded-[2rem] border-none shadow-sm bg-white overflow-hidden group hover:shadow-md transition-all">
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-14 w-14 ring-2 ring-slate-100 shrink-0">
                      <AvatarImage src={member.photoURL} className="object-cover" />
                      <AvatarFallback className="bg-primary text-white font-black">{member.fullName?.[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-lg font-black uppercase italic leading-none truncate">{member.fullName}</h4>
                      <div className="flex items-center gap-3 mt-2 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        <span>Age {calculateAge(member.dateOfBirth)}</span>
                        <span>•</span>
                        <span>{member.gender}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-50">
                    <div className="space-y-2 min-w-0">
                      <div className="flex items-center gap-2 text-[8px] font-black text-primary uppercase tracking-widest">
                        <Sparkles className="h-3 w-3" /> Spiritual Dossier
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed font-medium italic truncate line-clamp-2 break-words">
                        {member.spiritualInfo || "Spiritual coordinates pending."}
                      </p>
                    </div>
                    <div className="space-y-2 min-w-0">
                      <div className="flex items-center gap-2 text-[8px] font-black text-primary uppercase tracking-widest">
                        <MapPin className="h-3 w-3" /> Residency
                      </div>
                      <p className="text-xs text-slate-500 font-medium truncate">
                        {member.street ? `${member.street}, ` : ''}{member.city}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="attendance" className="animate-fade-in space-y-6">
          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden">
            <div className="bg-[#0b0e14] p-8 text-white">
              <div className="flex items-center justify-between">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-primary font-black uppercase text-[8px] tracking-[0.2em]">
                    <CalendarCheck className="h-3 w-3" /> Command Log
                  </div>
                  <h3 className="text-2xl font-black uppercase italic truncate">Daily Presence</h3>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Log Date</p>
                  <p className="text-lg font-black italic">{new Date().toLocaleDateString()}</p>
                </div>
              </div>
            </div>
            
            <CardContent className="p-8">
              {!isAdmin && (
                <div className="p-4 bg-yellow-50 border border-yellow-100 rounded-2xl flex items-start gap-3 mb-6">
                  <XCircle className="h-5 w-5 text-yellow-500 shrink-0" />
                  <p className="text-[10px] font-bold text-yellow-600 uppercase leading-relaxed">
                    View Only: Only Sector Command can mark daily presence signals.
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <div className="grid grid-cols-12 px-4 py-2 text-[8px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                  <div className="col-span-8">Citizen</div>
                  <div className="col-span-4 text-center">Mark Signal</div>
                </div>
                
                {members?.map((member) => {
                  const isPresent = attendance?.presentUserIds?.includes(member.id);
                  return (
                    <div key={member.id} className="grid grid-cols-12 items-center px-4 py-4 rounded-2xl hover:bg-slate-50 transition-colors">
                      <div className="col-span-8 flex items-center gap-3 min-w-0">
                        <Avatar className="h-10 w-10 ring-1 ring-slate-100 shrink-0">
                          <AvatarImage src={member.photoURL} className="object-cover" />
                          <AvatarFallback className="bg-primary text-white font-black text-xs">{member.fullName?.[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-black uppercase italic leading-none truncate">{member.fullName}</span>
                          <span className="text-[8px] font-bold text-slate-400 uppercase mt-1 truncate">Sector {member.city}</span>
                        </div>
                      </div>
                      <div className="col-span-4 flex justify-center">
                        <Checkbox 
                          checked={isPresent} 
                          onCheckedChange={() => toggleAttendance(member.id)}
                          disabled={!isAdmin}
                          className="h-6 w-6 rounded-lg data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card className="rounded-[2rem] border-none bg-emerald-500/5 border border-emerald-500/10 p-6 text-center space-y-1">
              <p className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">Active Signal</p>
              <p className="text-3xl font-black italic text-emerald-700">{attendance?.presentUserIds?.length || 0}</p>
              <p className="text-[10px] font-bold text-emerald-600 uppercase">Present</p>
            </Card>
            <Card className="rounded-[2rem] border-none bg-red-500/5 border border-red-500/10 p-6 text-center space-y-1">
              <p className="text-[8px] font-black text-red-600 uppercase tracking-widest">Signal Missing</p>
              <p className="text-3xl font-black italic text-red-700">{(members?.length || 0) - (attendance?.presentUserIds?.length || 0)}</p>
              <p className="text-[10px] font-bold text-red-600 uppercase">Absent</p>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
