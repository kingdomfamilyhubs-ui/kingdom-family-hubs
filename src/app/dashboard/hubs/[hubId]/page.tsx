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

  // Guard hubMembersQuery with user authentication and hub data
  const hubMembersQuery = useMemoFirebase(() => {
    if (!hub?.name || !user) return null;
    return query(collectionGroup(firestore, "profile"), where("hubId", "==", hub.name));
  }, [firestore, hub?.name, user]);
  
  const { data: members, isLoading: membersLoading } = useCollection(hubMembersQuery);

  if (hubLoading) return <div className="p-20 text-center uppercase font-black text-slate-400 animate-pulse">Scanning Sector Signal...</div>;
  if (!hub) return <div className="p-20 text-center uppercase font-black text-slate-400">Sector Not Found</div>;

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
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-12 animate-fade-in pb-20">
      <header className="flex items-center justify-between">
        <Button variant="ghost" size="sm" className="rounded-full hover:bg-slate-100" onClick={() => router.push('/dashboard/hubs')}>
          <ChevronLeft className="h-4 w-4 mr-2" />
          Global Registry
        </Button>
        <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[10px] tracking-widest uppercase rounded-full">
          Sector {hubId?.toString().substring(0, 4).toUpperCase()}
        </Badge>
      </header>

      <div className="relative rounded-[3rem] overflow-hidden bg-[#0b0e14] text-white p-8 md:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 p-10 opacity-5">
          <Shield className="h-48 w-48" />
        </div>
        <div className="relative z-10 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-primary font-black uppercase tracking-widest text-xs">
              <Globe className="h-4 w-4" />
              Kingdom Hub Sector
            </div>
            <h1 className="text-4xl md:text-6xl font-black italic uppercase leading-none">{hub.name}</h1>
            <div className="flex flex-wrap gap-4 text-slate-400 font-bold uppercase text-[10px] tracking-widest">
              <span className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full"><MapPin className="h-3 w-3 text-primary" /> {hub.city}, {hub.country}</span>
              <span className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full"><Users className="h-3 w-3 text-primary" /> {hub.membersCount || 1} Active Citizens</span>
            </div>
          </div>
          
          {isMember ? (
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-3xl flex items-center gap-4 max-w-sm">
              <CheckCircle2 className="h-6 w-6 text-emerald-500" />
              <div className="space-y-1">
                <p className="text-emerald-500 font-black uppercase text-[10px] tracking-widest leading-none">Identity Verified</p>
                <p className="text-slate-400 text-xs font-medium">Active force member.</p>
              </div>
            </div>
          ) : (
            <Button 
              onClick={handleJoinHub}
              className="h-14 px-10 rounded-full bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-2xl shadow-primary/30 group"
            >
              Join This Hub Sector
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10">
        <div className="space-y-8">
          <h3 className="text-2xl font-black uppercase italic flex items-center gap-3">
            <Radio className="h-6 w-6 text-primary" />
            Sector Briefing
          </h3>
          
          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-6 opacity-10"><Info className="h-16 w-16" /></div>
            <CardHeader className="p-0 mb-4">
              <CardTitle className="text-xl font-black uppercase italic leading-none">Spiritual Oversight</CardTitle>
              <CardDescription className="text-primary font-bold uppercase text-[9px] tracking-widest mt-2">Tactical Intelligence</CardDescription>
            </CardHeader>
            <CardContent className="p-0 text-slate-600 leading-relaxed font-medium text-sm">
              {hub.meetingInfo || "Meeting coordinates available upon verification."}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <h3 className="text-2xl font-black uppercase italic flex items-center gap-3">
            <Users className="h-6 w-6 text-primary" />
            Sector Roster
          </h3>
          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl p-6 space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                    <AvatarFallback className="bg-primary text-white font-black text-xs">{hub.leaderName?.[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="text-sm font-black uppercase italic leading-none">{hub.leaderName}</span>
                    <span className="text-[8px] font-bold text-primary uppercase tracking-widest mt-1">Commander</span>
                  </div>
                </div>
                <Badge className="bg-primary text-white border-none text-[8px] font-black uppercase px-2">Leader</Badge>
              </div>
              
              {membersLoading ? (
                <div className="text-center py-10 opacity-30">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Scanning Grid...</p>
                </div>
              ) : members && members.length > 0 ? (
                <div className="space-y-3">
                  {members.filter(m => m.fullName !== hub.leaderName).map((member) => (
                    <div key={member.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={member.photoURL} />
                        <AvatarFallback className="bg-slate-100 text-slate-400 font-bold text-xs">{member.fullName?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold uppercase italic leading-none">{member.fullName}</span>
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">{member.tribe} Tribe</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 opacity-30 border-2 border-dashed border-slate-100 rounded-3xl">
                  <Users className="h-8 w-8 mx-auto mb-2 text-slate-200" />
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Scanning local grid...</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
