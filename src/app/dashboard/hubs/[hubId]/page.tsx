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

  // UNRESTRICTED SCAN: Optimized query for global profile matching (Collection Group)
  const hubMembersQuery = useMemoFirebase(() => {
    if (!hub?.name) return null;
    return query(collectionGroup(firestore, "profile"), where("hubId", "==", hub.name));
  }, [firestore, hub?.name]);
  
  const { data: members, isLoading: membersLoading } = useCollection(hubMembersQuery);

  if (hubLoading) return (
    <div className="flex flex-col items-center justify-center py-32 space-y-4">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">Scanning Sector Signal...</p>
    </div>
  );

  if (!hub) return (
    <div className="text-center py-32 bg-white rounded-[2rem] border-2 border-dashed border-slate-200 m-4">
      <Globe className="h-10 w-10 mx-auto text-slate-200 mb-4" />
      <h3 className="text-lg font-black uppercase italic text-slate-300">Sector Not Found</h3>
      <Button variant="ghost" onClick={() => router.push('/dashboard/hubs')} className="mt-6 uppercase text-[10px] font-black tracking-widest">Return to Registry</Button>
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
      toast({ title: "Sector Synchronized", description: `You are now officially assigned to ${hub.name}.` });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Assignment Failure", description: e.message });
    }
  };

  return (
    <div className="max-w-full space-y-8 animate-fade-in pb-20">
      <header className="flex items-center justify-between">
        <Button variant="ghost" size="sm" className="rounded-full hover:bg-slate-100 h-10 px-4" onClick={() => router.push('/dashboard/hubs')}>
          <ChevronLeft className="h-4 w-4 mr-2" />
          Registry
        </Button>
        <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] tracking-widest uppercase rounded-full">
          Sector {hubId?.toString().substring(0, 4).toUpperCase()}
        </Badge>
      </header>

      <div className="relative rounded-[2rem] overflow-hidden bg-[#0b0e14] text-white p-8 shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Shield className="h-40 w-40" />
        </div>
        <div className="relative z-10 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-[8px]">
              <Globe className="h-3.5 w-3.5" />
              Kingdom Hub Sector
            </div>
            <h1 className="text-3xl md:text-5xl font-black italic uppercase leading-[0.9]">{hub.name}</h1>
            <div className="flex flex-wrap gap-2 text-slate-400 font-bold uppercase text-[8px] tracking-widest">
              <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-full"><MapPin className="h-3 w-3 text-primary" /> {hub.city}</span>
              <span className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-full"><Users className="h-3 w-3 text-primary" /> {members?.length || hub.membersCount || 1} Citizens</span>
            </div>
          </div>
          
          {isMember ? (
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <div className="space-y-0.5">
                <p className="text-emerald-500 font-black uppercase text-[9px] tracking-widest leading-none">Identity Verified</p>
                <p className="text-slate-400 text-[8px] font-medium">Active force member.</p>
              </div>
            </div>
          ) : (
            <Button 
              onClick={handleJoinHub}
              className="w-full h-14 rounded-full bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-xl group"
            >
              Join This Hub Sector
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-8">
        <div className="space-y-4">
          <h3 className="text-lg font-black uppercase italic flex items-center gap-2">
            <Radio className="h-4 w-4 text-primary" />
            Sector Briefing
          </h3>
          
          <Card className="rounded-[2rem] border-none bg-slate-50 p-6 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10"><Info className="h-10 w-10" /></div>
            <div className="space-y-3 relative z-10">
              <p className="text-slate-600 leading-relaxed font-medium text-sm italic">
                "{hub.meetingInfo || "Meeting coordinates available upon verification."}"
              </p>
              <div className="pt-3 border-t border-slate-200">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Commander: {hub.leaderName}</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-black uppercase italic flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            Sector Roster
          </h3>
          <Card className="rounded-[2rem] border-none bg-white shadow-sm border border-slate-100 p-4">
            {membersLoading ? (
              <div className="text-center py-8 opacity-30">
                <Loader2 className="h-5 w-5 animate-spin mx-auto mb-3" />
                <p className="text-[9px] font-black uppercase tracking-widest">Scanning Grid...</p>
              </div>
            ) : (members && members.length > 0) ? (
              <div className="space-y-3">
                {members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 ring-2 ring-white shadow-sm shrink-0">
                        <AvatarImage src={member.photoURL} className="object-cover" />
                        <AvatarFallback className="bg-primary text-white font-bold text-[10px]">{member.fullName?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[12px] font-black uppercase italic leading-none truncate max-w-[150px]">{member.fullName}</span>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">{member.tribe} Tribe</span>
                      </div>
                    </div>
                    {member.fullName === hub.leaderName && <Badge className="bg-primary text-white text-[8px] px-2 py-0.5 uppercase font-black">Lead</Badge>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 opacity-30 border-2 border-dashed border-slate-100 rounded-2xl">
                <Users className="h-6 w-6 mx-auto mb-2 text-slate-200" />
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Scanning local grid...</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}