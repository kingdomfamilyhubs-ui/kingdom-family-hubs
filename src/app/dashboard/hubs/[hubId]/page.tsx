
"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDoc, useFirestore, useCollection, useUser } from "@/firebase";
import { doc, query, collection, where, updateDoc, setDoc, serverTimestamp, increment } from "firebase/firestore";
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
  Signal,
  Wifi,
  Activity,
  AlertCircle
} from "lucide-react";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com"];
const ADMIN_PHONES = ["260961797238", "0961797238", "961797238"];

const checkIsAdmin = (email?: string | null, phone?: string | null) => {
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  if (phone) {
    const cleaned = phone.replace(/\D/g, "");
    return ADMIN_PHONES.some(p => cleaned.endsWith(p));
  }
  return false;
};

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
  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber) || profile?.fullName === hub.leaderName;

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
        description: newStatus ? "Your Hub is now visible on the global feed for all citizens." : "Broadcast signal has been cut." 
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

      // Update Member's Profile attendanceCount for Growth vitality
      const memberProfileRef = doc(firestore, "profiles", memberId);
      await updateDoc(memberProfileRef, {
        attendanceCount: increment(isPresent ? -1 : 1),
        updatedAt: serverTimestamp()
      });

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

  // SECTOR TELEMETRY CALCULATIONS
  const totalHubMembers = members?.length || 0;
  const presentCount = attendance?.presentUserIds?.length || 0;
  const absentCount = totalHubMembers - presentCount;

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden">
      <header className="flex items-center justify-between px-2">
        <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px]" onClick={() => router.push('/dashboard/hubs')}>
          <ChevronLeft className="h-4 w-4 mr-2" /> Back to Grid
        </Button>
        <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full">
          Sector Active
        </Badge>
      </header>

      <div className="relative rounded-[2.5rem] overflow-hidden bg-slate-900 text-white p-8 md:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Shield className="h-48 w-48" />
        </div>
        <div className="relative z-10 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-[0.2em]">
              <Globe className="h-4 w-4" /> Sector Command
            </div>
            <h1 className="text-4xl md:text-6xl font-black italic uppercase leading-none break-words">{hub.name}</h1>
            <div className="flex flex-wrap gap-3 text-slate-400 font-bold uppercase text-[9px] tracking-widest">
              <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full min-w-0"><MapPin className="h-3.5 w-3.5 text-primary shrink-0" /> <span className="truncate">{hub.city}</span></span>
              <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full min-w-0"><Users className="h-3.5 w-3.5 text-primary shrink-0" /> <span className="truncate">{totalHubMembers} Citizens</span></span>
              {hub.isLive && (
                <span className="flex items-center gap-2 bg-red-600/20 text-red-500 px-4 py-2 rounded-full animate-pulse border border-red-500/20">
                  <Wifi className="h-3.5 w-3.5 shrink-0" /> LIVE BROADCAST
                </span>
              )}
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            {isMember ? (
              <div className="flex-1 bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl flex items-center gap-4">
                <div className="h-10 w-10 rounded-xl bg-emerald-500 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-6 w-6 text-white" />
                </div>
                <p className="text-emerald-500 font-black uppercase text-[10px] tracking-widest leading-none">Sector Alignment Verified</p>
              </div>
            ) : (
              <Button onClick={handleJoinHub} className="flex-1 h-16 rounded-2xl bg-primary text-white font-black uppercase text-xs shadow-xl">
                Join Sector Roster <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}

            {isAdmin && (
              <Button 
                onClick={handleToggleLiveSignal}
                disabled={togglingLive}
                className={`flex-1 h-16 rounded-2xl font-black uppercase text-xs shadow-2xl transition-all ${hub.isLive ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-emerald-600 text-white hover:bg-emerald-700'}`}
              >
                {togglingLive ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : hub.isLive ? <VideoOff className="h-5 w-5 mr-2" /> : <Video className="h-5 w-5 mr-2" />}
                <span className="truncate">{hub.isLive ? 'Terminate Signal' : 'Broadcast Live'}</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8 px-2">
        <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-16 w-full flex">
          <TabsTrigger value="overview" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Overview</TabsTrigger>
          <TabsTrigger value="roster" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Roster</TabsTrigger>
          <TabsTrigger value="attendance" className="flex-1 rounded-xl font-black uppercase italic text-[10px]">Attendance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8 animate-fade-in">
          {hub.isLive && (
            <Card className="rounded-[2.5rem] border-none bg-red-600 text-white p-8 animate-pulse flex items-center justify-between shadow-2xl shadow-red-600/20">
              <div className="flex items-center gap-5 min-w-0">
                <div className="h-14 w-14 bg-white/20 rounded-2xl flex items-center justify-center border border-white/20 shrink-0">
                  <Signal className="h-7 w-7 text-white" />
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-xl font-black uppercase italic leading-none truncate">Global Signal Active</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-70 truncate">Visible to all citizens in the grid</span>
                </div>
              </div>
              <Badge className="bg-white text-red-600 font-black text-[10px] uppercase px-5 py-2 rounded-full shrink-0">Streaming</Badge>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-10 space-y-6 overflow-hidden relative">
              <div className="absolute -right-4 -top-4 opacity-5 pointer-events-none">
                <Home className="h-32 w-32" />
              </div>
              <div className="space-y-2 relative z-10">
                <h3 className="text-2xl font-black uppercase italic flex items-center gap-3 text-slate-900 leading-none">
                  <MapPin className="h-6 w-6 text-primary" />
                  Gathering Sector
                </h3>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Neighborhood Coordinates</p>
              </div>
              <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 italic text-base text-slate-600 leading-relaxed font-medium break-words">
                "{hub.offlineMeeting || "Coordinates will be dispatched upon membership sync."}"
              </div>
            </Card>

            <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-xl p-10 space-y-6 overflow-hidden relative">
              <div className="absolute -right-4 -top-4 opacity-10 pointer-events-none">
                <Video className="h-32 w-32" />
              </div>
              <div className="space-y-2 relative z-10">
                <h3 className="text-2xl font-black uppercase italic flex items-center gap-3 text-white leading-none">
                  <Radio className="h-6 w-6 text-primary animate-pulse" />
                  Online Signal
                </h3>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Virtual Briefing Room</p>
              </div>
              <Button 
                onClick={() => router.push(`/dashboard/meetings/${hub.onlineMeetingId || 'global'}?title=${encodeURIComponent(hub.name + ' Gathering')}`, { scroll: false })}
                className="w-full h-16 bg-white text-black font-black uppercase rounded-2xl shadow-2xl hover:bg-slate-100"
              >
                <Video className="h-5 w-5 mr-3 shrink-0" />
                <span className="truncate">Join Live Briefing</span>
              </Button>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="roster" className="animate-fade-in space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black uppercase italic flex items-center gap-3">
              <Users className="h-5 w-5 text-primary" /> Sector Personnel
            </h3>
            <Badge className="bg-slate-100 text-slate-500 border-none px-4 py-1.5 font-black text-[10px] uppercase rounded-full shrink-0">{totalHubMembers} Citizens</Badge>
          </div>
          
          <div className="grid grid-cols-1 gap-6">
            {membersLoading ? (
              <div className="text-center py-20 opacity-30"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
            ) : (!members || members.length === 0) ? (
              <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                <p className="text-[10px] font-black uppercase text-slate-400">Sector Roster Empty</p>
              </div>
            ) : members.map((member) => (
              <Card key={member.id} className="rounded-[2.5rem] border-none shadow-sm bg-white overflow-hidden group hover:shadow-md transition-all">
                <CardContent className="p-8 space-y-8">
                  <div className="flex items-center gap-6 min-w-0">
                    <Avatar className="h-20 w-20 rounded-3xl ring-4 ring-slate-100 shrink-0">
                      <AvatarImage src={member.photoURL} className="object-cover" />
                      <AvatarFallback className="bg-primary text-white font-black text-xl">{member.fullName?.[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-2xl font-black uppercase italic leading-none truncate mb-2">{member.fullName}</h4>
                      <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest overflow-hidden">
                        <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1 rounded-full shrink-0">Age {calculateAge(member.dateOfBirth)}</span>
                        <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1 rounded-full shrink-0">{member.gender}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-50">
                    <div className="space-y-3 min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                        <Sparkles className="h-4 w-4 shrink-0" /> Spiritual Dossier
                      </div>
                      <p className="text-sm text-slate-500 leading-relaxed font-medium italic line-clamp-3">
                        "{member.spiritualInfo || "Spiritual coordinates pending sync."}"
                      </p>
                    </div>
                    <div className="space-y-3 min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                        <MapPin className="h-4 w-4 shrink-0" /> Territorial Link
                      </div>
                      <p className="text-sm text-slate-500 font-medium truncate">
                        {member.street ? `${member.street}, ` : ''}{member.city}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="attendance" className="animate-fade-in space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white p-6 shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Users className="h-16 w-16" />
              </div>
              <div className="relative z-10 space-y-1">
                <span className="text-[8px] font-black uppercase tracking-[0.3em] text-primary">Sector Force</span>
                <h4 className="text-4xl font-black italic leading-none">{totalHubMembers}</h4>
                <p className="text-[9px] font-bold text-slate-500 uppercase">Aligned Citizens</p>
              </div>
            </Card>
            <Card className="rounded-[2rem] border-none bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 p-6 shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Activity className="h-16 w-16" />
              </div>
              <div className="relative z-10 space-y-1">
                <span className="text-[8px] font-black uppercase tracking-[0.3em] text-emerald-600">Signal Active</span>
                <h4 className="text-4xl font-black italic leading-none">{presentCount}</h4>
                <p className="text-[9px] font-bold text-emerald-600/60 uppercase">Verified Present</p>
              </div>
            </Card>
            <Card className="rounded-[2rem] border-none bg-red-500/10 border border-red-500/20 text-red-500 p-6 shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <AlertCircle className="h-16 w-16" />
              </div>
              <div className="relative z-10 space-y-1">
                <span className="text-[8px] font-black uppercase tracking-[0.3em] text-red-600">Signal Missing</span>
                <h4 className="text-4xl font-black italic leading-none">{absentCount}</h4>
                <p className="text-[9px] font-bold text-red-600/60 uppercase">Absent Personnel</p>
              </div>
            </Card>
          </div>

          <Card className="rounded-[3rem] border-none bg-white shadow-2xl overflow-hidden">
            <div className="bg-[#0b0e14] p-10 text-white">
              <div className="flex items-center justify-between min-w-0">
                <div className="space-y-2 min-w-0 flex-1 pr-4">
                  <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-[0.3em]">
                    <CalendarCheck className="h-4 w-4 shrink-0" /> Command Log
                  </div>
                  <h3 className="text-3xl font-black uppercase italic truncate">Presence Signal</h3>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Cycle Date</p>
                  <p className="text-2xl font-black italic">{new Date().toLocaleDateString()}</p>
                </div>
              </div>
            </div>
            
            <CardContent className="p-10">
              {!isAdmin && (
                <div className="p-6 bg-yellow-50 border border-yellow-100 rounded-2xl flex items-start gap-4 mb-8">
                  <XCircle className="h-6 w-6 text-yellow-500 shrink-0" />
                  <p className="text-[11px] font-bold text-yellow-600 uppercase leading-relaxed tracking-tight">
                    Oversight Terminal: Only Sector Commanders can modify presence signals. View-only access granted.
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <div className="grid grid-cols-12 px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50">
                  <div className="col-span-8">Citizen Personnel</div>
                  <div className="col-span-4 text-center">Verify Presence</div>
                </div>
                
                {members?.map((member) => {
                  const isPresent = attendance?.presentUserIds?.includes(member.id);
                  return (
                    <div key={member.id} className="grid grid-cols-12 items-center px-6 py-5 rounded-2xl hover:bg-slate-50 transition-colors group">
                      <div className="col-span-8 flex items-center gap-4 min-w-0">
                        <Avatar className="h-12 w-12 rounded-xl ring-2 ring-slate-100 shrink-0">
                          <AvatarImage src={member.photoURL} className="object-cover" />
                          <AvatarFallback className="bg-primary text-white font-black text-sm">{member.fullName?.[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-black uppercase italic leading-none truncate mb-1">{member.fullName}</span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase truncate">ID: {member.id.substring(0,8).toUpperCase()}</span>
                        </div>
                      </div>
                      <div className="col-span-4 flex justify-center">
                        <Checkbox 
                          checked={isPresent} 
                          onCheckedChange={() => toggleAttendance(member.id)}
                          disabled={!isAdmin}
                          className="h-8 w-8 rounded-xl border-2 border-slate-200 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 transition-all scale-110"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
