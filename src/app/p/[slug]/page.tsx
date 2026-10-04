"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, limit } from "firebase/firestore";
import { 
  Loader2, 
  ChevronLeft, 
  ShieldCheck, 
  ArrowRight, 
  Zap, 
  Globe,
  Quote as QuoteIcon,
  ChevronDown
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
import { useResolvedMedia } from "@/lib/media-vault";
import { AutoTranslate } from "@/components/auto-translate";
import { cn } from "@/lib/utils";

/**
 * Grid Custom Page Terminal
 * Dynamic renderer for custom architected grid territories.
 */
export default function DynamicPageRenderer() {
  const { slug } = useParams();
  const router = useRouter();
  const firestore = useFirestore();

  const pagesQuery = useMemoFirebase(() => 
    query(collection(firestore, "pages"), where("slug", "==", slug), limit(1)),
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
          <div key={block.id} className="animate-in fade-in slide-in-from-bottom-6 duration-700">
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
                {block.value.split('\n').filter((l: string) => l.trim()).map((line: string, i: number) => (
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
                    {block.value.split('\n').filter((l: string) => l.trim()).map((row: string, rIdx: number) => (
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
          </div>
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

function BlockImage({ mediaId }: { mediaId: string }) {
  const url = useResolvedMedia(mediaId);
  if (!url) return <div className="w-full h-full bg-slate-900 animate-pulse" />;
  return <img src={url} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" alt="Grid Image" />;
}
