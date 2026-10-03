"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  CheckCircle2
} from "lucide-react";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { doc, collection, query, orderBy } from "firebase/firestore";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { AutoTranslate } from "@/components/auto-translate";
import { useTranslation } from "@/context/LanguageContext";
import { useResolvedMedia } from "@/lib/media-vault";
import { SmartAvatar } from "@/components/smart-avatar";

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
        priority // CRITICAL: Signal Priority for instant visual establishment
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-transparent opacity-40" />
    </motion.div>
  );
}

export default function LandingPage() {
  const { user, isLoading } = useUser();
  const { language } = useTranslation();
  const firestore = useFirestore();

  const settingsRef = useMemoFirebase(() => doc(firestore, "settings", "landing"), [firestore]);
  const { data: landingSettings } = useDoc(settingsRef);

  const leadersQuery = useMemoFirebase(() => 
    query(collection(firestore, "leadership_registry"), orderBy("createdAt", "asc")),
    [firestore]
  );
  const { data: executiveRoster } = useCollection(leadersQuery);

  const motto = language === 'ny' ? 'Lumikizani. Kukula. Atsogolere. Pamodzi.' : 'Connect. Grow. Lead. Together.';

  return (
    <div className="min-h-screen bg-white flex flex-col font-body selection:bg-accent/20 text-slate-900 overflow-x-hidden">
      <nav className="fixed top-0 left-0 right-0 z-[100] bg-white/80 backdrop-blur-xl border-b border-slate-100 h-16 md:h-24 flex items-center">
        <div className="max-w-7xl mx-auto w-full px-6 md:px-12 flex items-center justify-between gap-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4 shrink-0"
          >
            <div className="bg-primary p-2.5 rounded-2xl shadow-xl shadow-primary/20">
              <Users className="h-5 w-5 md:h-6 md:w-6 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-headline text-lg md:text-2xl italic tracking-tighter text-slate-900 uppercase">Family Hubs</span>
              <span className="text-[7px] md:text-[9px] font-black tracking-widest text-accent uppercase mt-1">Sovereign Grid</span>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4 md:gap-10"
          >
            <Link href="/support" className="hidden lg:block text-[10px] font-black uppercase text-slate-400 hover:text-primary tracking-[0.3em] transition-all">Support</Link>
            <Button asChild className="h-11 md:h-14 px-6 md:px-10 bg-primary text-white hover:bg-accent hover:text-white rounded-full font-black uppercase italic text-[10px] md:text-xs shadow-2xl transition-all hover:scale-105 active:scale-95">
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : user ? (
                <Link href="/dashboard">Enter Terminal</Link>
              ) : (
                <Link href="/login">Connect Now</Link>
              )}
            </Button>
          </motion.div>
        </div>
      </nav>

      <main className="flex-1 pt-16 md:pt-24">
        <section className="w-full bg-[#020617]">
          <HeroBannerSignal settings={landingSettings} />
        </section>

        <section className="relative flex flex-col items-center px-6 text-center overflow-hidden bg-[#020617] pt-12 md:pt-20 pb-20">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(250,204,21,0.12)_0%,transparent_60%)] aura-glow" />
            <svg className="w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid-landing-v2" width="60" height="60" patternUnits="userSpaceOnUse">
                  <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid-landing-v2)" />
            </svg>
          </div>

          <div className="max-w-7xl mx-auto space-y-12 md:space-y-20 relative z-10">
            <div className="space-y-10 md:space-y-12">
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                className="flex justify-center"
              >
                <Badge className="bg-accent/10 text-accent border border-accent/30 px-8 py-2.5 font-black text-[9px] md:text-xs uppercase tracking-[0.5em] rounded-full shadow-[0_0_30px_rgba(250,204,21,0.1)]">
                  Growing In Faith Global Church
                </Badge>
              </motion.div>

              <div className="flex flex-col items-center">
                <motion.h1 
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 1 }}
                  className="text-5xl sm:text-7xl md:text-8xl lg:text-[8rem] xl:text-[9rem] font-headline font-black uppercase tracking-tighter text-white leading-none"
                >
                  Transforming
                </motion.h1>
                <motion.h1 
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 1 }}
                  className="text-5xl sm:text-7xl md:text-8xl lg:text-[8rem] xl:text-[10rem] font-headline font-black italic uppercase tracking-tighter text-accent leading-none -mt-2 md:-mt-4 drop-shadow-[0_0_50px_rgba(250,204,21,0.3)]"
                >
                  Non Extinct
                </motion.h1>
                <motion.h1 
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 1 }}
                  className="text-4xl sm:text-6xl md:text-7xl lg:text-[7rem] xl:text-[8rem] font-headline font-black uppercase tracking-tighter text-white/90 leading-none -mt-1 md:-mt-2"
                >
                  Into Existence
                </motion.h1>
              </div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 1.2 }}
                className="space-y-8"
              >
                <p className="text-slate-400 text-base md:text-2xl max-w-3xl mx-auto leading-relaxed font-medium italic px-6">
                  <AutoTranslate>"Restoring life and purpose to every community through the manifestation of Kingdom realities."</AutoTranslate>
                </p>
                <div className="flex flex-col items-center gap-4">
                   <div className="flex items-center justify-center gap-3">
                      <div className="h-px w-8 md:w-12 bg-accent/30" />
                      <span className="text-accent font-black uppercase tracking-[0.4em] text-[8px] md:text-xs italic">{motto}</span>
                      <div className="h-px w-8 md:w-12 bg-accent/30" />
                   </div>
                </div>
              </motion.div>
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.6, duration: 0.8 }}
              className="flex flex-col items-center justify-center gap-8 w-full max-w-xl mx-auto px-6"
            >
              <Button asChild size="xl" className="w-full h-16 md:h-24 bg-white text-primary hover:bg-accent hover:text-white rounded-[2.5rem] font-black uppercase italic shadow-[0_20px_60px_rgba(255,255,255,0.1)] transition-all hover:scale-105 active:scale-95 group border-none">
                <Link href="/login" className="flex items-center justify-center gap-6 px-4">
                  <span className="text-sm md:text-lg">Join Our Global Community</span>
                  <ArrowRight className="h-6 w-6 md:h-8 md:w-8 transition-transform group-hover:translate-x-2 shrink-0 text-accent" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </section>

        <section className="py-40 px-6 md:px-12 max-w-7xl mx-auto space-y-40">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { label: "Our Vision", title: "Transforming Non Extinct", desc: "Manifesting the realities of God's Kingdom in every territory, restoring life and purpose where hope has grown faint.", icon: Globe, color: "bg-[#0b0e14] border-t-accent" },
              { label: "Our Purpose", title: "Identity & Purpose", desc: "To help believers discover who and what they are in Christ Jesus, and to help people find their God-given assignment.", icon: Sparkles, color: "bg-primary border-t-accent" },
              { label: "The Goal", title: "Raising Leaders", desc: "Raising a force that will lead and influence the earth with Kingdom principles, lifestyle, and culture.", icon: Target, color: "bg-white text-slate-900 border-t-accent ring-1 ring-slate-100" }
            ].map((card, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2, duration: 0.8 }}
              >
                <Card className={cn("rounded-[4rem] border-none text-white p-12 space-y-8 shadow-2xl relative overflow-hidden h-full flex flex-col group hover:scale-[1.03] transition-all border-t-8", card.color)}>
                  <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity"><card.icon className="h-32 w-32" /></div>
                  <Badge className="bg-white/10 text-accent border-none px-6 py-2 font-black text-[10px] uppercase tracking-widest rounded-full w-fit">{card.label}</Badge>
                  <h3 className="text-2xl md:text-3xl font-black uppercase italic leading-tight tracking-tight">{card.title}</h3>
                  <p className="text-slate-400 text-base font-medium italic leading-relaxed flex-1">"{card.desc}"</p>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div className="space-y-12">
              <div className="space-y-6">
                <Badge className="bg-primary/5 text-primary border-none px-8 py-2.5 font-black text-[11px] uppercase tracking-[0.4em] rounded-full">Our Institutional Mandate</Badge>
                <h2 className="text-5xl md:text-7xl font-black uppercase italic leading-none tracking-tighter">Community <br /> <span className="text-primary">Engagement</span></h2>
              </div>
              
              <div className="space-y-12">
                {[
                  { title: "Save", desc: "Helping people find hope and purpose through faith in Christ Jesus.", icon: Flame },
                  { title: "Equip", desc: "Training and empowering members through Bible Institute courses.", icon: BookOpen },
                  { title: "Deploy", desc: "Supporting members as they fulfill their God-given assignments.", icon: Rocket }
                ].map((item, idx) => (
                  <motion.div 
                    key={item.title} 
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.2 }}
                    className="flex gap-10 items-start group"
                  >
                    <div className="h-20 w-20 rounded-[2rem] bg-slate-50 border border-slate-100 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-xl shrink-0 font-black text-2xl italic">
                      0{idx + 1}
                    </div>
                    <div className="space-y-3">
                      <h4 className="text-2xl md:text-3xl font-black uppercase italic text-slate-900 leading-none">{item.title}</h4>
                      <p className="text-base text-slate-500 font-medium italic leading-relaxed max-w-md">"{item.desc}"</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="relative rounded-[5rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.2)] h-[600px] md:h-[800px] border-[12px] border-slate-50"
            >
              <img 
                src="https://picsum.photos/seed/deploy22/800/1200" 
                className="w-full h-full object-cover grayscale opacity-20" 
                alt="Mission" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-[#020617]/40 to-transparent" />
              <div className="absolute bottom-16 left-12 right-12 space-y-6">
                <Badge className="bg-accent text-white border-none px-6 py-2 font-black text-[10px] uppercase tracking-widest rounded-full">Global Command</Badge>
                <h4 className="text-4xl md:text-6xl font-black text-white uppercase italic leading-none tracking-tight">Establishing Territories</h4>
                <p className="text-white/60 text-lg italic leading-relaxed font-medium">"Raising a dedicated team to lead and influence the earth with Kingdom principles and culture."</p>
              </div>
            </motion.div>
          </div>

          {/* FOUNDATIONAL LEADERSHIP SECTION */}
          <section className="space-y-32 pt-20">
            <div className="text-center space-y-4">
              <Badge className="bg-primary/5 text-primary border-none px-8 py-2.5 font-black text-[11px] uppercase tracking-[0.4em] rounded-full">Primary Signal</Badge>
              <h2 className="text-5xl md:text-8xl font-black uppercase italic leading-none tracking-tighter text-slate-900">Foundational <br /> <span className="text-primary">Leadership</span></h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20">
              {[
                { 
                  name: "Apostle Joseph Tryson", 
                  role: "Founder & Global Visionary", 
                  image: landingSettings?.founder1ImageUrl, 
                  tag: "Mantle: Visionary"
                },
                { 
                  name: "Prophetess Norah Tryson", 
                  role: "Co-Founder & Leading Prophetess", 
                  image: landingSettings?.founder2ImageUrl, 
                  tag: "Mantle: Prophetic"
                }
              ].map((founder, i) => (
                <motion.div
                  key={founder.name}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.3, duration: 0.8 }}
                  className="flex flex-col items-center text-center space-y-8 group"
                >
                  <div className="relative">
                    <div className="absolute inset-[-20px] bg-primary/5 rounded-[4rem] group-hover:bg-primary/10 transition-colors duration-700" />
                    <div className="h-[300px] w-[300px] md:h-[450px] md:w-[450px] rounded-[3.5rem] md:rounded-[5rem] overflow-hidden border-8 border-white shadow-2xl relative z-10 transition-transform duration-700 group-hover:scale-105 group-hover:-rotate-2">
                       <SmartAvatar 
                        src={founder.image} 
                        fallback={founder.name[0]} 
                        className="w-full h-full object-cover" 
                       />
                       <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                    </div>
                    <div className="absolute -bottom-4 -right-4 h-16 w-16 bg-accent rounded-3xl flex items-center justify-center text-white shadow-xl z-20 animate-bounce transition-transform group-hover:scale-110">
                       <Crown className="h-8 w-8" />
                    </div>
                  </div>
                  
                  <div className="space-y-3 relative z-10">
                    <div className="flex items-center justify-center gap-2">
                      <Badge className="bg-primary text-white border-none px-4 py-1 font-black text-[8px] uppercase tracking-widest rounded-full">{founder.tag}</Badge>
                    </div>
                    <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none text-slate-900 group-hover:text-primary transition-colors">{founder.name}</h3>
                    <p className="text-slate-500 font-bold uppercase text-[10px] md:text-xs tracking-[0.2em]">{founder.role}</p>
                    <div className="flex items-center justify-center gap-3 pt-2">
                       <CheckCircle2 className="h-4 w-4 text-blue-500" />
                       <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Verified 2026 Mandate</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* EXECUTIVE LEADERSHIP ROSTER */}
            {executiveRoster && executiveRoster.length > 0 && (
              <div className="space-y-20">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="h-px w-24 bg-primary/20" />
                  <h3 className="text-3xl md:text-5xl font-black uppercase italic text-slate-900">Executive Leadership</h3>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.4em]">The Grid Oversight Team</p>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 md:gap-12">
                   {executiveRoster.map((leader, lIdx) => (
                     <motion.div 
                        key={leader.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: lIdx * 0.1 }}
                        className="flex flex-col items-center text-center gap-6 group"
                     >
                        <div className="relative">
                           <div className="absolute inset-0 bg-primary/5 rounded-[2.5rem] blur-2xl group-hover:bg-primary/20 transition-all" />
                           <SmartAvatar 
                            src={leader.photoURL} 
                            fallback={leader.name[0]} 
                            className="h-24 w-24 md:h-32 md:w-32 rounded-[2.5rem] border-4 border-white shadow-xl relative z-10 transition-transform group-hover:scale-105" 
                           />
                           <div className="absolute -bottom-2 -right-2 h-8 w-8 bg-[#0b0e14] rounded-xl flex items-center justify-center border-2 border-white shadow-lg z-20">
                              <ShieldCheck className="h-4 w-4 text-primary" />
                           </div>
                        </div>
                        <div className="space-y-1 relative z-10">
                           <h4 className="text-sm md:text-lg font-black uppercase italic text-slate-900 truncate max-w-[150px]"><AutoTranslate>{leader.name}</AutoTranslate></h4>
                           <Badge variant="ghost" className="p-0 h-auto text-[7px] md:text-[8px] font-black text-primary uppercase tracking-[0.2em]">
                              <AutoTranslate>{leader.position}</AutoTranslate>
                           </Badge>
                        </div>
                     </motion.div>
                   ))}
                </div>
              </div>
            )}
          </section>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
          >
            <Card className="relative rounded-[5rem] overflow-hidden bg-primary text-white border-none p-16 md:p-32 shadow-2xl group text-center border-l-[16px] border-accent">
              <div className="absolute inset-0 opacity-10 pointer-events-none">
                <Zap className="h-[700px] w-[700px] absolute -top-40 -right-40 rotate-12" />
              </div>
              
              <div className="relative z-10 max-w-4xl mx-auto space-y-16">
                <div className="space-y-8">
                  <div className="flex items-center justify-center gap-4 text-accent font-black uppercase tracking-[0.6em] text-xs">
                    <ShieldCheck className="h-6 w-6" />
                    Strategic Expansion
                  </div>
                  <h2 className="text-5xl md:text-8xl font-black uppercase italic text-white tracking-tighter leading-[0.85]">
                    Align with <br /> a Local Hub
                  </h2>
                  <p className="text-white/60 text-lg md:text-2xl max-w-2xl mx-auto italic leading-relaxed font-medium">
                    "Connect with the network leading and influencing the earth with Kingdom principles, lifestyle, and culture."
                  </p>
                </div>

                <Button asChild size="xl" className="h-20 px-20 bg-white text-primary hover:bg-accent hover:text-white rounded-[2.5rem] font-black uppercase italic shadow-[0_20px_60px_rgba(255,255,255,0.1)] transition-all hover:scale-105 active:scale-95 border-none">
                  <Link href="/login">Get Started Now</Link>
                </Button>
              </div>
            </Card>
          </motion.div>
        </section>
      </main>

      <footer className="bg-[#0b0e14] text-white py-32 px-8 mt-auto relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-accent/20 to-transparent" />
        <div className="max-w-7xl mx-auto space-y-24 relative z-10">
          <div className="flex flex-col lg:flex-row justify-between items-start gap-20">
            <div className="flex items-center gap-6">
              <div className="bg-accent p-5 rounded-3xl shadow-2xl shadow-accent/10">
                <Users className="h-10 w-10 text-primary" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-headline text-3xl md:text-5xl tracking-tighter text-white uppercase italic">Family Hubs</span>
                <span className="text-[10px] md:text-xs font-black tracking-[0.5em] uppercase text-accent mt-3 italic">{motto}</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-16 w-full lg:w-auto">
              <div className="space-y-8">
                <h5 className="text-xs font-black uppercase tracking-[0.4em] text-slate-500">Navigation</h5>
                <div className="flex flex-col gap-5">
                  <Link href="/login" className="text-xs font-black uppercase text-slate-400 hover:text-white tracking-widest transition-all">Connect</Link>
                  <Link href="/support" className="text-xs font-black uppercase text-slate-400 hover:text-white tracking-widest transition-all">Support</Link>
                </div>
              </div>
              <div className="space-y-8">
                <h5 className="text-xs font-black uppercase tracking-[0.4em] text-slate-500">Legal Signals</h5>
                <div className="flex flex-col gap-5">
                  <Link href="/privacy" className="text-xs font-black uppercase text-slate-400 hover:text-white tracking-widest transition-all">Privacy Policy</Link>
                  <Link href="/terms" className="text-xs font-black uppercase text-slate-400 hover:text-white tracking-widest transition-all">Terms of Use</Link>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-16 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-10">
            <div className="flex items-center gap-5">
              <Flame className="h-6 w-6 text-primary" />
              <p className="text-[10px] font-black uppercase tracking-[0.6em] text-slate-700">Growing In Faith Global Church © 2026</p>
            </div>
            <div className="flex items-center gap-6 flex-wrap justify-center">
              <Badge variant="outline" className="border-white/10 text-slate-600 font-black text-[10px] uppercase tracking-[0.4em] px-8 py-3 rounded-full">Global Headquarters</Badge>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
