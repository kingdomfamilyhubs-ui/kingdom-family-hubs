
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
  Building,
  Palette,
  Layers,
  Sparkles,
  MousePointer2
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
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

export default function GridSecurityTerminal() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const churchHeroInputRef = useRef<HTMLInputElement>(null);
  const hubHeroInputRef = useRef<HTMLInputElement>(null);
  const visitorHeroInputRef = useRef<HTMLInputElement>(null);
  const themeBgInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);

  const settingsRef = useMemoFirebase(() => firestore ? doc(firestore, "settings", "system") : null, [firestore]);
  const { data: settings, isLoading } = useDoc(settingsRef);

  const landingSettingsRef = useMemoFirebase(() => firestore ? doc(firestore, "settings", "landing") : null, [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);

  const themeRef = useMemoFirebase(() => firestore ? doc(firestore, "settings", "theme") : null, [firestore]);
  const { data: themeSettings } = useDoc(themeRef);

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

  const updateTheme = (updates: any) => {
    if (!themeRef) return;
    setDocumentNonBlocking(themeRef, {
      ...updates,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid
    }, { merge: true });
    toast({ title: "Theme Signal Dispatched" });
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingTarget(target);
    try {
      const signalId = `security_${target.toLowerCase()}_${Date.now()}`;
      await storeMedia(signalId, file);
      
      if (target === "THEME_BG") {
        updateTheme({ backgroundImageUrl: signalId, mode: 'PHOTO' });
      } else {
        let fieldName = "heroImageUrl";
        if (target === "LOGO") fieldName = "logoImageUrl";
        if (target === "CHURCH_HERO") fieldName = "churchHeroImageUrl";
        if (target === "HUB_HERO") fieldName = "hubHeroImageUrl";
        if (target === "VISITOR_HERO") fieldName = "visitorHeroImageUrl";

        if (landingSettingsRef) {
          setDocumentNonBlocking(landingSettingsRef, {
            [fieldName]: signalId,
            updatedAt: serverTimestamp(),
            updatedBy: user.uid
          }, { merge: true });
        }
      }

      toast({ title: "Visual Signal Updated" });
    } catch (err) {
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setUploadingTarget(null);
    }
  };

  const SECTORS = [
    { id: "academy", label: "Bible Academy", icon: GraduationCap, color: "text-primary" },
    { id: "treasury", label: "Church Treasury", icon: Wallet, color: "text-accent" },
    { id: "mentorship", label: "Mentorship Hub", icon: Crown, color: "text-indigo-600" }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-2">
        <div className="flex items-center gap-2 text-red-600 font-black uppercase tracking-widest text-xs">
          <ShieldAlert className="h-5 w-5" />
          Grid Control
        </div>
        <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900">System Oversight</h2>
        <p className="text-muted-foreground text-sm font-medium italic">"Control sector accessibility and establish the grid's visual identity."</p>
      </header>

      <Tabs defaultValue="security" className="w-full space-y-10">
        <TabsList className="bg-slate-100 p-1 rounded-2xl h-14 w-full flex shadow-inner">
           <TabsTrigger value="security" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2">
             <ShieldCheck className="h-3.5 w-3.5" /> Security
           </TabsTrigger>
           <TabsTrigger value="branding" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2">
             <Zap className="h-3.5 w-3.5" /> Branding
           </TabsTrigger>
           <TabsTrigger value="theme" className="flex-1 rounded-xl font-black uppercase italic text-[10px] gap-2">
             <Palette className="h-3.5 w-3.5" /> Theme Engine
           </TabsTrigger>
        </TabsList>

        <TabsContent value="security" className="animate-fade-in space-y-8">
           <div className="flex items-center gap-3 px-4">
              <div className="h-1 w-8 bg-red-600 rounded-full" />
              <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Sector Access Control</h3>
           </div>
           <div className="grid grid-cols-1 gap-6">
              {SECTORS.map((sector) => {
                const isLocked = settings?.[`${sector.id}Locked`] || false;
                return (
                  <Card key={sector.id} className={cn(
                    "rounded-[2.5rem] border-none shadow-xl overflow-hidden transition-all duration-500",
                    isLocked ? "bg-red-50/50 border-2 border-red-100" : "bg-white border border-slate-50"
                  )}>
                    <CardContent className="p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
                      <div className="flex items-center gap-6 flex-1 min-w-0">
                        <div className={cn(
                          "h-16 w-16 rounded-1.8rem flex items-center justify-center shadow-lg shrink-0 transition-all",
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
                        <Switch 
                          checked={isLocked} 
                          onCheckedChange={() => toggleLock(sector.id, isLocked)}
                          className="data-[state=checked]:bg-red-600"
                        />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
           </div>
        </TabsContent>

        <TabsContent value="branding" className="animate-fade-in space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden border border-slate-50">
              <CardHeader className="p-8 pb-4 border-b border-slate-50">
                <CardTitle className="text-xl font-black uppercase italic text-slate-900">App Logo</CardTitle>
                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Header & Sidebar</p>
              </CardHeader>
              <CardContent className="p-8 flex flex-col items-center">
                <div className="h-24 w-24 relative group cursor-pointer flex items-center justify-center transition-all" onClick={() => logoInputRef.current?.click()}>
                  <LogoPreview src={landingSettings?.logoImageUrl} />
                  {uploadingTarget === "LOGO" && <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-2xl"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>}
                </div>
                <input type="file" ref={logoInputRef} onChange={e => handleMediaUpload(e, "LOGO")} className="hidden" accept="image/*" />
              </CardContent>
            </Card>

            <Card className="rounded-[2.5rem] border-none bg-white shadow-xl overflow-hidden border border-slate-50">
              <CardHeader className="p-8 pb-4 border-b border-slate-50 flex flex-row items-center justify-between">
                <CardTitle className="text-xl font-black uppercase italic text-slate-900">Landing Hero</CardTitle>
                <Globe className="h-6 w-6 text-primary" />
              </CardHeader>
              <CardContent className="p-8">
                <div className="aspect-[2.3/1] w-full rounded-2xl bg-slate-100 overflow-hidden relative group cursor-pointer border-2 border-dashed border-slate-200" onClick={() => bannerInputRef.current?.click()}>
                  <BannerPreview src={landingSettings?.heroImageUrl} />
                  {uploadingTarget === "HERO" && <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-white" /></div>}
                </div>
                <input type="file" ref={bannerInputRef} onChange={e => handleMediaUpload(e, "HERO")} className="hidden" accept="image/*" />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <h3 className="text-sm font-black uppercase italic text-slate-400 px-4">Dashboard Hero Signals</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               <div className="space-y-3">
                  <Label className="text-[9px] font-black uppercase text-slate-500 ml-1">Church Hero</Label>
                  <div className="aspect-video rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 overflow-hidden relative cursor-pointer group" onClick={() => churchHeroInputRef.current?.click()}>
                     <BannerPreview src={landingSettings?.churchHeroImageUrl} />
                     {uploadingTarget === "CHURCH_HERO" && <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-white" /></div>}
                  </div>
                  <input type="file" ref={churchHeroInputRef} onChange={e => handleMediaUpload(e, "CHURCH_HERO")} className="hidden" accept="image/*" />
               </div>

               <div className="space-y-3">
                  <Label className="text-[9px] font-black uppercase text-slate-500 ml-1">Hub Hero</Label>
                  <div className="aspect-video rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 overflow-hidden relative cursor-pointer group" onClick={() => hubHeroInputRef.current?.click()}>
                     <BannerPreview src={landingSettings?.hubHeroImageUrl} />
                     {uploadingTarget === "HUB_HERO" && <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-white" /></div>}
                  </div>
                  <input type="file" ref={hubHeroInputRef} onChange={e => handleMediaUpload(e, "HUB_HERO")} className="hidden" accept="image/*" />
               </div>

               <div className="space-y-3">
                  <Label className="text-[9px] font-black uppercase text-slate-500 ml-1">Visitor Hero</Label>
                  <div className="aspect-video rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 overflow-hidden relative cursor-pointer group" onClick={() => visitorHeroInputRef.current?.click()}>
                     <BannerPreview src={landingSettings?.visitorHeroImageUrl} />
                     {uploadingTarget === "VISITOR_HERO" && <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-white" /></div>}
                  </div>
                  <input type="file" ref={visitorHeroInputRef} onChange={e => handleMediaUpload(e, "VISITOR_HERO")} className="hidden" accept="image/*" />
               </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="theme" className="animate-fade-in space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
             <div className="lg:col-span-7 space-y-10">
                {/* BACKGROUND SECTOR */}
                <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-8 border border-slate-50">
                   <div className="flex items-center justify-between">
                      <div className="space-y-1">
                         <h3 className="text-2xl font-black uppercase italic text-slate-900">Atmosphere</h3>
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global App Background</p>
                      </div>
                      <Layers className="h-6 w-6 text-primary" />
                   </div>

                   <div className="space-y-6">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Background Mode</Label>
                      <div className="grid grid-cols-2 gap-4">
                         <Button 
                          onClick={() => updateTheme({ mode: 'PHOTO' })}
                          className={cn("h-20 rounded-3xl font-black uppercase text-xs flex flex-col gap-2", themeSettings?.mode === 'PHOTO' ? 'bg-primary text-white' : 'bg-slate-50 text-slate-400')}
                         >
                            <ImageIcon className="h-6 w-6" /> Photo
                         </Button>
                         <Button 
                          onClick={() => updateTheme({ mode: 'GRADIENT' })}
                          className={cn("h-20 rounded-3xl font-black uppercase text-xs flex flex-col gap-2", themeSettings?.mode === 'GRADIENT' ? 'bg-primary text-white' : 'bg-slate-50 text-slate-400')}
                         >
                            <Zap className="h-6 w-6" /> Gradient
                         </Button>
                      </div>
                   </div>

                   {themeSettings?.mode === 'PHOTO' ? (
                     <div className="space-y-4 animate-in fade-in zoom-in-95 duration-500">
                        <Label className="text-[10px] font-black uppercase text-slate-500">Dispatch Background Image</Label>
                        <div 
                          className="aspect-video w-full rounded-3xl bg-slate-50 overflow-hidden relative group cursor-pointer border-2 border-dashed border-slate-200 flex items-center justify-center"
                          onClick={() => themeBgInputRef.current?.click()}
                        >
                           <BannerPreview src={themeSettings?.backgroundImageUrl} />
                           {uploadingTarget === "THEME_BG" && <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-white" /></div>}
                        </div>
                        <input type="file" ref={themeBgInputRef} onChange={e => handleMediaUpload(e, "THEME_BG")} className="hidden" accept="image/*" />
                     </div>
                   ) : (
                     <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
                        <div className="grid grid-cols-2 gap-8">
                           <div className="space-y-4">
                              <Label className="text-[10px] font-black uppercase text-slate-500">Start Color</Label>
                              <div className="flex items-center gap-4">
                                 <input type="color" className="h-12 w-12 rounded-xl cursor-pointer" value={themeSettings?.gradientStart || '#0b0e14'} onChange={e => updateTheme({ gradientStart: e.target.value })} />
                                 <Input className="font-mono text-xs uppercase" value={themeSettings?.gradientStart || '#0b0e14'} readOnly />
                              </div>
                           </div>
                           <div className="space-y-4">
                              <Label className="text-[10px] font-black uppercase text-slate-500">End Color</Label>
                              <div className="flex items-center gap-4">
                                 <input type="color" className="h-12 w-12 rounded-xl cursor-pointer" value={themeSettings?.gradientEnd || '#020617'} onChange={e => updateTheme({ gradientEnd: e.target.value })} />
                                 <Input className="font-mono text-xs uppercase" value={themeSettings?.gradientEnd || '#020617'} readOnly />
                              </div>
                           </div>
                        </div>
                        <div className="space-y-4">
                           <Label className="text-[10px] font-black uppercase text-slate-500">Gradient Angle</Label>
                           <Select value={themeSettings?.gradientAngle || '135deg'} onValueChange={v => updateTheme({ gradientAngle: v })}>
                              <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                              <SelectContent className="bg-[#0b0e14] text-white">
                                 <SelectItem value="0deg">VERTICAL (TOP TO BOTTOM)</SelectItem>
                                 <SelectItem value="90deg">HORIZONTAL (LEFT TO RIGHT)</SelectItem>
                                 <SelectItem value="135deg">DIAGONAL (STANDARD)</SelectItem>
                                 <SelectItem value="180deg">INVERTED VERTICAL</SelectItem>
                              </SelectContent>
                           </Select>
                        </div>
                     </div>
                   )}
                </Card>
             </div>

             <div className="lg:col-span-5 space-y-10">
                {/* BRAND COLORS */}
                <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-8 border border-slate-50">
                   <div className="flex items-center justify-between">
                      <div className="space-y-1">
                         <h3 className="text-2xl font-black uppercase italic text-slate-900">Branding</h3>
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Universal Color Signals</p>
                      </div>
                      <Sparkles className="h-6 w-6 text-accent" />
                   </div>

                   <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase text-slate-500">Primary Brand Color</Label>
                      <div className="p-6 rounded-[2rem] bg-slate-50 border border-slate-100 flex items-center justify-between">
                         <div className="flex items-center gap-4">
                            <input 
                              type="color" 
                              className="h-14 w-14 rounded-2xl cursor-pointer shadow-lg border-2 border-white" 
                              value={themeSettings?.primaryColor || '#ff7a00'} 
                              onChange={e => updateTheme({ primaryColor: e.target.value })} 
                            />
                            <div className="space-y-1">
                               <p className="text-sm font-black uppercase italic text-slate-900">Apostolic Signal</p>
                               <p className="text-xs font-mono text-slate-400">{themeSettings?.primaryColor || '#ff7a00'}</p>
                            </div>
                         </div>
                         <div className="h-10 w-10 rounded-full bg-slate-200/50 flex items-center justify-center">
                            <MousePointer2 className="h-4 w-4 text-slate-400" />
                         </div>
                      </div>
                   </div>

                   <div className="p-8 rounded-[2rem] bg-[#0b0e14] text-white space-y-4 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform"><ShieldCheck className="h-20 w-20 text-primary" /></div>
                      <h4 className="text-lg font-black uppercase italic leading-none">Institutional Theme Sync</h4>
                      <p className="text-[10px] text-slate-500 font-medium italic leading-relaxed">
                        "Updating these coordinates instantly re-calibrates the entire grid. Every citizen terminal will synchronize with these visual commands."
                      </p>
                   </div>
                </Card>
             </div>
          </div>
        </TabsContent>
      </Tabs>

      <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 md:p-12 relative overflow-hidden shadow-2xl mx-2 border-t-4 border-red-600">
        <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
          <Activity className="h-48 w-48 text-red-600" />
        </div>
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-3">
             <Signal className="h-5 w-5 text-red-600 animate-pulse" />
             <span className="text-[10px] font-black uppercase tracking-[0.4em] text-red-600">Command Intelligence</span>
          </div>
          <h4 className="text-xl md:text-2xl font-black uppercase italic">Administrative Override</h4>
          <p className="text-slate-400 text-sm md:text-base font-medium italic leading-relaxed max-w-2xl">
            "Branding and Theme coordinates are the digital banners of our mandate. Ensure visual alignment with the Holy Spirit's current seasonal frequency before making global adjustments."
          </p>
        </div>
      </Card>
    </div>
  );
}
