
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ArrowRight, 
  Users, 
  Loader2, 
  Globe, 
  Sparkles, 
  Target,
  Zap,
  Flame,
  BookOpen,
  Rocket,
  ShieldCheck,
  Crown,
  CheckCircle2,
  LayoutGrid,
  Heart,
  User,
  Sword,
  Home,
  Edit3,
  Settings
} from "lucide-react";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { collection, query, where, orderBy, doc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { useResolvedMedia } from "@/lib/media-vault";
import { SmartAvatar } from "@/components/smart-avatar";
import { BlockRenderer } from "@/app/p/[slug]/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StartupLoader } from "@/components/startup-loader";
import { useResponsive } from "@/hooks/use-responsive";

/**
 * Institutional Hero Banner
 * Optimized with High Priority for the fastest world-class load times.
 */
function HeroBannerSignal({ settings }: { settings: any }) {
  const resolvedUrl = useResolvedMedia(settings?.heroImageUrl);
  
  if (!resolvedUrl) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
      className="relative aspect-[2.3/1] w-full overflow-hidden shadow-2xl bg-[#020617]"
    >
      <Image 
        src={resolvedUrl} 
        alt="Institutional Banner"
        fill
        className="object-cover opacity-80"
        priority 
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-transparent opacity-40" />
    </motion.div>
  );
}

const DEFAULT_FOUNDERS = [
  {
    id: "founder-1",
    name: "Apostle Joseph Tryson",
    role: "Founder & Global Visionary",
    bio: "A dedicated servant of the Lord with a mission to help people discover their true purpose. Apostle Joseph provides leadership and spiritual guidance to our global network of church hubs.",
    photo: "https://picsum.photos/seed/josephtryson/400/400",
    tag: "Mantle: Visionary"
  },
  {
    id: "founder-2",
    name: "Prophetess Norah Tryson",
    role: "Co-Founder & Leading Prophetess",
    bio: "A pillar of faith for our church community. Prophetess Norah focuses on spiritual growth, helping individuals and families align their lives with God's purpose while providing prophetic insight.",
    photo: "https://picsum.photos/seed/norahtryson/400/400",
    tag: "Mantle: Prophetic"
  }
];

const CORE_VALUES = [
  { title: "Identity", desc: "Knowing who you are in Christ Jesus.", icon: User },
  { title: "Integrity", desc: "Living with unshakeable righteousness.", icon: ShieldCheck },
  { title: "Impact", desc: "Dominating your assigned territory.", icon: Zap },
  { title: "Inheritance", desc: "Securing generational spiritual wealth.", icon: Crown }
];

const DAILY_PROGRAMS = [
  { time: "05:00 AM", title: "Morning Prayer", type: "PRAYER", icon: Flame, description: "Start your day with community prayer." },
  { time: "08:00 AM", title: "Daily Lesson", type: "TRAINING", icon: BookOpen, description: "Bible Academy teachings and resources." },
  { time: "12:00 PM", title: "Noon Prayer", type: "VISION", icon: Zap, description: "Mid-day prayer and reflection." },
  { time: "07:00 PM", title: "Hub Gathering", type: "HUB", icon: Home, description: "Local hub meetings and family support." }
];

const WEEKLY_PROGRAMS = [
  { day: "Monday", title: "Leadership Meeting", focus: "Strategy", icon: Target },
  { day: "Wednesday", title: "Mid-Week Service", focus: "Teaching", icon: Zap },
  { day: "Friday", title: "Prayer Night", focus: "Prayer", icon: Sword },
  { day: "Sunday", title: "Main Service", focus: "Community", icon: Globe }
];

export default function LandingPage() {
  const { user, isLoading: authLoading } = useUser();
  const { language } = useTranslation();
  const firestore = useFirestore();
  const router = useRouter();
  const { isDesktop, isTablet } = useResponsive();
  
  const [isInitializing, setIsInitializing] = useState(true);

  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);
  const logoUrl = useResolvedMedia(landingSettings?.logoImageUrl);

  const homePageRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "pages", "landing") : null, 
    [firestore]
  );
  const { data: homePage, isLoading: pageLoading } = useDoc(homePageRef);

  const leadersQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "profiles"), where("roleId", "in", ["High Command", "Coordinator", "Secretary", "Treasurer"])) : null,
    [firestore]
  );
  const { data: allLeaders } = useCollection(leadersQuery);

  const currentUserProfileRef = useMemoFirebase(() => 
    (user && firestore) ? doc(firestore, "profiles", user.uid) : null,
    [firestore, user]
  );
  const { data: currentUserProfile } = useDoc(currentUserProfileRef);

  useEffect(() => {
    // Calibrated 5-second initialization cycle
    const timer = setTimeout(() => setIsInitializing(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const motto = language === 'ny' ? 'Lumikizani. Kukula. Atsogolere. Pamodzi.' : 'Connect. Grow. Lead. Together.';

  const joseph = allLeaders?.find(l => l.fullName?.toLowerCase().includes("joseph"));
  const norah = allLeaders?.find(l => l.fullName?.toLowerCase().includes("norah"));

  const foundersToDisplay = [
    { 
      ...DEFAULT_FOUNDERS[0], 
      name: joseph?.fullName || DEFAULT_FOUNDERS[0].name, 
      photo: joseph?.photoURL || DEFAULT_FOUNDERS[0].photo,
      bio: joseph?.spiritualInfo || DEFAULT_FOUNDERS[0].bio,
      image: landingSettings?.founder1ImageUrl || joseph?.photoURL || DEFAULT_FOUNDERS[0].photo
    },
    { 
      ...DEFAULT_FOUNDERS[1], 
      name: norah?.fullName || DEFAULT_FOUNDERS[1].name, 
      photo: norah?.photoURL || DEFAULT_FOUNDERS[1].photo,
      bio: norah?.spiritualInfo || DEFAULT_FOUNDERS[1].bio,
      image: landingSettings?.founder2ImageUrl || norah?.photoURL || DEFAULT_FOUNDERS[1].photo
    }
  ];

  const isAdmin = currentUserProfile?.roleId === "High Command" || currentUserProfile?.roleId === "Admin";

  return (
    <AnimatePresence mode="wait">
      {isInitializing || pageLoading ? (
        <StartupLoader key="loader" />
      ) : (
        <motion.div 
          key="content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className={cn(
            "min-h-screen bg-[#020617] flex flex-col font-body selection:bg-primary/20 text-white overflow-x-hidden",
            (isDesktop || isTablet) && "lite-mode"
          )}
        >
          <nav className="fixed top-0 left-0 right-0 z-[100] bg-white/80 backdrop-blur-xl border-b border-slate-100 h-16 md:h-24 flex items-center">
            <div className="max-w-7xl mx-auto w-full px-6 md:px-12 flex items-center justify-between gap-4">
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-4 shrink-0">
                <div className="flex items-center justify-center h-10 w-10 md:h-16 md:w-16 shrink-0">
                  {logoUrl ? (
                    <img src={logoUrl} className="h-full w-auto object-contain" alt="Logo" />
                  ) : (
                    <Users className="h-6 w-6 text-primary" />
                  )}
                </div>
                <div className="flex flex-col leading-none">
                  <span className="font-headline text-lg md:text-2xl italic tracking-tighter text-slate-900 uppercase">Family Hubs</span>
                  <span className="text-[7px] md:text-[9px] font-black tracking-widest text-accent uppercase mt-1">Official App</span>
                </div>
              </motion.div>
              
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-4 md:gap-10">
                <Link href="/support" className="hidden lg:block text-[10px] font-black uppercase text-slate-400 hover:text-primary tracking-[0.3em] transition-all">Support</Link>
                <Button asChild className="h-11 md:h-14 px-6 md:px-10 bg-[#0b0e14] text-white hover:bg-black rounded-full font-black uppercase italic text-[10px] md:text-xs shadow-2xl transition-all hover:scale-105 active:scale-95">
                  {authLoading ? <Loader2 className="h-4 w-4 animate-spin text-accent" /> : <Link href={user ? "/dashboard" : "/login"}>Connect Now</Link>}
                </Button>
              </motion.div>
            </div>
          </nav>

          <main className="flex-1 pt-16 md:pt-24">
            {homePage && homePage.blocks && homePage.blocks.length > 0 ? (
              <div className="max-w-5xl mx-auto px-6 py-12 md:py-20 space-y-20">
                {homePage.blocks.map((block: any) => (
                  <BlockRenderer key={block.id} block={block} pageTitle={homePage.title} />
                ))}
              </div>
            ) : (
              <>
                <section className="w-full bg-[#020617]">
                  <HeroBannerSignal settings={landingSettings} />
                </section>

                <section className="relative flex flex-col items-center px-6 text-center overflow-hidden bg-[#020617] pt-12 md:pt-20 pb-20">
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(250,204,21,0.12)_0%,transparent_60%)] aura-glow" />
                  </div>

                  <div className="max-w-7xl mx-auto space-y-12 md:space-y-20 relative z-10">
                    <div className="space-y-10 md:space-y-12">
                      <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center">
                        <Badge className="bg-accent/10 text-accent border border-accent/30 px-8 py-2.5 font-black text-[9px] md:text-xs uppercase tracking-[0.5em] rounded-full shadow-[0_0_30px_rgba(250,204,21,0.1)]">
                          Growing In Faith Global Church
                        </Badge>
                      </motion.div>

                      <div className="flex flex-col items-center">
                        <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[8rem] xl:text-[9rem] font-headline font-black uppercase tracking-tighter text-white leading-none">Transforming</h1>
                        <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[8rem] xl:text-[10rem] font-headline font-black italic uppercase tracking-tighter text-accent leading-none -mt-2 md:-mt-4 drop-shadow-[0_0_50px_rgba(250,204,21,0.3)]">Non Extinct</h1>
                        <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[7rem] xl:text-[8rem] font-headline font-black uppercase tracking-tighter text-white/90 leading-none -mt-1 md:-mt-2">Into Existence</h1>
                      </div>

                      <p className="text-slate-400 text-base md:text-2xl max-w-3xl mx-auto leading-relaxed font-medium italic px-6">
                        <AutoTranslate>"Restoring life and purpose to every community through the manifestation of Kingdom realities."</AutoTranslate>
                      </p>
                    </div>

                    <Button asChild className="h-16 md:h-24 bg-white text-primary hover:bg-accent hover:text-white rounded-[2.5rem] font-black uppercase italic shadow-[0_20px_60px_rgba(255,255,255,0.1)] transition-all hover:scale-105 active:scale-95 group border-none">
                      <Link href="/login" className="flex items-center justify-center gap-6 px-4">
                        <span className="text-sm md:text-lg">Join Our Global Community</span>
                        <ArrowRight className="h-6 w-6 md:h-8 md:w-8 transition-transform group-hover:translate-x-2 shrink-0 text-accent" />
                      </Link>
                    </Button>
                  </div>
                </section>

                <div className="bg-white text-slate-900">
                  <section className="max-w-7xl mx-auto px-6 py-24 md:py-32 space-y-20">
                    <div className="flex items-center gap-3 px-2">
                      <Crown className="h-8 w-8 text-primary" />
                      <h3 className="text-3xl md:text-5xl font-black uppercase italic text-slate-900 tracking-tighter">Our Founders</h3>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                      {foundersToDisplay.map((founder, idx) => (
                        <Card key={founder.name} className="rounded-[3.5rem] border-none bg-[#0b0e14] text-white shadow-2xl overflow-hidden group border-t-4 border-accent relative h-full">
                          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
                            <ShieldCheck className="h-48 w-48 text-accent" />
                          </div>
                          <CardContent className="p-8 md:p-16 space-y-10 relative z-10">
                            <div className="flex flex-col md:flex-row items-center gap-10 text-center md:text-left">
                              <div className="relative shrink-0 flex flex-col items-center">
                                <SmartAvatar src={founder.image} fallback={founder.name[0]} className="h-32 w-32 md:h-48 md:w-48 rounded-[2.5rem] border-4 border-accent/20 shadow-2xl ring-4 ring-white/5" />
                                <div className="-mt-5 bg-white text-slate-900 border border-slate-100 px-5 py-2 rounded-full shadow-xl z-20 flex items-center gap-2">
                                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                                  <span className="text-[9px] font-black uppercase tracking-widest">Authorized</span>
                                </div>
                              </div>
                              <div className="space-y-3 min-w-0 flex-1">
                                <div className="space-y-1">
                                  <span className="text-[10px] font-black uppercase text-accent tracking-[0.4em]">{idx === 0 ? 'Founder' : 'Co-Founder'}</span>
                                  <div className="flex items-center justify-center md:justify-start gap-2">
                                    <h4 className="text-2xl md:text-4xl font-black uppercase italic leading-none truncate">{founder.name}</h4>
                                    <div className="h-5 w-5 bg-blue-500 rounded-full flex items-center justify-center shadow-sm">
                                      <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                                    </div>
                                  </div>
                                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{founder.role}</p>
                                </div>
                              </div>
                            </div>
                            
                            <div className="text-base md:text-xl font-medium text-slate-300 leading-relaxed italic border-l-4 border-accent/20 pl-8">
                              <AutoTranslate>{`"${founder.bio}"`}</AutoTranslate>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </section>

                  <section className="bg-slate-50/50 py-24 md:py-32">
                    <div className="max-w-7xl mx-auto px-6 space-y-16">
                      <div className="text-center space-y-4">
                        <div className="flex items-center justify-center gap-3">
                          <Sparkles className="h-6 w-6 text-primary" />
                          <h3 className="text-3xl md:text-5xl font-black uppercase italic text-slate-900 tracking-tighter">Core Values</h3>
                        </div>
                        <p className="text-slate-500 text-sm md:text-base font-medium italic max-w-2xl mx-auto">
                          "The foundational signals that stabilize our grid and direct our community."
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {CORE_VALUES.map((val) => (
                          <Card key={val.title} className="rounded-[3rem] border-none bg-white shadow-xl p-10 border border-slate-100 group hover:shadow-2xl transition-all hover:scale-105">
                            <div className="space-y-6">
                              <div className="h-16 w-16 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                                <val.icon className="h-8 w-8" />
                              </div>
                              <div>
                                <h4 className="text-2xl font-black uppercase italic leading-none mb-3"><AutoTranslate>{val.title}</AutoTranslate></h4>
                                <p className="text-sm text-slate-500 font-medium italic">"<AutoTranslate>{val.desc}</AutoTranslate>"</p>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  </section>

                  <section className="max-w-7xl mx-auto px-6 py-24 md:py-32 space-y-16">
                    <div className="flex items-center gap-3 px-2">
                      <LayoutGrid className="h-8 w-8 text-primary" />
                      <h3 className="text-3xl md:text-5xl font-black uppercase italic text-slate-900 tracking-tighter">Grid Schedule</h3>
                    </div>

                    <Tabs defaultValue="daily" className="w-full">
                      <TabsList className="bg-slate-100 p-1.5 rounded-[2.5rem] h-20 w-full max-w-xl mx-auto flex mb-16 shadow-inner">
                        <TabsTrigger value="daily" className="flex-1 rounded-[1.8rem] font-black uppercase italic text-[11px] tracking-widest">Daily Sync</TabsTrigger>
                        <TabsTrigger value="weekly" className="flex-1 rounded-[1.8rem] font-black uppercase italic text-[11px] tracking-widest">Weekly Gathering</TabsTrigger>
                      </TabsList>

                      <TabsContent value="daily" className="animate-fade-in">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          {DAILY_PROGRAMS.map((prog) => (
                            <Card key={prog.time} className="rounded-[3rem] border-none bg-white shadow-xl p-8 border border-slate-50 group hover:border-primary/20 transition-all">
                              <div className="flex items-center gap-8">
                                <div className="h-20 w-20 rounded-[1.8rem] bg-slate-50 flex items-center justify-center text-primary shrink-0 group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                                  <prog.icon className="h-10 w-10" />
                                </div>
                                <div className="space-y-2 flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-black uppercase text-accent tracking-[0.3em]">{prog.time}</span>
                                    <Badge variant="ghost" className="p-0 h-auto text-[8px] font-black uppercase text-slate-400">{prog.type}</Badge>
                                  </div>
                                  <h4 className="text-2xl font-black uppercase italic leading-none"><AutoTranslate>{prog.title}</AutoTranslate></h4>
                                  <p className="text-sm text-slate-500 font-medium italic truncate">"<AutoTranslate>{prog.description}</AutoTranslate>"</p>
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </TabsContent>

                      <TabsContent value="weekly" className="animate-fade-in">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                          {WEEKLY_PROGRAMS.map((prog) => (
                            <Card key={prog.day} className="rounded-[3rem] border-none bg-[#0b0e14] text-white shadow-2xl p-10 group hover:scale-[1.05] transition-all border-t-2 border-primary/20">
                              <div className="space-y-8">
                                <div className="flex justify-between items-start">
                                  <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center text-primary shadow-inner">
                                    <prog.icon className="h-6 w-6" />
                                  </div>
                                  <Badge className="bg-primary text-white border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-full">{prog.day}</Badge>
                                </div>
                                <div className="space-y-2">
                                  <h4 className="text-xl font-black uppercase italic leading-tight"><AutoTranslate>{prog.title}</AutoTranslate></h4>
                                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Focus: {prog.focus}</p>
                                </div>
                                <Button variant="ghost" className="p-0 h-auto text-primary font-black uppercase text-[10px] tracking-[0.3em] group-hover:translate-x-2 transition-transform">
                                  VIEW BRIEFING <ArrowRight className="h-4 w-4 ml-2" />
                                </Button>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </TabsContent>
                    </Tabs>
                  </section>
                </div>
              </>
            )}
          </main>

          <footer className="bg-[#0b0e14] text-white py-32 px-8 mt-auto relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-accent/20 to-transparent" />
            <div className="max-w-7xl mx-auto space-y-24 relative z-10">
              <div className="flex flex-col lg:flex-row justify-between items-start gap-20">
                <div className="flex items-center gap-6">
                  <div className="flex items-center justify-center overflow-hidden h-16 w-16 md:h-24 md:w-24 shrink-0">
                    {logoUrl ? (
                      <img src={logoUrl} className="h-full w-auto object-contain" alt="Logo" />
                    ) : (
                      <Users className="h-10 w-10 text-primary" />
                    )}
                  </div>
                  <div className="flex flex-col leading-none">
                    <span className="font-headline text-3xl md:text-5xl tracking-tighter text-white uppercase italic">Family Hubs</span>
                    <span className="text-[10px] md:text-xs font-black tracking-[0.5em] uppercase text-accent mt-3 italic">{motto}</span>
                  </div>
                </div>
              </div>
              <div className="pt-16 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-10 text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.6em] text-slate-700">Growing In Faith Global Church © 2026</p>
              </div>
            </div>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
