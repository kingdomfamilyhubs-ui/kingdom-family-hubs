
"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDoc, useFirestore, useCollection, useUser } from "@/firebase";
import { doc, query, collection, where, updateDoc, setDoc, serverTimestamp, increment, addDoc } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  AlertCircle,
  MessageSquare,
  Send,
  UserPlus,
  ChevronDown
} from "lucide-react";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SmartAvatar } from "@/components/smart-avatar";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";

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
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedService, setSelectedService] = useState("SUNDAY");
  const [togglingLive, setTogglingLive] = useState(false);
  const [followupMember, setFollowupMember] = useState<any>(null);
  const [followupNote, setFollowupNote] = useState("");
  const [submittingFollowup, setSubmittingFollowup] = useState(false);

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
    hubId ? doc(firestore, "hubs", hubId as string, "attendance", `${today}_${selectedService}`) : null,
    [firestore, hubId, today, selectedService]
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
        service: selectedService,
        presentUserIds: newPresent,
        updatedAt: serverTimestamp()
      }, { merge: true });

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

  const handleFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!followupMember || !followupNote.trim() || !user) return;
    setSubmittingFollowup(true);
    try {
      await addDoc(collection(firestore, "followup_logs"), {
        hubId: hub.name,
        memberId: followupMember.id,
        memberName: followupMember.fullName,
        note: followupNote,
        callerId: user.uid,
        callerName: profile?.fullName || user.displayName || "Hub Leader",
        service: selectedService,
        date: today,
        createdAt: serverTimestamp()
      });
      toast({ title: "Follow-up Logged", description: "Pastoral care record established." });
      setFollowupMember(null);
      setFollowupNote("");
    } catch (e) {
      toast({ variant: "destructive", title: "Dispatch Failed" });
    } finally {
      setSubmittingFollowup(false);
    }
  };

  const totalHubMembers = members?.length || 0;
  const presentUserIds = attendance?.presentUserIds || [];
  const presentCount = presentUserIds.length;
  const absentCount = totalHubMembers - presentCount;

  const presentMembers = (members || []).filter(m => presentUserIds.includes(m.id));
  const absentMembers = (members || []).filter(m => !presentUserIds.includes(m.id));

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20 overflow-x-hidden">
      <header className="flex items-center justify-between px-2">
        <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50" onClick={() => router.push('/dashboard/hubs')}>
          <ChevronLeft className="h-4 w-4 mr-2" /> {t('back')}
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
            <h1 className="text-3xl md:text-5xl lg:text-7xl font-black italic uppercase leading-none break-words tracking-tighter">
              <AutoTranslate>{hub.name}</AutoTranslate>
            </h1>
            <div className="flex flex-wrap gap-3 text-slate-400 font-bold uppercase text-[9px] tracking-widest">
              <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full min-w-0 border border-white/5"><MapPin className="h-3.5 w-3.5 text-primary shrink-0" /> <span className="truncate"><AutoTranslate>{hub.city}</AutoTranslate>, <AutoTranslate>{hub.country}</AutoTranslate></span></span>
              <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full min-w-0 border border-white/5"><Users className="h-3.5 w-3.5 text-primary shrink-0" /> <span className="truncate">{totalHubMembers} Aligned Saints</span></span>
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
          <TabsTrigger value="roster" className="flex-1 rounded-xl font-black uppercase italic text-[10px] data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white transition-all">Saints</TabsTrigger>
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
                "<AutoTranslate>{hub.offlineMeeting || "Coordinates will be dispatched upon membership sync."}</AutoTranslate>"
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
          <div className="flex items-center justify-between px-4 bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
            <h3 className="text-xl font-black uppercase italic flex items-center gap-3 text-slate-900">
              <Users className="h-6 w-6 text-primary" /> Sector Saints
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
                    <SmartAvatar src={member.photoURL} fallback={member.fullName?.[0]} className="h-20 w-20 md:h-24 md:w-24 rounded-3xl ring-4 ring-slate-100 shrink-0 shadow-lg" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="text-2xl font-black uppercase italic leading-none truncate">Saint {member.fullName}</h4>
                        {member.isVerified && <div className="h-5 w-5 bg-blue-500 rounded-full flex items-center justify-center shadow-sm shrink-0"><CheckCircle2 className="h-3.5 w-3.5 text-white" /></div>}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        <span className="bg-slate-50 px-4 py-1.5 rounded-full border border-slate-100">{member.roleId || 'SAINT'}</span>
                        <span className="bg-slate-50 px-4 py-1.5 rounded-full border border-slate-100"><AutoTranslate>{member.tribe || 'ALL TRIBES'}</AutoTranslate></span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-100">
                    <div className="space-y-3 min-w-0">
                      <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-[0.3em]">
                        <Sparkles className="h-4 w-4 shrink-0 text-accent" /> Specialization
                      </div>
                      <p className="text-sm text-slate-500 leading-relaxed font-medium italic line-clamp-3">
                        "<AutoTranslate>{member.occupation || "Kingdom Saint"}</AutoTranslate>"
                      </p>
                    </div>
                    <div className="space-y-3 min-w-0">
                      <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-[0.3em]">
                        <MapPin className="h-4 w-4 shrink-0 text-accent" /> Territorial Link
                      </div>
                      <p className="text-sm text-slate-500 font-bold uppercase truncate">
                        <AutoTranslate>{member.city}</AutoTranslate>, <AutoTranslate>{member.countryOfResidence}</AutoTranslate>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="attendance" className="animate-fade-in space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] text-white p-8 shadow-xl relative overflow-hidden group border-t-2 border-primary">
              <div className="relative z-10 space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-primary">Sector Force</span>
                <h4 className="text-4xl font-black italic leading-none">{totalHubMembers}</h4>
              </div>
            </Card>
            <Card className="rounded-[2.5rem] border-none bg-emerald-600 text-white p-8 shadow-xl relative overflow-hidden group">
              <div className="relative z-10 space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-white/60">Signal Active</span>
                <h4 className="text-4xl font-black italic leading-none">{presentCount}</h4>
              </div>
            </Card>
            <Card className="rounded-[2.5rem] border-none bg-red-600 text-white p-8 shadow-xl relative overflow-hidden group">
              <div className="relative z-10 space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-white/60">Signal Missing</span>
                <h4 className="text-4xl font-black italic leading-none">{absentCount}</h4>
              </div>
            </Card>
          </div>

          <Card className="rounded-[3.5rem] border-none bg-white shadow-2xl overflow-hidden border border-slate-100">
            <div className="bg-[#0b0e14] p-10 text-white border-b-4 border-accent">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-[0.4em]">
                    <CalendarCheck className="h-4 w-4 text-accent" /> Command Presence Log
                  </div>
                  <h3 className="text-3xl font-black uppercase italic truncate">Service Verification</h3>
                </div>
                
                <div className="flex flex-wrap items-center gap-4 shrink-0">
                  <div className="space-y-1">
                    <Label className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Select Service</Label>
                    <Select value={selectedService} onValueChange={setSelectedService}>
                      <SelectTrigger className="h-10 bg-white/5 border-white/10 text-white text-[10px] font-black uppercase w-44">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0b0e14] text-white border-white/10">
                        <SelectItem value="SUNDAY" className="text-[10px] font-black uppercase">Sunday Service</SelectItem>
                        <SelectItem value="WEDNESDAY" className="text-[10px] font-black uppercase">Wednesday Mid-Week</SelectItem>
                        <SelectItem value="FRIDAY" className="text-[10px] font-black uppercase">Friday Prayer Night</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Grid Date</p>
                    <p className="text-2xl font-black italic text-accent">{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <CardContent className="p-8 md:p-12">
              <div className="space-y-12">
                {/* PRESENT PERSONNEL SECTION */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 px-4">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    <h4 className="text-sm font-black uppercase tracking-widest text-slate-900">Active Signals ({presentMembers.length})</h4>
                  </div>
                  <div className="space-y-4">
                    {presentMembers.map((member) => (
                      <div key={member.id} className="flex items-center justify-between p-5 rounded-[2rem] bg-emerald-50/30 border border-emerald-100 hover:bg-emerald-50 transition-all group">
                        <div className="flex items-center gap-4 min-w-0">
                          <SmartAvatar src={member.photoURL} fallback={member.fullName?.[0]} className="h-12 w-12 rounded-2xl ring-2 ring-white shrink-0" />
                          <div className="flex flex-col min-w-0">
                            <span className="text-sm font-black uppercase italic text-slate-900 truncate">Saint {member.fullName}</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase truncate">Presence Verified</span>
                          </div>
                        </div>
                        <Checkbox 
                          checked={true} 
                          onCheckedChange={() => toggleAttendance(member.id)}
                          disabled={!isAdmin}
                          className="h-10 w-10 rounded-2xl border-2 border-emerald-200 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 transition-all"
                        />
                      </div>
                    ))}
                    {presentMembers.length === 0 && (
                      <div className="p-12 text-center bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-100">
                        <p className="text-[10px] font-black uppercase text-slate-400">No active signals logged for {selectedService.toLowerCase()} today.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* ABSENT PERSONNEL SECTION */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 px-4">
                    <AlertCircle className="h-5 w-5 text-red-500" />
                    <h4 className="text-sm font-black uppercase tracking-widest text-slate-900">Missing Signals ({absentMembers.length})</h4>
                  </div>
                  <div className="space-y-4">
                    {absentMembers.map((member) => (
                      <div key={member.id} className="flex items-center justify-between p-5 rounded-[2rem] bg-red-50/30 border border-red-100 hover:bg-red-50 transition-all group">
                        <div className="flex items-center gap-4 min-w-0">
                          <SmartAvatar src={member.photoURL} fallback={member.fullName?.[0]} className="h-12 w-12 rounded-2xl ring-2 ring-white shrink-0" />
                          <div className="flex flex-col min-w-0">
                            <span className="text-sm font-black uppercase italic text-slate-900 truncate">Saint {member.fullName}</span>
                            <span className="text-[9px] font-bold text-red-400 uppercase truncate">Awaiting Sync</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-9 px-4 rounded-xl border-red-200 text-red-600 font-black uppercase text-[8px] gap-2 bg-white"
                            onClick={() => { setFollowupMember(member); setFollowupNote(""); }}
                          >
                            <MessageSquare className="h-3 w-3" /> Dispatch Follow-up
                          </Button>
                          <Checkbox 
                            checked={false} 
                            onCheckedChange={() => toggleAttendance(member.id)}
                            disabled={!isAdmin}
                            className="h-10 w-10 rounded-2xl border-2 border-red-200 transition-all"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* FOLLOW-UP DIALOG */}
      <Dialog open={!!followupMember} onOpenChange={(v) => !v && setFollowupMember(null)}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl">
          <DialogHeader>
            <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] tracking-widest mb-2">
              <Signal className="h-4 w-4" /> Follow-up Protocol
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic leading-none">Dispatch Signal to <span className="text-primary">Saint {followupMember?.fullName}</span></DialogTitle>
            <DialogDescription className="text-slate-400 font-medium pt-2">Record the details of your pastoral outreach coordinate for {selectedService} Service.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleFollowup} className="space-y-8 pt-6">
            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase text-slate-500">Outreach Intelligence</Label>
              <Textarea 
                required 
                placeholder="Briefing of the follow-up call or visit..." 
                className="bg-white/5 border-white/10 rounded-2xl min-h-[150px] text-white text-sm p-6"
                value={followupNote}
                onChange={e => setFollowupNote(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={submittingFollowup} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl">
              {submittingFollowup ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
              Archive Follow-up Log
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
