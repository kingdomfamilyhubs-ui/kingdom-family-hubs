
"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { WARFARE_DATA } from "@/lib/warfare-content";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck, 
  Zap, 
  Swords, 
  Target, 
  Loader2, 
  Clock, 
  BookOpen, 
  ArrowRight,
  Sparkles,
  Flame,
  Globe,
  Radio,
  FileText,
  Activity,
  Cpu,
  ShieldAlert,
  BarChart2,
  Lock,
  Wifi,
  Quote,
  Megaphone,
  Edit3
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, where, orderBy, doc, serverTimestamp } from "firebase/firestore";
import { AutoTranslate } from "@/components/auto-translate";

/**
 * Spiritual Warfare Command Console - Elite Grade
 * Sector-specific equipment and mission path environment.
 */
export default function WarfareSectorTraining() {
  const { sectorId } = useParams();
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("intelligence");
  const [isAligning, setIsAligning] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);

  const sector = WARFARE_DATA[sectorId as string];

  const profileRef = useMemoFirebase(() => 
    user ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: profile } = useDoc(profileRef);

  // Fetch dynamic briefings for this sector
  const briefingsQuery = useMemoFirebase(() => 
    query(
      collection(firestore, "warfare_briefings"), 
      where("sectorId", "==", sectorId),
      orderBy("createdAt", "desc")
    ),
    [firestore, sectorId]
  );
  const { data: dynamicBriefings, isLoading: briefingsLoading } = useCollection(briefingsQuery);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAligning) {
      interval = setInterval(() => {
        setSyncProgress(prev => {
          if (prev >= 100) return 100;
          return prev + 5;
        });
      }, 100);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAligning]);

  useEffect(() => {
    if (syncProgress === 100 && isAligning) {
      setIsAligning(false);
      toast({ 
        title: "Mantle Synchronized", 
        description: `Verification generated. Sector: ${sectorId?.toString().toUpperCase()}.` 
      });
    }
  }, [syncProgress, isAligning, toast, sectorId]);

  if (!sector) return <div className="p-20 text-center uppercase font-black">Sector Coordinate Lost</div>;

  const handleMantleAlignment = () => {
    setSyncProgress(0);
    setIsAligning(true);
  };

  const isAdmin = ["High Command", "Coordinator", "Admin"].includes(profile?.roleId || "");

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 overflow-x-hidden px-1">
      <header className="flex flex-col md:flex-row items-center justify-between px-2 gap-6 relative z-10">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 bg-white/5 border border-white/10" onClick={() => router.push('/dashboard/warfare')}>
            <ChevronLeft className="h-6 w-6 text-primary" />
          </Button>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.4em] text-[10px]">
              <Target className="h-4 w-4" />
              {sector.force} Sector Command
            </div>
            <h2 className="text-3xl md:text-5xl font-black italic uppercase leading-none text-slate-900 tracking-tighter">
              <AutoTranslate>{sector.title}</AutoTranslate>
            </h2>
          </div>
        </div>
        
        <div className="flex items-center gap-4 bg-white shadow-xl rounded-[1.8rem] p-4 border border-slate-100 min-w-[280px]">
           <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center text-white shadow-lg", sector.color)}>
              <Cpu className="h-6 w-6" />
           </div>
           <div className="flex-1 space-y-1">
              <div className="flex justify-between items-center text-[8px] font-black uppercase text-slate-400">
                 <span>Mantle Sync</span>
                 <span className="text-primary">{syncProgress}%</span>
              </div>
              <Progress value={syncProgress} className="h-1.5 bg-slate-100" />
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 px-2 relative z-10">
        <div className="lg:col-span-8 space-y-10">
          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden relative min-h-[400px] flex flex-col group border-t-2 border-white/5">
             <div className="absolute inset-0 opacity-5 pointer-events-none">
                <svg viewBox="0 0 100 100" className="w-full h-full stroke-primary" strokeWidth="0.5">
                   {sector.force === 'AIR' && [...Array(10)].map((_, i) => <circle key={i} cx="50" cy="50" r={i * 10} fill="none" />)}
                   {sector.force === 'LAND' && [...Array(20)].map((_, i) => <line key={i} x1={i * 5} y1="0" x2={i * 5} y2="100" />)}
                   {sector.force === 'MARINE' && [...Array(10)].map((_, i) => <path key={i} d={`M0 ${i*10} Q 25 ${i*10-10}, 50 ${i*10} T 100 ${i*10}`} fill="none" />)}
                </svg>
             </div>

             <CardHeader className="p-10 pb-4 relative z-10">
               <div className="flex items-center gap-3">
                  <Wifi className="h-4 w-4 text-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500">Mission Active</span>
               </div>
               <h3 className="text-3xl md:text-4xl font-black uppercase italic leading-none mt-4 text-white">Target Objective</h3>
               <div className="text-slate-400 text-base md:text-2xl font-medium italic mt-4 leading-relaxed border-l-4 border-primary pl-8">
                 "<AutoTranslate>{sector.objective}</AutoTranslate>"
               </div>
             </CardHeader>

             <CardContent className="p-10 pt-0 mt-auto relative z-10">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 border-t border-white/5">
                  <div className="space-y-2">
                     <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-2"><Flame className="h-3 w-3 text-red-500" /> Force Unit</span>
                     <p className="text-xl font-black italic text-white uppercase">{sector.force}</p>
                  </div>
                  <div className="space-y-2">
                     <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest flex items-center gap-2"><Target className="h-3 w-3 text-amber-500" /> Coordinate</span>
                     <div className="text-sm font-bold text-white uppercase leading-tight truncate">
                        <AutoTranslate>{sector.target}</AutoTranslate>
                     </div>
                  </div>
                  <div className="flex flex-col justify-end">
                     <Button 
                      onClick={handleMantleAlignment} 
                      disabled={isAligning}
                      className={cn("w-full h-14 rounded-2xl font-black uppercase italic text-[10px] shadow-2xl transition-all hover:scale-105 active:scale-95 border-none", sector.color, sector.glowColor)}
                     >
                       {isAligning ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Zap className="h-4 w-4 mr-2" />}
                       Synchronize Now
                     </Button>
                  </div>
               </div>
             </CardContent>
          </Card>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8">
            <TabsList className="bg-slate-100 p-1.5 rounded-[2.5rem] h-20 w-full flex overflow-x-auto scrollbar-hide shadow-inner">
              <TabsTrigger value="intelligence" className="flex-1 rounded-[1.8rem] font-black uppercase italic text-[10px] gap-2 data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white">
                <FileText className="h-4 w-4" /> Tactical Intel
              </TabsTrigger>
              <TabsTrigger value="weaponry" className="flex-1 rounded-[1.8rem] font-black uppercase italic text-[10px] gap-2 data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white">
                <Swords className="h-4 w-4" /> Armory
              </TabsTrigger>
              <TabsTrigger value="simulation" className="flex-1 rounded-[1.8rem] font-black uppercase italic text-[10px] gap-2 data-[state=active]:bg-[#0b0e14] data-[state=active]:text-white">
                <Activity className="h-4 w-4" /> Gear Sync
              </TabsTrigger>
            </TabsList>

            <TabsContent value="intelligence" className="animate-fade-in space-y-6">
              {/* Dynamic Briefings from Firestore */}
              {dynamicBriefings && dynamicBriefings.length > 0 && (
                <div className="space-y-6 mb-10">
                  <div className="flex items-center gap-3 px-4">
                    <Megaphone className="h-5 w-5 text-red-500 animate-pulse" />
                    <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-red-500">Live Command Dispatches</h4>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    {dynamicBriefings.map((brief) => (
                      <Card key={brief.id} className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden group border-l-8 border-red-600 relative">
                        {isAdmin && (
                          <Button 
                            onClick={() => router.push(`/dashboard/admin/warfare`)}
                            className="absolute top-6 right-6 h-9 w-9 bg-slate-100 rounded-full hover:bg-primary hover:text-white"
                            size="icon"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button>
                        )}
                        <CardContent className="p-8 space-y-4">
                          <div className="flex justify-between items-start">
                            <Badge className="bg-red-600 text-white font-black text-[8px] uppercase">{brief.classification}</Badge>
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{brief.createdAt?.toDate?.()?.toLocaleDateString()}</span>
                          </div>
                          <h5 className="text-xl font-black uppercase italic text-slate-900 pr-10"><AutoTranslate>{brief.title}</AutoTranslate></h5>
                          <div className="text-sm text-slate-600 leading-relaxed font-medium italic border-l-2 border-slate-100 pl-6">
                            <AutoTranslate>{brief.content}</AutoTranslate>
                          </div>
                          <div className="pt-4 flex items-center gap-2 text-[8px] font-black text-slate-400 uppercase">
                            <ShieldCheck className="h-3 w-3 text-emerald-500" /> Signal Verified By {brief.author}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-6">
                <div className="flex items-center gap-3 px-4">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Foundational Briefings</h4>
                </div>
                {sector.briefings.map((brief, idx) => (
                  <Card key={idx} className="rounded-[2.5rem] border-none shadow-sm bg-white overflow-hidden group hover:shadow-xl transition-all border border-slate-50">
                    <div className="p-8 md:p-10 flex flex-col md:flex-row gap-10">
                       <div className="flex-1 space-y-4">
                          <div className="flex items-center gap-4">
                             <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center text-white font-black text-[10px]", sector.color)}>0{idx + 1}</div>
                             <div className="flex flex-col">
                                <h4 className="text-xl font-black uppercase italic text-slate-900 leading-none">
                                  <AutoTranslate>{brief.title}</AutoTranslate>
                                </h4>
                                <span className={cn("text-[8px] font-black uppercase tracking-widest mt-1.5", brief.level === 'TOP_SECRET' ? 'text-red-500' : 'text-slate-400')}>CLASSIFICATION: {brief.level}</span>
                             </div>
                          </div>
                          <div className="text-base text-slate-600 font-medium leading-relaxed italic border-l-4 border-slate-100 pl-8">
                            "<AutoTranslate>{brief.content}</AutoTranslate>"
                          </div>
                       </div>
                       <div className="w-full md:w-48 flex flex-col justify-center gap-2">
                          <Button variant="outline" className="w-full h-10 rounded-xl text-[9px] font-black uppercase border-2">Review Briefing</Button>
                          <Button variant="ghost" className="w-full h-10 rounded-xl text-[8px] font-black uppercase text-slate-400">Request Clearance</Button>
                       </div>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="weaponry" className="animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {sector.weaponry.map((weapon, idx) => (
                  <Card key={idx} className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 space-y-8 relative overflow-hidden group hover:scale-[1.02] transition-all duration-500 border-t-2 border-white/5">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity"><Zap className="h-32 w-32" /></div>
                    <div className="space-y-4 relative z-10">
                      <div className="flex justify-between items-start">
                         <div className="space-y-1">
                            <Badge className={cn("text-white border-none font-black text-[8px] uppercase px-3 py-1 rounded-full", sector.color)}>{weapon.type}</Badge>
                            <h4 className="text-2xl font-black uppercase italic leading-none">
                              <AutoTranslate>{weapon.name}</AutoTranslate>
                            </h4>
                         </div>
                         <div className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-primary"><Swords className="h-6 w-6" /></div>
                      </div>
                      <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                         <span className="text-[7px] font-black text-slate-500 uppercase tracking-[0.4em] block mb-1.5">Activation Command</span>
                         <div className="text-xs font-black text-primary italic leading-none truncate">
                            <AutoTranslate>{weapon.scripture}</AutoTranslate>
                         </div>
                      </div>
                      <div className="text-sm text-slate-400 font-medium italic leading-relaxed">
                        "<AutoTranslate>{weapon.description}</AutoTranslate>"
                      </div>
                    </div>
                    <Button 
                      className="w-full h-12 bg-white text-black font-black uppercase text-[10px] rounded-2xl shadow-2xl relative z-10"
                      onClick={() => toast({ title: "Weapon Authorized", description: weapon.scripture })}
                    >
                      Authorize Tactical Use <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="simulation" className="animate-fade-in space-y-8">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {sector.specializedGear.map((gear, idx) => (
                    <Card key={idx} className="rounded-[2.5rem] border-none bg-white shadow-xl p-8 flex items-center gap-6 border border-slate-50 group hover:shadow-2xl transition-all">
                       <div className={cn("h-20 w-20 rounded-[2rem] flex items-center justify-center text-white shadow-xl shrink-0 group-hover:scale-110 transition-transform", sector.color)}>
                          <gear.icon className="h-10 w-10" />
                       </div>
                       <div className="space-y-1 flex-1 min-w-0">
                          <h5 className="text-xl font-black uppercase italic text-slate-900 truncate">
                            <AutoTranslate>{gear.name}</AutoTranslate>
                          </h5>
                          <div className="text-xs text-slate-500 font-medium italic leading-tight">
                            "<AutoTranslate>{gear.purpose}</AutoTranslate>"
                          </div>
                          <Badge variant="outline" className="text-[8px] font-black uppercase border-slate-100 text-slate-400 mt-2">Status: Operational</Badge>
                       </div>
                    </Card>
                  ))}
               </div>

               <Card className="rounded-[4rem] border-none bg-primary text-white p-12 md:p-20 relative overflow-hidden shadow-2xl group border-l-8 border-accent">
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                   <ShieldAlert className="h-96 w-96 text-accent" />
                 </div>
                 <div className="relative z-10 max-w-2xl space-y-10">
                   <div className="space-y-6">
                      <Badge className="bg-white/10 text-white border-none px-6 py-2 font-black text-[10px] uppercase tracking-[0.4em] rounded-full">Final Briefing</Badge>
                      <h4 className="text-4xl md:text-6xl font-black uppercase italic leading-[0.9] tracking-tighter">Mantle <br /> Synchronization</h4>
                      <p className="text-white/70 text-lg font-medium italic leading-relaxed border-l-4 border-accent/30 pl-8">
                        "Your specialized gear is linked directly to your spiritual frequency. Ensure your identity in Christ is secure before initiating mission paths."
                      </p>
                   </div>
                   <Button onClick={handleMantleAlignment} className="h-20 px-12 bg-white text-primary hover:bg-accent hover:text-white rounded-[2rem] font-black uppercase italic text-xs shadow-2xl transition-all hover:scale-105">
                     Initiate Sector Sync <ChevronRight className="ml-3 h-5 w-5" />
                   </Button>
                 </div>
               </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <Card className="rounded-[3rem] border-none bg-white shadow-xl p-10 space-y-10 border border-slate-50">
            <div className="space-y-1">
               <h3 className="text-2xl font-black uppercase italic text-slate-900 leading-none">Sector Stats</h3>
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Unit Telemetry Analysis</p>
            </div>
            
            <div className="space-y-8">
               <div className="space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase">
                     <span className="text-slate-500">Force Strength</span>
                     <span className="text-primary">{sector.specs.forceStrength}%</span>
                  </div>
                  <Progress value={sector.specs.forceStrength} className={cn("h-1.5", sector.color.replace('bg-', 'text-'))} />
               </div>
               <div className="space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase">
                     <span className="text-slate-500">Intel Accuracy</span>
                     <span className="text-primary">{sector.specs.intelAccuracy}%</span>
                  </div>
                  <Progress value={sector.specs.intelAccuracy} className={cn("h-1.5", sector.color.replace('bg-', 'text-'))} />
               </div>
               <div className="space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase">
                     <span className="text-slate-500">Armor Integrity</span>
                     <span className="text-primary">{sector.specs.armorIntegrity}%</span>
                  </div>
                  <Progress value={sector.specs.armorIntegrity} className={cn("h-1.5", sector.color.replace('bg-', 'text-'))} />
               </div>
            </div>

            <div className="pt-8 border-t border-slate-50 space-y-4">
               <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Link: AUTHORIZED</span>
               </div>
               <div className="flex items-center gap-3 opacity-30">
                  <div className="h-2 w-2 rounded-full bg-slate-300" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Simulation: OFF-LINE</span>
               </div>
            </div>
          </Card>

          <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 space-y-8 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 left-0 p-4 opacity-10"><ShieldCheck className="h-16 w-16 text-primary" /></div>
             <div className="space-y-4 relative z-10">
                <h4 className="text-xl font-black uppercase italic text-white leading-none">Command Alert</h4>
                <p className="text-xs text-slate-500 font-medium italic leading-relaxed">
                   "Sector Commander JT has authorized the deployment of the {sector.title} weaponry. All intercessory signals are to be synchronized at 05:00 Global Cycle."
                </p>
             </div>
             <Button variant="outline" className="w-full h-12 rounded-xl border-white/10 text-white font-black uppercase text-[9px] hover:bg-white/5">
                Confirm Instructions
             </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
