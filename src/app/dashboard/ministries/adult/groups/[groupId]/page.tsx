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
  deleteDoc, 
  getDocs,
  Timestamp,
  addDoc,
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
  ShieldAlert,
  Gavel,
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { useTranslation } from "@/context/LanguageContext";

const CHURCH_ID = "global-grid";

const formatDate = (date: any) => {
  if (!date) return "Just now";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    if (isNaN(d.getTime())) return "Recently";
    return d.toLocaleDateString('en-GB', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
  } catch (e) {
    return "Recently";
  }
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
       <div className="absolute inset-0 z-0">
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
          <p className="text-slate-400 text-sm md:text-base font-medium italic leading-relaxed max-w-xl">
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
  const [searchTerm, setSearchTerm] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [isPostingAnnouncement, setIsPostingAnnouncement] = useState(false);
  const [isSchedulingMeeting, setIsSchedulingMeeting] = useState(false);
  const [isRequestingPrayer, setIsRequestingPrayer] = useState(false);
  const [isAddingStudy, setIsAddingStudy] = useState(false);
  const [isEnrollingMember, setIsEnrollingMember] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);

  // PRAYER MANAGEMENT STATES
  const [editingPrayer, setEditingPrayer] = useState<any>(null);
  const [prayerToDelete, setPrayerToDelete] = useState<any>(null);

  // FORM STATES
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

  const handleRemoveMember = (memberId: string) => {
    if (!isLeader || !confirm("Confirm termination of this member's alignment with the group?")) return;
    const ref = doc(firestore!, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "members", memberId);
    deleteDocumentNonBlocking(ref);
    toast({ title: "Alignment Rescinded" });
  };

  const handleUpdateMemberRole = (memberId: string, newRole: string) => {
    if (!isLeader) return;
    const ref = doc(firestore!, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "members", memberId);
    updateDocumentNonBlocking(ref, { role: newRole, updatedAt: serverTimestamp() });
    toast({ title: "Mantle Adjusted" });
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
      author: profile?.fullName || user?.displayName || "Leader",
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
      userName: editingPrayer ? editingPrayer.userName : (profile?.fullName || user.displayName || "Member"),
      status: editingPrayer ? editingPrayer.status : "PENDING",
      createdAt: editingPrayer ? editingPrayer.createdAt : serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true });

    setIsRequestingPrayer(false);
    setEditingPrayer(null);
    setSubmitting(false);
    setPrayerForm({ 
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
    toast({ title: editingPrayer ? "Signal Corrected" : "Prayer Signal Logged" });
  };

  const handleDeletePrayer = () => {
    if (!prayerToDelete || !firestore) return;
    const ref = doc(firestore, `churches/${CHURCH_ID}/ministries/adult/groups`, groupId as string, "prayer_requests", prayerToDelete.id);
    deleteDocumentNonBlocking(ref);
    toast({ title: "Signal Terminated" });
    setPrayerToDelete(null);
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
       <h3 className="text-2xl font-black uppercase italic text-black">Sector Coordinate Missing</h3>
       <Button onClick={() => router.push('/dashboard/ministries/adult/groups')} variant="ghost" className="uppercase text-[10px] font-black tracking-widest text-black">
         <ChevronLeft className="h-4 w-4 mr-2" /> Back to Roster
       </Button>
    </div>
  );

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="flex items-center justify-between px-2">
        <Button variant="ghost" size="sm" className="rounded-full h-10 px-4 text-[10px] font-black uppercase bg-slate-50 text-black border border-slate-100" onClick={() => router.back()}>
          <ChevronLeft className="h-4 w-4 mr-2" /> Back
        </Button>
        <Badge className="bg-primary text-white border-none px-4 py-1.5 font-black text-[9px] uppercase rounded-full shadow-lg">Sector Control</Badge>
      </header>

      {/* SECTOR HERO */}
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
              { id: "reports", label: "Reports", icon: BarChart3 },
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
                   <div className="text-sm text-slate-600 font-medium italic leading-relaxed border-l-4 border-slate-100 pl-6">
                      "<AutoTranslate>{group.description || 'No specific mission brief recorded.'}</AutoTranslate>"
                   </div>
                   <div className="pt-6 border-t border-slate-50 space-y-4">
                      <div className="flex justify-between items-center"><span className="text-[9px] font-black uppercase text-slate-400">Venue</span><Badge variant="outline" className="text-[9px] font-bold uppercase text-black border-slate-200">{group.location}</Badge></div>
                      <div className="flex justify-between items-center"><span className="text-[9px] font-black uppercase text-slate-400">Mandate Since</span><Badge variant="outline" className="text-[9px] font-bold uppercase text-black border-slate-200">{formatDate(group.createdAt)}</Badge></div>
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
             <TabHero id="members-hero" title="Sector Personnel" subtitle="Verified roster of Kingdom citizens aligned with this territory." icon={Users} color="bg-blue-600" imageId={group.membersHeader} />
             
             <div className="flex justify-between items-center px-4">
                <h3 className="text-xl font-black uppercase italic text-black flex items-center gap-3">
                   <Users className="h-6 w-6 text-primary" /> Sector Saints
                </h3>
                {isLeader && (
                  <Dialog open={isEnrollingMember} onOpenChange={setIsEnrollingMember}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="h-10 bg-primary text-white font-black uppercase text-[9px] rounded-xl shadow-lg">
                        <UserPlus className="h-4 w-4 mr-2" /> Align Citizen
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
                      <DialogHeader>
                        <DialogTitle className="text-2xl font-black uppercase italic text-white">Enroll New Citizen</DialogTitle>
                        <DialogDescription className="text-slate-400">Search and align a verified church member with this sector.</DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleEnrollMember} className="space-y-6 pt-6 text-white text-left">
                        <div className="space-y-2">
                           <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Select Personnel</Label>
                           <Select value={memberEnrollmentForm.userId} onValueChange={v => setMemberEnrollmentForm({...memberEnrollmentForm, userId: v})}>
                              <SelectTrigger className="bg-white/5 border-white/10 h-12 text-white font-bold uppercase text-xs italic">
                                <SelectValue placeholder="Search Profiles..." />
                              </SelectTrigger>
                              <SelectContent className="bg-[#0b0e14] border-white/10 text-white max-h-[300px]">
                                {allProfiles?.filter(p => !groupMembers?.some(gm => gm.id === p.id)).map(p => (
                                  <SelectItem key={p.id} value={p.id} className="uppercase font-black italic py-4">
                                     {p.fullName}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                           </Select>
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Designated Mantle (Role)</Label>
                           <Select value={memberEnrollmentForm.role} onValueChange={v => setMemberEnrollmentForm({...memberEnrollmentForm, role: v})}>
                              <SelectTrigger className="bg-white/5 border-white/10 h-12 text-white font-bold uppercase text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-[#0b0e14] border-white/10 text-white">
                                <SelectItem value="MEMBER">MEMBER</SelectItem>
                                <SelectItem value="ASSISTANT_LEADER">ASSISTANT LEADER</SelectItem>
                                <SelectItem value="LEADER">LEADER</SelectItem>
                              </SelectContent>
                           </Select>
                        </div>
                        <Button type="submit" disabled={!memberEnrollmentForm.userId} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">Authorize Alignment</Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                )}
             </div>

             <div className="grid grid-cols-1 gap-4">
                {(!groupMembers || groupMembers.length === 0) ? (
                   <div className="py-24 text-center opacity-30">
                      <Users className="h-12 w-12 mx-auto mb-4 text-black" />
                      <p className="text-[10px] font-black uppercase text-black">No citizens aligned with this sector.</p>
                   </div>
                ) : groupMembers.map((m) => (
                  <Card key={m.id} className="rounded-[2.5rem] border-none shadow-md bg-white p-6 border border-slate-100 group hover:shadow-xl transition-all">
                     <div className="flex items-center justify-between gap-6">
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                           <SmartAvatar src={m.photoURL} fallback={m.fullName[0]} className="h-14 w-14 rounded-2xl ring-4 ring-slate-50 shadow-lg shrink-0" />
                           <div className="min-w-0 flex-1 text-left">
                              <h4 className="text-lg font-black uppercase italic text-black truncate">{m.fullName}</h4>
                              <div className="flex items-center gap-2 mt-1">
                                 <Badge className="bg-primary/5 text-primary border-none font-black text-[7px] uppercase px-2 py-0.5 rounded-full">{m.role || 'MEMBER'}</Badge>
                                 <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Aligned {formatDate(m.joinedAt)}</span>
                              </div>
                           </div>
                        </div>
                        <div className="flex items-center gap-2">
                           <Button variant="ghost" size="icon" onClick={() => router.push(`/dashboard/user/${m.id}`)} className="h-9 w-9 text-slate-300 hover:text-primary rounded-xl">
                              <User className="h-4 w-4" />
                           </Button>
                           {isLeader && (
                             <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                   <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-300 hover:text-black rounded-xl">
                                      <MoreVertical className="h-4 w-4" />
                                   </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48 bg-[#0b0e14] text-white border-white/10 rounded-xl p-1 shadow-2xl">
                                   <DropdownMenuItem onClick={() => handleUpdateMemberRole(m.id, 'LEADER')} className="text-[10px] font-black uppercase gap-2 focus:bg-white/5 cursor-pointer py-2 px-3">
                                      <Crown className="h-3.5 w-3.5 text-amber-500" /> Make Leader
                                   </DropdownMenuItem>
                                   <DropdownMenuItem onClick={() => handleUpdateMemberRole(m.id, 'ASSISTANT_LEADER')} className="text-[10px] font-black uppercase gap-2 focus:bg-white/5 cursor-pointer py-2 px-3">
                                      <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Make Assistant
                                   </DropdownMenuItem>
                                   <DropdownMenuItem onClick={() => handleRemoveMember(m.id)} className="text-[10px] font-black uppercase gap-2 text-red-500 focus:bg-red-500/10 cursor-pointer py-2 px-3">
                                      <Trash2 className="h-3.5 w-3.5" /> Terminate Alignment
                                   </DropdownMenuItem>
                                </DropdownMenuContent>
                             </DropdownMenu>
                           )}
                        </div>
                     </div>
                  </Card>
                ))}
             </div>
          </TabsContent>

          <TabsContent value="attendance" className="animate-fade-in space-y-8">
             <TabHero id="attendance-header" title="Attendance Terminal" subtitle="Verify citizen presence and maintain the communal signal for today's gathering." icon={ClipboardList} color="bg-emerald-600" imageId={group.attendanceHeader} />
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-4">
                <h3 className="text-xl font-black uppercase italic text-black flex items-center gap-3">
                   <Activity className="h-6 w-6 text-primary" /> Presence Register
                </h3>
                <Input type="date" value={attendanceDate} onChange={e => setAttendanceDate(e.target.value)} className="w-full md:w-48 rounded-xl h-11 text-black border-slate-200" />
             </div>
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

          <TabsContent value="meetings" className="animate-fade-in space-y-8 text-left">
             <TabHero id="meetings-header" title="Meeting Protocol" subtitle="Schedule briefings, define mission agendas, and archive outcomes for group alignments." icon={Video} color="bg-blue-600" imageId={group.meetingsHeader} />
             <div className="flex justify-between items-center px-4">
                <h3 className="text-xl font-black uppercase italic text-black">Schedules</h3>
                {isLeader && (
                  <Dialog open={isSchedulingMeeting} onOpenChange={setIsSchedulingMeeting}>
                    <DialogTrigger asChild><Button size="sm" className="h-10 bg-primary text-white font-black uppercase text-[9px] rounded-xl shadow-lg"><Plus className="h-3 w-3 mr-2" /> Schedule</Button></DialogTrigger>
                    <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
                       <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic text-white">Schedule Meeting</DialogTitle></DialogHeader>
                       <form onSubmit={handleScheduleMeeting} className="space-y-6 pt-4 text-white text-left">
                          <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Title</Label><Input required value={meetingForm.title} onChange={e => setMeetingForm({...meetingForm, title: e.target.value})} className="bg-white/5 border-white/10 text-white h-11" /></div>
                          <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Date</Label><Input required type="date" value={meetingForm.date} onChange={e => setMeetingForm({...meetingForm, date: e.target.value})} className="bg-white/5 border-white/10 text-white h-11 text-xs" /></div>
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Time</Label><Input required type="time" value={meetingForm.time} onChange={e => setMeetingForm({...meetingForm, time: e.target.value})} className="bg-white/5 border-white/10 text-white h-11 text-xs" /></div>
                          </div>
                          <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Location / Link</Label><Input required value={meetingForm.location} onChange={e => setMeetingForm({...meetingForm, location: e.target.value})} className="bg-white/5 border-white/10 text-white h-11" /></div>
                          <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">Authorize Schedule</Button>
                       </form>
                    </DialogContent>
                  </Dialog>
                )}
             </div>
             <div className="grid gap-4">
                {meetings?.map(m => (
                  <Card key={m.id} className="rounded-3xl bg-white p-6 border border-slate-100 shadow-sm flex items-center justify-between">
                     <div className="flex items-center gap-6">
                        <div className="h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center text-primary shadow-sm"><Calendar className="h-6 w-6" /></div>
                        <div><h4 className="font-black uppercase italic text-sm text-black">{m.title}</h4><p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{m.date} • {m.time}</p></div>
                     </div>
                     <Button variant="ghost" size="sm" className="h-9 rounded-xl font-black uppercase text-[8px] bg-slate-50 px-4 text-black border border-slate-100">View Agenda</Button>
                  </Card>
                ))}
             </div>
          </TabsContent>

          <TabsContent value="announcements" className="animate-fade-in space-y-8 text-left">
             <TabHero id="news-header" title="Broadcast Station" subtitle="Dispatch critical alerts and updates directly to every citizen aligned with this sector." icon={Megaphone} color="bg-primary" imageId={group.announcementsHeader} />
             <div className="flex justify-between items-center px-4">
                <h3 className="text-xl font-black uppercase italic text-black">Sector News</h3>
                {isLeader && (
                  <Dialog open={isPostingAnnouncement} onOpenChange={setIsPostingAnnouncement}>
                    <DialogTrigger asChild><Button size="sm" className="h-10 bg-primary text-white font-black uppercase text-[9px] rounded-xl shadow-lg"><Plus className="h-3 w-3 mr-2" /> Dispatch</Button></DialogTrigger>
                    <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
                       <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic text-white">New Announcement</DialogTitle></DialogHeader>
                       <form onSubmit={handleDispatchAnnouncement} className="space-y-6 pt-4 text-white text-left">
                          <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Subject</Label><Input required value={announcementForm.title} onChange={e => setAnnouncementForm({...announcementForm, title: e.target.value})} className="bg-white/5 border-white/10 text-white h-11" /></div>
                          <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Content</Label><Textarea required value={announcementForm.content} onChange={e => setAnnouncementForm({...announcementForm, content: e.target.value})} className="bg-white/5 border-white/10 text-white p-6" /></div>
                          <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">Broadcast Signal</Button>
                       </form>
                    </DialogContent>
                  </Dialog>
                )}
             </div>
             <div className="grid gap-4">
                {announcements?.map(a => (
                  <Card key={a.id} className="rounded-3xl bg-white p-8 border border-slate-100 shadow-sm space-y-4">
                     <div className="flex justify-between items-start">
                        <h4 className="text-xl font-black uppercase italic text-black leading-none">{a.title}</h4>
                        <Badge variant="ghost" className="text-[7px] font-black text-slate-400 uppercase">{formatDate(a.createdAt)}</Badge>
                     </div>
                     <p className="text-sm text-slate-600 font-medium italic leading-relaxed border-l-4 border-slate-100 pl-6">"<AutoTranslate>{a.content}</AutoTranslate>"</p>
                     <div className="pt-4 border-t border-slate-50 text-[9px] font-black uppercase text-slate-400">By {a.author}</div>
                  </Card>
                ))}
             </div>
          </TabsContent>

          <TabsContent value="prayers" className="animate-fade-in space-y-8 text-left">
             <TabHero id="prayers-header" title="Intercessory Force" subtitle="Share your requests and stand in the gap for other citizens. Your signal matters." icon={Flame} color="bg-red-500" imageId={group.prayersHeader} />
             <div className="flex justify-between items-center px-4">
                <h3 className="text-xl font-black uppercase italic text-black">Intercession</h3>
                <Dialog open={isRequestingPrayer} onOpenChange={setIsRequestingPrayer}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="h-10 bg-primary text-white font-black uppercase text-[9px] rounded-xl shadow-lg" onClick={() => { setEditingPrayer(null); setPrayerForm({ title: "", description: "", isPrivate: false, targetName: "", location: "", age: "", maritalStatus: "SINGLE", gender: "male", phone: "", situation: "", occupation: "", photoURL: "" }); }}>
                      <Plus className="h-3 w-3 mr-2" /> Share Request
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                    <DialogHeader>
                      <div className="flex items-center gap-3 text-primary font-black uppercase text-[10px] tracking-widest mb-2">
                        <Zap className="h-4 w-4" /> Request Authorization
                      </div>
                      <DialogTitle className="text-3xl font-black uppercase italic text-white">{editingPrayer ? 'Correct Signal' : 'New Prayer Signal'}</DialogTitle>
                      <DialogDescription className="text-slate-400 font-medium pt-2 italic">Dispatch a detailed dossier for intercessory alignment.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handlePostPrayer} className="space-y-10 pt-6 text-white text-left">
                       <section className="space-y-6">
                          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                             <Target className="h-5 w-5 text-primary" />
                             <h4 className="text-sm font-black uppercase italic">Subject & Visual</h4>
                          </div>
                          <div className="space-y-4">
                             <div className="space-y-2"><Label className="text-[10px] font-black uppercase text-slate-500">Prayer Subject Title</Label><Input required value={prayerForm.title} onChange={e => setPrayerForm({...prayerForm, title: e.target.value})} className="bg-white/5 border-white/10 text-white h-11" /></div>
                             <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Target Image (Person in Need)</Label>
                                <div 
                                  onClick={() => prayerPhotoInputRef.current?.click()}
                                  className="h-32 rounded-2xl border-2 border-dashed border-white/10 bg-white/5 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-white/10 transition-all relative overflow-hidden"
                                >
                                  {prayerForm.photoURL ? (
                                    <div className="w-full h-full relative">
                                       <SmartAvatar src={prayerForm.photoURL} fallback="?" className="h-full w-full rounded-none" />
                                       <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"><Camera className="h-6 w-6 text-white" /></div>
                                    </div>
                                  ) : (
                                    <>
                                      <Camera className="h-8 w-8 text-slate-600" />
                                      <span className="text-[9px] font-black uppercase text-slate-500">Capture Visual Signal</span>
                                    </>
                                  )}
                                  {uploadingTarget === "prayer_photo" && <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
                                </div>
                                <input ref={prayerPhotoInputRef} type="file" className="hidden" accept="image/*" onChange={handlePrayerPhotoUpload} />
                             </div>
                          </div>
                       </section>

                       <section className="space-y-6">
                          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                             <User className="h-5 w-5 text-primary" />
                             <h4 className="text-sm font-black uppercase italic">Target Identity Coordinates</h4>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Full Name</Label><Input value={prayerForm.targetName} onChange={e => setPrayerForm({...prayerForm, targetName: e.target.value})} className="bg-white/5 border-white/10 text-white h-11" /></div>
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Location / Sector</Label><Input value={prayerForm.location} onChange={e => setPrayerForm({...prayerForm, location: e.target.value})} className="bg-white/5 border-white/10 text-white h-11" /></div>
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Age / Generation</Label><Input value={prayerForm.age} onChange={e => setPrayerForm({...prayerForm, age: e.target.value})} className="bg-white/5 border-white/10 text-white h-11" /></div>
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Gender</Label>
                                <Select value={prayerForm.gender} onValueChange={v => setPrayerForm({...prayerForm, gender: v})}>
                                   <SelectTrigger className="bg-white/5 border-white/10 h-11 text-white text-[10px] font-bold uppercase"><SelectValue /></SelectTrigger>
                                   <SelectContent className="bg-[#0b0e14] text-white"><SelectItem value="male">MALE</SelectItem><SelectItem value="female">FEMALE</SelectItem></SelectContent>
                                </Select>
                             </div>
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Marital Status</Label>
                                <Select value={prayerForm.maritalStatus} onValueChange={v => setPrayerForm({...prayerForm, maritalStatus: v})}>
                                   <SelectTrigger className="bg-white/5 border-white/10 h-11 text-white text-[10px] font-bold uppercase"><SelectValue /></SelectTrigger>
                                   <SelectContent className="bg-[#0b0e14] text-white">
                                      {["SINGLE", "MARRIED", "ENGAGED", "DIVORCED", "SEPARATED", "WIDOWED"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                                   </SelectContent>
                                </Select>
                             </div>
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Phone Signal</Label><Input value={prayerForm.phone} onChange={e => setPrayerForm({...prayerForm, phone: e.target.value})} className="bg-white/5 border-white/10 text-white h-11" /></div>
                             <div className="space-y-2 md:col-span-2"><Label className="text-[9px] font-black uppercase text-slate-500">Occupation / Assignment</Label><Input value={prayerForm.occupation} onChange={e => setPrayerForm({...prayerForm, occupation: e.target.value})} className="bg-white/5 border-white/10 text-white h-11" /></div>
                          </div>
                       </section>

                       <section className="space-y-6">
                          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                             <ShieldAlert className="h-5 w-5 text-primary" />
                             <h4 className="text-sm font-black uppercase italic">Situation Intelligence</h4>
                          </div>
                          <div className="space-y-4">
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Briefing (What is the current situation?)</Label><Textarea required value={prayerForm.situation} onChange={e => setPrayerForm({...prayerForm, situation: e.target.value})} className="bg-white/5 border-white/10 min-h-[120px] text-white text-sm italic p-6" /></div>
                             <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Intercessory Details</Label><Textarea value={prayerForm.description} onChange={e => setPrayerForm({...prayerForm, description: e.target.value})} className="bg-white/5 border-white/10 min-h-[100px] text-white text-xs p-4" /></div>
                             <div className="flex items-center space-x-3 p-4 bg-white/5 rounded-xl border border-white/10">
                                <Checkbox id="is-private" checked={prayerForm.isPrivate} onCheckedChange={v => setPrayerForm({...prayerForm, isPrivate: !!v})} className="border-white/20" />
                                <Label htmlFor="is-private" className="text-[10px] font-black uppercase text-slate-300">Confidential Signal (HQ Access Only)</Label>
                             </div>
                          </div>
                       </section>

                       <Button type="submit" disabled={submitting || !!uploadingTarget} className="w-full h-16 bg-white text-black font-black uppercase rounded-full shadow-2xl transition-all">
                          {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Flame className="h-5 w-5 text-primary mr-2" />}
                          {editingPrayer ? 'Sync Corrected Signal' : 'Authorize Prayer Dispatch'}
                       </Button>
                    </form>
                  </DialogContent>
                </Dialog>
             </div>
             <div className="grid gap-4">
                {(!prayerRequests || prayerRequests.length === 0) ? (
                   <div className="py-24 text-center opacity-30">
                      <Flame className="h-12 w-12 mx-auto mb-4 text-black" />
                      <p className="text-[10px] font-black uppercase text-black">No active intercessory signals.</p>
                   </div>
                ) : prayerRequests.map(p => (
                  <Card key={p.id} className="rounded-3xl bg-white p-8 border border-slate-100 shadow-sm space-y-6 group hover:shadow-xl transition-all">
                     <div className="flex justify-between items-start gap-4">
                        <div className="flex items-center gap-6 flex-1 min-w-0">
                           <SmartAvatar src={p.photoURL} fallback={p.targetName?.[0] || '?'} className="h-16 w-16 md:h-20 md:w-20 rounded-2xl ring-4 ring-slate-50 shadow-lg shrink-0" />
                           <div className="min-w-0">
                              <div className="flex items-center gap-3 mb-1">
                                 <h4 className="text-xl font-black uppercase italic text-black truncate"><AutoTranslate>{p.targetName || p.title}</AutoTranslate></h4>
                                 {p.isPrivate && <Badge className="bg-[#0b0e14] text-white border-none text-[7px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1.5"><Lock className="h-3 w-3" /> PRIVATE</Badge>}
                              </div>
                              <div className="flex flex-wrap items-center gap-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                 <span className="text-primary flex items-center gap-1.5"><Target className="h-3 w-3" /> Subject: {p.title}</span>
                                 <span>•</span>
                                 <span className="flex items-center gap-1.5"><MapPin className="h-3 w-3" /> {p.location || 'Global'}</span>
                              </div>
                           </div>
                        </div>
                        
                        <div className="flex gap-1">
                           <Badge className="bg-red-50 text-red-600 border-none font-black text-[7px] uppercase px-3 py-1 rounded-full h-fit">{p.status}</Badge>
                           {(p.userId === user?.uid || isLeader) && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                                    <MoreVertical className="h-4 w-4 text-slate-300" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48 bg-[#0b0e14] text-white border-white/10 rounded-xl p-1 shadow-2xl">
                                  <DropdownMenuItem 
                                    onClick={() => {
                                      setEditingPrayer(p);
                                      setPrayerForm({
                                        title: p.title || "",
                                        description: p.description || "",
                                        isPrivate: p.isPrivate || false,
                                        targetName: p.targetName || "",
                                        location: p.location || "",
                                        age: p.age || "",
                                        maritalStatus: p.maritalStatus || "SINGLE",
                                        gender: p.gender || "male",
                                        phone: p.phone || "",
                                        situation: p.situation || "",
                                        occupation: p.occupation || "",
                                        photoURL: p.photoURL || ""
                                      });
                                      setIsRequestingPrayer(true);
                                    }}
                                    className="text-[10px] font-black uppercase gap-2 focus:bg-white/5 cursor-pointer py-2 px-3"
                                  >
                                    <Edit3 className="h-3.5 w-3.5 text-primary" /> Edit Signal
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => setPrayerToDelete(p)}
                                    className="text-[10px] font-black uppercase gap-2 text-red-500 focus:bg-red-500/10 cursor-pointer py-2 px-3"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" /> Terminate Signal
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                           )}
                        </div>
                     </div>

                     <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 italic text-sm text-slate-600 font-medium leading-relaxed shadow-inner">
                        "<AutoTranslate>{p.situation || p.description}</AutoTranslate>"
                     </div>

                     <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-50">
                        <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Mantle</span><p className="text-[10px] font-bold uppercase truncate text-black">{p.occupation || 'N/A'}</p></div>
                        <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Gender</span><p className="text-[10px] font-bold uppercase text-black">{p.gender}</p></div>
                        <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Marital</span><p className="text-[10px] font-bold uppercase text-black">{p.maritalStatus}</p></div>
                        <div className="space-y-1"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Phone</span><p className="text-[10px] font-bold text-black">{p.phone || 'N/A'}</p></div>
                     </div>
                  </Card>
                ))}
             </div>
          </TabsContent>

          <TabsContent value="studies" className="animate-fade-in space-y-8 text-left">
             <TabHero id="studies-header" title="Curriculum Vault" subtitle="Deepen your alignment with high-fidelity doctrinal texts and discipleship lessons." icon={BookOpen} color="bg-primary" imageId={group.studiesHeader} />
             <div className="flex justify-between items-center px-4">
                <h3 className="text-xl font-black uppercase italic text-black">Curriculum</h3>
                {isLeader && (
                   <Dialog open={isAddingStudy} onOpenChange={setIsAddingStudy}>
                      <DialogTrigger asChild><Button size="sm" className="h-10 bg-primary text-white font-black uppercase text-[9px] rounded-xl shadow-lg"><Plus className="h-3 w-3 mr-2" /> Add Lesson</Button></DialogTrigger>
                      <DialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-none p-10 max-w-lg">
                        <DialogHeader><DialogTitle className="text-2xl font-black uppercase italic text-white">New Lesson</DialogTitle></DialogHeader>
                        <form onSubmit={handleAddStudy} className="space-y-6 pt-4 text-white text-left">
                           <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Topic</Label><Input required value={studyForm.topic} onChange={e => setStudyForm({...studyForm, topic: e.target.value})} className="bg-white/5 border-white/10 text-white h-11" /></div>
                           <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Scriptural Reference</Label><Input required value={studyForm.reference} onChange={e => setStudyForm({...studyForm, reference: e.target.value})} className="bg-white/5 border-white/10 text-white h-11" /></div>
                           <div className="space-y-2"><Label className="text-[9px] font-black uppercase text-slate-500">Summary / Notes</Label><Textarea required value={studyForm.notes} onChange={e => setStudyForm({...studyForm, notes: e.target.value})} className="bg-white/5 border-white/10 text-white p-6" /></div>
                           <Button type="submit" disabled={submitting} className="w-full h-14 bg-white text-black font-black uppercase rounded-full shadow-2xl">Archive Intel</Button>
                        </form>
                      </DialogContent>
                   </Dialog>
                )}
             </div>
             <div className="grid gap-6">
                {bibleStudies?.map(s => (
                  <Card key={s.id} className="rounded-[2.5rem] bg-white p-8 border border-slate-100 shadow-md">
                     <div className="space-y-6">
                        <div className="flex items-center gap-4">
                           <div className="h-12 w-12 rounded-xl bg-primary/5 flex items-center justify-center text-primary shadow-sm"><BookOpen className="h-6 w-6" /></div>
                           <div className="text-left"><h4 className="text-xl font-black uppercase italic leading-none text-black">{s.topic}</h4><Badge variant="ghost" className="p-0 h-auto text-[8px] font-bold text-slate-400 uppercase tracking-widest">{s.reference}</Badge></div>
                        </div>
                        <p className="text-sm text-slate-600 font-medium italic leading-relaxed text-left">"<AutoTranslate>{s.notes}</AutoTranslate>"</p>
                     </div>
                  </Card>
                ))}
             </div>
          </TabsContent>

          <TabsContent value="reports" className="animate-fade-in space-y-12">
             <TabHero id="reports-header" title="Telemetry Briefing" subtitle="Monitor sector momentum, attendance trends, and mission effectiveness in real-time." icon={BarChart3} color="bg-emerald-500" imageId={group.reportsHeader} />
             <Card className="rounded-[3rem] border-none bg-white shadow-xl p-8 md:p-12 border border-slate-100">
                <div className="space-y-10">
                   <div className="flex items-center justify-between"><h3 className="text-2xl font-black uppercase italic text-black">Telemetry Report</h3><BarChart3 className="h-8 w-8 text-primary" /></div>
                   <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                         <BarChart data={[{n: 'M1', v: 12}, {n: 'M2', v: 18}, {n: 'M3', v: 24}]}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="n" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold'}} />
                            <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold'}} />
                            <RechartsTooltip />
                            <Bar dataKey="v" fill="#ff7a00" radius={[4, 4, 0, 0]} />
                         </BarChart>
                      </ResponsiveContainer>
                   </div>
                   <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                      <Button variant="outline" className="h-10 px-6 rounded-xl font-black uppercase text-[9px] gap-2 text-black"><Download className="h-4 w-4" /> Export CSV</Button>
                      <Button variant="outline" className="h-10 px-6 rounded-xl font-black uppercase text-[9px] gap-2 text-black"><FileText className="h-4 w-4" /> Export PDF</Button>
                   </div>
                </div>
             </Card>
          </TabsContent>

          <TabsContent value="settings" className="animate-fade-in space-y-10 text-left">
             <TabHero id="settings-header" title="Command Override" subtitle="Re-calibrate sector coordinates, visual banners, and mission directives." icon={Settings} color="bg-slate-800" imageId={group.settingsHeader} />
             {isLeader ? (
               <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 md:p-12 border border-slate-100">
                  <form onSubmit={handleUpdateGroupSettings} className="space-y-12">
                     <div className="space-y-8">
                        <div className="flex items-center gap-3 px-4">
                          <Globe className="h-5 w-5 text-primary" />
                          <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Mission Coordinates</h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                           <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Group Name</Label>
                             <Input value={settingsForm.name} onChange={e => setSettingsForm({...settingsForm, name: e.target.value})} className="h-12 bg-slate-50 border-none rounded-xl font-bold uppercase italic text-black" />
                           </div>
                           <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Venue / Location</Label>
                             <Input value={settingsForm.location} onChange={e => setSettingsForm({...settingsForm, location: e.target.value})} className="h-12 bg-slate-50 border-none rounded-xl text-black" />
                           </div>
                           <div className="space-y-2">
                             <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Meeting Time</Label>
                             <Input value={settingsForm.meetingTime} onChange={e => setSettingsForm({...settingsForm, meetingTime: e.target.value})} className="h-12 bg-slate-50 border-none rounded-xl text-black" />
                           </div>
                        </div>
                        <div className="space-y-2">
                           <Label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Mission Description</Label>
                           <Textarea value={settingsForm.description} onChange={e => setSettingsForm({...settingsForm, description: e.target.value})} className="min-h-[150px] bg-slate-50 border-none rounded-2xl p-6 italic font-medium text-black" />
                        </div>
                     </div>

                     <div className="space-y-8 pt-10 border-t border-slate-100">
                        <div className="flex items-center gap-3 px-4">
                          <ImageIcon className="h-5 w-5 text-primary" />
                          <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Visual Signals</h4>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                           {[
                             { id: 'headerURL', label: 'Primary Group Cover' },
                             { id: 'attendanceHeader', label: 'Attendance Banner' },
                             { id: 'meetingsHeader', label: 'Meetings Banner' },
                             { id: 'announcementsHeader', label: 'News Banner' },
                             { id: 'prayersHeader', label: 'Prayers Banner' },
                             { id: 'studiesHeader', label: 'Studies Banner' },
                             { id: 'reportsHeader', label: 'Reports Banner' },
                             { id: 'settingsHeader', label: 'Settings Banner' }
                           ].map((visual) => (
                             <div key={visual.id} className="space-y-3">
                                <Label className="text-[8px] font-black uppercase text-slate-500 ml-1">{visual.label}</Label>
                                <div 
                                  onClick={() => { setUploadingTarget(visual.id); fileInputRef.current?.click(); }}
                                  className="aspect-video rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-slate-100 transition-all overflow-hidden relative"
                                >
                                   {settingsForm[visual.id] ? (
                                      <div className="w-full h-full relative">
                                         <GroupHeroBanner src={settingsForm[visual.id]} groupId={groupId as string} />
                                         <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                            <Camera className="h-6 w-6 text-white" />
                                         </div>
                                      </div>
                                   ) : (
                                      <>
                                         <Camera className="h-6 w-6 text-slate-300" />
                                         <span className="text-[7px] font-black uppercase text-slate-400">Capture</span>
                                      </>
                                   )}
                                   {uploadingTarget === visual.id && (
                                      <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                                         <Loader2 className="h-5 w-5 animate-spin text-primary" />
                                      </div>
                                   )}
                                </div>
                             </div>
                           ))}
                           <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => handleVisualUpload(e, uploadingTarget || 'headerURL')} />
                        </div>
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
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-black">Leadership Clearance Required</p>
               </div>
             )}
          </TabsContent>

        </div>
      </Tabs>

      {/* DELETE CONFIRMATION DIALOG */}
      <AlertDialog open={!!prayerToDelete} onOpenChange={(v) => !v && setPrayerToDelete(null)}>
        <AlertDialogContent className="rounded-[2.5rem] bg-[#0b0e14] text-white border-white/10 p-10 shadow-2xl">
          <AlertDialogHeader>
            <div className="h-16 w-16 rounded-3xl bg-red-500/10 flex items-center justify-center mx-auto mb-6">
              <Trash2 className="h-8 w-8 text-red-500" />
            </div>
            <AlertDialogTitle className="text-2xl font-black uppercase italic text-center text-red-500">Terminate Signal?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-center pt-4 italic">
              "This action will permanently remove this intercessory record from the hub. This cannot be undone."
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-8 flex gap-4">
            <AlertDialogCancel className="bg-white/5 border-none rounded-full flex-1 h-12 text-[10px] font-black uppercase text-slate-400">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePrayer} className="bg-red-600 hover:bg-red-700 text-white rounded-full flex-1 h-12 font-black uppercase text-[10px]">Terminate Signal</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
