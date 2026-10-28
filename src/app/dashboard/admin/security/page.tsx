"use client";

import React, { useState, useRef } from "react";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { doc, setDoc, serverTimestamp, collection, query, orderBy, addDoc } from "firebase/firestore";
import { setDocumentNonBlocking, deleteDocumentNonBlocking, addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { 
  ShieldAlert, 
  Lock, 
  Unlock, 
  Zap, 
  GraduationCap, 
  Wallet, 
  Crown, 
  Loader2, 
  ShieldCheck,
  Activity,
  Signal,
  ImageIcon,
  Camera,
  Globe,
  User,
  Plus,
  Trash2,
  UserPlus,
  Tv,
  MapPin,
  Users,
  Building
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { storeMedia, useResolvedMedia } from "@/lib/media-vault";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { SmartAvatar } from "@/components/smart-avatar";

const ADMIN_EMAILS = [
  "kingdomfamilyhubs@gmail.com", 
  "josephtryson@gmail.com", 
  "growinginfaithglobalchurch@gmail.com",
  "norahtryson0@gmail.com"
];

const checkIsAdmin = (email?: string | null) => email && ADMIN_EMAILS.includes(email.toLowerCase());

function BannerPreview({ src }: { src?: string }) {
  const resolved = useResolvedMedia(src);
  if (!src) return <div className="w-full h-full bg-slate-900 flex items-center justify-center"><ImageIcon className="h-10 w-10 text-white/10" /></div>;
  return <img src={resolved} className="w-full h-full object-cover" alt="Banner Preview" />;
}

function LogoPreview({ src }: { src?: string }) {
  const resolved = useResolvedMedia(src);
  if (!src) return <div className="w-full h-full flex items-center justify-center"><Zap className="h-6 w-6 text-slate-200" /></div>;
  return <img src={resolved} className="w-full h-full object-contain p-2" alt="Logo Preview" />;
}

function FounderPreview({ src }: { src?: string }) {
  const resolved = useResolvedMedia(src);
  if (!src) return <div className="w-full h-full bg-slate-900 flex items-center justify-center"><User className="h-10 w-10 text-white/10" /></div>;
  return <img src={resolved} className="w-full h-full object-cover" alt="Founder Preview" />;
}

export default function GridSecurityTerminal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const hubBannerInputRef = useRef<HTMLInputElement>(null);
  const churchBannerInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const loadingLogoInputRef = useRef<HTMLInputElement>(null);
  const visitorBannerInputRef = useRef<HTMLInputElement>(null);
  const founder1InputRef = useRef<HTMLInputElement>(null);
  const founder2InputRef = useRef<HTMLInputElement>(null);
  const leaderPhotoInputRef = useRef<HTMLInputElement>(null);
  
  const [uploadingTarget, setUploadingTarget] = useState<"HERO" | "LOGO" | "LOADING_LOGO" | "VISITOR_HERO" | "HUB_HERO" | "CHURCH_HERO" | "FOUNDER1" | "FOUNDER2" | "NEW_LEADER" | null>(null);
  const [isAddingLeader, setIsAddingLeader] = useState(false);
  const [leaderForm, setLeaderForm] = useState({ name: "", position: "", photoURL: "" });

  const settingsRef = useMemoFirebase(() => firestore ? doc(firestore, "settings", "system") : null, [firestore]);
  const { data: settings, isLoading } = useDoc(settingsRef);

  const landingSettingsRef = useMemoFirebase(() => firestore ? doc(firestore, "settings", "landing") : null, [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);

  const leadersQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "leadership_registry"), orderBy("createdAt", "asc")) : null,
    [firestore]
  );
  const { data: leaders } = useCollection(leadersQuery);

  const isAdmin = checkIsAdmin(user?.email);

  if (!user || !isAdmin) return <div className="p-20 text-center font-black uppercase text-slate-400 tracking-[0.4em]">Unauthorized Security Access</div>;

  const toggleLock = (sector: string, currentStatus: boolean) => {
    if (!settingsRef) return;
    setDocumentNonBlocking(settingsRef, {
      [`${sector}Locked`]: !currentStatus,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid
    }, { merge: true });

    toast({
      title: !currentStatus ? "Sector Locked" : "Sector Unlocked",
      description: `The ${sector.toUpperCase()} signal has been ${!currentStatus ? 'terminated' : 'restored'}.`
    });
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: "HERO" | "LOGO" | "LOADING_LOGO" | "VISITOR_HERO" | "HUB_HERO" | "CHURCH_HERO" | "FOUNDER1" | "FOUNDER2" | "NEW_LEADER") => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingTarget(target);
    try {
      const signalId = `landing_${target.toLowerCase()}_${Date.now()}`;
      await storeMedia(signalId, file);
      
      if (target === "NEW_LEADER") {
        setLeaderForm(prev => ({ ...prev, photoURL: signalId }));
      } else {
        const fieldName = 
          target === "HERO" ? "heroImageUrl" : 
          target === "LOGO" ? "logoImageUrl" :
          target === "LOADING_LOGO" ? "loadingLogoUrl" :
          target === "VISITOR_HERO" ? "visitorHeroImageUrl" :
          target === "HUB_HERO" ? "hubHeroImageUrl" :
          target === "CHURCH_HERO" ? "churchHeroImageUrl" :
          target === "FOUNDER1" ? "founder1ImageUrl" : 
          "founder2ImageUrl";
          
        setDocumentNonBlocking(landingSettingsRef!, {
          [fieldName]: signalId,
          updatedAt: serverTimestamp(),
          updatedBy: user.uid
        }, { merge: true });
      }

      toast({ title: "Visual Signal Updated" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleAddLeader = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaderForm.name || !leaderForm.position || !leaderForm.photoURL) return;

    try {
      addDocumentNonBlocking(collection(firestore!, "leadership_registry"), {
        ...leaderForm,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      toast({ title: "Leader Added to Roster" });
      setLeaderForm({ name: "", position: "", photoURL: "" });
      setIsAddingLeader(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Addition Failed" });
    }
  };

  const handleDeleteLeader = (id: string) => {
    if (!firestore) return;
    if (!confirm("Terminate this leadership signal?")) return;
    deleteDocumentNonBlocking(doc(firestore, "leadership_registry", id));
    toast({ title: "Signal Terminated" });
  };

  const SECTORS = [
    { id: "academy", label: "Bible Academy", icon: GraduationCap, color: "text-primary" },
    { id: "treasury", label: "Church Treasury", icon: Wallet, color: "text-accent" },
    { id: "mentorship", label: "Mentorship Hub", icon: Crown, color: "text-indigo-600" }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-red-600 font-black uppercase tracking-widest text-xs">
          <ShieldAlert className="h-5 w-5" />
          System Security & Branding
        </div>
        <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">System Oversight</h2>
        <p className="text-muted-foreground text-sm font-medium italic">"Control sector accessibility and establish the grid's visual identity."</p>
      </header>

      {/* PUBLIC GRID BRANDING SECTOR */}
      <section className="px-2 space-y-8">
        <div className="flex items-center gap-3 px-4">
           <div className="h-1 w-8 bg-primary rounded-full" />
           <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Public Branding Controls</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* APP LOGO CARD */}
          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden border border-slate-50">
            <CardHeader className="p-8 pb-4 border-b border-slate-50">
              <div className="space-y-1">
                <h3 className="text-xl font-black uppercase italic text-slate-900">App Logo</h3>
                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Header & Sidebar</p>
              </div>
            </CardHeader>
            <CardContent className="p-8 flex flex-col items-center">
              <div 
                className="h-24 w-24 relative group cursor-pointer flex items-center justify-center transition-all"
                onClick={() => uploadingTarget !== "LOGO" && logoInputRef.current?.click()}
              >
                <LogoPreview src={landingSettings?.logoImageUrl} />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity gap-1 text-center p-2 rounded-2xl">
                   {uploadingTarget === "LOGO" ? <Loader2 className="h-5 w-5 animate-spin text-white" /> : <Camera className="h-6 w-6 text-white" />}
                   <span className="text-[8px] font-black uppercase text-white">Upload</span>
                </div>
              </div>
              <input type="file" ref={logoInputRef} onChange={e => handleMediaUpload(e, "LOGO")} className="hidden" accept="image/*" />
            </CardContent>
          </Card>

          {/* LOADING LOGO CARD */}
          <Card className="rounded-[2.5rem] border-none bg-[#0b0e14] shadow-xl overflow-hidden border border-white/5">
            <CardHeader className="p-8 pb-4 border-b border-white/5">
              <div className="space-y-1">
                <h3 className="text-xl font-black uppercase italic text-white">Loading Logo</h3>
                <p className="text-[8px] font-bold text-primary uppercase tracking-widest">Startup Sequence</p>
              </div>
            </CardHeader>
            <CardContent className="p-8 flex flex-col items-center">
              <div 
                className="h-24 w-24 relative group cursor-pointer flex items-center justify-center transition-all"
                onClick={() => uploadingTarget !== "LOADING_LOGO" && loadingLogoInputRef.current?.click()}
              >
                <LogoPreview src={landingSettings?.loadingLogoUrl} />
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity gap-1 text-center p-2 rounded-2xl">
                   {uploadingTarget === "LOADING_LOGO" ? <Loader2 className="h-5 w-5 animate-spin text-primary" /> : <Camera className="h-6 w-6 text-primary" />}
                   <span className="text-[8px] font-black uppercase text-primary">Upload</span>
                </div>
              </div>
              <input type="file" ref={loadingLogoInputRef} onChange={e => handleMediaUpload(e, "LOADING_LOGO")} className="hidden" accept="image/*" />
            </CardContent>
          </Card>
        </div>

        {/* HERO BANNER */}
        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden border border-slate-50">
          <CardHeader className="p-8 pb-4 border-b border-slate-50 flex flex-row items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-xl font-black uppercase italic text-slate-900">Hero Banner</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Main Landing Visual</p>
            </div>
            <Globe className="h-6 w-6 text-primary" />
          </CardHeader>
          <CardContent className="p-8">
            <div 
              className="aspect-[2.3/1] w-full rounded-2xl bg-slate-100 overflow-hidden relative group cursor-pointer border-2 border-dashed border-slate-200"
              onClick={() => uploadingTarget !== "HERO" && bannerInputRef.current?.click()}
            >
              <BannerPreview src={landingSettings?.heroImageUrl} />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity gap-2">
                  {uploadingTarget === "HERO" ? <Loader2 className="h-8 w-8 animate-spin text-white" /> : <Camera className="h-10 w-10 text-white" />}
                  <span className="text-[10px] font-black uppercase text-white tracking-widest">Change Banner</span>
              </div>
            </div>
            <input type="file" ref={bannerInputRef} onChange={e => handleMediaUpload(e, "HERO")} className="hidden" accept="image/*" />
          </CardContent>
        </Card>

        {/* CHURCH ACCOUNT HERO */}
        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden border border-slate-50">
          <CardHeader className="p-8 pb-4 border-b border-slate-50 flex flex-row items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-xl font-black uppercase italic text-slate-900">Church Account Hero</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Citizenship Perspective Banner</p>
            </div>
            <Building className="h-6 w-6 text-primary" />
          </CardHeader>
          <CardContent className="p-8">
            <div 
              className="aspect-[2.3/1] w-full rounded-2xl bg-slate-100 overflow-hidden relative group cursor-pointer border-2 border-dashed border-slate-200"
              onClick={() => uploadingTarget !== "CHURCH_HERO" && churchBannerInputRef.current?.click()}
            >
              <BannerPreview src={landingSettings?.churchHeroImageUrl} />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity gap-2">
                  {uploadingTarget === "CHURCH_HERO" ? <Loader2 className="h-8 w-8 animate-spin text-white" /> : <Camera className="h-10 w-10 text-white" />}
                  <span className="text-[10px] font-black uppercase text-white tracking-widest">Update Church Hero</span>
              </div>
            </div>
            <input type="file" ref={churchBannerInputRef} onChange={e => handleMediaUpload(e, "CHURCH_HERO")} className="hidden" accept="image/*" />
          </CardContent>
        </Card>

        {/* FAMILY HUB COVER */}
        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden border border-slate-50">
          <CardHeader className="p-8 pb-4 border-b border-slate-50 flex flex-row items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-xl font-black uppercase italic text-slate-900">Family Hub Account Cover</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Community Perspective Header</p>
            </div>
            <Users className="h-6 w-6 text-primary" />
          </CardHeader>
          <CardContent className="p-8">
            <div 
              className="aspect-[2.3/1] w-full rounded-2xl bg-slate-100 overflow-hidden relative group cursor-pointer border-2 border-dashed border-slate-200"
              onClick={() => uploadingTarget !== "HUB_HERO" && hubBannerInputRef.current?.click()}
            >
              <BannerPreview src={landingSettings?.hubHeroImageUrl} />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity gap-2">
                  {uploadingTarget === "HUB_HERO" ? <Loader2 className="h-8 w-8 animate-spin text-white" /> : <Camera className="h-10 w-10 text-white" />}
                  <span className="text-[10px] font-black uppercase text-white tracking-widest">Update Hub Cover</span>
              </div>
            </div>
            <input type="file" ref={hubBannerInputRef} onChange={e => handleMediaUpload(e, "HUB_HERO")} className="hidden" accept="image/*" />
          </CardContent>
        </Card>

        {/* VISITOR CENTRE HEADER */}
        <Card className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden border border-slate-50">
          <CardHeader className="p-8 pb-4 border-b border-slate-50 flex flex-row items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-xl font-black uppercase italic text-slate-900">Visitor Centre Header</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Orientation Section Visual</p>
            </div>
            <UserPlus className="h-6 w-6 text-primary" />
          </CardHeader>
          <CardContent className="p-8">
            <div 
              className="aspect-[2.3/1] w-full rounded-2xl bg-slate-100 overflow-hidden relative group cursor-pointer border-2 border-dashed border-slate-200"
              onClick={() => uploadingTarget !== "VISITOR_HERO" && visitorBannerInputRef.current?.click()}
            >
              <BannerPreview src={landingSettings?.visitorHeroImageUrl} />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity gap-2">
                  {uploadingTarget === "VISITOR_HERO" ? <Loader2 className="h-8 w-8 animate-spin text-white" /> : <Camera className="h-10 w-10 text-white" />}
                  <span className="text-[10px] font-black uppercase text-white tracking-widest">Update Visitor Header</span>
              </div>
            </div>
            <input type="file" ref={visitorBannerInputRef} onChange={e => handleMediaUpload(e, "VISITOR_HERO")} className="hidden" accept="image/*" />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* FOUNDER 1 */}
          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden border border-slate-50">
            <CardHeader className="p-8 pb-4 border-b border-slate-50">
              <div className="space-y-1">
                <h3 className="text-xl font-black uppercase italic text-slate-900">Founder Portrait</h3>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Apostle Joseph</p>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div 
                className="aspect-square w-full rounded-2xl bg-slate-100 overflow-hidden relative group cursor-pointer border-2 border-dashed border-slate-200"
                onClick={() => uploadingTarget !== "FOUNDER1" && founder1InputRef.current?.click()}
              >
                <FounderPreview src={landingSettings?.founder1ImageUrl} />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity gap-2 text-center p-4">
                   {uploadingTarget === "FOUNDER1" ? <Loader2 className="h-6 w-6 animate-spin text-white" /> : <Camera className="h-8 w-8 text-white" />}
                   <span className="text-[9px] font-black uppercase text-white">Update Photo</span>
                </div>
              </div>
              <input type="file" ref={founder1InputRef} onChange={e => handleMediaUpload(e, "FOUNDER1")} className="hidden" accept="image/*" />
            </CardContent>
          </Card>

          {/* FOUNDER 2 */}
          <Card className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden border border-slate-100">
            <CardHeader className="p-8 pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <h3 className="text-xl font-black uppercase italic text-slate-900">Co-Founder Portrait</h3>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Prophetess Norah</p>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div 
                className="aspect-square w-full rounded-2xl bg-slate-100 overflow-hidden relative group cursor-pointer border-2 border-dashed border-slate-200"
                onClick={() => uploadingTarget !== "FOUNDER2" && founder2InputRef.current?.click()}
              >
                <FounderPreview src={landingSettings?.founder2ImageUrl} />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity gap-2 text-center p-4">
                   {uploadingTarget === "FOUNDER2" ? <Loader2 className="h-6 w-6 animate-spin text-white" /> : <Camera className="h-8 w-8 text-white" />}
                   <span className="text-[9px] font-black uppercase text-white">Update Photo</span>
                </div>
              </div>
              <input type="file" ref={founder2InputRef} onChange={e => handleMediaUpload(e, "FOUNDER2")} className="hidden" accept="image/*" />
            </CardContent>
          </Card>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 px-2">
        <div className="flex items-center gap-3 px-4">
           <div className="h-1 w-8 bg-red-600 rounded-full" />
           <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Sector Access Control</h3>
        </div>
        {isLoading ? (
          <div className="py-20 text-center opacity-30"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" /></div>
        ) : (
          SECTORS.map((sector) => {
            const isLocked = settings?.[`${sector.id}Locked`] || false;

            return (
              <Card key={sector.id} className={cn(
                "rounded-[2.5rem] border-none shadow-xl overflow-hidden transition-all duration-500",
                isLocked ? "bg-red-50/50 border-2 border-red-100" : "bg-white border border-slate-50"
              )}>
                <CardContent className="p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex items-center gap-6 flex-1 min-w-0">
                    <div className={cn(
                      "h-16 w-16 rounded-[1.8rem] flex items-center justify-center shadow-lg shrink-0 transition-all",
                      isLocked ? "bg-red-600 text-white" : "bg-slate-100 text-slate-400"
                    )}>
                      <sector.icon className="h-8 w-8" />
                    </div>
                    <div className="space-y-1 min-w-0">
                       <div className="flex items-center gap-3">
                          <h3 className="text-2xl font-black uppercase italic text-slate-900 truncate">{sector.label}</h3>
                          {isLocked ? (
                            <Badge className="bg-red-600 text-white border-none text-[8px] font-black uppercase tracking-widest px-3 py-1 animate-pulse">LOCKED</Badge>
                          ) : (
                            <Badge className="bg-emerald-500 text-white border-none text-[8px] font-black uppercase tracking-widest px-3 py-1">ACTIVE</Badge>
                          )}
                       </div>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                         {isLocked ? "Access restricted to Administration." : "Section open for verified members."}
                       </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 bg-slate-50 p-4 rounded-2xl border border-slate-100 shrink-0">
                    <div className="flex flex-col items-center gap-1">
                      {isLocked ? <Lock className="h-4 w-4 text-red-600" /> : <Unlock className="h-4 w-4 text-slate-300" />}
                      <span className="text-[7px] font-black uppercase text-slate-400">Status</span>
                    </div>
                    <Switch 
                      checked={isLocked} 
                      onCheckedChange={() => toggleLock(sector.id, isLocked)}
                      className="data-[state=checked]:bg-red-600"
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 md:p-12 relative overflow-hidden shadow-2xl mx-2 border-t-4 border-red-600">
        <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
          <Activity className="h-48 w-48 text-red-600" />
        </div>
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-3">
             <Signal className="h-5 w-5 text-red-600 animate-pulse" />
             <span className="text-[10px] font-black uppercase tracking-[0.4em] text-red-600">Security Intelligence</span>
          </div>
          <h4 className="text-xl md:text-2xl font-black uppercase italic">Administrative Oversight</h4>
          <p className="text-slate-400 text-sm md:text-base font-medium italic leading-relaxed max-w-2xl">
            "Locking a section instantly terminates all access to that coordinate. Use this during maintenance cycles or institutional updates."
          </p>
          <div className="pt-6 border-t border-white/5">
             <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                <span className="text-[9px] font-black uppercase text-slate-500 tracking-[0.2em]">Secure Connection Verified</span>
             </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
