"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDoc, useFirestore, useUser, useCollection, useMemoFirebase } from "@/firebase";
import { 
  doc, 
  collection, 
  query, 
  orderBy, 
  where, 
  serverTimestamp, 
  increment,
  arrayUnion,
  arrayRemove
} from "firebase/firestore";
import { 
  setDocumentNonBlocking, 
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking, 
  addDocumentNonBlocking 
} from "@/firebase/non-blocking-updates";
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
  ShieldAlert,
  Target,
  ChevronRight,
  Star,
  ImageIcon,
  Camera,
  Library,
  MonitorPlay,
  HelpCircle,
  Shield,
  Briefcase,
  User,
  Phone,
  Scale,
  Quote
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { AutoTranslate } from "@/components/auto-translate";
import { SmartAvatar } from "@/components/smart-avatar";
import { useResolvedMedia, storeMedia } from "@/lib/media-vault";
import { cn } from "@/lib/utils";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useTranslation } from "@/context/LanguageContext";

const CHURCH_ID = "global-grid";

const formatDate = (date: any) => {
  if (!date) return "Recently";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  } catch (e) { return "Recently"; }
};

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

function TabHero({ id, title, subtitle, icon: Icon, color, imageId }: { id: string, title: string, subtitle: string, icon: any, color: string, imageId?: string }) {
  const resolved = useResolvedMedia(imageId);
  return (
    <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative group mb-10 border-t-4 border-primary">
       <div className="absolute inset-0 z-0 text-white">
         {resolved ? (
           <img src={resolved} className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-1000" alt={title} />
         ) : (
           <div className="w-full h-full bg-slate-900 opacity-20" />
         )}
         <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />
       </div>
       <CardContent className="p-8 md:p-12 relative z-10 space-y-6">
          <div className="flex items-center gap-4">
             <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center text-white shadow-lg", color)}>
                <Icon className="h-6 w-6" />
             </div>
             <div className="space-y-1">
                <Badge className="bg-primary/20 text-primary border-none font-black text-[8px] uppercase tracking-[0.3em] px-3 py-1 rounded-full">Operational Hub</Badge>
                <h3 className="text-2xl md:text-4xl font-black uppercase italic leading-none text-white">{title}</h3>
             </div>
          </div>
          <p className="text-slate-400 text-sm md:text-base font-medium italic leading-relaxed max-xl:max-w-xl">
            "<AutoTranslate>{subtitle}</AutoTranslate>"
          </p>
       </CardContent>
    </Card>
  );
}

export default function AdultGroupManagementPortal() {
  const { groupId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const prayerPhotoInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState("overview");
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [isPostingAnnouncement, setIsPostingAnnouncement] = useState(false);
  const [isSchedulingMeeting, setIsSchedulingMeeting] = useState(false);
  const [isRequestingPrayer, setIsRequestingPrayer] = useState(false);
  const [isAddingStudy, setIsAddingStudy] = useState(false);
  const [isEnrollingMember, setIsEnrollingMember] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);

  const [editingPrayer, setEditingPrayer] = useState<any>(null);

  const [announcementForm, setAnnouncementForm] = useState({ title: "", content: "", isPinned: false });
  const [meetingForm, setMeetingForm] = useState({ title: "", date: "", time: "", location: "", agenda: "" });
  const [prayerForm, setPrayerForm] = useState({ 
    title: "", 
    description: "", 
    isPrivate: false,
    targetName: "",
    location: "",
    age: "",
    maritalStatus: "SINGLE",
    gender: "male",
    phone: "",
    situation: "",
    occupation: "",
    photoURL: ""
  });
  const [studyForm, setStudyForm] = useState({ topic: "", reference: "", notes: "" });
  const [memberEnrollmentForm, setMemberEnrollmentForm] = useState({ userId: "", role: "MEMBER" });

  const groupRef = useMemoFirebase(() => 
    firestore ? doc(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string) : null,
    [firestore, groupId]
  );
  const { data: group, isLoading: groupLoading } = useDoc(groupRef);

  const [settingsForm, setSettingsForm] = useState<any>({
    name: "",
    location: "",
    description: "",
    meetingTime: "",
    headerURL: "",
    attendanceHeader: "",
    meetingsHeader: "",
    announcementsHeader: "",
    prayersHeader: "",
    studiesHeader: "",
    reportsHeader: "",
    settingsHeader: ""
  });

  useEffect(() => {
    if (group) {
      setSettingsForm({
        name: group.name || "",
        location: group.location || "",
        description: group.description || "",
        meetingTime: group.meetingTime || "",
        headerURL: group.headerURL || "",
        attendanceHeader: group.attendanceHeader || "",
        meetingsHeader: group.meetingsHeader || "",
        announcementsHeader: group.announcementsHeader || "",
        prayersHeader: group.prayersHeader || "",
        studiesHeader: group.studiesHeader || "",
        reportsHeader: group.reportsHeader || "",
        settingsHeader: group.settingsHeader || ""
      });
    }
  }, [group]);

  const membersQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "members"), orderBy("joinedAt", "desc")) : null,
    [firestore, groupId]
  );
  const { data: groupMembers } = useCollection(membersQuery);

  const globalProfilesQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "profiles"), orderBy("fullName", "asc")) : null,
    [firestore]
  );
  const { data: allProfiles } = useCollection(globalProfilesQuery);

  const attendanceRef = useMemoFirebase(() => 
    firestore ? doc(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "attendance", attendanceDate) : null,
    [firestore, groupId, attendanceDate]
  );
  const { data: attendanceData } = useDoc(attendanceRef);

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

  const studiesQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "bible_studies"), orderBy("createdAt", "desc")) : null,
    [firestore, groupId]
  );
  const { data: bibleStudies } = useCollection(studiesQuery);

  const profileContextRef = useMemoFirebase(() => user ? doc(firestore!, "profiles", user.uid) : null, [firestore, user]);
  const { data: profileData } = useDoc(profileContextRef);

  const isLeader = group?.leaderId === user?.uid || group?.assistantLeaderId === user?.uid || profileData?.roleId === "High Command" || profileData?.roleId === "Admin";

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

  const handleEnrollMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLeader || !memberEnrollmentForm.userId || !firestore) return;
    
    const targetProfile = allProfiles?.find(p => p.id === memberEnrollmentForm.userId);
    if (!targetProfile) return;

    const memberRef = doc(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "members", targetProfile.id);
    setDocumentNonBlocking(memberRef, {
      id: targetProfile.id,
      fullName: targetProfile.fullName,
      photoURL: targetProfile.photoURL || "",
      role: memberEnrollmentForm.role,
      joinedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true });

    toast({ title: "Citizen Aligned", description: `${targetProfile.fullName} is now on the group roster.` });
    setIsEnrollingMember(false);
    setMemberEnrollmentForm({ userId: "", role: "MEMBER" });
  };

  const handleVisualUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingTarget(field);
    try {
      const signalId = `group_${field}_${Date.now()}`;
      await storeMedia(signalId, file);
      setSettingsForm((prev: any) => ({ ...prev, [field]: signalId }));
      toast({ title: "Visual Coordinate Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setUploadingTarget(null);
    }
  };

  const handlePrayerPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingTarget("prayer_photo");
    try {
      const signalId = `prayer_target_${Date.now()}`;
      await storeMedia(signalId, file);
      setPrayerForm(prev => ({ ...prev, photoURL: signalId }));
      toast({ title: "Visual Signal Captured" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleToggleAttendance = (memberId: string) => {
    if (!isLeader || !attendanceRef) return;
    const current = attendanceData?.presentIds || [];
    const exists = current.includes(memberId);
    const next = exists ? current.filter((id: string) => id !== memberId) : [...current, memberId];
    
    setDocumentNonBlocking(attendanceRef, {
      presentIds: next,
      updatedAt: serverTimestamp(),
      date: attendanceDate
    }, { merge: true });
  };

  const handleDispatchAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLeader || !firestore) return;
    setSubmitting(true);
    const ref = collection(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "announcements");
    addDocumentNonBlocking(ref, {
      ...announcementForm,
      author: profileData?.fullName || user?.displayName || "Leader",
      createdAt: serverTimestamp()
    });
    setAnnouncementForm({ title: "", content: "", isPinned: false });
    setIsPostingAnnouncement(false);
    setSubmitting(false);
    toast({ title: "Signal Broadcasted" });
  };

  const handleScheduleMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLeader || !firestore) return;
    setSubmitting(true);
    const ref = collection(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "meetings");
    addDocumentNonBlocking(ref, {
      ...meetingForm,
      createdAt: serverTimestamp()
    });
    setMeetingForm({ title: "", date: "", time: "", location: "", agenda: "" });
    setIsSchedulingMeeting(false);
    setSubmitting(false);
    toast({ title: "Meeting Coordinate Set" });
  };

  const handlePostPrayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore) return;
    setSubmitting(true);
    
    const prayerId = editingPrayer ? editingPrayer.id : doc(collection(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "prayer_requests")).id;
    const prayerRef = doc(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "prayer_requests", prayerId);

    setDocumentNonBlocking(prayerRef, {
      ...prayerForm,
      id: prayerId,
      userId: editingPrayer ? editingPrayer.userId : user.uid,
      userName: editingPrayer ? editingPrayer.userName : (profileData?.fullName || user.displayName || "Member"),
      status: editingPrayer ? editingPrayer.status : "PENDING",
      createdAt: editingPrayer ? editingPrayer.createdAt : serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true });

    setIsRequestingPrayer(false);
    setEditingPrayer(null);
    setSubmitting(false);
    setPrayerForm({ 
      title: "", description: "", isPrivate: false, targetName: "", location: "", age: "", maritalStatus: "SINGLE", gender: "male", phone: "", situation: "", occupation: "", photoURL: "" 
    });
    toast({ title: editingPrayer ? "Signal Corrected" : "Prayer Signal Logged" });
  };

  const handleAddStudy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLeader || !firestore) return;
    setSubmitting(true);
    const ref = collection(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "bible_studies");
    addDocumentNonBlocking(ref, {
      ...studyForm,
      createdAt: serverTimestamp()
    });
    setStudyForm({ topic: "", reference: "", notes: "" });
    setIsAddingStudy(false);
    setSubmitting(false);
    toast({ title: "Curriculum Synchronized" });
  };

  if (groupLoading) return <div className="p-40 text-center opacity-20"><Loader2 className="animate-spin h-10 w-10 mx-auto text-primary" /></div>;

  if (!group) return (
    <div className="flex flex-col items-center justify-center py-40 gap-6 text-center px-6">
       <div className="h-24 w-24 rounded-[2.5rem] bg-slate-50 flex items-center justify-center border-2 border-dashed border-slate-200">
         <ShieldAlert className="h-10 w-10 text-slate-200 opacity-20" />
       </div>
       <h3 className="text-2xl font-black uppercase italic text-black text-black">Sector Coordinate Missing</h3>
       <Button onClick={() => router.push('/dashboard/ministries/adult/groups')} variant="ghost" className="uppercase text-[10px] font-black tracking-widest text-black">
         <ChevronLeft className="h-4 w-4 mr-2" /> Back to Roster
       </Button>
    </div>
  );

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1 text-black">
      <header className="flex items-center justify-between px-2">
        <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 text-black border border-slate-100" onClick={() => router.back()}>
          <ChevronLeft className="h-4 w-4 mr-2" /> Back
        </Button>
        <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Sector Control</Badge>
      </header>

      <div className="relative rounded-[3rem] overflow-hidden bg-[#0b0e14] text-white p-10 md:p-16 shadow-2xl border-t-4 border-primary">
        <GroupHeroBanner src={group.headerURL} groupId={groupId as string} />
        <div className="relative z-10 space-y-10 text-left">
           <div className="space-y-6">
              <div className="flex items-center gap-3">
                 <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                 <span className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500">Mantle Active</span>
              </div>
              <h1 className="text-4xl md:text-7xl font-black uppercase italic leading-none tracking-tighter text-white">
                <AutoTranslate>{group.name}</AutoTranslate>
              </h1>
              <div className="flex flex-wrap gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                 <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5 text-white"><UserCheck className="h-3.5 w-3.5 text-primary" /> Lead: {group.leaderName}</span>
                 <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5 text-white"><Clock className="h-3.5 w-3.5 text-primary" /> {group.meetingTime || 'TBA'}</span>
                 <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5 text-white"><Users className="h-3.5 w-3.5 text-primary" /> {groupMembers?.length || 0} Citizens</span>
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
                   <p className="text-xl font-black italic text-white">{stat.val}</p>
                </div>
              ))}
           </div>
        </div>
      </div>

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
              { id: "settings", label: "Settings", icon: Settings }
            ].map((tab) => (
              <TabsTrigger 
                key={tab.id} 
                value={tab.id} 
                className="flex-1 rounded-xl h-full data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white transition-all gap-2"
              >
                <tab.icon className="h-3.5 w-3.5" />
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div className="min-h-[500px]">
          <TabsContent value="overview" className="animate-fade-in space-y-12">
             <TabHero id="overview-hero" title="Sector Overview" subtitle="General dossier and mission brief for this localized Kingdom grid." icon={Layout} color="bg-primary" imageId={group.headerURL} />
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-6 border border-slate-100">
                   <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary"><FileText className="h-6 w-6" /></div>
                      <h3 className="text-xl font-black uppercase italic text-black">Sector Dossier</h3>
                   </div>
                   <div className="text-sm text-black font-medium italic leading-relaxed border-l-4 border-primary/20 pl-6">
                      "<AutoTranslate>{group.description || 'No specific mission brief recorded.'}</AutoTranslate>"
                   </div>
                </Card>

                <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-xl p-10 flex flex-col justify-center gap-8 relative overflow-hidden group">
                   <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform text-white"><Video className="h-32 w-32" /></div>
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
             <TabHero id="members-hero" title="Sector Personnel" subtitle="Verified roster of Kingdom citizens aligned with this territory." icon={Users} color="bg-blue-600" imageId={group.membersHeader} />
             <div className="grid grid-cols-1 gap-4">
                {groupMembers?.map((m) => (
                  <Card key={m.id} className="rounded-[2.5rem] border-none shadow-md bg-white p-6 border border-slate-100 group hover:shadow-xl transition-all">
                     <div className="flex items-center justify-between gap-6">
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                           <SmartAvatar src={m.photoURL} fallback={m.fullName[0]} className="h-14 w-14 rounded-2xl ring-4 ring-slate-50 shadow-lg shrink-0" />
                           <div className="min-w-0 flex-1 text-left">
                              <h4 className="text-lg font-black uppercase italic text-black truncate">{m.fullName}</h4>
                              <Badge className="bg-primary/5 text-primary border-none font-black text-[7px] uppercase px-2 py-0.5 rounded-full">{m.role || 'MEMBER'}</Badge>
                           </div>
                        </div>
                     </div>
                  </Card>
                ))}
             </div>
          </TabsContent>

          <TabsContent value="attendance" className="animate-fade-in space-y-8">
             <TabHero id="attendance-header" title="Attendance Terminal" subtitle="Verify citizen presence and maintain the communal signal for today's gathering." icon={ClipboardList} color="bg-emerald-600" imageId={group.attendanceHeader} />
             <Card className="rounded-[3rem] border-none bg-white shadow-xl overflow-hidden border border-slate-100 text-left">
                <Table>
                   <TableHeader className="bg-slate-50/50">
                      <TableRow>
                         <TableHead className="pl-8 py-6 text-[10px] font-black uppercase text-black">Citizen</TableHead>
                         <TableHead className="text-right pr-8 text-[10px] font-black uppercase text-black">Presence</TableHead>
                      </TableRow>
                   </TableHeader>
                   <TableBody>
                      {groupMembers?.map(m => {
                        const isPresent = (attendanceData?.presentIds || []).includes(m.id);
                        return (
                          <TableRow key={m.id} className="border-slate-50">
                             <TableCell className="pl-8 py-4">
                                <div className="flex items-center gap-3">
                                   <SmartAvatar src={m.photoURL} fallback={m.fullName[0]} className="h-8 w-8 rounded-lg" />
                                   <span className="font-black uppercase italic text-xs text-black">{m.fullName}</span>
                                </div>
                             </TableCell>
                             <TableCell className="text-right pr-8">
                                <Checkbox checked={isPresent} onCheckedChange={() => handleToggleAttendance(m.id)} disabled={!isLeader} className="border-slate-200" />
                             </TableCell>
                          </TableRow>
                        );
                      })}
                   </TableBody>
                </Table>
             </Card>
          </TabsContent>

          <TabsContent value="prayers" className="animate-fade-in space-y-8 text-left">
             <TabHero id="prayers-header" title="Intercessory Force" subtitle="Share your requests and stand in the gap for other citizens. Your signal matters." icon={Flame} color="bg-red-500" imageId={group.prayersHeader} />
             
             <div className="flex justify-end mb-4">
                <Button onClick={() => setIsRequestingPrayer(true)} className="h-12 px-6 rounded-xl bg-red-600 text-white font-black uppercase text-[10px] shadow-lg">
                   <Plus className="h-4 w-4 mr-2" /> Share Prayer
                </Button>
             </div>

             <div className="grid gap-4">
                {prayerRequests?.map(p => (
                  <Card key={p.id} className="rounded-3xl bg-white p-8 border border-slate-100 shadow-sm space-y-6 group hover:shadow-xl transition-all">
                     <div className="flex justify-between items-start gap-4">
                        <div className="flex items-center gap-6 flex-1 min-w-0">
                           <SmartAvatar src={p.photoURL} fallback={p.targetName?.[0] || '?'} className="h-16 w-16 md:h-20 md:w-20 rounded-2xl ring-4 ring-slate-50 shadow-lg shrink-0" />
                           <div className="min-w-0">
                              <h4 className="text-xl font-black uppercase italic text-black truncate"><AutoTranslate>{p.targetName || p.title}</AutoTranslate></h4>
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Target: {p.title}</p>
                           </div>
                        </div>
                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{formatDate(p.createdAt)}</span>
                     </div>
                     <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 italic text-sm text-black font-medium shadow-inner">
                        "<AutoTranslate>{p.situation || p.description}</AutoTranslate>"
                     </div>
                  </Card>
                ))}
             </div>
          </TabsContent>

          <TabsContent value="settings" className="animate-fade-in space-y-10 text-left">
             <TabHero id="settings-header" title="Command Override" subtitle="Re-calibrate sector coordinates, visual banners, and mission directives." icon={Settings} color="bg-slate-800" imageId={group.settingsHeader} />
             <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 md:p-12 border border-slate-100">
                <form onSubmit={handleUpdateGroupSettings} className="space-y-12 text-black">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-black">
                      <div className="space-y-2 text-black">
                        <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Group Name</Label>
                        <Input value={settingsForm.name} onChange={e => setSettingsForm({...settingsForm, name: e.target.value})} className="h-12 bg-slate-50 border-none rounded-xl font-bold uppercase italic text-black" />
                      </div>
                      <div className="space-y-2 text-black">
                        <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Meeting Time</Label>
                        <Input value={settingsForm.meetingTime} onChange={e => setSettingsForm({...settingsForm, meetingTime: e.target.value})} className="h-12 bg-slate-50 border-none rounded-xl text-black" />
                      </div>
                   </div>
                   <Button type="submit" disabled={savingSettings} className="w-full h-16 bg-[#0b0e14] text-white rounded-full font-black uppercase italic text-xs shadow-2xl">
                      {savingSettings ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Save className="h-5 w-5 mr-2 text-primary" />}
                      Authorize Sector Re-calibration
                   </Button>
                </form>
             </Card>
          </TabsContent>
        </div>
      </Tabs>

      {/* PRAYER REQUEST DIALOG */}
      <Dialog open={isRequestingPrayer} onOpenChange={setIsRequestingPrayer}>
        <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg shadow-2xl overflow-y-auto max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="text-3xl font-black uppercase italic">Prayer Signal Dispatch</DialogTitle>
            <DialogDescription className="text-slate-500">Log an intercessory coordinate for the group.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePostPrayer} className="space-y-6 pt-6">
            <div className="space-y-4 flex flex-col items-center">
              <div className="relative group cursor-pointer" onClick={() => !uploadingTarget && prayerPhotoInputRef.current?.click()}>
                <SmartAvatar src={prayerForm.photoURL} fallback={<Camera className="h-6 w-6" />} className="h-24 w-24 rounded-3xl border-2 border-dashed border-white/20" />
                {uploadingTarget === "prayer_photo" && <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-3xl"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>}
              </div>
              <input type="file" ref={prayerPhotoInputRef} className="hidden" accept="image/*" onChange={handlePrayerPhotoUpload} />
              <span className="text-[9px] font-black uppercase text-slate-500">Target Visual Signal</span>
            </div>

            <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase text-slate-500">Subject / Target Name</Label>
               <Input value={prayerForm.targetName} onChange={e => setPrayerForm({...prayerForm, targetName: e.target.value})} className="bg-white/5 border-white/10 h-12 text-white" />
            </div>

            <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase text-slate-500">Request Details</Label>
               <Textarea value={prayerForm.situation} onChange={e => setPrayerForm({...prayerForm, situation: e.target.value})} className="bg-white/5 border-white/10 h-32 rounded-xl text-white text-sm" />
            </div>

            <Button type="submit" disabled={submitting || !!uploadingTarget} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl transition-all">
              {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Flame className="h-5 w-5 mr-2 text-red-600" />}
              Authorize Signal
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}