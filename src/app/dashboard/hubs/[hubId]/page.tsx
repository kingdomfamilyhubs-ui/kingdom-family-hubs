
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

const ADMIN_EMAILS = ["kingdomfamilyhubs@gmail.com", "josephtryson@gmail.com", "growinginfaithglobalchurch@gmail.com"];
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
      <p className="text-[10px] font-black uppercase text-slate-400 mt-4 tracking-widest">Scanning Grid...</p>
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
  const isAdmin = checkIsAdmin(user?.email, user?.phoneNumber) || profile?.fullName === hub.leaderName || profile?.roleId === "Coordinator";

  const handleJoinHub = async () => {
    if (!user || !profileRef) return;
    try {
      await updateDoc(profileRef, {
        hubId: hub.name,
        updatedAt: serverTimestamp()
      });
      toast({ title: "Sector Synchronized", description: `Welcome to the ${hub.name} community roster.` });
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
    try {
      const birth = new Date(dob);
      const age = new Date().getFullYear() - birth.getFullYear();
      return isNaN(age) ? "N/A" : age;
    } catch (e) { return "N/A"; }
  };

  // SECTOR TELEMETRY CALCULATIONS
  const totalHubMembers = members?.length || 0;
  const presentCount = attendance?.presentUserIds?.length || 0;
  const absentCount = totalHubMembers - presentCount;

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden">
      <header className="flex items-center justify-between px-2">
        <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50" onClick={() => router.push('/dashboard/hubs')}>
          <ChevronLeft className="h-4 w-4 mr-2" /> Back to Grid
        </Button>
        <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">
          Sector Active
        </Badge>
      </header>

      <div className="relative rounded-[2.5rem] overflow-hidden bg-[#0b0e14] text-white p-8 md:p-12 shadow-2xl border-t-4 border-accent">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Shield className="h-48 w-48 text-accent" />
        </div>
        <div className="relative z-10 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-[0.3em]">
              <Globe className="h-4 w-4 text-accent" /> Sector Command Hub
            </div>
            <h1 className="text-3xl md:text-5xl lg:text-7xl font-black italic uppercase leading-none break-words tracking-tighter">{hub.name}</h1>
            <div className="flex flex-wrap gap-3 text-slate-400 font-bold uppercase text-[9px] tracking-widest">
              <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full min-w-0 border border-white/5"><MapPin className="h-3.5 w-3.5 text-primary shrink-0" /> <span className="truncate">{hub.city}, {hub.country}</span></span>
              <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full min-w-0 border border-white/5"><Users className="h-3.5 w-3.5 text-primary shrink-0" /> <span className="truncate">{totalHubMembers} Aligned Citizens</span></span>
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
              <Button onClick={handleJoinHub} className="flex-1 h-16 rounded-2xl bg-primary text-white font-black uppercase text-xs shadow-xl active:scale-95 transition-all">
                Join Sector Roster <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}

            {isAdmin && (
              <Button 
                onClick={handleToggleLiveSignal}
                disabled={togglingLive}
                className={cn(
                  "flex-1 h-16 rounded-2xl font-black uppercase text-xs shadow-2xl transition-all active:scale-95",
                  hub.isLive ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-emerald-600 text-white hover:bg-emerald-700'
                )}
              >
                {togglingLive ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : hub.isLive ? <VideoOff className="h-5 w-5 mr-2" /> : <Video className="h-5 w-5 mr-2" />}
                <span className="truncate">{hub.isLive ? 'Terminate Signal' : 'Broadcast Live'}</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8 px-2">
        <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-16 w-full flex shadow-inner">
          <TabsTrigger value="overview" className="flex-1 rounded-xl font-black uppercase italic text-[10px] data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white transition-all">Overview</TabsTrigger>
          <TabsTrigger value="roster" className="flex-1 rounded-xl font-black uppercase italic text-[10px] data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white transition-all">Personnel</TabsTrigger>
          <TabsTrigger value="attendance" className="flex-1 rounded-xl font-black uppercase italic text-[10px] data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white transition-all">Presence</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-10 space-y-6 overflow-hidden relative border border-slate-50 group">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform"><Home className="h-32 w-32" /></div>
              <div className="space-y-2 relative z-10">
                <h3 className="text-2xl font-black uppercase italic flex items-center gap-3 text-slate-900 leading-none">
                  <MapPin className="h-6 w-6 text-primary" />
                  Gathering Sector
                </h3>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Neighborhood Coordinates</p>
              </div>
              <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 italic text-base text-slate-600 leading-relaxed font-medium break-words shadow-inner">
                "{hub.offlineMeeting || "Coordinates will be dispatched upon membership sync."}"
              </div>
            </Card>

            <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white shadow-xl p-10 space-y-6 overflow-hidden relative group">
              <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-110 transition-transform"><Video className="h-32 w-32" /></div>
              <div className="space-y-2 relative z-10">
                <h3 className="text-2xl font-black uppercase italic flex items-center gap-3 text-white leading-none">
                  <Radio className="h-6 w-6 text-primary animate-pulse" />
                  Virtual Signal
                </h3>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Online Briefing Room</p>
              </div>
              <Button 
                onClick={() => router.push(`/dashboard/meetings/${hub.onlineMeetingId || 'global'}?title=${encodeURIComponent(hub.name + ' Gathering')}`, { scroll: false })}
                className="w-full h-16 bg-white text-black font-black uppercase rounded-2xl shadow-2xl hover:bg-slate-100 transition-all"
              >
                <Video className="h-5 w-5 mr-3 shrink-0 text-primary" />
                <span className="truncate">Enter Online Hub</span>
              </Button>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="roster" className="animate-fade-in space-y-6">
          <div className="flex items-center justify-between px-4 bg-white p-6 rounded-[2rem] shadow-sm border border-slate-50">
            <h3 className="text-xl font-black uppercase italic flex items-center gap-3 text-slate-900">
              <Users className="h-6 w-6 text-primary" /> Sector Roster
            </h3>
            <Badge className="bg-primary/5 text-primary border-none px-6 py-2 font-black text-[10px] uppercase rounded-full shrink-0">{totalHubMembers} Aligned</Badge>
          </div>
          
          <div className="grid grid-cols-1 gap-6">
            {membersLoading ? (
              <div className="text-center py-20 opacity-30"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
            ) : (!members || members.length === 0) ? (
              <Card className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Sector Roster Empty • Recruitment Protocol Active</p>
              </Card>
            ) : members.map((member) => (
              <Card key={member.id} className="rounded-[2.5rem] border-none shadow-sm bg-white overflow-hidden group hover:shadow-lg transition-all border border-slate-50">
                <CardContent className="p-8 space-y-8">
                  <div className="flex items-center gap-6 min-w-0">
                    <Avatar className="h-20 w-20 md:h-24 md:w-24 rounded-3xl ring-4 ring-slate-100 shrink-0 shadow-lg">
                      <AvatarImage src={member.photoURL} className="object-cover" />
                      <AvatarFallback className="bg-primary text-white font-black text-xl">{member.fullName?.[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="text-2xl font-black uppercase italic leading-none truncate">{member.fullName}</h4>
                        {member.isVerified && <div className="h-5 w-5 bg-blue-500 rounded-full flex items-center justify-center shadow-sm shrink-0"><CheckCircle2 className="h-3 w-3 text-white" /></div>}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        <span className="bg-slate-50 px-4 py-1.5 rounded-full border border-slate-100">{member.roleId || 'CITIZEN'}</span>
                        <span className="bg-slate-50 px-4 py-1.5 rounded-full border border-slate-100">AGE {calculateAge(member.dateOfBirth)}</span>
                        <span className="bg-slate-50 px-4 py-1.5 rounded-full border border-slate-100">{member.gender}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-100">
                    <div className="space-y-3 min-w-0">
                      <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-[0.3em]">
                        <Sparkles className="h-4 w-4 shrink-0 text-accent" /> Spiritual Standing
                      </div>
                      <p className="text-sm text-slate-500 leading-relaxed font-medium italic line-clamp-3">
                        "{member.spiritualInfo || member.membershipReason || "Spiritual Standing Verified."}"
                      </p>
                    </div>
                    <div className="space-y-3 min-w-0">
                      <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-[0.3em]">
                        <MapPin className="h-4 w-4 shrink-0 text-accent" /> Territorial Link
                      </div>
                      <p className="text-sm text-slate-500 font-bold uppercase truncate">
                        {member.city}, {member.stateProvince || member.countryOfResidence}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="attendance" className="animate-fade-in space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="rounded-[2rem] border-none bg-[#0b0e14] text-white p-6 shadow-xl relative overflow-hidden group border-t-2 border-primary">
              <div className="relative z-10 space-y-1">
                <span className="text-[8px] font-black uppercase tracking-widest text-primary">Sector Force</span>
                <h4 className="text-3xl font-black italic leading-none">{totalHubMembers}</h4>
              </div>
            </Card>
            <Card className="rounded-[2rem] border-none bg-emerald-600 text-white p-6 shadow-xl relative overflow-hidden group">
              <div className="relative z-10 space-y-1">
                <span className="text-[8px] font-black uppercase tracking-widest text-white/60">Presence</span>
                <h4 className="text-3xl font-black italic leading-none">{presentCount}</h4>
              </div>
            </Card>
            <Card className="rounded-[2rem] border-none bg-red-600 text-white p-6 shadow-xl relative overflow-hidden group">
              <div className="relative z-10 space-y-1">
                <span className="text-[8px] font-black uppercase tracking-widest text-white/60">Missing</span>
                <h4 className="text-3xl font-black italic leading-none">{absentCount}</h4>
              </div>
            </Card>
            <Card className="rounded-[2rem] border-none bg-white text-slate-900 p-6 shadow-xl relative overflow-hidden group border border-slate-100">
              <div className="relative z-10 space-y-1">
                <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Readiness</span>
                <h4 className="text-3xl font-black italic leading-none">{totalHubMembers > 0 ? Math.round((presentCount / totalHubMembers) * 100) : 0}%</h4>
              </div>
            </Card>
          </div>

          <Card className="rounded-[3.5rem] border-none bg-white shadow-2xl overflow-hidden border border-slate-100">
            <div className="bg-[#0b0e14] p-10 text-white border-b-4 border-accent">
              <div className="flex items-center justify-between gap-6">
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-[0.4em]">
                    <CalendarCheck className="h-4 w-4 text-accent" /> Command Presence Log
                  </div>
                  <h3 className="text-3xl font-black uppercase italic truncate">Daily Verification</h3>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Grid Date</p>
                  <p className="text-2xl font-black italic text-accent">{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</p>
                </div>
              </div>
            </div>
            
            <CardContent className="p-8 md:p-12">
              {!isAdmin && (
                <div className="p-6 bg-amber-50 border border-amber-100 rounded-3xl flex items-start gap-4 mb-10">
                  <AlertCircle className="h-6 w-6 text-amber-500 shrink-0" />
                  <p className="text-[11px] font-bold text-amber-900 uppercase leading-relaxed italic">
                    "Oversight Terminal: Presence signals are verified by authorized Hub Commanders only. View-only mode active."
                  </p>
                </div>
              )}

              <div className="space-y-4">
                <div className="grid grid-cols-12 px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] border-b border-slate-50">
                  <div className="col-span-8">CITIZEN PERSONNEL</div>
                  <div className="col-span-4 text-center">SYNC SIGNAL</div>
                </div>
                
                {members?.map((member) => {
                  const isPresent = attendance?.presentUserIds?.includes(member.id);
                  return (
                    <div key={member.id} className="grid grid-cols-12 items-center px-8 py-5 rounded-[2rem] hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 group">
                      <div className="col-span-8 flex items-center gap-5 min-w-0">
                        <SmartAvatar src={member.photoURL} fallback={member.fullName?.[0]} className="h-12 w-12 rounded-xl ring-2 ring-slate-100 shrink-0" />
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-black uppercase italic leading-none truncate mb-1.5">{member.fullName}</span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase truncate">ID: {member.id.substring(0,10).toUpperCase()}</span>
                        </div>
                      </div>
                      <div className="col-span-4 flex justify-center">
                        <Checkbox 
                          checked={isPresent} 
                          onCheckedChange={() => toggleAttendance(member.id)}
                          disabled={!isAdmin}
                          className="h-10 w-10 rounded-2xl border-2 border-slate-200 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 transition-all shadow-sm"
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

