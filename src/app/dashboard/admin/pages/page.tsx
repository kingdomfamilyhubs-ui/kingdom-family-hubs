"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, 
  FileText, 
  Trash2, 
  Edit3, 
  Globe, 
  Loader2, 
  Layout, 
  ShieldCheck, 
  Eye, 
  ChevronRight,
  Home,
  Zap,
  Sparkles
} from "lucide-react";
import { useUser, useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, query, orderBy, doc, deleteDoc } from "firebase/firestore";
import { deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useMemoFirebase } from "@/firebase/provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

/**
 * Page Management Terminal
 * List and manage custom grid pages and the primary landing grid.
 */
export default function PageManager() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const pagesQuery = useMemoFirebase(() => 
    firestore ? query(collection(firestore, "pages"), orderBy("updatedAt", "desc")) : null,
    [firestore]
  );
  const { data: pages, isLoading } = useCollection(pagesQuery);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (id === 'landing') {
      toast({ variant: "destructive", title: "Termination Denied", description: "The Primary Landing Grid cannot be removed." });
      return;
    }
    if (!confirm("Confirm termination of this page coordinate? All content will be lost.")) return;
    if (!firestore) return;
    try {
      deleteDocumentNonBlocking(doc(firestore, "pages", id));
      toast({ title: "Page Signal Terminated" });
    } catch (err) {
      toast({ variant: "destructive", title: "Termination Failed" });
    }
  };

  const handleCreateNew = () => {
    if (!firestore) return;
    const newId = doc(collection(firestore, "pages")).id;
    router.push(`/dashboard/admin/pages/${newId}`);
  };

  return (
    <div className="max-w-full space-y-10 animate-fade-in pb-24 px-1">
      <header className="space-y-4 px-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs">
              <Layout className="h-5 w-5 text-accent" />
              Infrastructure Command
            </div>
            <h2 className="text-4xl font-black italic uppercase leading-none text-slate-900">Page Builder</h2>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Create and manage custom grid territories</p>
          </div>
          
          <Button onClick={handleCreateNew} className="h-14 px-8 rounded-2xl bg-[#0b0e14] text-white font-black uppercase text-[10px] shadow-2xl">
            <Plus className="h-4 w-4 mr-2 text-primary" /> Establish New Page
          </Button>
        </div>
      </header>

      {/* PRIMARY LANDING GRID EDIT ENTRY */}
      <section className="px-1">
        <div className="flex items-center gap-3 px-4 mb-6">
           <div className="h-1 w-8 bg-accent rounded-full" />
           <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Root Coordinates</h3>
        </div>
        <Card className="rounded-[3rem] border-none bg-primary text-white p-8 md:p-12 shadow-2xl relative overflow-hidden group border-l-8 border-accent">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
            <Home className="h-96 w-96 text-accent" />
          </div>
          <div className="max-w-2xl space-y-8 relative z-10">
            <div className="space-y-4">
              <Badge className="bg-white/20 text-white border-none px-4 py-1 font-black text-[9px] uppercase tracking-widest rounded-full">Primary Interface</Badge>
              <h3 className="text-3xl md:text-5xl font-black uppercase italic leading-[0.9] tracking-tighter">Primary <br /> Landing Grid</h3>
              <p className="text-white/70 text-lg font-medium leading-relaxed italic">
                "Architect the first experience for all visitors and citizens. Your home grid is the primary signal of the church."
              </p>
            </div>
            <div className="flex gap-4">
              <Button 
                onClick={() => router.push('/dashboard/admin/pages/landing')}
                className="h-16 px-10 bg-white text-primary font-black uppercase italic text-xs shadow-2xl transition-all"
              >
                <Edit3 className="h-4 w-4 mr-2" /> Edit Home Architecture
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => router.push('/')}
                className="h-16 px-8 text-white hover:bg-white/10 rounded-2xl font-black uppercase text-[10px] gap-2"
              >
                <Eye className="h-4 w-4" /> View Live
              </Button>
            </div>
          </div>
        </Card>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-1">
        <div className="col-span-full flex items-center gap-3 px-4 mt-4">
           <div className="h-1 w-8 bg-primary rounded-full" />
           <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Custom Sectors</h3>
        </div>
        {isLoading ? (
          <div className="col-span-full py-20 text-center opacity-30">
            <Loader2 className="h-10 w-10 animate-spin mx-auto text-accent" />
          </div>
        ) : (!pages || pages.filter(p => p.id !== 'landing').length === 0) ? (
          <div className="col-span-full text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
            <Globe className="h-12 w-12 mx-auto text-slate-200 mb-4" />
            <h3 className="text-lg font-black uppercase italic text-slate-300">No custom pages established.</h3>
          </div>
        ) : (
          pages.filter(p => p.id !== 'landing').map((page) => (
            <Card key={page.id} className="rounded-[2.5rem] border-none shadow-md bg-white overflow-hidden group hover:shadow-xl transition-all border border-slate-50 flex flex-col">
              <div className="p-8 space-y-6 flex-1">
                <div className="flex justify-between items-start">
                  <Badge className={cn(
                    "text-[7px] font-black uppercase border-none px-3 py-1",
                    page.status === 'PUBLISHED' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'
                  )}>
                    {page.status || 'DRAFT'}
                  </Badge>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-300 hover:text-primary" onClick={() => router.push(`/dashboard/admin/pages/${page.id}`)}>
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-300 hover:text-red-500" onClick={(e) => handleDelete(page.id, e)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-black uppercase italic leading-none text-slate-900 truncate">
                    {page.title || 'Untitled Territory'}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                    Coordinate: /p/{page.slug || 'unassigned'}
                  </p>
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-2">
                <Button 
                  onClick={() => router.push(`/p/${page.slug}`)}
                  disabled={!page.slug || page.status !== 'PUBLISHED'}
                  className="flex-1 h-10 bg-[#0b0e14] text-white font-black uppercase text-[9px] rounded-xl shadow-md gap-2"
                >
                  <Eye className="h-3.5 w-3.5" /> View Public
                </Button>
                <Button 
                  onClick={() => router.push(`/dashboard/admin/pages/${page.id}`)}
                  variant="outline" 
                  className="flex-1 h-10 border-slate-200 text-slate-600 font-black uppercase text-[9px] rounded-xl"
                >
                  Edit Briefing
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
