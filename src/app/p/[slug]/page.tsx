"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, where, limit, orderBy, doc } from "firebase/firestore";
import { 
  Loader2, 
  ChevronLeft, 
  ShieldCheck, 
  ArrowRight, 
  Zap, 
  Globe,
  Quote as QuoteIcon,
  ChevronDown,
  Volume2,
  Download, 
  PlayCircle, 
  FileText, 
  FileDown, 
  Search, 
  Calendar as CalendarIcon, 
  Tag, 
  Share2, 
  Archive, 
  Hash, 
  Rss, 
  MessageSquare, 
  Facebook, 
  Twitter, 
  Instagram, 
  Youtube, 
  Linkedin, 
  Compass, 
  UserCircle, 
  CalendarCheck, 
  History, 
  Clock, 
  User, 
  Users,
  ChevronsLeft,
  ChevronsRight,
  MessageCircle,
  LayoutGrid,
  MapPin,
  Flame,
  BookOpen,
  Sword,
  Sparkles,
  ArrowUpRight,
  UserCheck,
  CheckCircle2,
  Crown,
  XCircle,
  Shield,
  Layout
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { useResolvedMedia, getMediaUrl } from "@/lib/media-vault";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";
import { getEmbedUrl } from "@/lib/live";
import { Input } from "@/components/ui/input";
import { SmartAvatar } from "@/components/smart-avatar";
import { motion } from "framer-motion";

export default function DynamicPageRenderer() {
  const { slug } = useParams();
  const router = useRouter();
  const firestore = useFirestore();

  const pagesQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "pages"), where("slug", "==", slug), limit(1)) : null,
    [firestore, slug]
  );
  const { data: pages, isLoading } = useCollection(pagesQuery);
  const page = pages?.[0];

  if (isLoading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0b0e14] text-white">
      <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
      <p className="text-[10px] font-black uppercase tracking-[0.5em] mt-6 text-slate-500">Accessing coordinate...</p>
    </div>
  );

  if (!page || page.status !== 'PUBLISHED') return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-6">
       <div className="h-24 w-24 rounded-[3rem] bg-slate-50 flex items-center justify-center border-2 border-dashed border-slate-200">
         <Globe className="h-10 w-10 text-slate-300" />
       </div>
       <h3 className="text-3xl font-black uppercase italic text-slate-900">Coordinate Off-line</h3>
       <p className="text-slate-500 italic max-w-sm">"This grid sector is either unassigned or has been restricted by High Command."</p>
       <Button onClick={() => router.push('/')} className="h-12 px-10 rounded-xl bg-[#0b0e14] text-white uppercase font-black text-[10px]">Return to Grid</Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-white animate-fade-in pb-32 overflow-x-hidden">
      <nav className="h-20 px-6 md:px-12 flex items-center justify-between border-b border-slate-100 bg-white/80 backdrop-blur-xl sticky top-0 z-50">
        <Button variant="ghost" onClick={() => router.back()} className="h-10 rounded-full font-black uppercase text-[9px] gap-2">
          <ChevronLeft className="h-4 w-4" /> Go Back
        </Button>
        <div className="flex items-center gap-2">
           <Badge className="bg-primary/5 text-primary border-none font-black text-[8px] uppercase tracking-widest px-4 py-1">OFFICIAL BRIEFING</Badge>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-12 md:py-20 space-y-20">
        {page.blocks?.map((block: any) => (
          <BlockRenderer key={block.id} block={block} pageTitle={page.title} />
        ))}
      </main>

      <footer className="max-w-5xl mx-auto px-6 pt-20 border-t border-slate-100 text-center space-y-6">
        <div className="flex flex-col items-center gap-4">
           <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-xl">
             <ShieldCheck className="h-6 w-6" />
           </div>
           <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Sovereign Grid • Sector {slug}</p>
        </div>
        <p className="text-[8px] font-bold text-slate-300 uppercase tracking-widest">Growing In Faith Global Church © 2026</p>
      </footer>
    </div>
  );
}

/**
 * Institutional Block Router
 */
export function BlockRenderer({ block, pageTitle }: { block: any, pageTitle: string }) {
  const router = useRouter();
  const firestore = useFirestore();

  // THEME Metadata Sync
  const landingSettingsRef = useMemoFirebase(() => 
    firestore ? doc(firestore, "settings", "landing") : null, 
    [firestore]
  );
  const { data: landingSettings } = useDoc(landingSettingsRef);

  const leadersQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "leadership_registry"), orderBy("createdAt", "asc")) : null,
    [firestore]
  );
  const { data: executiveRoster } = useCollection(leadersQuery);

  const latestPostsQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "posts"), orderBy("createdAt", "desc"), limit(3)) : null,
    [firestore]
  );
  const { data: latestPosts } = useCollection(latestPostsQuery);

  const latestPagesQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "pages"), where("status", "==", "PUBLISHED"), orderBy("updatedAt", "desc"), limit(5)) : null,
    [firestore]
  );
  const { data: latestPages } = useCollection(latestPagesQuery);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
      {/* INSTITUTIONAL LAYOUTS */}
      {block.type === 'FOUNDERS_GRID' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20 py-10">
          {[
            { name: "Apostle Joseph Tryson", role: "Founder", image: landingSettings?.founder1ImageUrl, tag: "Mantle: Visionary" },
            { name: "Prophetess Norah Tryson", role: "Co-Founder", image: landingSettings?.founder2ImageUrl, tag: "Mantle: Prophetic" }
          ].map((founder, i) => (
            <motion.div key={founder.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.2 }} className="flex flex-col items-center text-center space-y-8 group">
              <div className="relative flex flex-col items-center">
                <div className="h-[280px] w-[280px] md:h-[350px] md:w-[450px] rounded-[3.5rem] overflow-hidden border-8 border-slate-50 shadow-2xl relative z-10 transition-transform group-hover:scale-105">
                  <SmartAvatar src={founder.image} fallback={founder.name[0]} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-10 transition-opacity" />
                </div>
                <div className="-mt-8 bg-white text-slate-900 border border-slate-100 px-8 py-2.5 rounded-full shadow-2xl z-20 flex items-center gap-3">
                   <ShieldCheck className="h-5 w-5 text-primary" />
                   <span className="text-[11px] font-black uppercase tracking-[0.2em]">Authorized</span>
                </div>
              </div>
              <div className="space-y-2">
                <Badge className="bg-primary text-white border-none px-4 py-1 font-black text-[8px] uppercase rounded-full mb-2">{founder.tag}</Badge>
                <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none text-slate-900">{founder.name}</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{founder.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {block.type === 'LEADERSHIP_REGISTRY' && (
        <div className="space-y-16 py-10">
           <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
              {executiveRoster?.map((leader, lIdx) => (
                <motion.div key={leader.id} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: lIdx * 0.1 }} className="flex flex-col items-center text-center gap-6 group">
                   <div className="relative">
                      <SmartAvatar src={leader.photoURL} fallback={leader.name[0]} className="h-24 w-24 md:h-32 md:w-32 rounded-[2.5rem] border-4 border-white shadow-xl relative z-10 transition-transform group-hover:scale-105" />
                      <div className="absolute -bottom-2 -right-2 h-8 w-8 bg-[#0b0e14] rounded-xl flex items-center justify-center border-2 border-white shadow-lg z-20">
                         <ShieldCheck className="h-4 w-4 text-primary" />
                      </div>
                   </div>
                   <div className="space-y-1">
                      <h4 className="text-sm md:text-lg font-black uppercase italic text-slate-900 truncate max-w-[150px]"><AutoTranslate>{leader.name}</AutoTranslate></h4>
                      <Badge variant="ghost" className="p-0 h-auto text-[7px] md:text-[8px] font-black text-primary uppercase tracking-[0.2em]"><AutoTranslate>{leader.position}</AutoTranslate></Badge>
                   </div>
                </motion.div>
              ))}
           </div>
        </div>
      )}

      {/* THEME BLOCKS */}
      {block.type === 'THEME_NAV' && (
        <nav className="flex items-center justify-center gap-8 py-6 border-y border-slate-100">
          {['Missions', 'Academy', 'Warfare', 'Support'].map(item => (
            <button key={item} className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 hover:text-primary transition-colors">{item}</button>
          ))}
        </nav>
      )}

      {block.type === 'THEME_LOGO' && (
        <div className="flex justify-center py-6">
          <div className="h-16 w-16 rounded-[1.5rem] bg-[#0b0e14] flex items-center justify-center shadow-xl border-t-2 border-primary overflow-hidden">
             {block.value ? <BlockImage mediaId={block.value} /> : <Zap className="h-8 w-8 text-primary" />}
          </div>
        </div>
      )}

      {block.type === 'THEME_SITE_TITLE' && (
        <div className="text-center py-4">
          <h1 className="text-2xl font-black uppercase italic tracking-widest text-slate-900 leading-none">
            <AutoTranslate>{block.value || 'Kingdom Family Hubs'}</AutoTranslate>
          </h1>
        </div>
      )}

      {block.type === 'THEME_SITE_TAGLINE' && (
        <div className="text-center py-2">
          <p className="text-[9px] font-black uppercase tracking-[0.5em] text-primary italic">
            <AutoTranslate>{block.value || 'Transforming Non-Extinct into Existence'}</AutoTranslate>
          </p>
        </div>
      )}

      {block.type === 'THEME_AVATAR' && (
        <div className="flex justify-center py-6">
           <SmartAvatar src={block.value} className="h-20 w-20 ring-4 ring-slate-100 shadow-xl" />
        </div>
      )}

      {/* POST BLOCKS */}
      {block.type === 'POST_TITLE' && (
        <h1 className="text-4xl md:text-7xl font-black uppercase italic tracking-tighter text-slate-900 leading-[0.85] py-6">
          <AutoTranslate>{block.value || pageTitle}</AutoTranslate>
        </h1>
      )}

      {block.type === 'POST_EXCERPT' && (
        <div className="text-xl md:text-2xl text-slate-500 font-medium italic leading-relaxed border-l-8 border-slate-100 pl-8 md:pl-12 py-6">
          <AutoTranslate>{block.value || "A summarized briefing of the institutional mandate established in this grid sector."}</AutoTranslate>
        </div>
      )}

      {block.type === 'POST_FEATURED_IMAGE' && (
        <Card className="rounded-[4rem] border-none shadow-2xl overflow-hidden bg-slate-950 relative group border-t-4 border-primary mt-10">
           <div className="aspect-video relative overflow-hidden">
              <BlockImage mediaId={block.value} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-transparent to-transparent opacity-60" />
           </div>
        </Card>
      )}

      {(block.type === 'POST_AUTHOR' || block.type === 'POST_AUTHOR_NAME') && (
        <div className="flex items-center gap-4 py-8 border-b border-slate-100">
          <SmartAvatar src={block.subValue} className="h-12 w-12 shadow-md" />
          <div className="flex flex-col">
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Dispatch By</span>
            <span className="text-sm font-black uppercase italic text-slate-900"><AutoTranslate>{block.value || 'Admin HQ'}</AutoTranslate></span>
          </div>
        </div>
      )}

      {block.type === 'POST_READ_TIME' && (
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-100 text-[10px] font-black uppercase text-slate-500">
          <Clock className="h-3.5 w-3.5 text-primary" />
          <AutoTranslate>{block.value || '15 min read'}</AutoTranslate>
        </div>
      )}

      {block.type === 'POST_DATE' || block.type === 'POST_DATE_PUBLISHED' || block.type === 'POST_DATE_MODIFIED' && (
         <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase text-slate-400">
           <CalendarIcon className="h-3.5 w-3.5" />
           {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
         </div>
      )}

      {block.type === 'POST_CATEGORIES' || block.type === 'POST_TAGS' && (
        <div className="flex flex-wrap gap-2 py-4">
           {block.value?.split(',').map((tag: string) => (
             <Badge key={tag} className="bg-primary/5 text-primary border-none font-black text-[8px] uppercase px-3 py-1">{tag.trim()}</Badge>
           ))}
        </div>
      )}

      {(block.type === 'POST_NEXT' || block.type === 'POST_PREV') && (
        <div className={cn("flex py-10", block.type === 'POST_NEXT' ? "justify-end" : "justify-start")}>
           <Button variant="ghost" className="h-16 px-8 rounded-2xl bg-slate-50 hover:bg-slate-100 gap-4 group">
              {block.type === 'POST_PREV' && <ChevronsLeft className="h-5 w-5 text-primary group-hover:-translate-x-1 transition-transform" />}
              <div className="flex flex-col text-left">
                 <span className="text-[8px] font-black text-slate-400 uppercase">{block.type === 'POST_NEXT' ? 'Up Next' : 'Previous'}</span>
                 <span className="text-sm font-black uppercase italic"><AutoTranslate>{block.value || 'Strategic Briefing'}</AutoTranslate></span>
              </div>
              {block.type === 'POST_NEXT' && <ChevronsRight className="h-5 w-5 text-primary group-hover:translate-x-1 transition-transform" />}
           </Button>
        </div>
      )}

      {/* WIDGETS */}
      {block.type === 'WIDGET_POSTS' && (
        <div className="space-y-8">
           <h3 className="text-xl font-black uppercase italic flex items-center gap-3"><History className="h-5 w-5 text-primary" /> Latest Signals</h3>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestPosts?.map(post => (
                <Card key={post.id} className="rounded-3xl border-none shadow-md bg-white p-6 border border-slate-50">
                  <div className="space-y-4">
                     <Badge className="bg-primary/5 text-primary border-none text-[7px] font-black uppercase">{post.category || 'GLOBAL'}</Badge>
                     <h4 className="text-sm font-black uppercase italic line-clamp-2"><AutoTranslate>{post.title || post.content.substring(0, 40)}</AutoTranslate></h4>
                     <p className="text-[10px] font-bold text-slate-400 uppercase">{formatDate(post.createdAt)}</p>
                  </div>
                </Card>
              ))}
           </div>
        </div>
      )}

      {block.type === 'WIDGET_PAGES' && (
        <div className="space-y-6">
           <h3 className="text-lg font-black uppercase italic flex items-center gap-3"><Globe className="h-5 w-5 text-primary" /> Sector Registry</h3>
           <div className="divide-y divide-slate-100 bg-slate-50 rounded-3xl overflow-hidden border border-slate-100">
              {latestPages?.map(p => (
                <div key={p.id} className="p-5 flex items-center justify-between hover:bg-white transition-colors cursor-pointer" onClick={() => router.push(`/p/${p.slug}`)}>
                   <span className="text-xs font-black uppercase italic"><AutoTranslate>{p.title}</AutoTranslate></span>
                   <ChevronRight className="h-4 w-4 text-slate-300" />
                </div>
              ))}
           </div>
        </div>
      )}

      {block.type === 'TAG_CLOUD' && (
        <div className="flex flex-wrap gap-2 py-4">
           {['Vision', 'Warfare', 'Missions', 'Family', 'Economy', 'Doctrine', 'Youth', 'Healing'].map(tag => (
             <Badge key={tag} variant="outline" className="px-4 py-1.5 rounded-full border-2 border-slate-100 text-slate-500 font-black uppercase text-[9px] hover:border-primary hover:text-primary transition-all cursor-pointer">{tag}</Badge>
           ))}
        </div>
      )}

      {block.type === 'SHORTCODE' && (
         <div className="py-4">
            {block.value === '[tithe_button]' ? (
               <Button className="h-16 px-12 bg-emerald-600 text-white rounded-2xl font-black uppercase italic text-xs shadow-xl"><Flame className="h-5 w-5 mr-3" /> Fulfill Tithe Signal</Button>
            ) : block.value === '[verse_of_day]' ? (
               <div className="p-8 bg-slate-900 text-primary rounded-3xl text-center italic font-black text-xl">"Trust in the Lord with all thine heart..."</div>
            ) : <p className="text-[10px] font-black uppercase text-red-500">Invalid Shortcode: {block.value}</p>}
         </div>
      )}

      {/* BASE BLOCKS */}
      {block.type === 'HERO' && (
        <section className="text-center space-y-10 py-10">
          <div className="space-y-6 max-w-4xl mx-auto">
             <h1 className="text-5xl md:text-8xl font-black uppercase italic leading-[0.85] tracking-tighter text-slate-900">
               <AutoTranslate>{block.value}</AutoTranslate>
             </h1>
             <p className="text-lg md:text-2xl text-slate-500 font-medium italic leading-relaxed">
               <AutoTranslate>"{block.subValue}"</AutoTranslate>
             </p>
          </div>
          <div className="h-1 w-24 bg-primary rounded-full mx-auto" />
        </section>
      )}

      {block.type === 'HEADLINE' && (
        <h2 className={cn(
          "font-black uppercase italic tracking-tighter text-slate-900",
          block.style === 'h1' ? "text-4xl md:text-6xl" : block.style === 'h2' ? "text-3xl md:text-5xl" : "text-2xl md:text-3xl"
        )}>
          <AutoTranslate>{block.value}</AutoTranslate>
        </h2>
      )}

      {block.type === 'TEXT' && (
        <div className="text-lg md:text-xl text-slate-600 leading-loose italic font-medium whitespace-pre-wrap border-l-4 border-slate-100 pl-8 md:pl-12">
          <AutoTranslate>{block.value}</AutoTranslate>
        </div>
      )}

      {block.type === 'IMAGE' && (
        <Card className="rounded-[3.5rem] border-none shadow-2xl overflow-hidden bg-slate-950 relative group border-t border-white/5">
          <div className="aspect-video relative overflow-hidden">
             <BlockImage mediaId={block.value} />
          </div>
          {block.subValue && (
            <div className="p-6 bg-[#0b0e14] text-center">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 italic">
                <AutoTranslate>{block.subValue}</AutoTranslate>
              </span>
            </div>
          )}
        </Card>
      )}

      {block.type === 'GALLERY' && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {block.value?.split(',').filter(Boolean).map((id: string, i: number) => (
            <Card key={i} className="aspect-square rounded-3xl overflow-hidden shadow-xl hover:scale-105 transition-transform duration-500">
              <BlockImage mediaId={id} />
            </Card>
          ))}
        </div>
      )}

      {block.type === 'AUDIO' && (
        <AudioSignal id={block.value} label={block.subValue} />
      )}

      {block.type === 'COVER' && (
        <div className="relative rounded-[4rem] h-[500px] overflow-hidden shadow-2xl flex items-center justify-center text-center p-12 group">
          <div className="absolute inset-0 z-0">
            <BlockImage mediaId={block.value} />
            <div className="absolute inset-0 bg-black/50 group-hover:bg-black/40 transition-colors" />
          </div>
          <h3 className="relative z-10 text-3xl md:text-6xl font-black text-white uppercase italic leading-none drop-shadow-2xl">
            <AutoTranslate>{block.subValue}</AutoTranslate>
          </h3>
        </div>
      )}

      {block.type === 'FILE' && (
        <Card className="rounded-3xl border-none shadow-lg bg-slate-50 p-8 flex items-center justify-between group hover:bg-slate-100 transition-all border border-slate-100">
           <div className="flex items-center gap-6">
              <div className="h-14 w-14 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm"><FileDown className="h-7 w-7" /></div>
              <div className="space-y-1">
                 <h4 className="text-xl font-black uppercase italic text-slate-900 leading-none">
                  <AutoTranslate>{block.subValue || 'Institutional Resource'}</AutoTranslate>
                 </h4>
                 <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Digital Download</span>
              </div>
           </div>
           <Button onClick={() => handleFileDownload(block.value)} className="h-12 px-8 bg-[#0b0e14] text-white rounded-xl font-black uppercase text-[10px]">Download</Button>
        </Card>
      )}

      {block.type === 'MEDIA_TEXT' && (
        <div className={cn(
          "flex flex-col md:flex-row gap-12 items-center",
          block.style === 'image-right' && "md:flex-row-reverse"
        )}>
          <div className="w-full md:w-1/2 aspect-square rounded-[3rem] overflow-hidden shadow-2xl">
            <BlockImage mediaId={block.value} />
          </div>
          <div className="w-full md:w-1/2 text-lg md:text-xl text-slate-600 leading-relaxed italic">
            <AutoTranslate>{block.subValue}</AutoTranslate>
          </div>
        </div>
      )}

      {block.type === 'VIDEO' && (
        <div className="aspect-video rounded-[3rem] bg-black overflow-hidden shadow-2xl border-4 border-slate-50">
           <iframe src={getEmbedUrl(block.value)} className="w-full h-full border-none" allowFullScreen />
        </div>
      )}

      {block.type === 'BUTTONS' && (
        <div className="flex flex-wrap gap-4 justify-center md:justify-start">
          {block.value?.split(',').filter(Boolean).map((pair: string, i: number) => {
            const [label, url] = pair.split('|');
            return (
              <Button key={i} asChild className="h-14 px-10 bg-[#0b0e14] text-white hover:bg-primary rounded-2xl font-black uppercase text-[10px] shadow-xl">
                <a href={url?.trim()} target={url?.includes('://') ? '_blank' : '_self'}>
                  <AutoTranslate>{label?.trim()}</AutoTranslate>
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
            );
          })}
        </div>
      )}

      {block.type === 'SPACER' && (
        <div style={{ height: `${block.subValue || 40}px` }} className="w-full" />
      )}

      {block.type === 'WIDGET_SEARCH' && (
        <div className="relative max-w-2xl mx-auto">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <Input placeholder="Search Grid Intelligence..." className="h-16 pl-14 rounded-2xl border-none ring-1 ring-slate-200 bg-white shadow-xl text-sm" />
        </div>
      )}

      {block.type === 'SOCIAL_ICONS' && (
        <div className="flex flex-wrap gap-6 justify-center">
          {block.value?.split(',').filter(Boolean).map((pair: string, i: number) => {
            const [platform, url] = pair.split('|');
            return (
              <Button key={i} asChild variant="ghost" size="icon" className="h-14 w-14 rounded-2xl bg-slate-50 hover:bg-primary hover:text-white transition-all shadow-md">
                <a href={url?.trim()} target="_blank">
                  <SocialIcon platform={platform?.trim()} />
                </a>
              </Button>
            );
          })}
        </div>
      )}

      {block.type === 'CUSTOM_HTML' && (
        <div dangerouslySetInnerHTML={{ __html: block.value }} className="w-full overflow-hidden" />
      )}

      {block.type === 'WIDGET_CALENDAR' && (
        <Card className="rounded-[3rem] border-none bg-[#0b0e14] text-white p-10 shadow-2xl relative overflow-hidden group border-t-4 border-primary">
           <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
              <div className="space-y-4">
                 <Badge className="bg-primary text-white px-4 py-1.5 font-black text-[9px] uppercase tracking-widest rounded-full">Grid Events</Badge>
                 <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-none">Strategic <br /> Calendar</h3>
              </div>
              <Button onClick={() => router.push('/dashboard/leadership/calendar')} className="h-16 px-10 bg-white text-black hover:bg-accent hover:text-white rounded-2xl font-black uppercase text-[10px]">
                Access Roster <CalendarIcon className="ml-2 h-4 w-4" />
              </Button>
           </div>
           <div className="absolute -right-10 -bottom-10 opacity-5 group-hover:scale-110 transition-transform duration-1000">
              <CalendarIcon className="h-64 w-64 text-primary" />
           </div>
        </Card>
      )}

      {block.type === 'COLUMNS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="text-lg text-slate-600 leading-relaxed font-medium italic"><AutoTranslate>{block.value}</AutoTranslate></div>
          <div className="text-lg text-slate-600 leading-relaxed font-medium italic"><AutoTranslate>{block.subValue}</AutoTranslate></div>
        </div>
      )}

      {block.type === 'BUTTON' && (
        <div className="flex justify-center md:justify-start">
          <Button 
            asChild
            className="h-16 px-12 md:h-20 md:px-20 bg-[#0b0e14] text-white hover:bg-black rounded-[2.5rem] font-black uppercase italic text-xs md:text-sm shadow-2xl transition-all hover:scale-105 active:scale-95"
          >
            <a href={block.subValue} target={block.subValue?.startsWith('http') ? '_blank' : '_self'}>
              <AutoTranslate>{block.value}</AutoTranslate>
              <ArrowRight className="ml-3 h-5 w-5 text-primary" />
            </a>
          </Button>
        </div>
      )}

      {block.type === 'LIST' && (
        <ul className="space-y-4 pl-12 border-l-4 border-primary/10">
          {block.value?.split('\n').filter((l: string) => l.trim()).map((line: string, i: number) => (
            <li key={i} className="text-lg md:text-xl text-slate-700 font-bold italic flex gap-4">
              <span className="text-primary">•</span>
              <AutoTranslate>{line}</AutoTranslate>
            </li>
          ))}
        </ul>
      )}

      {block.type === 'QUOTE' && (
        <div className="p-10 md:p-16 rounded-[3rem] bg-slate-50 border-l-8 border-primary space-y-6 relative overflow-hidden">
          <QuoteIcon className="absolute -right-4 -top-4 h-32 w-32 text-primary opacity-5" />
          <p className="text-xl md:text-3xl font-black italic text-slate-900 leading-tight">
            "<AutoTranslate>{block.value}</AutoTranslate>"
          </p>
          {block.subValue && (
            <p className="text-xs md:text-sm font-black uppercase text-primary tracking-widest">— {block.subValue}</p>
          )}
        </div>
      )}

      {block.type === 'CODE' && (
        <pre className="p-8 md:p-10 rounded-[2rem] bg-[#0b0e14] text-emerald-500 font-mono text-sm md:text-base overflow-x-auto shadow-2xl border-t-2 border-white/5">
          <code>{block.value}</code>
        </pre>
      )}

      {block.type === 'DETAILS' && (
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="details" className="border-none">
            <AccordionTrigger className="h-16 px-8 rounded-2xl bg-slate-50 hover:bg-slate-100 hover:no-underline font-black uppercase italic text-sm">
              <AutoTranslate>{block.value}</AutoTranslate>
            </AccordionTrigger>
            <AccordionContent className="p-8 text-slate-600 text-lg leading-relaxed italic border-l-4 border-primary/10 ml-4 mt-2">
              <AutoTranslate>{block.subValue}</AutoTranslate>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}

      {block.type === 'TABLE' && (
        <div className="rounded-3xl border border-slate-100 overflow-hidden shadow-xl bg-white">
          <Table>
            <TableBody>
              {block.value?.split('\n').filter((l: string) => l.trim()).map((row: string, rIdx: number) => (
                <TableRow key={rIdx} className={rIdx === 0 ? "bg-slate-50" : ""}>
                  {row.split(',').map((cell: string, cIdx: number) => (
                    <TableCell key={cIdx} className={cn(
                      "p-6 text-sm font-bold uppercase italic",
                      rIdx === 0 ? "text-primary font-black text-[10px] tracking-widest" : "text-slate-600"
                    )}>
                      <AutoTranslate>{cell.trim()}</AutoTranslate>
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {block.type === 'VERSE' && (
        <div className="bg-slate-900 text-white p-12 md:p-20 rounded-[4rem] text-center space-y-8 shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-primary/10 animate-pulse" />
          <div className="relative z-10 space-y-6">
            <Badge className="bg-primary text-white px-6 py-2 rounded-full font-black text-[10px] uppercase tracking-[0.4em]">Prophetic Signal</Badge>
            <p className="text-2xl md:text-5xl font-black italic tracking-tighter leading-tight">
              "<AutoTranslate>{block.value}</AutoTranslate>"
            </p>
            <p className="text-primary font-black uppercase text-xs md:text-sm tracking-widest">— {block.subValue}</p>
          </div>
        </div>
      )}

      {block.type === 'SEPARATOR' && (
        <div className="flex items-center gap-6 py-10">
          <div className="h-px flex-1 bg-slate-100" />
          <Badge className="bg-white text-slate-300 border border-slate-100 px-6 py-2 rounded-full font-black text-[8px] uppercase tracking-[0.6em]">End Sector</Badge>
          <div className="h-px flex-1 bg-slate-100" />
        </div>
      )}

      {(block.type === 'GROUP' || block.type === 'ROW' || block.type === 'STACK') && (
        <div className={cn(
          "p-8 rounded-[3rem] border border-slate-50",
          block.type === 'GROUP' ? "bg-slate-50 shadow-inner" : "bg-white",
          block.type === 'ROW' ? "flex flex-wrap gap-6 items-center" : "flex flex-col gap-6"
        )}>
           <div className="text-lg text-slate-700 italic font-medium whitespace-pre-wrap"><AutoTranslate>{block.value}</AutoTranslate></div>
        </div>
      )}
    </div>
  );
}

function BlockImage({ mediaId }: { mediaId: string }) {
  const url = useResolvedMedia(mediaId);
  if (!mediaId) return <div className="w-full h-full bg-slate-900 animate-pulse" />;
  return <img src={url} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" alt="Grid Image" />;
}

function SocialIcon({ platform }: { platform: string }) {
  const p = platform?.toLowerCase() || "";
  if (p.includes("facebook")) return <Facebook className="h-6 w-6" />;
  if (p.includes("twitter") || p.includes("x")) return <Twitter className="h-6 w-6" />;
  if (p.includes("instagram")) return <Instagram className="h-6 w-6" />;
  if (p.includes("youtube")) return <Youtube className="h-6 w-6" />;
  if (p.includes("linkedin")) return <Linkedin className="h-6 w-6" />;
  return <Share2 className="h-6 w-6" />;
}

function AudioSignal({ id, label }: { id: string, label?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    getMediaUrl(id).then(setUrl);
  }, [id]);

  const toggle = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => toast({ variant: "destructive", title: "Audio Blocked", description: "Interaction required." }));
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <Card className="rounded-3xl border-none bg-[#0b0e14] text-white p-6 shadow-xl flex items-center justify-between group overflow-hidden">
       <div className="flex items-center gap-5">
          <Button onClick={toggle} className="h-14 w-14 rounded-2xl bg-white text-black hover:bg-primary hover:text-white transition-all">
            {isPlaying ? <XCircle className="h-6 w-6" /> : <PlayCircle className="h-6 w-6" />}
          </Button>
          <div className="space-y-1">
             <h4 className="text-lg font-black uppercase italic leading-none"><AutoTranslate>{label || 'Acoustic Dispatch'}</AutoTranslate></h4>
             <span className="text-[7px] font-black uppercase tracking-widest text-primary italic">Live Impartation</span>
          </div>
       </div>
       <div className="flex items-center gap-2 opacity-40">
          {[...Array(6)].map((_, i) => <div key={i} className={cn("w-1 rounded-full bg-white", isPlaying ? "animate-pulse" : "h-1")} style={{ height: isPlaying ? `${Math.random() * 20 + 5}px` : '4px' }} />)}
       </div>
       <audio ref={audioRef} src={url || ""} onEnded={() => setIsPlaying(false)} className="hidden" crossOrigin="anonymous" />
    </Card>
  );
}

const handleFileDownload = async (id: string) => {
  const url = await getMediaUrl(id);
  if (url) window.open(url, "_blank");
};

const formatDate = (date: any) => {
  if (!date) return "Just now";
  try {
    const d = date?.toDate ? date.toDate() : (date?.seconds ? new Date(date.seconds * 1000) : new Date(date));
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch (e) { return "Recently"; }
};
