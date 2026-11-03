"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  Users, 
  Calendar, 
  MessageSquare, 
  Heart, 
  BookOpen, 
  BarChart3, 
  Settings, 
  Plus, 
  Search, 
  Loader2, 
  ShieldCheck, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  X, 
  Zap, 
  UserPlus, 
  Trash2, 
  Edit3, 
  MoreVertical,
  Flag,
  Filter,
  ArrowRight,
  Download,
  AlertCircle,
  Megaphone,
  UserCheck,
  Video,
  PlayCircle,
  FileText,
  Save,
  ClipboardList,
  TrendingUp,
  Activity,
  Layout,
  Flame,
  Globe,
  ShieldAlert
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { 
  doc, 
  collection, 
  query, 
  orderBy, 
  where, 
  serverTimestamp, 
  deleteDoc, 
  getDocs 
} from "firebase/firestore";
import { 
  setDocumentNonBlocking, 
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking, 
  addDocumentNonBlocking 
} from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";
import { AutoTranslate } from "@/components/auto-translate";
import { SmartAvatar } from "@/components/smart-avatar";
import { useResolvedMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

const CHURCH_ID = "global-grid";

function GroupHeroBanner({ src, groupId }: { src?: string, groupId: string }) {
  const resolved = useResolvedMedia(src);
  return (
    <div className="absolute inset-0 z-0">
      {resolved ? (
        <img src={resolved} className="w-full h-full object-cover opacity-30" alt="" />
      ) : (
        <div className="w-full h-full bg-[#0b0e14] opacity-20" />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0b0e14]/60 to-[#0b0e14]" />
    </div>
  );
}

const formatDate = (date: any) => {
  if (!date) return "...";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch (e) { return "Recently"; }
};

export default function AdultGroupManagementPortal() {
  const { groupId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [isLoggingAttendance, setIsLoggingAttendance] = useState(false);
  const [isSchedulingMeeting, setIsSchedulingMeeting] = useState(false);
  const [isPostingAnnouncement, setIsPostingAnnouncement] = useState(false);
  const [isRequestingPrayer, setIsRequestingPrayer] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // DATA HANDSHAKES
  const groupRef = useMemoFirebase(() => 
    firestore ? doc(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string) : null,
    [firestore, groupId]
  );
  const { data: group, isLoading: groupLoading } = useDoc(groupRef);

  const [settingsForm, setSettingsForm] = useState({
    name: "",
    location: "",
    description: "",
    meetingTime: ""
  });

  useEffect(() => {
    if (group) {
      setSettingsForm({
        name: group.name || "",
        location: group.location || "",
        description: group.description || "",
        meetingTime: group.meetingTime || ""
      });
    }
  }, [group]);

  const membersQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "members"), orderBy("joinedAt", "desc")) : null,
    [firestore, groupId]
  );
  const { data: groupMembers } = useCollection(membersQuery);

  const meetingsQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "meetings"), orderBy("date", "desc")) : null,
    [firestore, groupId]
  );
  const { data: meetings } = useCollection(meetingsQuery);

  const announcementsQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "announcements"), orderBy("createdAt", "desc")) : null,
    [firestore, groupId]
  );
  const { data: announcements } = useCollection(announcementsQuery);

  const prayersQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "prayer_requests"), orderBy("createdAt", "desc")) : null,
    [firestore, groupId]
  );
  const { data: prayerRequests } = useCollection(prayersQuery);

  const profileRef = useMemoFirebase(() => user ? doc(firestore!, "profiles", user.uid) : null, [firestore, user]);
  const { data: profile } = useDoc(profileRef);

  const isLeader = group?.leaderId === user?.uid || group?.assistantLeaderId === user?.uid || profile?.roleId === "High Command" || profile?.roleId === "Admin";

  const handleUpdateGroupSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLeader || !groupRef) return;
    setSavingSettings(true);
    try {
      updateDocumentNonBlocking(groupRef, {
        ...settingsForm,
        updatedAt: serverTimestamp()
      });
      toast({ title: "Sector Re-calibrated", description: "Group dossier updated in grid." });
    } finally {
      setSavingSettings(false);
    }
  };

  if (groupLoading) return <div className="p-40 text-center opacity-20"><Loader2 className="animate-spin h-10 w-10 mx-auto text-primary" /></div>;
  if (!group) return <div className="p-20 text-center font-black uppercase">Group coordinate not found.</div>;

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="flex items-center justify-between px-2">
        <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50" onClick={() => router.back()}>
          <ChevronLeft className="h-4 w-4 mr-2" /> Back
        </Button>
        <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Sector Management</Badge>
      </header>

      {/* 1. SECTOR HERO SECTOR */}
      <div className="relative rounded-[3rem] overflow-hidden bg-[#0b0e14] text-white p-10 md:p-16 shadow-2xl border-t-4 border-primary">
        <GroupHeroBanner src={group.headerURL} groupId={groupId as string} />
        <div className="relative z-10 space-y-10">
           <div className="space-y-6">
              <div className="flex items-center gap-3">
                 <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                 <span className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500">Mantle Active</span>
              </div>
              <h1 className="text-4xl md:text-7xl font-black uppercase italic leading-none tracking-tighter">
                <AutoTranslate>{group.name}</AutoTranslate>
              </h1>
              <div className="flex flex-wrap gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                 <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5"><UserCheck className="h-3.5 w-3.5 text-primary" /> Lead: {group.leaderName}</span>
                 <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5"><Clock className="h-3.5 w-3.5 text-primary" /> {group.meetingTime || 'TBA'}</span>
                 <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5"><Users className="h-3.5 w-3.5 text-primary" /> {groupMembers?.length || 0} Citizens</span>
              </div>
           </div>

           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Sync Score', val: '98%', icon: Zap },
                { label: 'Attendance', val: '84%', icon: Activity },
                { label: 'Growth', val: '+12', icon: TrendingUp },
                { label: 'Status', val: 'ACTIVE', icon: ShieldCheck }
              ].map(stat => (
                <div key={stat.label} className="p-6 rounded-[2rem] bg-white/5 border border-white/5 shadow-inner">
                   <stat.icon className="h-4 w-4 text-primary mb-2" />
                   <p className="text-[8px] font-black uppercase text-slate-500 tracking-widest">{stat.label}</p>
                   <p className="text-xl font-black italic">{stat.val}</p>
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* 2. TACTICAL NAVIGATION */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10 px-1">
        <div className="bg-slate-100 p-1.5 rounded-[2rem] shadow-inner">
          <TabsList className="bg-transparent w-full h-16 flex overflow-x-auto scrollbar-hide">
            {[
              { id: "overview", label: "Overview", icon: Layout },
              { id: "members", label: "Members", icon: Users },
              { id: "attendance", label: "Attendance", icon: ClipboardList },
              { id: "meetings", label: "Meetings", icon: PlayCircle },
              { id: "announcements", label: "News", icon: Megaphone },
              { id: "prayers", label: "Prayers", icon: Flame },
              { id: "studies", label: "Bible Study", icon: BookOpen },
              { id: "events", label: "Events", icon: Globe },
              { id: "reports", label: "Reports", icon: BarChart3 },
              { id: "settings", label: "Settings", icon: Settings }
            ].map((tab) => (
              <TabsTrigger 
                key={tab.id} 
                value={tab.id} 
                className="flex-1 min-w-[100px] rounded-xl font-black uppercase italic text-[9px] data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white transition-all gap-2"
              >
                <tab.icon className="h-3.5 w-3.5" />
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div className="min-h-[500px]">
          
          <TabsContent value="overview" className="animate-fade-in space-y-12">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-6 border border-slate-50">
                   <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary"><FileText className="h-6 w-6" /></div>
                      <h3 className="text-xl font-black uppercase italic text-slate-900">Sector Dossier</h3>
                   </div>
                   <div className="text-sm text-slate-600 font-medium italic leading-relaxed border-l-4 border-slate-100 pl-6">
                      "<AutoTranslate>{group.description || 'No specific mission brief recorded.'}</AutoTranslate>"
                   </div>
                   <div className="pt-6 border-t border-slate-50 space-y-4">
                      <div className="flex justify-between items-center"><span className="text-[9px] font-black uppercase text-slate-400">Venue</span><Badge variant="outline" className="text-[9px] font-bold uppercase">{group.location}</Badge></div>
                      <div className="flex justify-between items-center"><span className="text-[9px] font-black uppercase text-slate-400">Mandate Since</span><Badge variant="outline" className="text-[9px] font-bold uppercase">{formatDate(group.createdAt)}</Badge></div>
                   </div>
                </Card>

                <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-xl p-10 flex flex-col justify-center gap-8 relative overflow-hidden group">
                   <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform"><Video className="h-32 w-32" /></div>
                   <div className="space-y-2 relative z-10">
                      <h3 className="text-2xl font-black uppercase italic text-primary">Strategic Call</h3>
                      <p className="text-slate-500 text-xs italic">Next group alignment briefing.</p>
                   </div>
                   <Button onClick={() => router.push(`/dashboard/meetings/${groupId}?title=${encodeURIComponent(group.name + ' Briefing')}`, { scroll: false })} className="h-16 bg-white text-black font-black uppercase rounded-2xl shadow-xl hover:bg-slate-100 transition-all active:scale-95 relative z-10">
                      <PlayCircle className="h-5 w-5 mr-3 text-primary" /> Start Briefing Now
                   </Button>
                </Card>
             </div>
          </TabsContent>

          <TabsContent value="members" className="animate-fade-in space-y-8">
             <div className="flex justify-between items-center px-4">
                <h3 className="text-xl font-black uppercase italic text-slate-900 flex items-center gap-3">
                   <Users className="h-6 w-6 text-primary" /> Aligned Personnel
                </h3>
                {isLeader && (
                  <Button onClick={() => setIsAddingMember(true)} className="h-10 px-6 bg-primary text-white rounded-xl font-black uppercase text-[9px] shadow-lg">
                    <Plus className="h-4 w-4 mr-2" /> Enroll Member
                  </Button>
                )}
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(!groupMembers || groupMembers.length === 0) ? (
                   <div className="col-span-full py-24 text-center opacity-30">
                      <Users className="h-12 w-12 mx-auto mb-4" />
                      <p className="text-[10px] font-black uppercase">No citizens aligned with this sector.</p>
                   </div>
                ) : groupMembers.map((m) => (
                  <Card key={m.id} className="rounded-3xl border-none shadow-md bg-white p-6 border border-slate-50 group hover:shadow-xl transition-all">
                     <div className="flex justify-between items-start mb-6">
                        <SmartAvatar src={m.photoURL} fallback={m.fullName[0]} className="h-16 w-16 rounded-[1.2rem] ring-4 ring-slate-50" />
                        {isLeader && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-[#0b0e14] text-white border-white/10 rounded-xl">
                               <DropdownMenuItem className="text-[9px] font-black uppercase py-2 cursor-pointer" onClick={() => router.push(`/dashboard/user/${m.id}`)}>View Dossier</DropdownMenuItem>
                               <DropdownMenuItem className="text-[9px] font-black uppercase py-2 text-red-500 cursor-pointer" onClick={() => deleteDocumentNonBlocking(doc(firestore!, `churches/${CHURCH_ID}/ministries/adult/groups/${groupId}/members`, m.id))}>Terminate Alignment</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                     </div>
                     <div className="space-y-1">
                        <h4 className="font-black uppercase italic text-sm text-slate-900">{m.fullName}</h4>
                        <Badge className="bg-primary/5 text-primary border-none font-black text-[7px] uppercase px-2">{m.role || 'CITIZEN'}</Badge>
                     </div>
                     <div className="pt-4 mt-4 border-t border-slate-50 flex items-center gap-2 text-[8px] font-bold text-slate-400 uppercase">
                        <Clock className="h-3 w-3" /> Aligned: {formatDate(m.joinedAt)}
                     </div>
                  </Card>
                ))}
             </div>
          </TabsContent>

          <TabsContent value="settings" className="animate-fade-in">
             {isLeader ? (
               <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 md:p-12 border border-slate-100">
                  <form onSubmit={handleUpdateGroupSettings} className="space-y-8">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Group Name</Label>
                          <Input value={settingsForm.name} onChange={e => setSettingsForm({...settingsForm, name: e.target.value})} className="h-12 bg-slate-50 border-none rounded-xl font-bold uppercase italic" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Venue / Location</Label>
                          <Input value={settingsForm.location} onChange={e => setSettingsForm({...settingsForm, location: e.target.value})} className="h-12 bg-slate-50 border-none rounded-xl" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Meeting Time</Label>
                          <Input value={settingsForm.meetingTime} onChange={e => setSettingsForm({...settingsForm, meetingTime: e.target.value})} className="h-12 bg-slate-50 border-none rounded-xl" />
                        </div>
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Mission Description</Label>
                        <Textarea value={settingsForm.description} onChange={e => setSettingsForm({...settingsForm, description: e.target.value})} className="min-h-[150px] bg-slate-50 border-none rounded-2xl p-6 italic font-medium" />
                     </div>
                     <Button 
                      type="submit" 
                      disabled={savingSettings}
                      className="w-full h-16 bg-[#0b0e14] text-white rounded-full font-black uppercase italic text-xs shadow-2xl hover:bg-black transition-all active:scale-95"
                     >
                        {savingSettings ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Save className="h-5 w-5 mr-2 text-primary" />}
                        Authorize Sector Re-calibration
                     </Button>
                  </form>
               </Card>
             ) : (
               <div className="py-40 text-center opacity-20">
                  <ShieldAlert className="h-16 w-16 mx-auto mb-4 text-red-500" />
                  <p className="text-[10px] font-black uppercase tracking-[0.4em]">Leadership Clearance Required</p>
               </div>
             )}
          </TabsContent>

        </div>
      </Tabs>
    </div>
  );
}
