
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
  Calendar, 
  Mail, 
  Phone, 
  Radio, 
  CheckCircle2, 
  ArrowRight,
  Info,
  Globe,
  Loader2
} from "lucide-react";
import { useMemoFirebase } from "@/firebase/provider";
import { useToast } from "@/hooks/use-toast";

export default function HubSectorDashboard() {
  const { hubId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const hubRef = useMemoFirebase(() => doc(firestore, "hubs", hubId as string), [firestore, hubId]);
  const { data: hub, isLoading: hubLoading } = useDoc(hubRef);

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "users", user.uid, "profile", "UserProfile") : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  // Fetch all users assigned to this hub - Guarded by hub loading state to prevent permission errors
  const hubMembersQuery = useMemoFirebase(() => {
    if (!hub?.name) return null;
    return query(collectionGroup(firestore, "profile"), where("hubId", "==", hub.name));
  }, [firestore, hub?.name]);
  
  const { data: members, isLoading: membersLoading } = useCollection(hubMembersQuery);

  if (hubLoading) return <div className="p-20 text-center uppercase font-black">Scanning Sector Signal...</div>;
  if (!hub) return <div className="p-20 text-center uppercase font-black">Sector Not Found</div>;

  const isMember = profile?.hubId === hub.name;

  const handleJoinHub = async () => {
    if (!user || !profileRef) return;
    try {
      await updateDoc(profileRef, {
        hubId: hub.name,
        updatedAt: new Date().toISOString()
      });
      toast({ title: "Sector Synchronized", description: `You are now officially assigned to ${hub.name}.` });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Assignment Failure", description: e.message });
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in">
      <header className="flex items-center justify-between">
        <Button variant="ghost" className="rounded-full hover:bg-slate-100" onClick={() => router.push('/dashboard/hubs')}>
          <ChevronLeft className="h-5 w-5 mr-2" />
          Global Registry
        </Button>
        <Badge className="bg-primary/10 text-primary border-none px-4 py-1.5 font-black text-[10px] tracking-widest uppercase rounded-full">
          Sector {hubId?.toString().substring(0, 4).toUpperCase()}
        </Badge>
      </header>

      <div className="relative rounded-[4rem] overflow-hidden bg-[#0b0e14] text-white p-12 md:p-20 shadow-2xl">
        <div className="absolute top-0 right-0 p-20 opacity-5">
          <Shield className="h-64 w-64" />
        </div>
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="flex items-center gap-3 text-primary font-black uppercase tracking-widest text-xs">
              <Globe className="h-5 w-5" />
              Kingdom Hub Sector
            </div>
            <h1 className="text-5xl md:text-8xl font-black italic uppercase leading-none">{hub.name}</h1>
            <div className="flex flex-wrap gap-6 text-slate-400 font-bold uppercase text-xs tracking-widest">
              <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> {hub.city}, {hub.country}</span>
              <span className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> {hub.membersCount || 1} Active Citizens</span>
            </div>
            
            {isMember ? (
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-3xl flex items-center gap-4">
                <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                <div className="space-y-1">
                  <p className="text-emerald-500 font-black uppercase text-xs tracking-widest">Identity Verified</p>
                  <p className="text-slate-400 text-sm">You are an active force member of this Hub.</p>
                </div>
              </div>
            ) : (
              <Button 
                onClick={handleJoinHub}
                className="h-16 px-12 rounded-full bg-primary text-white font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/30 group"
              >
                Join This Hub Sector
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            )}
          </div>

          <Card className="bg-white/5 border-white/10 rounded-[3rem] backdrop-blur-md p-10 space-y-8">
            <div className="space-y-4">
              <h3 className="text-xl font-black uppercase italic text-primary">Meeting Intelligence</h3>
              <div className="p-6 rounded-2xl bg-white/5 border border-white/5 italic text-slate-300">
                "{hub.meetingInfo || "Meeting coordinates available upon verification."}"
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <Button variant="ghost" className="h-14 bg-white/5 text-white hover:bg-white/10 rounded-2xl font-black uppercase text-[10px] tracking-widest">
                <Mail className="h-4 w-4 mr-2 text-primary" /> Signal Leader
              </Button>
              <Button variant="ghost" className="h-14 bg-white/5 text-white hover:bg-white/10 rounded-2xl font-black uppercase text-[10px] tracking-widest">
                <Phone className="h-4 w-4 mr-2 text-primary" /> Comm Link
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-black uppercase italic flex items-center gap-3">
              <Radio className="h-8 w-8 text-primary" />
              Sector Briefings
            </h3>
            <Badge className="bg-slate-100 text-slate-500 border-none font-bold uppercase text-[9px] px-3">Global Channel</Badge>
          </div>
          
          <div className="space-y-6">
            <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-10 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-8 opacity-10"><Info className="h-20 w-20" /></div>
              <CardHeader className="p-0 mb-6">
                <CardTitle className="text-2xl font-black uppercase italic leading-none">Establishing Spiritual Oversight</CardTitle>
                <CardDescription className="text-primary font-bold uppercase text-[10px] tracking-widest mt-2">Latest Tactical Update</CardDescription>
              </CardHeader>
              <CardContent className="p-0 text-slate-600 leading-relaxed font-medium">
                The {hub.name} sector is focusing on establishing strategic neighborhood prayer canopies this month. Leaders are encouraged to organize local walk-throughs and identify key spiritual strongholds.
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-10">
          <h3 className="text-3xl font-black uppercase italic flex items-center gap-3">
            <Users className="h-8 w-8 text-primary" />
            Active Force
          </h3>
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-8 space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12 ring-2 ring-primary/20">
                    <AvatarFallback className="bg-primary text-white font-black">{hub.leaderName?.[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="text-sm font-black uppercase italic">{hub.leaderName}</span>
                    <span className="text-[9px] font-bold text-primary uppercase tracking-widest">Hub Commander</span>
                  </div>
                </div>
                <Badge className="bg-primary text-white border-none text-[8px] font-black uppercase">Admin</Badge>
              </div>
              
              {membersLoading ? (
                <div className="text-center py-10 opacity-30">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Scanning Grid...</p>
                </div>
              ) : members && members.length > 0 ? (
                <div className="space-y-3">
                  {members.filter(m => m.fullName !== hub.leaderName).map((member) => (
                    <div key={member.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={member.photoURL} />
                        <AvatarFallback>{member.fullName?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold uppercase italic">{member.fullName}</span>
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{member.tribe} Tribe</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 opacity-30">
                  <Users className="h-12 w-12 mx-auto mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Scanning local grid for citizens...</p>
                </div>
              )}
            </div>
            
            <Button className="w-full h-14 bg-slate-900 text-white rounded-full font-black uppercase tracking-widest text-[10px]">
              View Full Sector Roster
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
