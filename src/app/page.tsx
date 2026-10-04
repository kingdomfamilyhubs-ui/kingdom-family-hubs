
"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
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
import { BlockRenderer } from "@/app/p/[slug]/page";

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
  const { user, isLoading: authLoading } = useUser();
  const { language } = useTranslation();
  const firestore = useFirestore();

  const landingSettingsRef = useMemoFirebase(() => doc(firestore, "settings", "landing"), [firestore]);
  const { data: landingSettings } = useDoc(landingSettingsRef);

  // PRIMARY HOME ARCHITECTURE HANDSHAKE
  const homePageRef = useMemoFirebase(() => doc(firestore, "pages", "landing"), [firestore]);
  const { data: homePage, isLoading: pageLoading } = useDoc(homePageRef);

  const motto = language === 'ny' ? 'Lumikizani. Kukula. Atsogolere. Pamodzi.' : 'Connect. Grow. Lead. Together.';

  if (pageLoading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#020617]">
      <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
    </div>
  );

  return (
    <div className="min-h-screen bg-white flex flex-col font-body selection:bg-accent/20 text-slate-900 overflow-x-hidden">
      <nav className="fixed top-0 left-0 right-0 z-[100] bg-white/80 backdrop-blur-xl border-b border-slate-100 h-16 md:h-24 flex items-center">
        <div className="max-w-7xl mx-auto w-full px-6 md:px-12 flex items-center justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-4 shrink-0">
            <div className="bg-primary p-2.5 rounded-2xl shadow-xl shadow-primary/20"><Users className="h-5 w-5 md:h-6 md:w-6 text-white" /></div>
            <div className="flex flex-col leading-none">
              <span className="font-headline text-lg md:text-2xl italic tracking-tighter text-slate-900 uppercase">Family Hubs</span>
              <span className="text-[7px] md:text-[9px] font-black tracking-widest text-accent uppercase mt-1">Sovereign Grid</span>
            </div>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-4 md:gap-10">
            <Link href="/support" className="hidden lg:block text-[10px] font-black uppercase text-slate-400 hover:text-primary tracking-[0.3em] transition-all">Support</Link>
            <Button asChild className="h-11 md:h-14 px-6 md:px-10 bg-primary text-white hover:bg-accent hover:text-white rounded-full font-black uppercase italic text-[10px] md:text-xs shadow-2xl transition-all hover:scale-105 active:scale-95">
              {authLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : user ? <Link href="/dashboard">Enter Terminal</Link> : <Link href="/login">Connect Now</Link>}
            </Button>
          </motion.div>
        </div>
      </nav>

      <main className="flex-1 pt-16 md:pt-24">
        {homePage && homePage.blocks && homePage.blocks.length > 0 ? (
          /* SOVEREIGN DYNAMIC RENDERER */
          <div className="max-w-5xl mx-auto px-6 py-12 md:py-20 space-y-20">
             {homePage.blocks.map((block: any) => (
               <BlockRenderer key={block.id} block={block} pageTitle={homePage.title} />
             ))}
          </div>
        ) : (
          /* BOOTSTRAP FALLBACK ARCHITECTURE */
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
          </>
        )}
      </main>

      <footer className="bg-[#0b0e14] text-white py-32 px-8 mt-auto relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-accent/20 to-transparent" />
        <div className="max-w-7xl mx-auto space-y-24 relative z-10">
          <div className="flex flex-col lg:flex-row justify-between items-start gap-20">
            <div className="flex items-center gap-6">
              <div className="bg-accent p-5 rounded-3xl shadow-2xl shadow-accent/10"><Users className="h-10 w-10 text-primary" /></div>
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
    </div>
  );
}
